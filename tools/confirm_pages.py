"""Open each sitemap-matched product page and record what it shows.

Usage: python tools/confirm_pages.py VENDOR_ID [--pause SECONDS] [--limit N] [DATE]

For every record in data/verified/<vendor>.json with method "sitemap", fetch
its URL and read the page's <title>:
- it names this part (dashes ignored, so MS24693-C1 is MS24693C1): the record
  becomes a checked page, with method "page", the page's own title and the date;
- it names a different part number of the same standard: the sitemap match was
  wrong, so the record is removed;
- the title names no part number, but the page's product data has this part as
  its first "sku" or "mpn" (Aircraft Spruce, SkyGeek): also a checked page;
- anything else (errors, unclear titles): the record is left as it was and
  printed, so a person can look at it.
One request at a time, with a pause. --limit N opens N records spread evenly
over the list, a sample for when the whole list would take hours.

Then rebuild the site file: python tools/check_links.py --js-only
"""
import datetime as dt
import html
import json
import pathlib
import re
import sys
import time
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
UA = "link-checker/1.0 (automated; low rate)"  # honest and generic: stores can see it is a script


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.status, r.read().decode("utf-8", "replace")


def norm(s):
    return re.sub(r"[^A-Z0-9]", "", s.upper())


def judge(pn, title):
    """'same' when a part-number token in the title is this part, spelled with
    or without dashes (MS24693-C1 is MS24693C1); 'other' when the title names a
    different part number of the same standard; otherwise 'unclear'."""
    want = norm(pn)
    base = re.match(r"[A-Z]+\d+", pn.upper()).group(0)  # e.g. NAS1149, MS24693, AN4
    title = re.sub(r"(?<=\d) - (?=\d)", "-", title)  # "Bolt An7 - 40A" is AN7-40A
    title = re.sub(r"(MS204[27]\d[A-Z]+\d+-\d+)\.5\b", r"\1-5", title, flags=re.I)  # Univair writes rivet AD4-3-5 as AD4-3.5
    # M83248/1-012 is one number; NAS1352/MS16995 is two, so read slashes both ways
    words = re.findall(r"[A-Za-z]+\d[A-Za-z0-9-]*", title) + re.findall(r"\bM\d{5}/\d[A-Za-z0-9-]*", title)
    tokens = [norm(re.sub(r"-?\d+ ?LBS?$", "", w, flags=re.I)) for w in words] + [norm(w) for w in words]  # wire and rivets: "-1LB" is the pack
    if want in tokens:
        return "same"
    if any(t.startswith(norm(base)) and t not in (want, norm(base)) for t in tokens):
        return "other"
    return "unclear"


def sku_is(pn, body):
    """True when the page's product data (schema.org JSON) is for this part. Only
    the first sku counts: later ones can be pack sizes or related parts."""
    for field in ("sku", "mpn"):  # SkyGeek's sku is its own number; the maker's is mpn
        m = re.search(r'"%s"\s*:\s*"([^"]+)"' % field, body)
        if m and norm(m.group(1)) == norm(pn):
            return True
    return False


def main(argv):
    pause = 10.0  # the Crawl-delay SkyGeek and Univair ask of automated agents
    if "--pause" in argv:
        i = argv.index("--pause")
        pause = float(argv[i + 1])
        argv = argv[:i] + argv[i + 2:]
    limit = None
    if "--limit" in argv:
        i = argv.index("--limit")
        limit = int(argv[i + 1])
        argv = argv[:i] + argv[i + 2:]
    vendor = argv[0]
    date = argv[1] if len(argv) > 1 else dt.date.today().isoformat()
    path = ROOT / "data/verified" / f"{vendor}.json"
    store = json.loads(path.read_text(encoding="utf-8"))
    todo = [k for k, r in sorted(store.items()) if r.get("method") == "sitemap"]
    if limit and limit < len(todo):
        todo = [todo[i * len(todo) // limit] for i in range(limit)]
    print(len(todo), "sitemap records to open", flush=True)
    ok = dropped = 0
    for n, key in enumerate(todo, 1):
        rec = store[key]
        try:
            status, body = fetch(rec["url"])
        except Exception as e:  # network errors, 404s, 429s: leave the record alone
            print(f"[{n}] {rec['pn']}: {e}", flush=True)
            time.sleep(pause * 3)
            continue
        m = re.search(r"<title[^>]*>([^<]*)", body, re.I)
        title = re.sub(r"\s+", " ", html.unescape(m.group(1))).strip() if m else ""
        verdict = judge(rec["pn"], title) if status == 200 else "unclear"
        if verdict == "unclear" and status == 200 and title and sku_is(rec["pn"], body):
            verdict = "same"
        if verdict == "same":
            store[key] = {"pn": rec["pn"], "listed": True, "url": rec["url"], "status": 200,
                          "title": title, "checked": date, "method": "page"}
            ok += 1
        elif verdict == "other":
            # The page names a different part: the sitemap match was wrong.
            del store[key]
            dropped += 1
            print(f"[{n}] {rec['pn']}: page is a different part, record removed: {title!r}", flush=True)
        else:
            print(f"[{n}] {rec['pn']}: status {status}, title {title!r}", flush=True)
        if n % 25 == 0:
            path.write_text(json.dumps(store, indent=1, sort_keys=True), encoding="utf-8")
            print(f"{n}/{len(todo)} done, {ok} confirmed", flush=True)
        time.sleep(pause)
    path.write_text(json.dumps(store, indent=1, sort_keys=True), encoding="utf-8")
    print(f"{ok} of {len(todo)} pages confirmed, {dropped} records removed (page shows a different part)", flush=True)


if __name__ == "__main__":
    main(sys.argv[1:])
