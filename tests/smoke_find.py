"""Browser checks for the search box and the Parts list tab, desktop and mobile.

Usage: python tests/smoke_find.py [URL]
"""
import csv, io, pathlib, sys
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
        pg.goto(URL)

        def shows(pn):  # following a link updates the page a moment later
            try:
                pg.wait_for_function("t => document.getElementById('pn').textContent.startsWith(t)", arg=pn, timeout=3000)
                return True
            except Exception:
                return False

        def find(q):
            pg.fill("#find", q); pg.press("#find", "Enter")
        hits = pg.locator("#find-results li")

        find("10-32 x 1/2 stainless socket head")
        check(f"{label}: search finds NAS1351C3-8", pg.locator("#find-results a", has_text="NAS1351C3-8").count() == 1)
        check(f"{label}: search names stores", "McMaster-Carr" in hits.first.text_content())
        pg.screenshot(path=str(ROOT / f".shots/{label}-find.png"), full_page=False)
        pg.locator("#find-results a", has_text="NAS1351C3-8").click()
        check(f"{label}: result opens the part", shows("NAS1351C3-8"))
        find("tnc plug rg-142")
        pg.locator("#find-results a").first.click()
        check(f"{label}: connector result switches tab", shows("M39012/26") and pg.get_attribute("#tab-connectors", "aria-selected") == "true")
        find("MS21044D4")
        check(f"{label}: a part number goes straight there", shows("MS21044D4") and hits.count() == 0)
        find("10-32 x 1/2 purple socket")
        check(f"{label}: unused words are named", "Not used: purple" in pg.text_content("#find-msg"))
        find("<img src=x onerror=alert(1)>")
        check(f"{label}: markup is shown as text", pg.locator("#find-msg img, #find-results img").count() == 0)

        pg.click("#tab-list")
        check(f"{label}: list tab", pg.locator("#view-list").is_visible() and pg.locator("#view-fasteners").is_hidden() and "#list" in pg.url)
        pg.fill("#list-in", "MS51957-45, 100\n25 NAS1352C3-8\nM39012/26-0101\nMS24694-S1\n=1+1 nonsense")
        pg.click("#list-btn")
        rows = pg.locator("#list-rows tr")
        check(f"{label}: five rows", rows.count() == 5)
        check(f"{label}: quantity and stores", rows.nth(0).locator("td").nth(0).text_content() == "100" and rows.nth(0).locator("td").nth(3).locator("a").count() >= 1)
        check(f"{label}: unread line kept", "Not a part number we cover" in rows.nth(4).text_content())
        check(f"{label}: counts", "5 lines" in pg.text_content("#list-msg") and "1 not read" in pg.text_content("#list-msg"))
        data = list(csv.reader(io.StringIO(pg.evaluate("COTS.listView.csv()"))))
        check(f"{label}: CSV", len(data) == 6 and data[1][1] == "MS51957-45" and data[1][4].startswith("https://"))
        check(f"{label}: CSV does not carry formulas", data[5][1] == "'=1+1 nonsense")
        with pg.expect_download() as d:
            pg.click("#list-csv")
        check(f"{label}: CSV download name", d.value.suggested_filename == "parts-list.csv")
        check(f"{label}: list fits the page", not pg.evaluate("document.documentElement.scrollWidth > window.innerWidth"))
        pg.screenshot(path=str(ROOT / f".shots/{label}-list.png"), full_page=True)
        link = pg.url
        rows.nth(2).locator("a.part").click()
        check(f"{label}: part opens from the list", shows("M39012/26-0101") and pg.locator("#view-list").is_hidden())
        pg.go_back()
        pg.wait_for_selector("#view-list", state="visible", timeout=3000)
        check(f"{label}: back returns to the list", pg.locator("#view-list").is_visible() and rows.count() >= 4)
        pg2 = b.new_page(viewport=vp)
        pg2.goto(link)
        check(f"{label}: shared link rebuilds the list", pg2.locator("#list-rows tr").count() == 4 and pg2.locator("#list-rows tr").nth(1).locator("td").first.text_content() == "25")
        pg2.close()
        pg.click("#tab-stock")
        check(f"{label}: raw stock still opens", pg.locator("#view-stock").is_visible() and pg.locator("#view-list").is_hidden())
        pg.click("#tab-fasteners")
        check(f"{label}: fasteners still opens", pg.locator("#view-fasteners").is_visible() and pg.locator("#view-stock").is_hidden())
    b.close()

check("no console errors", not errors)
if errors:
    print(errors)
sys.exit(1 if fails else 0)
