"""Read Metals Depot's 6061, 304 and 316 product pages into stock rows.

Usage: python tools/extract_metalsdepot.py OUT.json [DATE] [--stainless] [--cache DIR]

Without --stainless it reads the 6061 pages; with it, the 304 and 316 pages.
Stainless rows keep the grade as the item states it ("304", "304/304L",
"316L") in "temper", and the finish or process ("2B Mill Finish", "Seamless")
in "variant". Gauge sheets use the decimal thickness printed beside the gauge.

Fetches each page in PAGES (plain HTML, one request at a time with a pause),
or reads DIR/md.<page>.html when --cache is given and the file exists. Each
item row on a page gives a stock number, a size and a product type such as
"6061-T6511 Aluminum Round". Only 6061 items are kept. The page's own
"SPECIFICATIONS:" line (for example "6061-T6, 6061-T6511; ASTM B221;
AMS-QQ-A-200/8") is kept with every item from that page: it describes the
page, not the single item.

Temper comes from the item's product type only. Some round tubes say just
"6061 Aluminum Round Tube"; their temper stays unknown (null) even though the
page's specification line mentions 6061-T6.
"""
import datetime as dt
import html
import json
import pathlib
import re
import sys
import time
import urllib.request

BASE = "https://www.metalsdepot.com/aluminum-products/"
PAGES = [
    "6061-aluminum-sheet-plate", "aluminum-flat-bar", "aluminum-square-bar", "aluminum-round-bar",
    "aluminum-round-tube", "aluminum-square-tube", "aluminum-rectangle-tube", "aluminum-pipe",
    "aluminum-angle-6061", "aluminum-channel-6061", "aluminum-beams",
]
SS_BASE = "https://www.metalsdepot.com/stainless-steel-products/"
SS_PAGES = [
    "stainless-steel-sheet-plate", "stainless-plate-304", "stainless-sheet-316", "stainless-steel-flat",
    "stainless-steel-flat-316-", "stainless-steel-square", "stainless-steel-square-316-", "stainless-steel-round",
    "stainless-steel-round-316-", "stainless-steel-round-tube", "stainless-steel-square-tube",
    "stainless-rectangle-tube", "stainless-steel-pipe", "stainless-steel-angle", "stainless-steel-angle-316-",
    "stainless-steel-channel",
]
UA = "link-checker/1.0 (automated; low rate)"
ITEM = re.compile(
    r'mobile-style-number">\s*<strong>([^<]+)</strong>\s*</span>\s*'
    r'<span class="product-table-product-name[^"]*"><strong>([^<]*)</strong>\s*<br>([^<]*)</span>')
SPEC = re.compile(r"SPECIFICATIONS:</strong></h\d>\s*<span[^>]*>([^<]*)")

# Product type -> form. Order matters: "Square Tube" before "Square".
FORMS = [
    (r"Sheet|Plate", "sheet-plate"), (r"Flat", "flat-bar"), (r"Square Tube", "square-tube"),
    (r"Square", "square-bar"), (r"Rectangle Tube", "rect-tube"), (r"Round Tube", "round-tube"),
    (r"Round", "round-bar"), (r"Angle", "angle"), (r"Channel", "channel"), (r"Beam", "beam"), (r"Pipe", "pipe"),
]


def inches(s):
    s = s.strip()
    m = re.fullmatch(r"(?:(\d+)[- ])?(\d+)/(\d+)", s)
    if m:
        return round(int(m.group(1) or 0) + int(m.group(2)) / int(m.group(3)), 4)
    m = re.fullmatch(r"\d*\.\d+|\d+", s)
    return round(float(s), 4) if m else None


def numbers(size):
    """'1-1/2" x 3/4" x 1/8" wall' -> [1.5, 0.75, 0.125]."""
    out = []
    for part in re.split(r"\s*[xX]\s*", re.sub(r"\(.*?\)", "", size)):
        m = re.search(r'((?:\d+[- ])?\d+/\d+|\d*\.\d+|\d+)\s*(?:"|inch)', part)
        out.append(inches(m.group(1)) if m else None)
    return out


def dims(form, size):
    n = numbers(size)
    pick = lambda *keys: dict(zip(keys, n))  # noqa: E731
    if form == "sheet-plate":
        return pick("thickness")
    if form == "flat-bar":
        return pick("thickness", "width")
    if form == "square-bar":
        return pick("width")
    if form == "round-bar":
        return pick("diameter")
    if form == "round-tube":
        return pick("od", "wall")
    if form in ("square-tube", "rect-tube"):
        return pick("width", "height", "wall")
    if form == "angle":
        return pick("leg1", "leg2", "thickness")
    if form in ("channel", "beam"):
        return pick("depth", "width", "web")
    if form == "pipe":
        m = re.match(r'([\d\-/ ]+)"\s*SCH\s*(\d+)', size)
        od = re.search(r'([\d.]+)"\s*OD', size)
        w = re.search(r'X\s*([\d.]+)\s*"?\s*(?:W\b|wall)', size, re.I)
        return {"nps": m.group(1).strip() if m else None, "schedule": m.group(2) if m else None,
                "od": float(od.group(1)) if od else None, "wall": float(w.group(1)) if w else None}
    return {}


def variant(form, typ, size):
    """What tells two same-size items apart: the series for channels and beams
    ("AA", "AS", "Straight Leg", "I beam, AS"), the process for round tube
    ("Drawn Seamless"), or a note in the size ("Radius Outside Corners")."""
    if form == "channel":
        m = re.search(r"\(([^)]+)\)", typ)
        return m.group(1) if m else ""
    if form == "beam":
        m = re.search(r"([IH]) Beam - (.+)$", typ)
        return f"{m.group(1)} beam, {m.group(2)}" if m else ""
    if form == "round-tube":
        m = re.search(r"Round Tube\s*-?\s*(.*)$", typ)
        return m.group(1).strip() if m else ""
    m = re.search(r"\(([A-Za-z][^)]*)\)", size)
    return m.group(1).strip() if m else ""


def stainless(typ, size):
    """(alloy, grade, variant, size with gauges as decimals) or None."""
    m = re.match(r"T?((304|316)L?(?:/(?:304|316)L)?)\b", typ)
    if not m:
        return None
    parts = []
    if "Strip" in typ:
        parts.append("Strip")
    if "Handrail" in typ:
        parts.append("Handrail")
    if "A511" in typ:
        parts.append("Seamless, ASTM A511")
    tail = re.search(r"\s-\s*(.+)$", typ)
    if tail:
        parts.append(tail.group(1).strip().replace("POLISHED", "Polished").replace("MIRROR", "Mirror"))
    leg = re.search(r"\((Straight Leg[^)]*)\)", size)
    if leg:
        parts.append(leg.group(1))
    size = re.sub(r"\d+\s*GA\.?\s*\(\s*(\.\d+)[^)]*\)", r'\1"', size, flags=re.I)
    return m.group(2), m.group(1).replace("/", "-"), ", ".join(parts), size


def page_html(page, cache, base=BASE):
    if cache:
        f = pathlib.Path(cache) / f"md.{page}.html"
        if f.exists():
            return f.read_text(encoding="utf-8", errors="replace")
    req = urllib.request.Request(base + page, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=40) as r:
        text = r.read().decode("utf-8", "replace")
    if cache:
        (pathlib.Path(cache) / f"md.{page}.html").write_text(text, encoding="utf-8")
    time.sleep(3)
    return text


def main(argv):
    cache = None
    if "--cache" in argv:
        i = argv.index("--cache")
        cache = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    ss = "--stainless" in argv
    argv = [a for a in argv if a != "--stainless"]
    base = SS_BASE if ss else BASE
    out = argv[0]
    date = argv[1] if len(argv) > 1 else dt.date.today().isoformat()
    rows, seen, bad = [], set(), []
    for page in SS_PAGES if ss else PAGES:
        text = page_html(page, cache, base)
        specs = sorted({re.sub(r"\s+", " ", s).strip() for s in SPEC.findall(text)})
        for sku, size, typ in ITEM.findall(text):
            sku, size, typ = sku.strip(), html.unescape(size).strip(), html.unescape(typ).strip()
            if ss:
                g = stainless(typ, size)
            else:
                m = re.match(r"(\d{4})-?(T\d+|O)?\b", typ.replace("6061T6", "6061-T6"))
                g = ("6061", m.group(2), None, size) if m and m.group(1) == "6061" else None
            if not g or sku in seen:
                continue
            seen.add(sku)
            form = next((f for rx, f in FORMS if re.search(rx, typ)), None)
            d = dims(form, g[3])
            if not form or not d or any(v is None for v in d.values()):
                bad.append((sku, typ, size))
                continue
            rows.append({"vendor": "metalsdepot", "sku": sku, "url": base + page, "alloy": g[0],
                         "temper": g[1], "form": form, "variant": g[2] if ss else variant(form, typ, size),
                         "type": typ, "size": size, "dims": d,
                         "specs": specs, "checked": date})
    pathlib.Path(out).write_text(json.dumps(rows, indent=1), encoding="utf-8")
    print(len(rows), "stainless items;" if ss else "6061 items;", len(bad), "skipped (size not read)")
    for b in bad:
        print("  skipped", *b)


if __name__ == "__main__":
    main(sys.argv[1:])
