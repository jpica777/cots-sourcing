"""Check which part numbers each vendor actually lists, and record the result.

Usage: python tools/check_links.py [--vendor aircraftspruce|military-fasteners] [--limit N]

Reads every part number in data/listings.json, requests the vendor's
part-number page and decides "listed" only when the page is a real product
page that names the part. Results go to data/verified/<vendor>.json (one file
per vendor, so vendors can run in parallel); data/verified-links.js for the
site is rebuilt from all of them.

Polite by design: one request at a time, a pause between requests, and a long
back-off when the vendor answers 429. Results for parts already checked in the
last 30 days are reused.
"""
import argparse
import datetime as dt
import json
import pathlib
import re
import time
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
UA = "link-checker/1.0 (automated; low rate)"  # honest and generic: stores can see it is a script
TODAY = dt.date.today().isoformat()


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.geturl(), r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, url, ""


def norm(s):
    return re.sub(r"[^A-Z0-9]", "", s.upper())


def check_aircraftspruce(pn):
    url = f"https://www.aircraftspruce.com/catalog/pnpages/{pn}.php"
    code, final, body = fetch(url)
    title = (re.search(r"<title>([^<]*)", body) or [None, ""])[1]
    # A missing part serves the store home page (HTTP 200) with a generic title.
    # The title or address must name it: a mention in the body can be a
    # cross-reference on another part's page (NAS1352-3-10P on a Lycoming screw).
    listed = code == 200 and norm(pn) in norm(title + " " + final) and "Pilot Supplies, Avionics" not in title
    return code, final, listed, title.replace("&reg;", "").strip()


def check_military_fasteners(pn):
    url = f"https://military-fasteners.com/catalog/pdf/{pn}"
    code, final, body = fetch(url)
    title = (re.search(r"<title>([^<]*)", body) or [None, ""])[1]
    listed = code == 200 and norm(pn) in norm(title)
    return code, final, listed, title.strip()


CHECKERS = {
    "aircraftspruce": (check_aircraftspruce, 3),
    "military-fasteners": (check_military_fasteners, 8),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--vendor", choices=CHECKERS)
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--pause", type=float, help="seconds between requests (default per vendor)")
    ap.add_argument("--js-only", action="store_true", help="only rebuild data/verified-links.js")
    args = ap.parse_args()
    if args.js_only:
        return write_js()
    check, pause = CHECKERS[args.vendor]
    pause = args.pause or pause

    listings = json.loads((ROOT / "data/listings.json").read_text(encoding="utf-8"))
    pns = sorted({row["pn"] for rows in listings.values() for row in rows})
    out_path = ROOT / "data/verified" / f"{args.vendor}.json"
    out_path.parent.mkdir(exist_ok=True)
    mine = json.loads(out_path.read_text(encoding="utf-8")) if out_path.exists() else {}
    cutoff = (dt.date.today() - dt.timedelta(days=30)).isoformat()

    done = 0
    for pn in pns:
        prev = mine.get(norm(pn))
        if prev and prev["checked"] >= cutoff:
            continue
        for attempt in range(4):
            code, final, listed, title = check(pn)
            if code != 429:
                break
            wait = 75 * (attempt + 1)
            print(f"  429 on {pn}; waiting {wait}s", flush=True)
            time.sleep(wait)
        if code == 429:
            print("  still rate-limited; stopping. Re-run later to continue.")
            break
        mine[norm(pn)] = {"pn": pn, "listed": listed, "url": final if listed else None, "status": code, "title": title[:120], "checked": TODAY}
        print(f"{pn:22} {code} {'LISTED' if listed else '-'}  {title[:60]}", flush=True)
        done += 1
        out_path.write_text(json.dumps(mine, indent=1, sort_keys=True), encoding="utf-8")
        if args.limit and done >= args.limit:
            break
        time.sleep(pause)

    out_path.write_text(json.dumps(mine, indent=1, sort_keys=True), encoding="utf-8")
    write_js()


UNPACK = """;
  /* COTS.verified[vendor][part number, letters and digits only] = { listed, checked, url, title, method } */
  var out = (root.COTS.verified = {}), packed = root.COTS.verifiedPacked;
  Object.keys(packed).forEach(function (v) {
    var p = packed[v], m = (out[v] = {});
    p.rows.forEach(function (r) {
      m[r[0]] = r.length === 2 ? { listed: false, checked: p.dates[r[1]] } : {
        listed: true, checked: p.dates[r[2]], url: /^https:/.test(r[1]) ? r[1] : p.base + r[1],
        title: r[3] || "Listed in the store's product sitemap", method: r[3] ? "page" : "sitemap" };
    });
  });
"""


def write_js():
    # Only what the page shows, packed; the full records stay in data/verified/.
    # Listed: [key, address after base, date number, title, or 0 for a sitemap match]. Not listed: [key, date number].
    store = {}
    for f in sorted((ROOT / "data/verified").glob("*.json")):
        recs = json.loads(f.read_text(encoding="utf-8"))
        dates = sorted({r["checked"] for r in recs.values()})
        base = re.match(r"https://[^/]+/", next(r["url"] for r in recs.values() if r["url"])).group(0)
        rows = []
        for k, r in sorted(recs.items()):
            day = dates.index(r["checked"])
            if not r["listed"]:
                rows.append([k, day])
                continue
            url = r["url"][len(base):] if r["url"].startswith(base) else r["url"]
            rows.append([k, url, day, 0 if r.get("method") == "sitemap" else r["title"]])
        store[f.stem] = {"base": base, "dates": dates, "rows": rows}
    js = "/* Generated by tools/check_links.py. Do not edit. */\n(function (root) {\n  (root.COTS = root.COTS || {}).verifiedPacked = "
    (ROOT / "data/verified-links.js").write_text(
        js + json.dumps(store, sort_keys=True, separators=(",", ":"), ensure_ascii=False) + UNPACK + "})(typeof window !== \"undefined\" ? window : globalThis);\n",
        encoding="utf-8")


if __name__ == "__main__":
    main()
