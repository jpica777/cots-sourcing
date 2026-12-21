"""Read rendered McMaster-Carr 6061 tables into stock rows.

Usage: python tools/extract_mcmaster_stock.py RENDER_DIR OUT.json [DATE]

RENDER_DIR holds text from tools/render_pages.py for these pages (under
https://www.mcmaster.com/6061-aluminum/):
  multipurpose-6061-aluminum-rods~~/         -> round bar (Dia.)
  multipurpose-6061-aluminum-bars~~/         -> flat or square bar ("X Thick" heading, Wd.)
  multipurpose-6061-aluminum-sheets~~/       -> sheet and plate ("X Thick" heading, Wd., Lg.)
  multipurpose-6061-aluminum-round-tubes~~/  -> round tube (OD, "X Thick Wall" heading)

Every row is one catalog number with its own temper, fabrication and
"Specs. Met" cell, so specs here belong to the item. Lengths are the price
columns that have a price. A bar whose width equals its thickness is a square
bar. Angles, channels and rectangular tubes use two-row headers that this
reader does not handle; the site links to those McMaster pages instead.
"""
import datetime as dt
import json
import pathlib
import re
import sys

CAT = re.compile(r"^\d{4,5}[A-Z]\d{1,4}$")
PAGES = {
    "rods": ("round-bar", "multipurpose-6061-aluminum-rods~~/"),
    "bars": ("flat-bar", "multipurpose-6061-aluminum-bars~~/"),
    "sheets": ("sheet-plate", "multipurpose-6061-aluminum-sheets~~/"),
    "round_tubes": ("round-tube", "multipurpose-6061-aluminum-round-tubes~~/"),
}
BASE = "https://www.mcmaster.com/6061-aluminum/"
HEADING = re.compile(r'^(.+?)"? Thick( Wall)? \((.+) Tolerance\)$')


def inches(s):
    s = s.strip().rstrip('"').strip()
    m = re.fullmatch(r"(?:(\d+) )?(\d+)/(\d+)", s)
    if m:
        return round(int(m.group(1) or 0) + int(m.group(2)) / int(m.group(3)), 4)
    m = re.fullmatch(r"\d*\.\d+|\d+", s)
    return round(float(s), 4) if m else None


def tables(path):
    """Yield (heading, header_names, cells) for each catalog row, once per catalog number."""
    text = pathlib.Path(path).read_text(encoding="utf-8")
    chunks = text.split("=====SNAPSHOT=====")[1:] or [text]
    seen = set()
    for ch in chunks:
        pending, header, heading = [], [], ""
        for ln in ch.split("\n"):
            ln = ln.rstrip("\r")
            cells = [c.strip() for c in ln.split("\t")]
            cat_i = next((i for i, c in enumerate(cells) if CAT.match(c)), None)
            if cat_i is None or len(cells) < 4:
                pending.append(ln)
                continue
            if pending:
                block = "\n" + "\n".join(pending) + "\n"
                if re.search(r"\n\s*\t\s*\n", block):  # a header block: names separated by lone tabs
                    names = [re.sub(r"\s+", " ", p).strip() for p in re.split(r"\n\s*\t\s*\n", block)][1:]
                    heading = ""
                    while names and (names[-1] == "" or HEADING.match(names[-1])):
                        last = names.pop()
                        if HEADING.match(last):
                            heading = last
                    header = names
                else:
                    lines = [p.strip() for p in pending if p.strip()]
                    if lines and HEADING.match(lines[-1]):
                        heading = lines[-1]
                pending = []
            cat = cells[cat_i]
            if cat in seen:
                continue
            seen.add(cat)
            yield heading, header, cells, cat_i


def rows_for(page, path, date):
    form, slug = PAGES[page]
    out = []
    for heading, header, cells, cat_i in tables(path):
        col = dict(zip(header[:cat_i], cells[:cat_i]))
        lengths = [re.sub(r" Long$", "", h) for h, p in zip(header[cat_i + 1:], cells[cat_i + 1:]) if p and p != "—"]
        h = HEADING.match(heading) if heading else None
        temper = col.get("Temper Designation") or None
        spec = col.get("Specs. Met", "")
        fab = col.get("Fabrication", "")
        row = {"vendor": "mcmaster", "sku": cells[cat_i], "url": BASE + slug, "alloy": "6061", "temper": temper,
               "variant": "", "specs": [s.strip() for s in spec.split(",") if s.strip()], "checked": date}
        if form == "round-bar":
            d = {"diameter": inches(col.get("Dia.", ""))}
            row.update(form=form, dims=d, size=col.get("Dia.", "") + " dia.")
        elif form == "flat-bar":
            t, w = inches(h.group(1)) if h else None, inches(col.get("Wd.", ""))
            if t is not None and t == w:
                row.update(form="square-bar", dims={"width": w})
            else:
                row.update(form="flat-bar", dims={"thickness": t, "width": w})
            row["size"] = f'{h.group(1) if h else "?"}" thick x {col.get("Wd.", "")} wide'
        elif form == "sheet-plate":
            row.update(form=form, dims={"thickness": inches(h.group(1)) if h else None},
                       size=f'{h.group(1) if h else "?"}" thick, {col.get("Wd.", "")} x {col.get("Lg.", "")}')
        elif form == "round-tube":
            row.update(form=form, dims={"od": inches(col.get("OD", "")), "wall": inches(h.group(1)) if h else None},
                       size=f'{col.get("OD", "")} OD x {h.group(1) if h else "?"}" wall', variant=fab)
        row["type"] = ", ".join(x for x in (fab, "6061-" + temper if temper else "6061") if x)
        if lengths:
            row["length"] = "lengths " + ", ".join(lengths)
        if h:
            row["note"] = "Thickness tolerance " + h.group(3)
        if any(v is None for v in row["dims"].values()):
            print("  skipped", cells[cat_i], heading, col)
            continue
        out.append(row)
    return out


def main(argv):
    src, out = pathlib.Path(argv[0]), argv[1]
    date = argv[2] if len(argv) > 2 else dt.date.today().isoformat()
    rows = []
    for page in PAGES:
        files = list(src.glob(f"*6061_aluminum_{page}_.txt"))
        if not files:
            print("missing render for", page)
            continue
        got = rows_for(page, files[0], date)
        print(page, len(got), "rows")
        rows += got
    pathlib.Path(out).write_text(json.dumps(rows, indent=1), encoding="utf-8")
    print(len(rows), "rows written")


if __name__ == "__main__":
    main(sys.argv[1:])
