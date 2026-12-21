"""Confirm listings from a vendor's own product sitemap (Shopify stores).

Usage: python tools/match_sitemap.py VENDOR_ID SITEMAP_DIR [DATE]

SITEMAP_DIR holds the store's sitemap_products_*.xml files, fetched politely
(see README). A part counts as listed when a product URL's handle is the part
number itself or starts with "<part number>-", e.g.
/products/nas1352c3-8-socket-head-cap-screw for NAS1352C3-8. This needs one
request per sitemap file instead of one per part.

Parts with no matching handle get no record (not "not listed"): the store may
spell the handle differently, so absence is not evidence.
"""
import datetime as dt
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main(vendor, src, date=None):
    date = date or dt.date.today().isoformat()
    urls = []
    for f in sorted(pathlib.Path(src).glob("*.xml")):
        urls += re.findall(r"<loc>(https://[^<]+/products/[^<]+)</loc>", f.read_text(encoding="utf-8", errors="replace"))
    handles = {}
    for u in urls:
        h = u.rsplit("/products/", 1)[1].lower()
        handles.setdefault(h, u)
    print(len(handles), "product handles")

    listings = json.loads((ROOT / "data/listings.json").read_text(encoding="utf-8"))
    pns = sorted({r["pn"] for rows in listings.values() for r in rows})
    out_path = ROOT / "data/verified" / f"{vendor}.json"
    store = json.loads(out_path.read_text(encoding="utf-8")) if out_path.exists() else {}
    hits = 0
    # Shopify handles drop characters other than letters, digits and dashes.
    for pn in pns:
        want = re.sub(r"[^a-z0-9-]", "", pn.lower())
        match = sorted(h for h in handles if h == want or h.startswith(want + "-"))
        if not match:
            continue
        hits += 1
        key = re.sub(r"[^A-Z0-9]", "", pn.upper())
        store[key] = {"pn": pn, "listed": True, "url": handles[match[0]], "status": 200,
                      "title": "Listed in the store's product sitemap", "checked": date, "method": "sitemap"}
    out_path.write_text(json.dumps(store, indent=1, sort_keys=True), encoding="utf-8")
    print(f"{hits} of {len(pns)} listed part numbers found")


if __name__ == "__main__":
    main(*sys.argv[1:4])
