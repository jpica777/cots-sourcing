"""Browser checks for O-rings, pins, retaining rings, safety wire and rivets, desktop and mobile.

Usage: python tests/smoke_consumables.py [URL]
"""
import pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = sys.argv[1] if len(sys.argv) > 1 else (ROOT / "index.html").as_uri()
fails, errors = [], []


def check(name, cond):
    print(("PASS " if cond else "FAIL ") + name)
    if not cond:
        fails.append(name)


# typed number -> [number shown, text in the summary, a store with a confirmed page, or None]
PARTS = {
    "M83248/1-012": ["M83248/1-012", '0.364" ID', "McMaster-Carr"], "M83248/2-214": ["M83248/2-214", "90 durometer", "SkyGeek"],
    "MS28775-214": ["MS28775-214", '0.984" ID', "SkyGeek"], "M83461/1-214": ["M83461/1-214", '0.139" thick', "SkyGeek"],
    "MS29513-012": ["MS29513-012", "Fuel", "Univair"], "M25988/1-214": ["M25988/1-214", "Fluorosilicone", "SkyGeek"],
    "MS28778-8": ["MS28778-8", '1/2" tube', "SkyGeek"], "MS28774-214": ["MS28774-214", "backup ring", "SkyGeek"],
    "A-A-55801-112A7": ["AA55801-112A7", "class 1A, 70 durometer", None],
    "MS16555-627": ["MS16555-627", '1/8" × 1/2"', "McMaster-Carr"], "MS16556-620": ["MS16556-620", "Oversize", "Military Fasteners"],
    "MS20392-3C17": ["MS20392-3C17", '0.531" effective', "McMaster-Carr"],
    "MS16624-1100": ["MS16624-1100", '1" shaft', "McMaster-Carr"], "MS16625-1100": ["MS16625-1100", '1" bore', "Military Fasteners"],
    "MS16633-4037": ["MS16633-4037", "E-ring", "SkyGeek"], "MS16632-4025": ["MS16632-4025", "Crescent", "SkyGeek"],
    "MS20995-C32": ["MS20995C32", '0.032"', "McMaster-Carr"],
    "MS20470AD4-6": ["MS20470AD4-6", '1/8" × 3/8"', "McMaster-Carr"], "MS20426AD3-3-5": ["MS20426AD3-3-5", '+ 1/32"', None],
}

with sync_playwright() as p:
    b = p.chromium.launch()
    (ROOT / ".shots").mkdir(exist_ok=True)
    for label, vp in [("desktop", {"width": 1280, "height": 900}), ("mobile", {"width": 390, "height": 844})]:
        pg = b.new_page(viewport=vp)
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        pg.goto(URL)

        def decode(pn):
            pg.fill("#decode", pn); pg.click("#decode-btn")
        for typed, (pn, text, store) in PARTS.items():
            decode(typed)
            check(f"{label}: {typed} reads", pg.text_content("#pn") == pn)
            check(f"{label}: {typed} summary", text in pg.text_content("#summary"))
            if store:
                check(f"{label}: {typed} at {store}", pg.locator(".link.checked", has_text=store).count() >= 1)
            check(f"{label}: {typed} cites its sheet", "everyspec.com" in pg.get_attribute("#src-sheet a", "href"))
            check(f"{label}: {typed} fits the page", not pg.evaluate("document.documentElement.scrollWidth > window.innerWidth"))

        # several spool sizes are one finish, so no "does not identify the finish" warning
        decode("MS20995C32")
        check(f"{label}: wire spools are not two finishes", "does not identify the finish" not in pg.text_content("#warn"))
        check(f"{label}: a row with no dash number says so", "not a full part number" in pg.locator(".link.checked", has_text="McMaster-Carr").first.text_content())
        decode("MS28775-120")
        check(f"{label}: static-only size is flagged", "static seals only" in pg.text_content("#warn"))
        decode("MS16625-1118")
        check(f"{label}: second housing size is flagged", '1.181" housing' in pg.text_content("#warn"))

        # pickers: change the cross section, then the size
        decode("M83248/1-112")
        pg.select_option("#seg-width", '0.139"')
        pg.select_option("#seg-size", '-214 (0.984" ID)')
        check(f"{label}: O-ring pickers", pg.text_content("#pn") == "M83248/1-214")
        pg.screenshot(path=str(ROOT / f".shots/{label}-oring.png"), full_page=True)
        decode("MS20470AD4-6")
        pg.select_option("#seg-diameter", "5"); pg.select_option("#seg-length", "8"); pg.select_option("#seg-finish", "A")
        check(f"{label}: rivet pickers", pg.text_content("#pn") == "MS20470AD5-8A")
        pg.screenshot(path=str(ROOT / f".shots/{label}-rivet.png"), full_page=True)
        decode("MS20392-1C33")
        pg.select_option("#seg-length", "101")
        check(f"{label}: clevis length not in the sheet", "not in the sheet" in pg.text_content("#breakdown").lower() and "-7 to -67" in pg.text_content("#warn"))
        pg.fill("#find", "viton o-ring 214"); pg.press("#find", "Enter")
        check(f"{label}: search finds the O-ring", pg.locator("#find-results a", has_text="M83248/1-214").count() == 1)
        pg.goto("about:blank"); pg.goto(URL + "#M83248/1-012")
        check(f"{label}: link with a slash opens", pg.text_content("#pn") == "M83248/1-012")
        pg.close()
    b.close()
check("no console errors", not errors)
print(errors[:3] if errors else "", "\nFAILED: " + ", ".join(fails) if fails else "ALL PASS")
sys.exit(bool(fails))
