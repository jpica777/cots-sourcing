# COTS Sourcing

A static, framework-free reference for standard COTS parts. Pick a standard,
build or decode a part number, see what each code means with its source, and
get vendor links.

Starts with fasteners (NAS1352). Raw stock and connectors are planned.

## Rules for data
- Every code cites a source in the standard's `sources` map, with an access date.
- `status: "verified"` means a source states or shows it. `"seen"` means part
  numbers using the code appear in listings, but no source we checked says what it means.
  Unknown stays unknown.
- A vendor is added to `data/vendors.js` only after its URL pattern has been
  tested. Record how and when it was tested.
- `exactLinks` are product pages opened by hand, with the date checked.

## Layout
- `index.html`, `styles.css`, `app.js`: UI (opens straight from disk, no build)
- `pn.js`: part-number build/parse, driven by a standard's `segments`
- `data/standards/<id>.js`: one file per standard. Add its `<script>` tag to `index.html`
- `data/vendors.js`: vendor link templates (`{PN}` placeholder)

## Tests
```
node --test tests/pn.test.mjs
python tests/smoke.py      # Playwright, desktop + mobile, writes .shots/
```

## Adding a standard
Copy `data/standards/nas1352.js`. Define `prefix`, ordered `segments` (each a
`choice` with coded options, or a `number` with min and max), `defaults`,
`sources`, and any `exactLinks`. The picker, decoder and links come from that data.
