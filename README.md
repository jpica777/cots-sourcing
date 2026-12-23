# COTS Sourcing

A static, framework-free reference for standard COTS parts and raw stock.
Pick a standard, build or decode a part number, see what each code means with
its source, and get vendor links. Each link says whether someone confirmed that
the vendor lists that exact part. The **Raw stock** tab does the same for
material sizes.

**Find a part** searches by description ("10-32 x 1/2 stainless socket head")
and names any word it did not use. The **Parts list** tab takes pasted part
numbers with quantities, shows which stores we confirmed for each, exports CSV
and makes a link to the list (`#list=MS51957-45*100,NAS1352C3-8*25`). The list
is only in the page and its link. Metric sizes are not covered.

Hosted on GitHub Pages from `main` (no build step, no workflow).

## Covered so far (Hardware tab)
| Standard | What | Mode |
|---|---|---|
| NAS1352 / NAS1351 | Socket head cap screw, coarse / fine | code |
| AN3–AN20 | Hex head aircraft bolt | code |
| MS16995 / MS16996 | Socket head cap screw, stainless, coarse / fine | table |
| MS24693 | 100° flat head machine screw | table |
| MS24694 | 100° flat head structural screw | table |
| MS27039 | Pan head structural screw | table |
| MS51957 / MS51958 | Pan head Phillips machine screw, stainless, coarse / fine | table |
| MS35206 | Pan head Phillips machine screw, cadmium- or zinc-plated steel | table |
| MS35207 | Pan head Phillips machine screw, cadmium- or zinc-plated steel, fine | table |
| MS90725 | Hex head cap screw, cadmium-plated steel, Grade 5 | table |
| MS21042 | Self-locking nut, all-metal, reduced hex | code |
| MS21044 | Self-locking nut, nylon insert | code |
| AN960 / NAS1149 | Flat washer | table |
| MS35338 | Split lock washer | table |
| MS35333 / MS35335 | Tooth lock washer, internal / external | table |
| MS15795 / MS27183 | Flat washer, general purpose / plated steel | table |
| MS35649 / MS35650 | Plain hex nut, machine screw sizes, coarse / fine | table |
| MS51967 / MS51968 | Plain hex nut, plated steel, coarse / fine | table |
| MS21083 / MS21045 | Lock nut, thin nylon insert / all-metal regular height | table |
| MS51021 / MS51023 | Set screw, cup point, stainless, coarse / fine | table |
| MS51963 / MS51964 | Set screw, cup point, plated alloy steel, coarse / fine | table |
| MS24667 / MS24671 | 82° flat head socket screw, plated alloy / stainless | table |
| MS51959 / MS35190 | 82° flat head Phillips machine screw, stainless / plated steel | table |
| MS16997 / MS16998 | Socket head cap screw, plated alloy steel, coarse / fine | table |
| MS35307 / MS35308 | Hex head cap screw, stainless, coarse / fine | table |
| MS90726 / MS90728 | Hex head cap screw, Grade 5 fine / Grade 8 coarse | table |
| MS16562 | Slotted spring pin | table |
| MS16555 / MS16556 | Dowel pin, +0.0002" / oversize +0.001" | table |
| MS20392 | Clevis pin | code |
| MS16624 / MS16625 | Retaining ring, external / internal | table |
| MS16633 / MS16632 | E-ring / crescent retaining ring | table |
| MS28775 / M83461/1 | O-ring, petroleum hydraulic fluid | table |
| MS29513 | O-ring, fuel resistant | table |
| M83248/1 / M83248/2 | O-ring, Viton, 75 / 90 durometer | table |
| M25988/1 | O-ring, fluorosilicone | table |
| A-A-55801 | O-ring, silicone | code |
| MS28778 | O-ring, straight-thread tube fitting boss | table |
| MS28774 | Backup ring, PTFE | table |
| MS20995 | Safety wire | table |
| MS20470 / MS20426 | Solid rivet, universal / 100° countersunk head | code |
| MS24665 | Cotter pin | table |
| MS21209 | Helical coil thread insert, screw-locking, coarse and fine, 1 to 3 diameters | table |
| MS122076–MS122115 | Helical coil thread insert, free-running, coarse, 1 diameter | table |

**code** standards build any valid combination from coded segments.
**table** standards use dash numbers that index a size table, so only rows a
vendor lists or the military spec sheet defines can be picked.

### Spec sheets
`data/sheets.js` holds the dash-number tables of MS51957D, MS51958C, MS35206H,
MS90725D, MS16995H, MS16996F, MS24693K, MS24694C, MS27039F, MS35338L, MS35207F, MS24665F,
MS21209E and MS122076 thru MS122115D, transcribed from
the page images of the EverySpec copies (their text layers are scrambled).
The same file holds the tables of the 25 common hardware standards in
`data/standards/hardware.js` (nuts, set screws, flat head, socket and hex cap screws, washers,
spring pins): 5,290 part numbers, of which McMaster-Carr lists 990 with matching sizes.
O-rings, dowel pins, retaining rings and safety wire (`data/standards/consumables.js`) add 4,294 part
numbers from 15 more sheets. Rivets, clevis pins and silicone O-rings are coded numbers in that file.
AN3–AN20, MS21042M, MS21044H and AN960 are cited in their standard files.
- `tests/pn.test.mjs` compares every McMaster row for these standards with the
  sheet: 1,900 rows agree, as do 95 cross-listed NAS1352/NAS1351 rows. The few cells
  where a washer dimension differs are listed in the test (`DIFFER`); the sheet was read again for each.
- McMaster-Carr prints seven MS90728 numbers (7/16"-14: -84, -86, -88, -90, -93, -98, -102) beside screws one length
  shorter than the sheet gives. Those rows are set aside (`COTS.disputed`) and the page says why.
- MS51964 prints -120 for two screws, and one MS35333 dash number (300-series, 1/4" small OD) is not legible
  in the copy we read. The first carries a warning, the second is left out.
- MS15795 and MS27183 give a hole size, not a screw size. The screw size shown is McMaster-Carr's for
  that hole; where it gives none, or more than one, the hole is shown instead.
- MS35207 and MS24665 have no McMaster rows here. Their tables are checked against the
  replacement tables in the same sheets (old AN520, AN380 and AN381 numbers, which spell out the size).
- A size only the sheet defines is marked "we have no vendor listing for it".
- The sheet's own cautions (inactive for new design, non-stock) are shown.
- MS16624, MS20995 and O-ring rows at McMaster-Carr name the specification and a size, not the full part number. The number shown is the
  one for that size and material, and size, groove and thickness are checked against the sheet. The page says so.
- 66 McMaster-Carr rivet and clevis pin rows print a diameter and length that agree with what their part numbers decode to.
- O-ring dash sizes (001 to 475) come from MIL-R-25988/1A and MIL-P-83461/1B, which agree; MS28775E's limits center
  on the same numbers. MIL-R-83248/1A itself has not been read, only the notice that cancels it, so
  the Viton pages cite MIL-R-25988/1A for sizes. All 176 of McMaster-Carr's MIL-R-83248 rings match them,
  as do its 58 MIL-P-83461 and 44 MIL-R-25988 rings.
- MS16625: the 7.750" row has no dash number in the sheet and is left out; the 6.500" and 6.625" groove
  diameters are not legible in our copy and the page says so. Where two bores share a number, the second is in the warning.
- Rivet lengths -25, -35, -45 and -55 are not offered: without dashes they read the same as -2-5 to -5-5, and neither sheet tabulates them.
- NAS and NASM documents are AIA copyright and are not used; those standards
  rest on McMaster rows.

Button head socket screws are not covered yet.

## Connectors
The **Connectors** tab uses the same part-number view, filtered to connector
standards: **M39012 (SMA)**, **(N)**, **(BNC)** and **(TNC)**, the RF coaxial
connectors on MIL-PRF-39012 slash sheets (e.g. `#M39012/16-0101`).

| Part of the number | Source |
|---|---|
| Slash sheet and its configuration | MIL-PRF-39012F Supplement 1 (11 Mar 2016); SMA also NASA NEPP |
| `-` standard PIN / `B` OEM-only | MIL-PRF-39012F w/Amd 3, 1.2.3 |
| Shell digit: `0` silver brass, `3` passivated CRES, `4` gold CuBe, `7` nickel brass | MIL-PRF-39012F w/Amd 3, 1.2.3 |
| Dash digits for **/1** to **/5** (N), **/16** to **/24** (BNC), **/26** to **/34** (TNC), **/55** to **/62**, **/79** to **/83**, **/92** to **/94** (SMA): category, M17 cable or panel range, superseded PINs, UG type designations | The slash sheets themselves (exact revisions on each page) |
| Qualified makers and their part numbers (711 PINs) | DLA supplemental sheet for QPL-39012, 29 Sep 2016 |

- Dash digits on every other sheet are shown as not decoded. On the sheets read,
  a number missing from the tables is flagged "not in the sheet", a superseded
  number points to its replacement, and a body or plating the sheet does not allow is warned
  (N, BNC and TNC: 0 or 7, but 0 only on /31 to /34; SMA: 3 or 4).
- All 122 SMA numbers on the 2016 qualified list for /55, /57, /60 and /61 decode from the sheets.
- Every one of the 711 qualified numbers is on a sheet we have read. Only /128 (BNC, no qualified numbers) is unread.
- Some numbers are contradictory or incomplete in the sheets (e.g. `-4106` on /79, `-0020` on /18, `-3013` on /82), or are on
  the 2016 qualified list but not in the sheet (e.g. `-0111` on /20). They are shown as not settled (`unclear` in `m39012.js`). On /27, table III's cables for B0007, B0008, B0009 and B0015 do not fit
  table V's replacements, so those carry a warning to confirm the cable.
- The /2H title prints "Series TNC", but its figure notes, UG numbers and
  Supplement 1 all say Series N, so it stays under N.
- The QPL sheet is from 2016 and is labeled with its date: qualification can
  change. 23 Amphenol numbers were cross-checked with Amphenol RF's 2014 list.
  Rebuild with `python tools/build_qpl.py specs/qpdsis_39012.pdf`.
- The PDFs were read from EverySpec, Arrow and DLA QuickSearch copies (links on each page);
  ASSIST may have newer revisions. Local copies go in `specs/`, which is ignored
  by git and the deploy.
- All connector standards set `noListings`: no vendor rows yet. An RF
  Parts search link and a web search are shown. RF Parts disallows automated
  searches and Claude's crawler in robots.txt: do not run link checks there. Amphenol RF, SV Microwave, the DLA QPD and the
  slash-sheet mirrors at Arrow and Richardson refuse automated requests, so none
  of them are used. McMaster's connector pages give no M39012 numbers.

Vendors carry `families` in `data/vendors.js` (default `["fasteners"]`), so
fastener shops do not appear on connector pages.

## Raw stock (6061 aluminum, 304 and 316 stainless)
Pick a form (sheet and plate, flat/square/round bar, round/square/rectangular
tube, pipe, angle, channel, beam), a temper (grade and finish for stainless) and a size. Only sizes a vendor
lists can be picked.

| Source | What it gives | Rows |
|---|---|---|
| Metals Depot | every 6061 item on its 11 form pages: stock number, size, product type; page-level SPECIFICATIONS line | 612 |
| Metals Depot | every 304 and 316 item on 16 stainless form pages | 475 |
| McMaster-Carr | 6061 only; rods, bars, sheets, round tubes: catalog number, temper, fabrication, "Specs. Met", lengths | 795 |
| Industrial Metal Supply | a form page per shape (CA/AZ branches incl. San Jose, same-day will call); sizes not read | — |
| Aluminum Association PS19-107 | what T651 and T6511 mean; tempers are not interchangeable | — |

Rules:
- **Tempers are never merged.** Two vendors' rows share a line only when alloy,
  form, temper, variant and every dimension match exactly (217 sizes do).
- Stainless grades are kept as the item states them: 304, 304/304L, 316/316L
  and 316L are separate choices. Gauge sheet uses the decimal the seller prints.
- 7075 is not covered: neither Metals Depot nor Industrial Metal Supply lists it.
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
  letter, the site says so.
- Listings (`data/listings.json`) are rows from McMaster-Carr spec tables. A row
  is kept only when its own Mil. Spec. cell names the part number.
- Vendor links come in three levels: **checked page** (confirmed to list the
  exact part, with date), **direct link** (a tested URL pattern, part not
  confirmed), and **search**.

## Layout
- `logo.svg`: the magpie in the header and browser tab
- `index.html`, `styles.css`, `app.js`: UI (opens straight from disk)
- `pn.js`: part-number build/parse for both modes
- `data/standards/*.js`: one file per standard (`_common.js` loads first)
- `data/sheets.js`: dash-number tables from the spec sheets
- `data/qpl39012.js`: generated by `tools/build_qpl.py`, do not edit by hand
- `data/vendors.js`: vendor link templates (`{PN}` placeholder)
- `data/listings.*`, `data/verified-links.*`: generated, do not edit by hand
- `find.js`: description search and list reading (no DOM); `finder.js`: their UI
- `stock.js`: raw stock view; `data/materials/*.js`: forms, tempers or grades, sources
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
# add --limit N to open an even sample (one page per 10 s, so 1,900 pages take over 5 hours)
# or match every part the site can show, not only vendor rows:
node tools/list_pns.mjs > SCRATCH/pns.json
python tools/match_sitemap.py skygeek SITEMAP_DIR YYYY-MM-DD --slug --new-only --pns SCRATCH/pns.json
python tools/check_links.py --js-only   # rebuild data/verified-links.js

# a new McMaster table only (other standards keep their listings):
python tools/build_listings.py SCRATCH/rows.json YYYY-MM-DD --merge
# rows often name a second standard (MS16997 rows also print NAS1352 numbers):
# --only keeps those rows from replacing the other standard's listings
python tools/build_listings.py SCRATCH/rows.json YYYY-MM-DD --merge --only=ms16997,ms16998
# add sitemap matches for new part numbers without touching existing records:
python tools/match_sitemap.py skygeek SITEMAP_DIR YYYY-MM-DD --slug --new-only

# raw stock: Metals Depot (plain HTML) and McMaster (rendered) -> data/stock.js
python tools/extract_metalsdepot.py data/stock/metalsdepot.json YYYY-MM-DD --cache SCRATCH/md
python tools/extract_metalsdepot.py data/stock/metalsdepot-stainless.json YYYY-MM-DD --stainless --cache SCRATCH/md
python tools/render_pages.py SCRATCH/mcm https://www.mcmaster.com/6061-aluminum/multipurpose-6061-aluminum-rods~~/ ...
python tools/extract_mcmaster_stock.py SCRATCH/mcm data/stock/mcmaster.json YYYY-MM-DD
python tools/build_stock.py data/stock/*.json
```

`confirm_pages.py` upgrades a sitemap match to a checked page only when the
page's title names the part (dashes ignored, so `MS24693-C1` is `MS24693C1`).
If the title names a different part number of the same standard, the match is
removed. Some SkyGeek addresses look like one part and open another: the
`an4-35a` one opens AN5-35A. When the title gives no
part number, the page's first `sku` field decides. Titles it cannot judge are printed for a person to read.

### Vendors (Hardware tab)
| Vendor | Page opened | In product sitemap only |
|---|---|---|
| McMaster-Carr | all listings (row in its mil-spec table) | — |
| Aircraft Spruce | 1238 | 0 |
| Military Fasteners | 0 (pages rate-limited) | 6974 |
| SkyGeek | 1797 | 1636 |
| Univair | 746 | 0 |

Of the 1,907 SkyGeek matches added for the consumables, an even sample of 190 was opened: 188 showed
the right part and 2 opened a different one (`ms20392-1p7` is 1P17, `ms20470dd5-5` is DD5-5A) and
were removed. A second even sample of 100 from the rest was all right. That is 2 wrong in 290, so expect
somewhat under 1 in 100 of the unopened ones to be wrong.

All 894 Aircraft Spruce sitemap matches were opened on 22 and 23 December 2026
and every one showed the right part. 59 of those pages were confirmed by `sku`,
because their titles give a size or an older AN number instead. 303 Univair AN bolt addresses that print a length agree with
the lengths computed here.

Looked at but not added: Wicks Aircraft (one page per part family, not per
part), Fastenal and Boeing Distribution (block automated requests), Grainger
(its search page did not show results to an automated request, so the link
could not be tested).

## Tests
```
node --test tests/pn.test.mjs
python tests/smoke.py          # Playwright, desktop + mobile, writes .shots/
python tests/smoke_stock.py    # raw stock view, desktop + mobile
python tests/smoke_find.py     # search and parts list
python tests/smoke_consumables.py # O-rings, pins, retaining rings, safety wire, rivets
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
