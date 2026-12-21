"""Offline browser smoke test for the Connectors tab and the added screw standards:
python tests/smoke_connectors.py [URL]   (needs Playwright; desktop + mobile)
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = sys.argv[1] if len(sys.argv) > 1 else (ROOT / "index.html").as_uri()
fails, errors = [], []


def check(name, cond):
    print(("PASS " if cond else "FAIL ") + name)
    if not cond:
        fails.append(name)


# part number -> text expected in the summary
SCREWS = {
    "MS51957-45": '8-32 × 1/2"',
    "MS51958-63": "10-32",
    "MS35206-230": "Cadmium-Plated Steel",
    "MS90725-60": 'Hex head cap screw, 3/8"-16 × 1"',
}

with sync_playwright() as p:
    b = p.chromium.launch()
    (ROOT / ".shots").mkdir(exist_ok=True)
    for label, vp in [("desktop", {"width": 1280, "height": 900}), ("mobile", {"width": 390, "height": 844})]:
        pg = b.new_page(viewport=vp)
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        pg.goto(URL)
        check(f"{label}: default still NAS1352C3-8", pg.text_content("#pn") == "NAS1352C3-8")
        check(f"{label}: fastener list has no connectors", pg.locator("#std option", has_text="M39012").count() == 0)

        for pn, expect in SCREWS.items():
            pg.fill("#decode", pn); pg.click("#decode-btn")
            check(f"{label}: decode {pn}", pg.text_content("#pn") == pn)
            check(f"{label}: {pn} summary has {expect}", expect in pg.text_content("#summary"))
            check(f"{label}: {pn} McMaster listed", pg.locator("#links .link.checked", has_text="McMaster-Carr").count() >= 1)

        # Connectors tab
        pg.click("#tab-connectors")
        check(f"{label}: connectors tab selected", pg.get_attribute("#tab-connectors", "aria-selected") == "true")
        check(f"{label}: connector default", pg.text_content("#pn") == "M39012/55-3006")
        check(f"{label}: connector hash", pg.evaluate("decodeURIComponent(location.hash)") == "#M39012/55-3006")
        check(f"{label}: only connector standards", pg.locator("#std option").count() == 4)
        check(f"{label}: slash sheet verified", "Plug, pin contact, cable mount" in pg.text_content("#breakdown"))
        check(f"{label}: dash digits flagged", "dash digits are not decoded" in pg.text_content("#warn"))
        check(f"{label}: no fastener vendors", pg.locator("#links li", has_text="Military Fasteners").count() == 0)
        check(f"{label}: web search present", pg.locator("#links .link.web").count() == 1)

        pg.fill("#seg-dash", "26"); pg.press("#seg-dash", "Enter"); pg.locator("#seg-dash").blur()
        check(f"{label}: typed dash", pg.text_content("#pn") == "M39012/55-3026")
        pg.select_option("#seg-repl", "B"); pg.select_option("#seg-shell", "4")
        check(f"{label}: B and gold shell", pg.text_content("#pn") == "M39012/55B4026")
        check(f"{label}: gold shell summary", "gold plated copper beryllium" in pg.text_content("#summary"))

        pg.fill("#decode", "M39012/93-3001"); pg.click("#decode-btn")
        check(f"{label}: decode PCB receptacle", pg.text_content("#pn") == "M39012/93-3001" and "PC board" in pg.text_content("#summary"))
        pg.fill("#decode", "M39012/70-3001"); pg.click("#decode-btn")
        check(f"{label}: unknown slash refused", "Could not read" in pg.text_content("#decode-msg"))

        # tabs keep their own standard
        pg.click("#tab-fasteners")
        check(f"{label}: back to fasteners", pg.get_attribute("#tab-fasteners", "aria-selected") == "true" and not pg.text_content("#pn").startswith("M39012"))
        pg.click("#tab-connectors")
        check(f"{label}: connector kept", pg.text_content("#pn") == "M39012/93-3001")

        # N, BNC and TNC from the slash sheets
        def dec(pn):
            pg.fill("#decode", pn); pg.click("#decode-btn")
        bd = lambda: pg.text_content("#breakdown")
        dec("M39012/16-0101")
        check(f"{label}: BNC decoded", pg.text_content("#pn") == "M39012/16-0101" and pg.input_value("#std") == "m39012-bnc")
        check(f"{label}: BNC dash from table I", "M17/60-RG142" in bd() and "UG-88/U" in bd() and pg.locator("#breakdown tr:last-child .badge.verified").count() == 1)
        check(f"{label}: BNC summary", "BNC plug, pin contact, cabled, silver plated brass body, category A" in pg.text_content("#summary"))
        check(f"{label}: BNC listed in sheet", "sheet lists this number" in pg.text_content("#warn") and pg.locator("#src-s16").count() == 1)
        pg.select_option("#seg-shell", "3")
        check(f"{label}: BNC plating warning", "allows only silver (0) or nickel (7)" in pg.text_content("#warn"))
        dec("M39012/16-0001")
        check(f"{label}: superseded points to preferred", "superseded" in pg.text_content("#warn") and "M39012/16-0101" in bd())
        dec("M39012/16-0999")
        check(f"{label}: absent from table", pg.locator("#breakdown .badge.absent").count() == 1)
        dec("M39012/1-0005")
        check(f"{label}: N without leading zero", pg.text_content("#pn") == "M39012/01-0005" and "UG-21/U" in bd())
        dec("M39012/26-0101")
        check(f"{label}: TNC not decoded", pg.input_value("#std") == "m39012-tnc" and "have not read the /26 sheet" in pg.text_content("#warn"))

        # deep link opens the right tab
        pg.goto(URL + "#M39012/57-3010"); pg.reload()
        check(f"{label}: deep link tab", pg.get_attribute("#tab-connectors", "aria-selected") == "true" and pg.text_content("#pn") == "M39012/57-3010")
        check(f"{label}: no horizontal overflow", not pg.evaluate("document.documentElement.scrollWidth > window.innerWidth"))
        pg.screenshot(path=str(ROOT / f".shots/{label}-connectors.png"), full_page=True)
    b.close()

check("no console errors", not errors)
if errors:
    print(errors)
sys.exit(1 if fails else 0)
