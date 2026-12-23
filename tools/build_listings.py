"""Build data/listings.json + data/listings.js from extracted McMaster rows.

Usage: python tools/build_listings.py ROWS.json ACCESSED_DATE [--merge] [--only=ID,ID]

With --merge, standards that have no rows in ROWS.json keep their current
listings from data/listings.json, so one new page can be added without
re-rendering every page. Rows often name a second standard (MS16997 rows also
print NAS1352 numbers); --only=ms16997 stops them replacing its listings.

ROWS.json comes from tools/extract_mcmaster.py. Each standard below says which
spec part numbers belong to it, how to spell them canonically, and which row
cells and headings become attributes. A row is kept only when its own
"Mil. Spec." cell names the part number, so every listing is a fact the source
states, not an inference.
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
THREAD = re.compile(r'^(No\. \d+|\d+-\d+|\d+/\d+"-\d+|\d+"-\d+|\d+ \d+/\d+"-\d+)$')
SIZE = re.compile(r'^(No\. \d+|\d+/\d+"|\d+"|\d+ \d+/\d+")$')
LEN = re.compile(r'^(\d+/\d+"|\d+"|\d+ \d+/\d+")$')
MATERIAL = re.compile(r"(Steel|Aluminum|Brass|A286)\b")


def material(r):
    return r.get("heading")


def last(ctx, pat):
    return next((c for c in reversed(ctx) if pat.match(c)), None)


def first_cell(cells, pat):
    return next((c for c in cells if pat.match(c)), None)


def nodash_before_letter(prefix):
    return lambda pn: re.sub("^" + prefix + r"-(?=[A-Z])", prefix, pn)


STANDARDS = {
    "nas1352": dict(match=r"^NAS1352", canon=lambda pn: pn, also=r"^MS16995",
                    attrs=lambda r: {"material": material(r)}),
    "nas1351": dict(match=r"^NAS1351", canon=lambda pn: pn, also=r"^MS16996",
                    attrs=lambda r: {"material": material(r)}),
    "ms21042": dict(match=r"^MS21042", canon=nodash_before_letter("MS21042"),
                    attrs=lambda r: {"material": material(r), "thread": first_cell(r["cells"], THREAD)}),
    "ms21044": dict(match=r"^MS21044", canon=nodash_before_letter("MS21044"), also=r"^MS17830",
                    attrs=lambda r: {"material": material(r), "thread": first_cell(r["cells"], THREAD)}),
    "an960": dict(match=r"^AN960", canon=nodash_before_letter("AN960"), also=r"^NAS1149",
                  require=["size", "thickness"], attrs=lambda r: washer(r)),
    "nas1149": dict(match=r"^NAS1149", canon=lambda pn: pn, also=r"^AN960", require=["size", "thickness"],
                    attrs=lambda r: washer(r)),
    "ms24693": dict(match=r"^MS24693", canon=nodash_before_letter("MS24693"), require=["thread", "length"],
                    attrs=lambda r: {"material": material(r),
                                     "thread": r.get("sizeHeading"),
                                     "length": first_cell(r["cells"], LEN)}),
    "an-bolt": dict(match=r"^AN[3-8]H?-\d+A?$", canon=lambda pn: pn,
                    attrs=lambda r: {"material": material(r), "thread": r.get("sizeHeading")}),
    "ms35338": dict(match=r"^MS35338", canon=lambda pn: pn, require=["size"],
                    attrs=lambda r: washer(r)),
    # Pan head and hex cap screws: thread from the size heading, length from the row.
    "ms51957": dict(match=r"^MS51957", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms51958": dict(match=r"^MS51958", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms35206": dict(match=r"^MS35206", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms51959": dict(match=r"^MS51959", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms35190": dict(match=r"^MS35190", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms24667": dict(match=r"^MS24667", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms24671": dict(match=r"^MS24671", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms16997": dict(match=r"^MS16997", canon=lambda pn: pn, also=r"^NAS1352", require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms16998": dict(match=r"^MS16998", canon=lambda pn: pn, also=r"^NAS1351", require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms35307": dict(match=r"^MS35307", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms35308": dict(match=r"^MS35308", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms90726": dict(match=r"^MS90726", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms90728": dict(match=r"^MS90728", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms51021": dict(match=r"^MS51021", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    # Plain and lock nuts: thread, width and height are the row's own first cells.
    "ms51023": dict(match=r"^MS51023", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms51963": dict(match=r"^MS51963", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms51964": dict(match=r"^MS51964", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
    "ms21045": dict(match=r"^MS21045", canon=lambda pn: pn, require=["thread"], attrs=lambda r: nut(r)),
    # Spring pins: '1/16" Diameter' is a heading above the rows.
    "ms16562": dict(match=r"^MS16562", canon=lambda pn: pn, require=["size", "length"], attrs=lambda r: pin(r)),
    "ms16555": dict(match=r"^MS16555", canon=lambda pn: pn, require=["size", "length"], attrs=lambda r: dowel(r)),
    # These rows name the standard with no dash number; size and material give it (see nodash below).
    "ms16624": dict(match=r"^MS16624$", canon=lambda pn: pn, require=["size", "groove"], attrs=lambda r: ring(r), nodash=lambda a: ring_pn(a)),
    "ms20995": dict(match=r"^MS20995$", canon=lambda pn: pn, require=["size"], attrs=lambda r: wire(r), nodash=lambda a: wire_pn(a)),
    "m83248-1": dict(match=r"^MIL-R-83248$", canon=lambda pn: pn, require=["size"], attrs=lambda r: oring(r, "Durometer 75A", "Fluorocarbon (Viton), 75 durometer"), nodash=lambda a: "M83248/1" + a["size"][:4]),
    "m83461": dict(match=r"^MIL-P-83461$", canon=lambda pn: pn, require=["size"], attrs=lambda r: oring(r, "Durometer 70A", "Hydraulic-fluid rubber (MIL-P-83461)"), nodash=lambda a: "M83461/1" + a["size"][:4]),
    "m25988": dict(match=r"^MIL-R-25988$", canon=lambda pn: pn, require=["size"], attrs=lambda r: oring(r, "Durometer 70A", "Fluorosilicone, 70 durometer"), nodash=lambda a: "M25988/1" + a["size"][:4]),
    # Coded numbers: the row's number says it all.
    "ms20392": dict(match=r"^MS20392", canon=lambda pn: pn, attrs=lambda r: pin(r)),
    "ms20470": dict(match=r"^MS20470[A-Z]", canon=lambda pn: pn, attrs=lambda r: rivet(r, 1)),
    "ms20426": dict(match=r"^MS20426[A-Z]", canon=lambda pn: pn, attrs=lambda r: rivet(r, 2)),
    "ms35649": dict(match=r"^MS35649", canon=lambda pn: pn, also=r"^AN341", require=["thread"], attrs=lambda r: nut(r)),
    "ms35650": dict(match=r"^MS35650", canon=lambda pn: pn, also=r"^AN345", require=["thread"], attrs=lambda r: nut(r)),
    "ms51967": dict(match=r"^MS51967", canon=lambda pn: pn, require=["thread", "grade"], attrs=lambda r: nut(r)),
    "ms51968": dict(match=r"^MS51968", canon=lambda pn: pn, require=["thread", "grade"], attrs=lambda r: nut(r)),
    "ms21083": dict(match=r"^MS21083", canon=nodash_before_letter("MS21083"), require=["thread"], attrs=lambda r: nut(r)),
    "ms15795": dict(match=r"^MS15795", canon=lambda pn: pn, require=["size", "thickness"], attrs=lambda r: washer(r)),
    "ms35333": dict(match=r"^MS35333", canon=lambda pn: pn, require=["size", "thickness"], attrs=lambda r: washer(r)),
    "ms35335": dict(match=r"^MS35335", canon=lambda pn: pn, require=["size", "thickness"], attrs=lambda r: washer(r)),
    "ms27183": dict(match=r"^MS27183", canon=lambda pn: pn, require=["size", "thickness"], attrs=lambda r: washer(r)),
    "ms90725": dict(match=r"^MS90725", canon=lambda pn: pn, require=["thread", "length"], attrs=lambda r: screw(r)),
}


def screw(r):
    return {"material": material(r), "thread": r.get("sizeHeading"), "length": first_cell(r["cells"], LEN)}


def nut(r):
    c = r["cells"]
    i = next((i for i, x in enumerate(c) if THREAD.match(x)), None)
    dims = [x for x in c[i + 1:i + 3] if LEN.match(x)] if i is not None else []
    return {"material": material(r), "thread": c[i] if i is not None else None,
            "grade": next((x for x in c if re.fullmatch(r"SAE Grade \d", x)), None),
            "width": dims[0] if len(dims) == 2 else None, "height": dims[1] if len(dims) == 2 else None}


def pin(r):
    size = last(r["context"], re.compile(r'^\S+" Diameter$'))
    return {"material": material(r), "size": size and size.replace(" Diameter", ""), "length": first_cell(r["cells"], LEN),
            "range": next((x for x in r["cells"] if re.fullmatch(r'[\d.]+" to [\d.]+"', x)), None)}


MATERIAL_CELL = re.compile(r".*(Steel|Aluminum|Titanium)$")


def dowel(r):
    a = pin(r)
    a["material"] = a["material"] and a["material"].replace("High-Strength Machinable ", "")
    del a["range"]  # the tolerance over nominal, the same on every row
    return a


def rivet(r, i):
    """i: the cell with the length as the sheet measures it (max. grip comes first)."""
    return {"material": first_cell(r["cells"], MATERIAL_CELL), "size": pin(r)["size"], "length": in3(r["cells"][i])}


def in3(cell):
    return f'{float(cell.rstrip(chr(34))):.3f}"'


def ring(r):
    """Cells: shaft, groove diameter, groove width, ring ID, thickness, ..."""
    c = r["cells"]
    if not SIZE.match(c[0]) or not all(re.fullmatch(r'\d*\.\d+"|\d+"', x) for x in c[1:5]):
        return {}
    return {"material": material(r), "size": c[0], "thickness": in3(c[4]), "groove": f"{in3(c[1])} dia. × {in3(c[2])} wide"}


def oring(r, hardness, label):
    """Cells: dash size, nominal ID and OD, actual ID and OD, hardness, ... Other rows on
    these pages (sheet, cord, tubing) have no dash size and are skipped."""
    c = r["cells"]
    if not re.fullmatch(r"\d{3}", c[0]) or not c[5].startswith(hardness):
        return {}
    i, o = (float(x.rstrip('"')) for x in c[3:5])
    return {"material": label, "width": f'{(o - i) / 2:.3f}"', "size": f"-{c[0]} ({in3(c[3])} ID)"}


def inches(size):
    m = re.fullmatch(r'(?:(\d+) )?(\d+)/(\d+)"|(\d+)"', size)
    return int(m[4]) if m[4] else int(m[1] or 0) + int(m[2]) / int(m[3])


def ring_pn(a):
    """MS16624D: finish series x 1000 + shaft size in hundredths, cut not rounded. The test
    checks each one against the sheet's own size, groove and thickness."""
    series = {"Cadmium-Plated Carbon Steel": 1, "15-7 PH Stainless Steel": 4}.get(a["material"])
    return series and f"MS16624-{series * 1000 + int(inches(a['size']) * 100 + 1e-6)}"


def wire(r):
    d = r["cells"][0]
    if material(r) != "304 Stainless Steel" or not re.fullmatch(r'0\.\d+"', d):
        return {}
    return {"material": "Stainless Steel (302/304)", "size": in3(d)}


def wire_pn(a):
    n = round(float(a["size"][:-1]) * 1000)
    return f"MS20995C{n}" if n in (15, 20, 32, 41, 47, 91) else None


def check_families(rows):
    """A McMaster product family (92245A) is one material. Two headings for one
    family, or a row kept under a heading the extractor missed, stop the build."""
    seen = {}
    for r in rows:
        if material(r):
            seen.setdefault((r["page"], r["mcmaster"]), set()).add(material(r))
    bad = {k: v for k, v in seen.items() if len(v) > 1}
    by_heading = {}
    for (page, sku), v in seen.items():
        by_heading.setdefault((page, min(v)), set()).add(re.match(r"\d+[A-Z]", sku).group(0))
    for (page, h), fam in sorted(by_heading.items()):
        if len(fam) > 1:
            print(f"  look: {page} has families {sorted(fam)} under {h!r}")
    if bad:
        raise SystemExit(f"same catalog number under two material headings: {list(bad.items())[:5]}")


# Rows whose part number contradicts the heading the source prints them under.
# Kept out of the dataset; listed here so the reason is on record.
CONFLICTS = {
    # Printed as NAS1351C4-10 (C = 18-8 everywhere else) inside the A286 group,
    # between NAS1351N4-8 and NAS1351N4-12. Likely a typo for NAS1351N4-10.
    ("NAS1351C4-10", "High-Temperature High-Strength A286 Stainless Steel"),
}


def washer(r):
    c = r["cells"]
    nums = [x for x in c if re.match(r'^\d*\.\d+"', x) or " to " in x]
    return {
        "material": material(r),
        "size": first_cell(c, SIZE),
        "id": nums[0] if len(nums) > 0 else None,
        "od": nums[1] if len(nums) > 1 else None,
        "thickness": nums[2] if len(nums) > 2 else None,
    }


def main(rows_path, accessed, *flags):
    rows = json.loads(pathlib.Path(rows_path).read_text(encoding="utf-8"))
    check_families(rows)
    merge = "--merge" in flags
    only = next((f[7:].split(",") for f in flags if f.startswith("--only=")), [])
    old = json.loads((ROOT / "data/listings.json").read_text(encoding="utf-8")) if merge else {}
    out = {}
    for sid, cfg in STANDARDS.items():
        if merge and sid in old and (sid not in only if only else not any(re.match(cfg["match"], s) for r in rows for s in r["specs"])):
            out[sid] = old[sid]
            print(f"{sid:8} {len(out[sid]):4} rows (kept)")
            continue
        seen, items = set(), []
        for r in rows:
            for spec in r["specs"]:
                if not re.match(cfg["match"], spec) or spec.startswith("NASM"):
                    continue
                pn = cfg["canon"](spec)
                attrs = {k: v for k, v in cfg["attrs"](r).items() if v}
                if any(not attrs.get(k) for k in ["material"] + cfg.get("require", [])):
                    continue  # heading not on screen in this snapshot; another snapshot has it
                if (pn, attrs["material"]) in CONFLICTS:
                    print(f"  skipped conflicting row {pn} under {attrs['material']}")
                    continue
                if cfg.get("nodash"):
                    pn = cfg["nodash"](attrs)
                    if not pn:
                        continue  # a size or material the sheet has no number for
                key = (pn, r["mcmaster"])
                if key in seen:
                    continue
                seen.add(key)
                also = [cfg["canon"](s) if re.match(cfg["match"], s) else s for s in r["specs"]
                        if s != spec and not s.startswith("NASM") and (cfg.get("also") and re.match(cfg["also"], s))]
                items.append({"pn": pn, "mcmaster": r["mcmaster"], "attrs": attrs, "also": also,
                              "source": "mcm", "page": r["page"], "checked": accessed, **({"nodash": spec} if cfg.get("nodash") else {})})
        out[sid] = sorted(items, key=lambda x: (x["pn"], x["mcmaster"]))
        print(f"{sid:8} {len(out[sid]):4} rows")
    (ROOT / "data/listings.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    (ROOT / "data/listings.js").write_text(
        "/* Generated by tools/build_listings.py from McMaster-Carr spec tables. Do not edit. */\n"
        "(function (root) {\n  (root.COTS = root.COTS || {}).listings = " + json.dumps(out) +
        ";\n})(typeof window !== \"undefined\" ? window : globalThis);\n", encoding="utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:])
