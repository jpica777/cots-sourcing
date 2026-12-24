"""Confirm listings from a vendor's own product sitemap.

Usage: python tools/match_sitemap.py VENDOR_ID SITEMAP_DIR [DATE] [--slug]

SITEMAP_DIR holds the store's product sitemap XML files, fetched politely
(see README). This needs one request per sitemap file instead of one per part.

Default (Shopify) mode: a part counts as listed when a /products/ handle is the
part number itself or starts with "<part number>-", e.g.
/products/nas1352c3-8-socket-head-cap-screw for NAS1352C3-8.

--slug mode (BigCommerce and similar stores): the last path segment of each
product URL, without .html, must contain the part number as a whole
dash-separated run: at the start or after "-", and at the end or before "-".
So military-standard-ms24693c295-screw matches MS24693C295, but
an960-416l does not match AN960-4 or AN960-416.

Part numbers are compared as written, dashes included. A store that spells a
number without its dashes is not matched; no alternate spellings are guessed.

--new-only: leave existing records untouched (a page-confirmed record is never
turned back into a sitemap match); only part numbers with no record are added.

--exact mode (Aircraft Spruce, one page per part number): the last path segment,
without .php, must be the part number and nothing else.

--pns FILE: check the part numbers in FILE (from tools/list_pns.mjs) instead of
only McMaster's listings. Each may have several spellings the site itself reads
as the same part. With this option a URL is skipped when another number follows
the part number (ms27039-1-07-2), because it may name a different part. A slash
counts as a dash, as in store URLs (M39012/16-0101 is m39012-16-0101).

Addresses in tools/wrong_links.txt open a different part and are skipped.

Parts with no match get no record (not "not listed"): the store may spell the
URL differently, so absence is not evidence.
"""
import datetime as dt
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def load_urls(src):
    urls = []
    for f in sorted(pathlib.Path(src).glob("*.xml")):
        urls += re.findall(r"<loc>(https://[^<]+)</loc>", f.read_text(encoding="utf-8", errors="replace"))
    wrong = set((ROOT / "tools/wrong_links.txt").read_text(encoding="utf-8").split("\n"))
    return [u for u in urls if u not in wrong]


def shopify_keys(urls):
    keys = {}
    for u in urls:
        if "/products/" in u:
            keys.setdefault(u.rsplit("/products/", 1)[1].lower().strip("/"), u)
    return keys


def slug_keys(urls):
    keys = {}
    for u in urls:
        seg = u.split("?", 1)[0].rstrip("/").rsplit("/", 1)[-1].lower()
        seg = re.sub(r"\.(html?|php)$", "", seg)
        if seg:
            keys.setdefault(seg, u)
    return keys


def find(pn, keys, slug):
    want = re.sub(r"[^a-z0-9-]", "", pn.lower())
    if slug:
        pat = re.compile(r"(?:^|-)" + re.escape(want) + r"(?:-|$)")
        return sorted(k for k in keys if pat.search(k))
    return sorted(k for k in keys if k == want or k.startswith(want + "-"))


def find_all(items, keys, slug, exact=False):
    """{pn: slug} for many part numbers in one pass over the URLs."""
    want = {}
    for it in items:
        for sp in it["spellings"]:
            want.setdefault(re.sub(r"[^a-z0-9-]", "", sp.lower().replace("/", "-")), it["pn"])
    out = {}
    for k in sorted(keys):
        seg = k.split("-")
        for i in range(len(seg) if slug else 1):
            for j in [len(seg)] if exact else range(min(len(seg), i + 4), i, -1):  # longest first
                pn = want.get("-".join(seg[i:j]))
                if pn:
                    if j == len(seg) or not re.match(r"\d", seg[j]):
                        out.setdefault(pn, k)
                    break
    return out


def main(argv):
    exact = "--exact" in argv
    slug = "--slug" in argv
    new_only = "--new-only" in argv
    pn_file = None
    if "--pns" in argv:
        i = argv.index("--pns")
        pn_file = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    args = [a for a in argv if not a.startswith("--")]
    vendor, src = args[0], args[1]
    date = args[2] if len(args) > 2 else dt.date.today().isoformat()
    urls = load_urls(src)
    keys = slug_keys(urls) if slug or exact else shopify_keys(urls)
    print(len(keys), "product URLs")

    listings = json.loads((ROOT / "data/listings.json").read_text(encoding="utf-8"))
    pns = sorted({r["pn"] for rows in listings.values() for r in rows})
    found = None
    if pn_file:
        items = json.loads(pathlib.Path(pn_file).read_text(encoding="utf-8"))
        pns = [it["pn"] for it in items]
        found = find_all(items, keys, slug, exact)
    out_path = ROOT / "data/verified" / f"{vendor}.json"
    store = json.loads(out_path.read_text(encoding="utf-8")) if out_path.exists() else {}
    hits = 0
    for pn in pns:
        match = ([found[pn]] if pn in found else []) if found is not None else find(pn, keys, slug)
        if not match:
            continue
        key = re.sub(r"[^A-Z0-9]", "", pn.upper())
        if new_only and key in store:
            continue
        hits += 1
        store[key] = {"pn": pn, "listed": True, "url": keys[match[0]], "status": 200,
                      "title": "Listed in the store's product sitemap", "checked": date, "method": "sitemap"}
    out_path.write_text(json.dumps(store, indent=1, sort_keys=True), encoding="utf-8")
    print(f"{hits} of {len(pns)} part numbers {'added' if new_only else 'found'}")


if __name__ == "__main__":
    main(sys.argv[1:])
