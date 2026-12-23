"""Render pages in headless Chromium and save visible text to dl/<name>.txt.

Usage: python tools/render_pages.py OUT_DIR URL...

McMaster pages load rows as you scroll and state "N Products" near the top.
Scroll until the rows with catalog numbers reach N (or stop growing), so a
partial page is reported rather than silently used. One fresh browser per
page with a pause between pages, to stay polite. If a site refuses the honest
user agent, stop: do not disguise the script.
"""
import pathlib, re, sys, time
from playwright.sync_api import sync_playwright

UA = "link-checker/1.0 (automated; low rate)"  # honest and generic: stores can see it is a script
ROW = re.compile(r"\t(\d{4,5}[A-Z]\d{1,4})\t")
# McMaster scrolls an inner container, not the window: scroll the tallest
# scrollable element.
SCROLL = """(step) => { const els = [...document.querySelectorAll('*')].filter(e =>
  e.scrollHeight > e.clientHeight + 200 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
  els.sort((a, b) => b.scrollHeight - a.scrollHeight);
  if (els[0]) els[0].scrollTop += step; else window.scrollBy(0, step); }"""


def render(p, url):
    b = p.chromium.launch()
    pg = b.new_page(user_agent=UA, viewport={"width": 1400, "height": 1000})
    text, want, stable, prev = "", None, 0, -1
    snaps, seen = [], set()
    try:
        pg.goto(url, timeout=60000)
        for i in range(120):
            pg.evaluate(SCROLL, 700)
            pg.wait_for_timeout(500)
            text = pg.inner_text("body")
            # Rows leave the DOM once scrolled past, so keep every snapshot
            # that shows a row we have not seen yet.
            new = set(ROW.findall(text)) - seen
            if new or not snaps:
                snaps.append(text)
                seen |= new
            m = re.search(r"^(\d+) Products?$", text, re.M)
            want = int(m.group(1)) if m else want
            n = len(seen)
            stable = stable + 1 if n == prev else 0
            prev = n
            if want and n >= want and i > 5:
                break
            if n and stable >= 12:
                break
    except Exception as e:  # keep whatever loaded
        text += "\nERR " + str(e)
    final = pg.url
    b.close()
    return "\n=====SNAPSHOT=====\n".join(snaps), want, len(seen), final


def main(out, urls):
    out = pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        for u in urls:
            for attempt in range(3):
                text, want, n, final = render(p, u)
                if n:
                    break
                time.sleep(30)
            name = re.sub(r"[^a-z0-9]+", "_", u.lower())[-60:]
            (out / f"{name}.txt").write_text(text, encoding="utf-8")
            flag = "COMPLETE" if want and n >= want else "PARTIAL"
            print(f"{u} -> {final}  rows {n} / products {want}  {flag}", flush=True)
            time.sleep(15)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
