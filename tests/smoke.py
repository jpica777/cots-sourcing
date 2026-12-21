"""Offline browser smoke test: python tests/smoke.py [URL]  (needs Playwright).

Opens index.html from disk (or URL), desktop and mobile, and drives every
standard. Writes screenshots to .shots/.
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


# part number -> text expected in the summary line
DECODE = {
    "NAS1352C3-8": "#10-24",
    "NAS1351N4-8": '1/4"-28',
    "MS21042L3": "#10-32",
    "MS21044-N3": "nylon insert",
    "AN4-12A": '1-1/4"',
    "AN960C10L": "No. 10",
    "NAS1149C0332R": "No. 10",
    "MS24693C274": '3/4"',
    "MS35338-44": '1/4"',
}

with sync_playwright() as p:
    b = p.chromium.launch()
    (ROOT / ".shots").mkdir(exist_ok=True)
    for label, vp in [("desktop", {"width": 1280, "height": 900}), ("mobile", {"width": 390, "height": 844})]:
        pg = b.new_page(viewport=vp)
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        pg.goto(URL)
        check(f"{label}: default PN", pg.text_content("#pn") == "NAS1352C3-8")
        check(f"{label}: standards listed", pg.locator("#std option").count() >= 9)

        for pn, expect in DECODE.items():
            pg.fill("#decode", pn)
            pg.click("#decode-btn")
            got = pg.text_content("#pn")
            check(f"{label}: decode {pn} -> {got}", got.replace("-", "") == pn.replace("-", ""))
            check(f"{label}: {pn} summary has {expect}", expect in pg.text_content("#summary"))
            check(f"{label}: {pn} McMaster listed link", pg.locator(".link.checked a", has_text="McMaster-Carr").count() >= 1)
            hrefs = pg.eval_on_selector_all("#links a", "els => els.map(e => e.href)")
            check(f"{label}: {pn} has links", len(hrefs) >= 3)

        # sitemap matches are labeled as such, not as a checked page
        pg.fill("#decode", "MS21042L3"); pg.click("#decode-btn")
        mf = pg.locator(".link.checked", has_text="Military Fasteners")
        check(f"{label}: sitemap match labeled", mf.count() == 1 and "In product sitemap" in mf.text_content() and "Checked page" not in mf.text_content())
        sp = pg.locator(".link.checked", has_text="Aircraft Spruce")
        check(f"{label}: opened page labeled checked", sp.count() == 1 and "Checked page" in sp.text_content())

        # SkyGeek and Univair: confirmed product pages plus a site search each
        pg.fill("#decode", "AN4-20A"); pg.click("#decode-btn")
        for name, host in (("SkyGeek", "skygeek.com"), ("Univair", "univair.com")):
            ck = pg.locator(".link.checked", has_text=name)
            check(f"{label}: {name} checked page for AN4-20A", ck.count() == 1 and "Checked page" in ck.text_content()
                  and host in ck.locator("a").get_attribute("href"))
            se = pg.locator(".link.search", has_text=name)
            check(f"{label}: {name} search link", se.count() == 1 and "AN4-20A" in se.locator("a").get_attribute("href"))

        # code mode: picking updates the number and the hash
        pg.select_option("#std", "ms21042")
        pg.select_option("#seg-thread", "4")
        check(f"{label}: pick MS21042L4", pg.text_content("#pn") == "MS21042L4")
        check(f"{label}: hash", pg.evaluate("location.hash") == "#MS21042L4")

        # table mode: cascading pickers
        pg.select_option("#std", "ms24693")
        pg.select_option("#seg-thread", "8-32")
        pg.select_option("#seg-length", '1"')
        check(f"{label}: pick MS24693 8-32 x 1in", pg.text_content("#pn") == "MS24693C54")

        # finish ambiguity is called out
        pg.fill("#decode", "MS35338-44"); pg.click("#decode-btn")
        check(f"{label}: ambiguous finish warned", "does not identify the finish" in pg.text_content("#warn"))

        # unlisted but valid code-mode number
        pg.fill("#decode", "NAS1352N02-90"); pg.click("#decode-btn")
        check(f"{label}: unlisted warned", "No source we checked lists" in pg.text_content("#warn"))

        pg.fill("#decode", "XYZ123"); pg.click("#decode-btn")
        check(f"{label}: unknown standard message", "Not a standard we cover" in pg.text_content("#decode-msg"))

        check(f"{label}: no horizontal overflow", not pg.evaluate("document.documentElement.scrollWidth > window.innerWidth"))
        for pn in ("AN4-12A", "MS24693C274"):
            pg.goto(URL + "#" + pn)
            pg.reload()
            pg.screenshot(path=str(ROOT / f".shots/{label}-{pn}.png"), full_page=True)
    b.close()

check("no console errors", not errors)
if errors:
    print(errors)
sys.exit(1 if fails else 0)
