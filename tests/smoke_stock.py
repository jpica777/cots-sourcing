"""Offline browser smoke test for the raw stock view: python tests/smoke_stock.py [URL]

Desktop and mobile. Checks the tab switch, hash links, cascading pickers,
the temper rule, vendor offers and that the fastener view still works.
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


with sync_playwright() as p:
    b = p.chromium.launch()
    (ROOT / ".shots").mkdir(exist_ok=True)
    for label, vp in [("desktop", {"width": 1280, "height": 900}), ("mobile", {"width": 390, "height": 844})]:
        pg = b.new_page(viewport=vp)
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))

        # default page is still fasteners
        pg.goto(URL)
        check(f"{label}: fasteners default", pg.is_visible("#view-fasteners") and not pg.is_visible("#view-stock"))
        check(f"{label}: default PN unchanged", pg.text_content("#pn") == "NAS1352C3-8")

        # tab switch
        pg.click("#tab-stock")
        check(f"{label}: stock view shown", pg.is_visible("#view-stock") and not pg.is_visible("#view-fasteners"))
        check(f"{label}: stock tab selected", pg.get_attribute("#tab-stock", "aria-selected") == "true")
        check(f"{label}: stock hash written", pg.evaluate("location.hash").startswith("#stock/6061/round-bar/"))
        check(f"{label}: forms listed", pg.locator("#st-form option").count() >= 10)

        # a size both vendors list: 1/2" T6511 round bar
        pg.goto(URL + "#stock/6061/round-bar/T6511/-/0.5")
        pg.reload()
        check(f"{label}: hash opens stock", pg.is_visible("#view-stock"))
        check(f"{label}: name", pg.text_content("#st-name") == "6061-T6511 round bar")
        check(f"{label}: summary", '1/2"' in pg.text_content("#st-summary"))
        check(f"{label}: McMaster offer", pg.locator("#st-links .link.checked", has_text="McMaster-Carr 8974K28").count() == 1)
        md = pg.locator("#st-links .link.checked", has_text="Metals Depot R312")
        check(f"{label}: Metals Depot offer", md.count() == 1 and "Listed 2026-12-21" in md.text_content())
        check(f"{label}: T6511 verified", "verified" in pg.locator("#st-breakdown tr").nth(1).text_content())
        check(f"{label}: temper warning", "Tempers are not interchangeable" in pg.text_content("#st-warn"))
        check(f"{label}: IMS form page", pg.locator("#st-links .link.form", has_text="Industrial Metal Supply").count() == 1)
        check(f"{label}: no McMaster form link when listed", pg.locator("#st-links .link.form", has_text="McMaster").count() == 0)
        href = pg.get_attribute("#st-links .link.checked a >> text=McMaster-Carr 8974K28", "href")
        check(f"{label}: McMaster item URL", href == "https://www.mcmaster.com/8974K28/")

        # cascading: changing temper keeps only sizes listed in that temper
        pg.select_option("#st-temper", label="T651")
        opts = pg.eval_on_selector_all("#st-diameter option", "els => els.map(e => e.textContent)")
        check(f"{label}: T651 diameters narrowed ({len(opts)})", 0 < len(opts) < 20)
        check(f"{label}: hash follows picker", "/T651/" in pg.evaluate("location.hash"))

        # many cut sizes collapse into one line
        pg.goto(URL + "#stock/6061/sheet-plate/T6/-/0.063")
        pg.reload()
        mc = pg.locator("#st-links > li", has_text="McMaster-Carr").first
        check(f"{label}: sheet items grouped", "items" in mc.locator("summary").text_content())

        # a form only Metals Depot lists, with a variant picker
        pg.select_option("#st-form", "channel")
        check(f"{label}: channel variant picker", pg.locator("#st-variant").count() == 1)
        check(f"{label}: McMaster form page link", pg.locator("#st-links .link.form", has_text="McMaster-Carr").count() == 1)

        # stainless: picking the material keeps the form; grade replaces temper
        pg.select_option("#st-mat", "304")
        check(f"{label}: 304 selected", pg.text_content("#st-name") == "304 stainless channel" and pg.evaluate("location.hash").startswith("#stock/304/channel/"))
        check(f"{label}: grade picker", pg.locator("label[for=st-temper]").text_content() == "Grade")
        check(f"{label}: no temper wording on stainless", "emper" not in pg.text_content("#view-stock .result"))
        pg.goto(URL + "#stock/316/sheet-plate/316-316L/2B%20Mill%20Finish/0.06")
        pg.reload()
        check(f"{label}: 316 sheet link", pg.text_content("#st-name") == "316 stainless sheet and plate" and pg.locator("#st-links .link.checked", has_text="Metals Depot").count() >= 1)
        check(f"{label}: 316 dual grade", "316/316L" in pg.text_content("#st-breakdown"))
        pg.screenshot(path=str(ROOT / f".shots/{label}-stainless.png"), full_page=True)

        # going back to fasteners restores its hash
        pg.click("#tab-fasteners")
        check(f"{label}: back to fasteners", pg.is_visible("#view-fasteners") and pg.evaluate("location.hash") == "#NAS1352C3-8")

        # a fastener hash still opens fasteners
        pg.goto(URL + "#MS21042L3")
        pg.reload()
        check(f"{label}: fastener hash", pg.is_visible("#view-fasteners") and pg.text_content("#pn") == "MS21042L3")

        pg.goto(URL + "#stock/6061/round-bar/T6511/-/0.5")
        pg.reload()
        check(f"{label}: no horizontal overflow", not pg.evaluate("document.documentElement.scrollWidth > window.innerWidth"))
        pg.screenshot(path=str(ROOT / f".shots/{label}-stock.png"), full_page=True)
    b.close()

check("no console errors", not errors)
if errors:
    print(errors)
sys.exit(1 if fails else 0)
