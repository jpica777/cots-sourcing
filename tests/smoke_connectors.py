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
    "MS16995-18": 'Socket head cap screw, 6-32 × 1/2"',
    "MS16996-10": 'Socket head cap screw, 10-32 × 1/2"',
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

        # Sizes only the spec sheet defines: decoded, sourced, and said to be unlisted
        for pn, expect in {"MS24694-A387": "Anodized Aluminum", "MS27039BP1-09": "Manganese Bronze", "MS51957-1S316": "316 Stainless Steel", "MS24693-BB80": "Black-Finish Brass", "MS35206-245Z": "Zinc-Plated Steel", "MS35206-307": '3/8"-16 × 1/2"'}.items():
            pg.fill("#decode", pn); pg.click("#decode-btn")
            check(f"{label}: sheet-only {pn}", pg.text_content("#pn").replace("-", "") == pn.replace("-", "") and expect in pg.text_content("#summary"))
            check(f"{label}: {pn} says no vendor lists it", "we have no vendor listing for it" in pg.text_content("#warn"))
            check(f"{label}: {pn} has a sheet line and source", "Spec sheet" in pg.text_content("#breakdown") and pg.locator("#src-sheet").count() == 1)
        pg.fill("#decode", "MS51957-120"); pg.click("#decode-btn")
        check(f"{label}: inactive dash warned", "inactive for new design" in pg.text_content("#warn"))
        pg.fill("#decode", "AN6DDH-10A"); pg.click("#decode-btn")
        check(f"{label}: AN bolt sheet spelling and grip", pg.text_content("#pn") == "AN6DDH10A" and '1-5/64" long under the head, 7/16" grip' in pg.text_content("#breakdown"))
        pg.fill("#decode", "AN20-14"); pg.click("#decode-btn")
        check(f"{label}: AN bolt length not in sheet", pg.locator("#breakdown .badge.absent").count() == 1)
        pg.fill("#decode", "MS21044D4"); pg.click("#decode-btn")
        check(f"{label}: aluminum locknut", "Aluminum, anodized" in pg.text_content("#summary"))

        # Connectors tab
        pg.click("#tab-connectors")
        check(f"{label}: connectors tab selected", pg.get_attribute("#tab-connectors", "aria-selected") == "true")
        check(f"{label}: connector default", pg.text_content("#pn") == "M39012/55-3006")
        check(f"{label}: connector hash", pg.evaluate("decodeURIComponent(location.hash)") == "#M39012/55-3006")
        check(f"{label}: only connector standards", pg.locator("#std option").count() == 4)
        check(f"{label}: slash sheet verified", "Plug, pin contact, cable mount" in pg.text_content("#breakdown"))
        check(f"{label}: SMA dash decoded", "M17/93-RG178" in pg.text_content("#breakdown") and pg.locator("#src-s55").count() == 1 and pg.locator("#warn").is_hidden())
        check(f"{label}: no fastener vendors", pg.locator("#links li", has_text="Military Fasteners").count() == 0)
        rf = pg.locator("#links .link.search a", has_text="RF Parts")
        check(f"{label}: RF Parts search link", rf.count() == 1 and rf.get_attribute("href").startswith("https://www.rfparts.com/catalogsearch/result/?q=M39012%2F"))
        check(f"{label}: web search present", pg.locator("#links .link.web").count() == 1)

        pg.fill("#seg-dash", "26"); pg.press("#seg-dash", "Enter"); pg.locator("#seg-dash").blur()
        check(f"{label}: typed dash", pg.text_content("#pn") == "M39012/55-3026")
        pg.select_option("#seg-repl", "B"); pg.select_option("#seg-shell", "4")
        check(f"{label}: B and gold shell", pg.text_content("#pn") == "M39012/55B4026")
        check(f"{label}: gold shell summary", "gold plated copper beryllium" in pg.text_content("#summary"))

        pg.fill("#decode", "M39012/93-3001"); pg.click("#decode-btn")
        check(f"{label}: decode PCB receptacle", pg.text_content("#pn") == "M39012/93-3001" and "PC board" in pg.text_content("#summary"))
        check(f"{label}: PCB pin length", ".155 in long" in pg.text_content("#breakdown") and pg.locator("#src-s93").count() == 1)
        pg.fill("#decode", "M39012/128-0001"); pg.click("#decode-btn")
        check(f"{label}: dash digits flagged", "dash digits are not decoded" in pg.text_content("#warn"))
        pg.fill("#decode", "M39012/93-3001"); pg.click("#decode-btn")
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
        check(f"{label}: BNC qualified makers", "031-3301" in pg.text_content("#links .link.qpl").replace("31-3301", "031-3301") and "Amphenol RF" in pg.text_content("#links .link.qpl") and pg.locator("#src-s16").count() == 1)
        check(f"{label}: no empty warning box", pg.locator("#warn").is_hidden())
        pg.select_option("#seg-shell", "3")
        check(f"{label}: BNC plating warning", "allows only silver (0) or nickel (7)" in pg.text_content("#warn"))
        dec("M39012/16-0001")
        check(f"{label}: superseded points to preferred", "superseded" in pg.text_content("#warn") and "M39012/16-0101" in bd())
        dec("M39012/16-0999")
        check(f"{label}: absent from table", pg.locator("#breakdown .badge.absent").count() == 1)
        dec("M39012/1-0005")
        check(f"{label}: N without leading zero", pg.text_content("#pn") == "M39012/01-0005" and "UG-21/U" in bd())
        dec("M39012/26-0101")
        check(f"{label}: TNC decoded", pg.input_value("#std") == "m39012-tnc" and "M17/60-RG142" in bd() and pg.locator("#src-s26").count() == 1)
        dec("M39012/02-0104")
        check(f"{label}: /2 receptacle", "category A receptacle, for M17/112-RG304" in pg.text_content("#summary"))
        dec("M39012/21-0002")
        check(f"{label}: /21 panel and caution", "panels .045 to .260 in thick" in bd() and "Not for new design" in bd())
        dec("M39012/128-0001")
        check(f"{label}: unread sheet flagged", "have not read the /128 sheet" in pg.text_content("#warn"))
        for pn, want, s in (("M39012/03-0101", "UG-1590/U", "s03"), ("M39012/04-0002", "UG-58/U", "s04"), ("M39012/19-0101", "UG-909/U", "s19"),
                ("M39012/27-0101", "M17/60-RG142", "s27"), ("M39012/31-0003", ".045 to .260", "s31"), ("M39012/79-3008", "M17/130-RG402 semirigid", "s79"),
                ("M39012/05-0101", "UG-594/U", "s05"), ("M39012/33-0002", ".045 to .125", "s33"), ("M39012/17-0101", "UG-89/U", "s17"), ("M39012/18-0101", "M17/110-RG302", "s18"), ("M39012/20-0101", "UG-913/U", "s20"), ("M39012/22-0001", "UG-290/U", "s22"),
                ("M39012/24-0002", ".600 in", "s24"), ("M39012/30-0118", "M17/113-RG316", "s30"), ("M39012/34-0002", ".045 to .250", "s34"),
                ("M39012/56-3007", "M17/113-RG316", "s56"), ("M39012/62-3002", "front mount", "s62"), ("M39012/82-3216", "2-hole flange", "s82"),
                ("M39012/92-3202", "Category F", "s92"), ("M39012/94-3003", ".093 in long", "s94")):
            dec(pn)
            check(f"{label}: {pn}", pg.text_content("#pn") == pn and want in bd() and pg.locator(f"#src-{s}").count() == 1)
        dec("M39012/27B0015")
        check(f"{label}: /27 cable conflict shown", "Confirm the cable before ordering" in bd())
        dec("M39012/79-4106")
        check(f"{label}: contradictory number not settled", "contradicts itself" in bd() and "Confirm the cable with the maker" in pg.text_content("#warn"))

        dec("M39012/55-3109")
        check(f"{label}: SMA without wire holes", "No safety wire holes" in bd() and "M17/60-RG142" in pg.text_content("#summary"))
        dec("M39012/57-3011")
        check(f"{label}: SMA superseded points to B number", "superseded" in pg.text_content("#warn") and "M39012/57B3011" in bd())
        dec("M39012/61-3002")
        check(f"{label}: SMA jam nut", "front mount" in bd() and pg.locator("#src-s61").count() == 1)
        dec("M39012/55-0006")
        check(f"{label}: SMA body warning", "allows only passivated corrosion-resistant steel (3)" in pg.text_content("#warn"))

        # Cotter pins, fine pan head screws, thread inserts
        for pn, expect, row in (("MS24665-151", 'Cotter pin, 1/16" × 1/2"', '0.078"'), ("MS35207-263", '10-32 × 1/2"', "60,000 psi"),
                ("MS21209C0415L", '4-40, 0.168" (1.5D)', "Dry Film"), ("MS122081", '1/4"-20, 0.250" (1D)', "Free-running")):
            dec(pn)
            check(f"{label}: {pn}", pg.text_content("#pn") == pn and expect in pg.text_content("#summary") and row in bd() and pg.locator("#src-sheet").count() == 1)
            if label == "desktop":
                pg.screenshot(path=str(ROOT / f".shots/{pn}.png"), full_page=True)
        # Common hardware: vendor rows with a spec sheet line, then rows only the sheet defines
        for pn, expect in (("MS35650-302", "Plain hex nut, 10-32"), ("MS51967-3", "SAE Grade 8"), ("MS51021-58", 'Cup point set screw, 1/4"-20'),
                ("MS24671-30", "82° flat head socket screw"), ("MS15795-501", "Copper"), ("MS35333-107", "Internal tooth lock washer"),
                ("MS16562-129", 'Slotted spring pin, 1/8" × 5/8"'), ("MS90728-60", "Grade 8 hex head cap screw")):
            dec(pn)
            check(f"{label}: {pn}", pg.text_content("#pn") == pn and expect in pg.text_content("#summary") and pg.locator("#src-mcm").count() == 1
                  and "Spec sheet" in bd() and pg.locator("#src-sheet").count() == 1 and "https://www.mcmaster.com/" in pg.content())
            check(f"{label}: {pn} no overflow", not pg.evaluate("document.documentElement.scrollWidth > window.innerWidth"))
            if pn in ("MS51967-3", "MS15795-501"):
                pg.screenshot(path=str(ROOT / f".shots/{label}-{pn}.png"), full_page=True)
        for pn, expect, warn in (("MS35649-225N", "Nickel-Plated Brass", "no vendor listing"), ("MS51964-120", '10-32 × 1/8"', "prints -120 twice"), ("MS90728-84", '7/16"-14 × 7/8"', "95362A506"),
                ("MS51967-1", "Grade A (cancelled)", "MS51967-2 (Grade B)"), ("MS15795-738", 'for a 2.875" hole', "no vendor listing"), ("MS16562-94", '1/2" × 3"', "no vendor listing"),
                ("MS35333-125B", "Black-Finish Steel", "mounting electronic components")):
            dec(pn)
            check(f"{label}: {pn} from the sheet", pg.text_content("#pn") == pn and expect in pg.text_content("#summary") and warn in pg.text_content("#warn")
                  and pg.locator("#src-sheet").count() == 1)
            check(f"{label}: {pn} no overflow", not pg.evaluate("document.documentElement.scrollWidth > window.innerWidth"))
            if pn in ("MS90728-84", "MS15795-738"):
                pg.screenshot(path=str(ROOT / f".shots/{label}-{pn}.png"), full_page=True)
        dec("MS15795-416")
        row = pg.locator("#breakdown tr", has_text="Screw size").inner_text()
        check(f"{label}: washer screw size is credited to McMaster-Carr", '7/16"' in row and "listed" in row and "[2]" in row)
        dec("MS24665-227")
        check(f"{label}: not preferred cotter pin warned", "not a preferred size" in pg.text_content("#warn"))
        dec("MS122097")
        check(f"{label}: unnotched insert points to notched", "MS122077" in pg.text_content("#warn"))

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
