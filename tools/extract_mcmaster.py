"""Extract table rows from McMaster-Carr spec pages saved as rendered text.

Usage: python tools/extract_mcmaster.py RENDERED_DIR[,DIR2...] OUT.json

Input is the visible text of a rendered page (see tools/render_pages.py). Each
product row is a tab-separated line holding a McMaster catalog number (e.g.
92200A052) and a "Mil. Spec." cell listing the spec part numbers it meets.
Only facts are kept: the spec part numbers, the McMaster number, the row's
cells and the headings above it. Raw pages are not stored in the repo.
"""
import json
import pathlib
import re
import sys

MATERIAL = re.compile(r"(Steel|Aluminum|Brass|Bronze|Copper|Nickel|Titanium|A286)\b")
THREAD = re.compile(r'^(No\. \d+|\d+-\d+|\d+/\d+"-\d+|\d+"-\d+|\d+ \d+/\d+"-\d+)$')
MCM = re.compile(r"^\d{4,5}[AKNT]\d{2,4}$")
SPEC_PN = re.compile(r"\b(?:(?:NAS|AN|MS|NASM)\d{1,6}[A-Z0-9-]*|M\d{5}/\d[A-Z0-9-]*|MIL-[PR]-\d{5})\b")
NOISE = {"", "Pkg.", "Qty.", "Each", "Lg.", "Dia.", "Ht.", "Thk.", "ID", "OD", "Head", "Thread", "Size", "Spacing",
         "Mil.", "Spec.", "Certificate Type", "Small Pack", "Large Pack", "Wd.", "Flange", "Threading"}


def rows_from(text, page):
    out, context, heading, size = [], [], None, None
    for line in text.splitlines():
        if line.startswith("=====SNAPSHOT"):
            # A new snapshot starts mid-page: headings above it are unknown.
            context, heading, size = [], None, None
            continue
        if "\t" not in line:
            s = line.strip()
            if s and s not in NOISE and len(s) < 90:
                context.append(s)
                context = context[-6:]
                # Headings stay in force until the next one: material groups
                # ("18-8 Stainless Steel") and size groups ("10-32").
                if MATERIAL.search(s) and len(s) < 70:
                    heading = s
                if THREAD.match(s):
                    size = s
            continue
        cells = [c.strip() for c in line.split("\t")]
        mcm = next((c for c in cells if MCM.match(c)), None)
        if not mcm:
            continue
        spec_cell = max((c for c in cells if SPEC_PN.search(c)), key=len, default="")  # rivets repeat the bare standard as a head style
        out.append({
            "page": page,
            "mcmaster": mcm,
            "specs": SPEC_PN.findall(spec_cell.replace(" ", "")) if spec_cell else [],
            "specText": spec_cell,
            "cells": [c for c in cells if c],
            "context": list(context),
            "heading": heading,
            "sizeHeading": size,
        })
    return out


def main(src, dst):
    rows = []
    files = [f for d in src.split(",") for f in sorted(pathlib.Path(d).glob("https_www_mcmaster_com_*.txt"))]
    for f in files:
        page = "https://www.mcmaster.com/" + f.stem.replace("https_www_mcmaster_com_", "").strip("_").replace("_", "-") + "/"
        rows += rows_from(f.read_text(encoding="utf-8"), page)
    pathlib.Path(dst).write_text(json.dumps(rows, indent=1), encoding="utf-8")
    print(len(rows), "rows")


if __name__ == "__main__":
    main(*sys.argv[1:3])
