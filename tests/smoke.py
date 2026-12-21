"""Offline browser smoke test: python tests/smoke.py (needs Playwright)."""
import pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "index.html").as_uri()
fails, errors = [], []

def check(name, cond):
    print(("PASS " if cond else "FAIL ") + name)
    if not cond: fails.append(name)

with sync_playwright() as p:
    b = p.chromium.launch()
    for label, vp in [("desktop", {"width": 1280, "height": 900}), ("mobile", {"width": 390, "height": 844})]:
        pg = b.new_page(viewport=vp)
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        pg.goto(URL)
        check(f"{label}: default PN", pg.text_content("#pn") == "NAS1352C3-8")
        check(f"{label}: checked page for default", pg.locator(".link.checked").count() == 1)
        pg.select_option("#seg-material", "N")
        check(f"{label}: material N", pg.text_content("#pn") == "NAS1352N3-8")
        check(f"{label}: two checked pages for N3-8", pg.locator(".link.checked").count() == 2)
        check(f"{label}: hash updated", pg.evaluate("location.hash") == "#NAS1352N3-8")
        pg.fill("#decode", "nas1352-3h14p"); pg.click("#decode-btn")
        check(f"{label}: decode", pg.text_content("#pn") == "NAS1352-3H14P")
        check(f"{label}: unverified suffix warns", pg.is_visible("#warn"))
        check(f"{label}: summary", "drilled head" in pg.text_content("#summary") and '7/8"' in pg.text_content("#summary"))
        pg.fill("#decode", "MS16995-1"); pg.click("#decode-btn")
        check(f"{label}: bad PN message", "Expected" in pg.text_content("#decode-msg"))
        pg.goto(URL + "#NAS1352N4-96"); pg.reload()
        check(f"{label}: hash load", pg.text_content("#pn") == "NAS1352N4-96")
        hrefs = pg.eval_on_selector_all("#links a", "els => els.map(e => e.href)")
        check(f"{label}: links carry PN", hrefs and all("NAS1352N4-96" in h for h in hrefs))
        pg.select_option("#seg-material", "-"); pg.select_option("#seg-diameter", "02")
        check(f"{label}: unlisted size warns", "may not be made" in pg.text_content("#warn"))
        overflow = pg.evaluate("document.documentElement.scrollWidth > window.innerWidth")
        check(f"{label}: no horizontal overflow", not overflow)
        pg.goto(URL + "#NAS1352N3-8")
        pg.screenshot(path=str(ROOT / f".shots/{label}.png"), full_page=True)
    b.close()
check("no console errors", not errors)
if errors: print(errors)
sys.exit(1 if fails else 0)
