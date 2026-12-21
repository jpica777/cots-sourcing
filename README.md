# COTS Sourcing

A static, framework-free reference for standard COTS parts and raw stock.
Pick a standard, build or decode a part number, see what each code means with
its source, and get vendor links. Each link says whether someone confirmed that
the vendor lists that exact part. The **Raw stock** tab does the same for
material sizes.

Hosted on GitHub Pages from `main` (no build step, no workflow).

## Covered so far (fasteners)
| Standard | What | Mode |
|---|---|---|
| NAS1352 / NAS1351 | Socket head cap screw, coarse / fine | code |
| AN3–AN8 | Hex head aircraft bolt | code |
| MS24693 | 100° flat head machine screw | table |
| MS51957 / MS51958 | Pan head Phillips machine screw, stainless, coarse / fine | table |
| MS35206 | Pan head Phillips machine screw, cadmium-plated steel | table |
| MS90725 | Hex head cap screw, cadmium-plated steel, Grade 5 | table |
| MS21042 | Self-locking nut, all-metal, reduced hex | code |
| MS21044 | Self-locking nut, nylon insert | code |
| AN960 / NAS1149 | Flat washer | table |
| MS35338 | Split lock washer | table |

**code** standards build any valid combination from coded segments.
**table** standards use dash numbers that index a size table, so only rows a
source lists can be picked.

## Connectors
The **Connectors** tab uses the same part-number view, filtered to connector
standards: **M39012 (SMA)**, **(N)**, **(BNC)** and **(TNC)**, the RF coaxial
connectors on MIL-PRF-39012 slash sheets (e.g. `#M39012/16-0101`).

| Part of the number | Source |
|---|---|
| Slash sheet and its configuration | MIL-PRF-39012F Supplement 1 (11 Mar 2016); SMA also NASA NEPP |
| `-` standard PIN / `B` OEM-only | MIL-PRF-39012F w/Amd 3, 1.2.3 |
| Shell digit: `0` silver brass, `3` passivated CRES, `4` gold CuBe, `7` nickel brass | MIL-PRF-39012F w/Amd 3, 1.2.3 |
| Dash digits for **/1** (N plug, 40 numbers) and **/16** (BNC plug, 23 numbers): category, M17 cable, superseded PINs, UG type designations | MIL-PRF-39012/1H w/Amd 2 (2011), /16H w/Amd 1 (2009) |

- Dash digits on every other sheet are shown as not decoded. On /1 and /16 a
  number missing from the tables is flagged "not in the sheet", a superseded
  number points to its replacement, and plating other than 0 or 7 is warned.
- The PDFs were read from EverySpec copies (links on each page); ASSIST may have
  newer revisions. Local copies go in `specs/`, which is ignored by git and the
  deploy.
- All connector standards set `noListings`: no vendor rows yet. Only a web
  search link is shown. Amphenol RF, SV Microwave, the DLA QPD and the
  slash-sheet mirrors at Arrow and Richardson refuse automated requests, so none
  of them are used. McMaster's connector pages give no M39012 numbers.

Vendors carry `families` in `data/vendors.js` (default `["fasteners"]`), so
fastener shops do not appear on connector pages.

## Raw stock (6061 aluminum)
Pick a form (sheet and plate, flat/square/round bar, round/square/rectangular
tube, pipe, angle, channel, beam), a temper and a size. Only sizes a vendor
lists can be picked.

| Source | What it gives | Rows |
|---|---|---|
| Metals Depot | every 6061 item on its 11 form pages: stock number, size, product type; page-level SPECIFICATIONS line | 612 |
| McMaster-Carr | rods, bars, sheets, round tubes: catalog number, temper, fabrication, "Specs. Met", lengths | 795 |
| Industrial Metal Supply | a form page per shape (CA/AZ branches incl. San Jose, same-day will call); sizes not read | — |
| Aluminum Association PS19-107 | what T651 and T6511 mean; tempers are not interchangeable | — |

Rules:
- **Tempers are never merged.** Two vendors' rows share a line only when alloy,
  form, temper, variant and every dimension match exactly (217 sizes do).
- A size is shown as written by the vendor (`0.063"` is not turned into `1/16"`).
- McMaster's angle, channel and rectangular-tube tables use two-row headers the
  reader does not handle yet; those forms link to the McMaster page instead.
- OnlineMetals is not included: its pages sit behind a bot check.

Hash links: `#stock/6061/<form>/<temper>/<variant or ->/<dims joined by x>`,
for example `#stock/6061/round-bar/T6511/-/0.5`.

## Rules for data
- Every code cites a source with an access date. `verified` means a source
  states it or shows it on matching rows. `seen` means part numbers use it, but
  no source we checked defines it. Unknown stays unknown.
- Where a vendor groups parts by material heading but doesn't define the
  letter, the site says so (for example, MS21042 `L`).
- Listings (`data/listings.json`) are rows from McMaster-Carr spec tables. A row
  is kept only when its own Mil. Spec. cell names the part number.
- Vendor links come in three levels: **checked page** (confirmed to list the
  exact part, with date), **direct link** (a tested URL pattern, part not
  confirmed), and **search**.

## Layout
- `index.html`, `styles.css`, `app.js`: UI (opens straight from disk)
- `pn.js`: part-number build/parse for both modes
- `data/standards/*.js`: one file per standard (`_common.js` loads first)
- `data/vendors.js`: vendor link templates (`{PN}` placeholder)
- `data/listings.*`, `data/verified-links.*`: generated, do not edit by hand
- `stock.js`: raw stock view; `data/materials/al6061.js`: forms, tempers, sources
- `data/stock/*.json` (per vendor) and `data/stock.js`: generated

## Refreshing data
```
# 1. render McMaster spec tables (headless Chromium; polite, one page at a time)
python tools/render_pages.py SCRATCH/dl https://www.mcmaster.com/nas-1352-screws/ ...
# 2. extract rows and build listings
python tools/extract_mcmaster.py SCRATCH/dl SCRATCH/rows.json
python tools/build_listings.py SCRATCH/rows.json YYYY-MM-DD
# 3. confirm which parts each vendor lists (reuses results < 30 days old)
python tools/check_links.py --vendor aircraftspruce
python tools/check_links.py --vendor military-fasteners
# military-fasteners.com rate-limits per-part checks; instead download its
# sitemap_products_*.xml files (about 90, a few seconds apart) into a folder:
python tools/match_sitemap.py military-fasteners SITEMAP_DIR
# SkyGeek and Univair (BigCommerce): download xmlsitemap.php?type=products&page=N
# (6 pages at skygeek.com, 2 at www.univair.com) into a folder per store, match
# part numbers inside the URL slug, then open every matched page:
python tools/match_sitemap.py skygeek SITEMAP_DIR --slug
python tools/confirm_pages.py skygeek
python tools/match_sitemap.py univair SITEMAP_DIR --slug
python tools/confirm_pages.py univair
python tools/check_links.py --js-only   # rebuild data/verified-links.js

# a new McMaster table only (other standards keep their listings):
python tools/build_listings.py SCRATCH/rows.json YYYY-MM-DD --merge
# add sitemap matches for new part numbers without touching existing records:
python tools/match_sitemap.py skygeek SITEMAP_DIR YYYY-MM-DD --slug --new-only

# raw stock: Metals Depot (plain HTML) and McMaster (rendered) -> data/stock.js
python tools/extract_metalsdepot.py data/stock/metalsdepot.json YYYY-MM-DD --cache SCRATCH/md
python tools/render_pages.py SCRATCH/mcm https://www.mcmaster.com/6061-aluminum/multipurpose-6061-aluminum-rods~~/ ...
python tools/extract_mcmaster_stock.py SCRATCH/mcm data/stock/mcmaster.json YYYY-MM-DD
python tools/build_stock.py data/stock/*.json
```

`confirm_pages.py` upgrades a sitemap match to a checked page only when the
page's title names the part (dashes ignored, so `MS24693-C1` is `MS24693C1`).
If the title names a different part number of the same standard, the match is
removed: on 2026-12-21 two SkyGeek URLs whose slugs looked like one part opened
another.

### Vendors (fasteners)
| Vendor | How parts are confirmed | Parts confirmed |
|---|---|---|
| McMaster-Carr | Row in McMaster's mil-spec table | all listings |
| Aircraft Spruce | Part-number page opened | 269 |
| Military Fasteners | In product sitemap (pages rate-limited) | 822 |
| SkyGeek | Sitemap match, then page opened | 309 |
| Univair | Sitemap match, then page opened | 115 |

Looked at but not added: Wicks Aircraft (one page per part family, not per
part), Fastenal and Boeing Distribution (block automated requests), Grainger
(its search page did not show results to an automated request, so the link
could not be tested).

## Tests
```
node --test tests/pn.test.mjs
python tests/smoke.py          # Playwright, desktop + mobile, writes .shots/
python tests/smoke_stock.py    # raw stock view, desktop + mobile
python tests/smoke_connectors.py  # Connectors tab and the pan head / hex cap screws
```

## Adding a standard
Copy a file in `data/standards/` with the same mode. For code mode, define
`prefix` and ordered `segments`. For table mode, define `pickers` and add a
matching rule to `tools/build_listings.py`. Add its `<script>` tag to
`index.html`.

## Hosting

Live at https://parts.orbitview.dev (Vercel project `cots-sourcing`,
`prj_GmQgNamCHAr186U4PCB6TAmSGfKz`). GitHub Pages also serves `main` at
https://jpica777.github.io/cots-sourcing/ as a backup.

Set up like the other orbitview.dev sites:

- No native Git connection, and `vercel.json` disables deploys from `main`, so
  merging never deploys by itself.
- Standard Protection: generated deployment URLs and Previews need a Vercel
  login; the custom domain is public.
- No build step. `.vercelignore` limits the upload to the static site
  (tools, tests and raw JSON stay out).
- Production deploys, domains and DNS are done by hand by the owner:

```
npx vercel login              # once
npx vercel deploy             # protected Preview
npx vercel deploy --prod      # Production, after merging to main
```

DNS for `parts.orbitview.dev` is a Cloudflare CNAME (DNS only) to the target
Vercel shows on the project's Domains page.
