import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
// Load scripts in the same order as index.html.
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
for (const [, src] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
  if (!["app.js", "stock.js", "finder.js"].includes(src)) require("../" + src); // UI scripts need a DOM
}
const { COTS } = globalThis;
const P = COTS.pn;
const std = (id) => COTS.standards.find((s) => s.id === id);

// Every part number here appears verbatim in a cited source.
const known = {
  nas1352: {
    "NAS1352N3-8": { material: "N", diameter: "3", head: "-", length: 8, suffix: "" },
    "NAS1352-3H14P": { material: "-", diameter: "3", head: "H", length: 14, suffix: "P" },
    "NAS1352C02-3": { material: "C", diameter: "02", head: "-", length: 3, suffix: "" },
    "NAS1352-08H6": { material: "-", diameter: "08", head: "H", length: 6, suffix: "" },
    "NAS1352N4-96": { material: "N", diameter: "4", head: "-", length: 96, suffix: "" },
  },
  nas1351: {
    "NAS1351C00-2": { material: "C", diameter: "00", sep: "-", length: 2, suffix: "" },
    "NAS1351N3-64": { material: "N", diameter: "3", sep: "-", length: 64, suffix: "" },
    "NAS1351-3-6P": { material: "-", diameter: "3", sep: "-", length: 6, suffix: "P" },
  },
  ms21042: {
    MS21042L3: { material: "L", thread: "3" },
    "MS21042-08": { material: "-", thread: "08" },
  },
  ms21044: {
    MS21044N3: { material: "N", thread: "3" },
    MS21044D4: { material: "D", thread: "4" },
    MS21044B4: { material: "B", thread: "4" },
    MS21044C7: { material: "C", thread: "7" },
    MS21044N10: { material: "N", thread: "10" },
  },
  "an-bolt": {
    "AN3-5A": { diameter: "3", head: "-", length: 5, shank: "A" },
    AN3H5A: { diameter: "3", head: "H", length: 5, shank: "A" },
    "AN4-12": { diameter: "4", head: "-", length: 12, shank: "" },
    "AN8-10A": { diameter: "8", head: "-", length: 10, shank: "A" },
    // examples printed in AN3 thru AN20 Rev 12
    "AN6-10": { diameter: "6", head: "-", length: 10, shank: "" },
    AN6C10: { diameter: "6", head: "C", length: 10, shank: "" },
    AN6DD10: { diameter: "6", head: "DD", length: 10, shank: "" },
    AN6H10A: { diameter: "6", head: "H", length: 10, shank: "A" },
    AN6DDH10A: { diameter: "6", head: "DDH", length: 10, shank: "A" },
  },
};

test("code standards parse and rebuild every sourced part number", () => {
  for (const [id, cases] of Object.entries(known)) {
    for (const [pn, sel] of Object.entries(cases)) {
      const r = P.parse(std(id), pn);
      assert.deepEqual(r.sel, sel, `${id} ${pn}: ${r.error || ""}`);
      assert.equal(P.build(std(id), r.sel), pn);
    }
  }
});

test("vendor spellings decode to the canonical form", () => {
  assert.equal(P.parse(std("ms21044"), "MS21044-N3").pn, "MS21044N3");
  assert.equal(P.parse(std("nas1352"), " nas1352 n3-8 ").pn, "NAS1352N3-8");
  assert.equal(P.parse(std("an-bolt"), "AN3H-5A").pn, "AN3H5A");
  assert.equal(P.parse(std("an-bolt"), "AN6DDH-10A").pn, "AN6DDH10A");
});

test("bad input is rejected with a message", () => {
  assert.ok(P.parse(std("nas1352"), "MS16995-1").error);
  assert.ok(P.parse(std("nas1352"), "NAS1352X3-8").error);
  assert.ok(P.parse(std("nas1352"), "NAS1352N3-200").error);
  assert.ok(P.parse(std("an-bolt"), "AN4-18A").error, "eighths digit 8 is not a length code");
  assert.ok(P.parse(std("an-bolt"), "AN960-10").error);
  assert.ok(P.parse(std("ms24693"), "MS24693C99999").error);
});

test("length codes", () => {
  assert.equal(P.sixteenths(14), '7/8"');
  assert.equal(P.sixteenths(20), '1-1/4"');
  assert.equal(P.anLength(5), '5/8"');
  assert.equal(P.anLength(10), '1"');
  assert.equal(P.anLength(12), '1-1/4"');
  assert.equal(P.anLength(27), '2-7/8"');
});

test("every code option and segment cites an existing source", () => {
  for (const s of COTS.standards) {
    for (const id of s.baseSources || []) assert.ok(s.sources[id], `${s.id}: unknown base source ${id}`);
    for (const seg of s.segments || []) {
      for (const item of seg.options || [seg]) {
        assert.ok(item.sources?.length, `${s.id} ${seg.key}/${item.code} has no source`);
        for (const id of item.sources) assert.ok(s.sources[id], `${s.id}: unknown source ${id}`);
        assert.match(item.status, /^(verified|seen)$/);
      }
    }
  }
});

test("every listed row belongs to its standard", () => {
  for (const s of COTS.standards) {
    const rows = (COTS.listings[s.id] || []).concat((COTS.sheetRows[s.id] || []).filter((r) => r.mcmaster));
    if (s.noListings) {
      // Declared: no source lists its part numbers, so it must say so instead.
      assert.equal(rows.length, 0, `${s.id} declares noListings`);
      assert.ok(s.unlistedNote, `${s.id} explains why nothing is listed`);
      continue;
    }
    assert.ok(rows.length || COTS.sheets[s.id], `${s.id} has listed rows or a sheet`);
    for (const r of rows) {
      assert.match(r.mcmaster, /^\d{4,5}[AKNT]\d{2,4}$/);
      assert.ok(r.attrs.material, `${s.id} ${r.pn} has a material heading`);
      if (s.mode === "code") {
        assert.equal(P.parse(s, r.pn).pn, r.pn, `${s.id} grammar reads listed ${r.pn}`);
      } else {
        for (const p of s.pickers) assert.ok(r.attrs[p.key], `${s.id} ${r.pn} lacks ${p.key}`);
      }
    }
  }
});

test("table standards: defaults resolve to a row, and pickers cascade", () => {
  for (const s of COTS.standards.filter((x) => x.mode === "table")) {
    const sel = Object.assign({}, s.defaults);
    const row = P.settleTable(s, sel);
    assert.ok(row, `${s.id} default resolves`);
    for (let k = 0; k < s.pickers.length; k++) assert.ok(P.tableOptions(s, sel, k).includes(sel[s.pickers[k].key]));
  }
});

test("listed equivalents cross-check (AN960 <-> NAS1149)", () => {
  const an = COTS.listings.an960.find((r) => r.pn === "AN960C10L");
  assert.ok(an, "AN960C10L listed");
  assert.ok(an.also.includes("NAS1149C0332R"));
});

test("verified links are keyed by normalised part number", () => {
  for (const [vendor, parts] of Object.entries(COTS.verified)) {
    assert.ok(COTS.vendors.some((v) => v.id === vendor), vendor);
    for (const [key, v] of Object.entries(parts)) {
      assert.equal(key, P.norm(key));
      assert.match(v.checked, /^\d{4}-\d{2}-\d{2}$/);
      if (v.listed) assert.match(v.url, /^https:\/\//);
    }
  }
});

test("vendor templates substitute the part number", () => {
  for (const l of P.vendorLinks(COTS.vendors, "NAS1352N3-8")) {
    assert.ok(l.url.includes("NAS1352N3-8"), l.url);
    assert.ok(l.link.checked);
  }
});

// ---------- raw stock data ----------
test("stock: every item fits its material's forms, tempers and dimensions", () => {
  const mats = Object.fromEntries(COTS.materials.map((m) => [m.id, m]));
  assert.ok(COTS.stockItems.length > 500);
  for (const it of COTS.stockItems) {
    const m = mats[it.alloy];
    assert.ok(m, "material " + it.alloy);
    const f = m.forms.find((x) => x.id === it.form);
    assert.ok(f, "form " + it.form);
    assert.ok((it.temper || "") in m.tempers, "temper " + it.temper);
    for (const [k] of f.dims) assert.ok(it.dims[k] != null, it.form + " missing " + k);
    assert.ok(it.offers.length > 0);
    for (const o of it.offers) {
      const pg = COTS.stockPages[o.page];
      assert.ok(pg && /^https:\/\//.test(pg[1]) && /^\d{4}-\d{2}-\d{2}$/.test(pg[2]), "page " + o.sku);
      if (o.specs != null) assert.ok(Array.isArray(COTS.stockSpecs[o.specs]));
      // the vendor's own product type names the same temper (or none)
      if (it.temper && it.alloy === "6061") assert.ok(o.type.replace(/-/g, "").includes("6061" + it.temper), o.sku + " " + o.type); // MD sometimes writes 6061T6
      // stainless: the item states exactly this grade, not a longer one (304 is not 304/304L)
      if (it.alloy !== "6061") assert.equal(/^T?([\dL/]+)/.exec(o.type)[1], it.temper.replace("-", "/"), o.sku + " " + o.type);
    }
  }
});

test("stock: the picker dimensions pick out exactly one size", () => {
  // Extra dims (pipe OD and wall) are allowed only if they never split a picker choice.
  const m = Object.fromEntries(COTS.materials.map((x) => [x.id, x]));
  const seen = new Map();
  for (const it of COTS.stockItems) {
    const f = m[it.alloy].forms.find((x) => x.id === it.form);
    const k = [it.alloy, it.form, it.temper, it.variant, ...f.dims.map(([d]) => it.dims[d])].join("|");
    assert.ok(!seen.has(k), "two sizes share picker choice " + k);
    seen.set(k, it);
  }
});

test("stock: sizes are never merged across tempers or variants", () => {
  const seen = new Set();
  for (const it of COTS.stockItems) {
    const k = [it.alloy, it.form, it.temper, it.variant, JSON.stringify(it.dims)].join("|");
    assert.ok(!seen.has(k), "duplicate group " + k);
    seen.add(k);
  }
});

test("stock: one McMaster and one Metals Depot row both appear where expected", () => {
  const rb = COTS.stockItems.find((i) => i.form === "round-bar" && i.temper === "T6511" && i.dims.diameter === 0.5);
  const skus = rb.offers.map((o) => o.sku);
  assert.ok(skus.includes("8974K28") && skus.includes("R312"), skus.join(","));
});

// ---------- M39012 (SMA) ----------
test("M39012 SMA: NEPP example and every NEPP slash sheet parse", () => {
  const s = std("m39012-sma");
  const r = P.parse(s, "M39012/55-3006");
  assert.deepEqual(r.sel, { slash: "55", repl: "-", shell: "3", dash: 6 });
  assert.equal(P.build(s, r.sel), "M39012/55-3006");
  for (const slash of ["55", "56", "57", "58", "59", "60", "61", "62", "79", "80", "81", "82", "83", "93", "94"]) {
    assert.equal(P.parse(s, `M39012/${slash}B4123`).pn, `M39012/${slash}B4123`);
  }
});

test("M39012 SMA: rejects what the sources do not define", () => {
  const s = std("m39012-sma");
  for (const bad of ["M39012/70-3006", "M39012/55-5006", "M39012/55-306", "M39012/55X3006", "M39012/55-30061"]) {
    assert.ok(P.parse(s, bad).error, bad);
  }
});

// ---------- M39012 (N, BNC, TNC) from the slash sheets ----------
test("M39012: N, BNC and TNC sheets from Supplement 1 parse to their own series", () => {
  const cases = { "m39012-n": ["01", "02", "03", "04", "05"], "m39012-bnc": ["16", "17", "18", "19", "20", "21", "22", "23", "24", "128"],
    "m39012-tnc": ["26", "27", "28", "29", "30", "31", "32", "33", "34"] };
  for (const [id, slashes] of Object.entries(cases)) {
    for (const sl of slashes) {
      const pn = `M39012/${sl}-0123`;
      assert.equal(P.parse(std(id), pn).pn, pn, pn);
      for (const other of Object.keys(cases).filter((k) => k !== id)) assert.ok(P.parse(std(other), pn).error, other + " " + pn);
    }
  }
  assert.equal(P.parse(std("m39012-n"), "M39012/1-0005").pn, "M39012/01-0005"); // leading zero optional
  for (const shell of ["0", "3", "4", "7"]) assert.ok(P.parse(std("m39012-bnc"), `M39012/16-${shell}101`).sel);
  assert.ok(P.parse(std("m39012-bnc"), "M39012/16-5101").error);
});

test("M39012: /1 and /16 dash tables decode, as printed", () => {
  const L = (slash, repl, shell, dash) => COTS.m39012.lookup({ slash, repl, shell, dash });
  assert.deepEqual([L("16", "-", "0", 101).cat, L("16", "-", "0", 101).cable], ["A", "cable group VI, M17/60-RG142 or M17/128-RG400"]);
  assert.equal(L("16", "-", "0", 101).types, "UG-88/U");
  assert.equal(L("16", "-", "7", 501).cat, "D");
  assert.equal(L("01", "-", "0", 5).types, "UG-21/U, UG-1185A/U");
  assert.equal(L("01", "-", "0", 18).cable, "cable group XB, M17/75-RG214");
  assert.equal(L("01", "B", "0", 26).note, ""); // B0026 is not marked inactive
  assert.equal(L("01", "B", "0", 8).note, "Inactive for new design.");
  assert.equal(L("16", "-", "0", 1).superseded, "M39012/16-0101");
  assert.equal(L("16", "-", "0", 111).superseded, "M39012/16-0101");
  assert.equal(L("16", "-", "7", 111).superseded, "M39012/16-7101");
  assert.ok(L("16", "-", "0", 999).absent);
  assert.ok(L("16", "B", "7", 4).absent); // table III prints B numbers only as B0xxx
  assert.equal(L("128", "-", "0", 1), null); // /128 sheet not read
  const n = Object.keys(COTS.m39012.tables["01"].dash).length + Object.keys(COTS.m39012.tables["01"].b).length;
  const b = Object.keys(COTS.m39012.tables["16"].dash).length + Object.keys(COTS.m39012.tables["16"].b).length;
  assert.deepEqual([n, b], [40, 23]); // /1: 23 A + 5 C + 4 D + 8 B; /16: 5 A + 6 C + 4 D + 8 B
});

test("M39012: sheet checks warn on plating the sheet does not allow", () => {
  assert.equal(std("m39012-bnc").check({ slash: "16", repl: "-", shell: "3", dash: 101 }).length, 1);
  assert.equal(std("m39012-bnc").check({ slash: "16", repl: "-", shell: "7", dash: 101 }).length, 0);
  assert.equal(std("m39012-sma").check({ slash: "55", repl: "-", shell: "0", dash: 6 }).length, 1);
  assert.equal(std("m39012-tnc").check({ slash: "26", repl: "-", shell: "4", dash: 101 }).length, 1);
  assert.equal(std("m39012-bnc").check({ slash: "128", repl: "-", shell: "4", dash: 1 }).length, 0); // sheet not read
});

test("connector standards only show connector vendors", () => {
  for (const v of COTS.vendors) {
    const fam = v.families || ["fasteners"];
    if (["mcmaster", "military-fasteners", "aircraftspruce", "skygeek", "univair"].includes(v.id)) assert.deepEqual(fam, ["fasteners"]);
  }
});

// ---------- spec sheet tables (data/sheets.js) ----------
const sheetOf = (id, pn) => COTS.sheets[id].index[P.norm(pn)];

/* Rows where McMaster-Carr and the sheet print something different. Each was
 * read again on the sheet, and the sheet was clear. */
const DIFFER = {
  id: ["MS27183-11", "MS35333-41", "MS35333-75", "MS35333-109", "MS35333-51"], od: ["MS35333-51"], thickness: ["MS15795-545", "MS15795-547", "MS15795-552"],
};

test("sheets: every McMaster row agrees with the military spec sheet", () => {
  let n = 0;
  const num = (s) => (s.match(/[\d.]+/g) || []).map(Number), seen = { id: [], od: [], thickness: [], black: [] };
  for (const id of Object.keys(COTS.sheets)) {
    for (const r of COTS.listings[id] || []) {
      const e = sheetOf(id, r.pn);
      assert.ok(e, `${r.pn} is in the ${id} sheet`);
      // MS51967/MS51968 Grade 8: cadmium on the sheet, black oxide as well at McMaster-Carr
      const black = /^ms5196[78]$/.test(id) && r.attrs.material === "Black-Oxide Steel";
      if (black) seen.black.push(r.pn);
      for (const k of id === "ms35338" ? ["size"] : ["material", "thread", "length", "grade"]) if (!(black && k === "material")) assert.equal(e.attrs[k], r.attrs[k], `${r.pn} ${k}`);
      if (id === "ms15795" || id === "ms27183" || id === "ms35333" || id === "ms35335")
        for (const k of ["id", "od", "thickness"]) {
          if (DIFFER[k].includes(r.pn)) { assert.notDeepEqual(num(e.attrs[k]), num(r.attrs[k]), r.pn); seen[k].push(r.pn); }
          else assert.deepEqual(num(e.attrs[k]), num(r.attrs[k]), `${r.pn} ${k}`);
        }
      if (/^ms3533[35]$/.test(id)) assert.equal(e.attrs.size, r.attrs.size, r.pn);
      if (id === "ms16562") { assert.equal(e.attrs.size, r.attrs.size, r.pn); assert.deepEqual(num(e.attrs.range), num(r.attrs.range), r.pn); }
      if (/^ms5196[78]$/.test(id)) assert.deepEqual([e.attrs.width, e.attrs.height], [r.attrs.width, r.attrs.height], r.pn);
      if (/max/.test(e.attrs.width || "")) // nominal at McMaster-Carr, maximum on the sheet
        for (const k of ["width", "height"]) assert.ok(Math.abs(num(e.attrs[k])[0] - P.sizeValue(r.attrs[k])) < 0.03, `${r.pn} ${k}: ${e.attrs[k]} ${r.attrs[k]}`);
      n++;
    }
  }
  for (const k of ["id", "od", "thickness"]) assert.deepEqual(seen[k].sort(), [...DIFFER[k]].sort());
  assert.equal(seen.black.length, 14);
  assert.equal(n, 477 + 1004 + 141 + 278);
});

test("sheets: McMaster rows that contradict the MS90728 sheet are set aside, not shown", () => {
  const rows = COTS.disputed.ms90728;
  assert.deepEqual(rows.map((r) => r.pn).sort(), ["102", "84", "86", "88", "90", "93", "98"].map((d) => "MS90728-" + d));
  for (const r of rows) {
    const e = sheetOf("ms90728", r.pn);
    assert.equal(r.attrs.thread, '7/16"-14');
    // McMaster's length is the one the sheet gives the number before
    assert.equal(sheetOf("ms90728", "MS90728-" + (r.pn.split("-")[1] - 1)).attrs.length, r.attrs.length, r.pn);
    assert.ok(e.notes.some((x) => x.includes(r.mcmaster)), r.pn);
    assert.ok(!P.stores(std("ms90728"), r.pn).some((s) => s.id === "mcmaster"), r.pn);
  }
});

test("sheets: hardware dash runs end where the sheet's columns end", () => {
  // [thread, length] of the last number of each printed column, and the number of dashes
  const last = {
    ms51021: { 3: ["2-56", "1/4"], 15: ["4-40", "1/2"], 25: ["6-32", "3/8"], 36: ["8-32", "1/2"], 49: ["10-24", "3/4"], 63: ["1/4-20", "1"], 75: ["5/16-18", "1"], 86: ["3/8-16", "1"], 96: ["1/2-13", "1"],
      109: ["4-40", "5/8"], 121: ["6-32", "7/8"], 142: ["8-32", "1"] },
    ms51023: { 3: ["0-80", "1/4"], 12: ["2-64", "5/16"], 21: ["4-48", "5/16"], 32: ["6-40", "1/2"], 42: ["8-36", "5/8"], 54: ["10-32", "3/4"], 66: ["1/4-28", "3/4"], 77: ["5/16-24", "3/4"], 87: ["3/8-24", "3/4"],
      96: ["1/2-20", "3/4"], 111: ["10-32", "1"], 124: ["1/4-28", "1 1/2"], 136: ["5/16-24", "2"], 146: ["3/8-24", "2"], 158: ["1/2-20", "3"] },
    ms51963: { 3: ["2-56", "1/4"], 16: ["4-40", "5/8"], 30: ["6-32", "1"], 43: ["8-32", "1"], 56: ["10-24", "1 1/4"], 75: ["1/4-20", "2"], 93: ["5/16-18", "2"], 112: ["3/8-16", "2 1/2"], 129: ["7/16-14", "2 1/2"],
      147: ["1/2-13", "3"], 163: ["5/8-11", "3"], 178: ["3/4-10", "3"], 191: ["7/8-9", "3"], 203: ["1-8", "3"], 218: ["4-40", "5/8"], 230: ["6-32", "7/8"], 251: ["8-32", "1"] },
    ms51964: { 3: ["0-80", "1/4"], 11: ["2-64", "1/4"], 21: ["4-48", "3/8"], 31: ["6-40", "3/8"], 43: ["8-36", "1/2"], 57: ["10-32", "1 1/4"], 72: ["1/4-28", "1 1/4"], 86: ["5/16-24", "1 1/4"], 101: ["3/8-24", "1 1/2"],
      112: ["1/2-20", "1 1/2"], 130: ["10-32", "1"], 143: ["1/4-28", "1 1/2"], 155: ["5/16-24", "2"], 165: ["3/8-24", "2"], 177: ["1/2-20", "3"], 263: ["5/8-18", "3"], 278: ["3/4-16", "3"], 291: ["7/8-14", "3"], 303: ["1-14", "3"] },
    ms24667: { 5: ["4-40", "3/4"], 11: ["6-32", "3/4"], 17: ["8-32", "1"], 25: ["10-24", "1 1/2"], 35: ["1/4-20", "2"], 47: ["5/16-18", "2 1/2"], 60: ["3/8-16", "3"], 71: ["7/16-14", "3"], 82: ["1/2-13", "3"], 91: ["5/8-11", "3"], 100: ["3/4-10", "3"] },
    ms24671: { 33: ["1/4-20", "1 1/2"], 47: ["5/16-18", "2 1/2"], 60: ["3/8-16", "3"], 71: ["7/16-14", "3"], 82: ["1/2-13", "3"], 91: ["5/8-11", "3"], 100: ["3/4-10", "3"], 115: ["3/4-10", "1"] },
    ms51959: { 10: ["2-56", "7/8"], 23: ["4-40", "1 1/2"], 38: ["6-32", "2"], 57: ["8-32", "3"], 75: ["10-24", "3"], 91: ["1/4-20", "3"], 106: ["5/16-18", "3"], 119: ["3/8-16", "3"] },
    ms35190: { 208: ["1-64", "5/8"], 218: ["2-56", "7/8"], 231: ["4-40", "1 1/2"], 246: ["6-32", "2"], 265: ["8-32", "3"], 283: ["10-24", "3"], 299: ["1/4-20", "3"], 314: ["5/16-18", "3"], 327: ["3/8-16", "3"], 339: ["7/16-14", "3"], 350: ["1/2-13", "3"] },
    ms16997: { 4: ["2-56", "1/2"], 13: ["4-40", "3/4"], 24: ["6-32", "1"], 38: ["8-32", "1 1/2"], 52: ["10-24", "2"], 70: ["1/4-20", "3"], 90: ["5/16-18", "3 1/2"], 112: ["3/8-16", "5"], 132: ["7/16-14", "4"], 159: ["1/2-13", "8"],
      182: ["5/8-11", "8"], 204: ["3/4-10", "8"], 223: ["7/8-9", "8"], 242: ["1-8", "8"] },
    ms16998: { 5: ["0-80", "1/2"], 13: ["6-40", "3/4"], 21: ["8-36", "3/4"], 35: ["10-32", "2"], 50: ["1/4-28", "2 1/4"], 65: ["5/16-24", "2 1/2"], 81: ["3/8-24", "3"], 89: ["7/16-20", "2"], 102: ["1/2-20", "3"], 113: ["5/8-18", "3"] },
    ms35307: { 326: ["1/4-20", "5"], 352: ["5/16-18", "5"], 378: ["3/8-16", "5"], 403: ["7/16-14", "5"], 429: ["1/2-13", "6"], 454: ["9/16-12", "6"], 478: ["5/8-11", "6"], 501: ["3/4-10", "6"], 523: ["7/8-9", "6"], 544: ["1-8", "6"],
      564: ["1 1/8-7", "6"], 583: ["1 1/4-7", "6"] },
    ms35308: { 326: ["1/4-28", "5"], 478: ["5/8-18", "6"], 583: ["1 1/4-12", "6"] },
    ms90726: { 26: ["1/4-28", "5"], 178: ["5/8-18", "6"], 283: ["1 1/4-12", "6"], 301: ["1 3/8-12", "6"], 318: ["1 1/2-12", "6"] },
    ms90728: { 103: ["7/16-14", "5"], 223: ["7/8-9", "6"], 318: ["1 1/2-6", "6"], 334: ["1 3/4-5", "6"], 348: ["2-4 1/2", "6"], 360: ["2 1/4-4 1/2", "6"], 372: ["2 1/2-4", "6"] },
  };
  for (const [id, want] of Object.entries(last))
    for (const [dash, [t, len]] of Object.entries(want)) {
      const a = sheetOf(id, `${id.toUpperCase()}-${dash}`).attrs;
      assert.deepEqual([a.thread.replace(/"/g, ""), a.length], [t, len + '"'], `${id} -${dash}`);
      const next = sheetOf(id, `${id.toUpperCase()}-${+dash + 1}`); // a new column starts, or nothing
      if (next && !/^ms24671$/.test(id)) assert.ok(next.attrs.thread !== a.thread || next.attrs.material !== a.material, `${id} -${+dash + 1}`);
    }
  const pins = { 10: ["1/16", "3/4"], 20: ["5/64", "1"], 30: ["3/32", "1"], 39: ["1/8", "1 1/4"], 45: ["5/32", "1 1/4"], 53: ["3/16", "1 3/4"], 61: ["7/32", "2 1/2"], 69: ["1/4", "2 1/2"], 76: ["5/16", "3"], 83: ["3/8", "3"], 89: ["7/16", "3"], 94: ["1/2", "3"] };
  for (const [d, [dia, len]] of Object.entries(pins)) for (const k of [0, 94, 188]) {
    const a = sheetOf("ms16562", "MS16562-" + (+d + k)).attrs;
    assert.deepEqual([a.size, a.length], [dia + '"', len + '"'], "MS16562-" + (+d + k));
  }
});

test("sheets: hardware notes and examples read as printed", () => {
  const e = (pn) => { const h = P.find(pn); assert.ok(h, pn); return P.sheetEntry(h.std, pn); };
  assert.deepEqual([e("MS35649-225B").attrs.thread, e("MS35649-225B").attrs.material], ["2-56", "Black-Oxide Brass"]);
  assert.equal(e("MS35650-325B").attrs.thread, "2-64");
  assert.match(e("MS24667-1ZL").attrs.material, /Zinc.*self-locking/);
  assert.deepEqual([e("MS24667-1ZL").attrs.thread, e("MS24667-1ZL").attrs.length], ["4-40", '1/4"']);
  assert.deepEqual([e("MS51964-1").attrs.thread, e("MS51964-1").attrs.length], ["0-80", '1/8"']);
  assert.deepEqual([e("MS15795-801B").attrs.id, e("MS15795-801B").attrs.od], ['0.078"', '0.188"']);
  assert.deepEqual([e("MS16562-1").attrs.size, e("MS16562-1").attrs.length], ['1/16"', '3/16"']);
  assert.match(e("MS51964-120").notes.join(" "), /prints -120 twice/);
  assert.match(e("MS51967-1").notes[0], /MS51967-2 /);
  assert.match(e("MS15795-804").notes[0], /AN960-C4/);
  assert.match(e("MS90728-84").notes.join(" "), /21 June 1976.*3\/4" long/);
  assert.equal(P.find("MS35333-155B"), null); // black finish is only for the small carbon steel washers
  assert.equal(P.find("MS35649-222B"), null); // no finish letter with cadmium
  // AN505 numbers print their own size, and MS35190 Table II gives the replacement
  const an505 = { "2-56": [[3, 210], [12, 217]], "4-40": [[3, 220], [24, 231]], "6-32": [[3, 233], [32, 246]], "8-32": [[4, 249], [48, 265]], "10-24": [[5, 268], [48, 283]], '1/4"-20': [[5, 284], [48, 299]], '5/16"-18': [[8, 302], [48, 314]], '3/8"-16': [[8, 315], [48, 327]] };
  for (const [t, list] of Object.entries(an505)) for (const [x, d] of list) assert.deepEqual([e("MS35190-" + d).attrs.thread, e("MS35190-" + d).attrs.length], [t, P.sixteenths(x).replace("-", " ")], "-" + d);
});

test("sheets: MS16995/MS16996 sizes agree with the NAS1352/NAS1351 numbers McMaster prints beside them", () => {
  const coarse = { "02": "2-56", "04": "4-40", "06": "6-32", "08": "8-32", 3: "10-24", 4: '1/4"-20', 5: '5/16"-18', 6: '3/8"-16', 8: '1/2"-13', 10: '5/8"-11' };
  const fineT = { "00": "0-80", 3: "10-32", 4: '1/4"-28', 5: '5/16"-24', 6: '3/8"-24' };
  let n = 0;
  for (const [id, threads] of [["ms16995", coarse], ["ms16996", fineT]]) {
    for (const r of COTS.sheetRows[id].filter((x) => x.mcmaster)) {
      const [, dia, len] = /C(\d+)-(\d+)$/.exec(r.also[0]);
      assert.equal(r.attrs.thread, threads[dia], r.pn);
      assert.equal(r.attrs.length, P.sixteenths(+len).replace("-", " "), r.pn);
      n++;
    }
  }
  assert.equal(n, 95);
});

test("sheets: the examples printed in the sheets come out as printed", () => {
  const cases = {
    ms24693: { "MS24693-A28": ['6-32', '1/2"'], "MS24693-B54": ["8-32", '1"'], "MS24693-BB80": ["10-24", '1 1/2"'], "MS24693-C202": ["4-48", '1/4"'],
      "MS24693-CB132": ['5/16"-18', '3"'], "MS24693-N254": ["8-36", '1"'], "MS24693-NB106": ['1/4"-20', '2"'], "MS24693-S2": ["4-40", '1/4"'],
      "MS24693-U154": ['3/8"-16', '3"'], "MS24693-206B": ["4-48", '1/2"'] },
    ms24694: { "MS24694-S1": ["8-32", '9/32"'], "MS24694-A100": ['1/4"-28', '27/32"'], "MS24694-C250": ['7/16"-20', '2 1/32"'] },
    ms27039: { "MS27039-0809": ["8-32", '19/32"'], MS27039C0809: ["8-32", '19/32"'], MS27039DD0809: ["8-32", '19/32"'] },
  };
  for (const [id, list] of Object.entries(cases)) {
    for (const [pn, want] of Object.entries(list)) {
      const e = sheetOf(id, pn);
      assert.deepEqual([e.attrs.thread, e.attrs.length], want, pn);
      assert.equal(P.norm(P.parse(std(id), pn).pn), P.norm(pn));
    }
  }
  // last dash number of columns whose count would shift if a length were missed
  const last = { "MS90725-103": '5"', "MS90725-244": '6"', "MS90725-318": '6"', "MS90725-372": '6"', "MS90725-401": '8"' };
  for (const [pn, len] of Object.entries(last)) assert.equal(sheetOf("ms90725", pn).attrs.length, len, pn);
  assert.equal(sheetOf("ms24693", "MS24693C310").attrs.length, '3"');
  assert.equal(sheetOf("ms51957", "MS51957-119").attrs.length, '3"');
});

test("sheets: no two rows of a standard share a part number, and none repeats a picker choice", () => {
  for (const [id, rows] of Object.entries(COTS.sheetRows)) {
    const pns = new Set(rows.map((r) => P.norm(r.pn)));
    assert.equal(pns.size, rows.length, id);
    const s = std(id), picks = new Set(rows.map((r) => s.pickers.map((p) => r.attrs[p.key]).join("|")));
    assert.equal(picks.size, rows.length, id + " pickers");
    assert.ok(s.sources.sheet, id + " cites its sheet");
    for (const r of rows) if (!r.mcmaster) assert.equal(r.source, "sheet");
  }
});

test("MS35206: lengths agree with the sheet's own AN515/AN526 replacement table", () => {
  // Table III: old AN dash = length in 1/16", new = MS35206 dash. Read separately from table I.
  const t3 = {
    "2-56": "2:201 3:202 4:203 5:204 6:205 7:206 8:207 10:208 12:209",
    "4-40": "3:212 4:213 5:214 6:215 7:216 8:217 10:218 12:219 14:220 16:221 18:324 20:222 22:325 24:223 28:326",
    "6-32": "3:225 4:226 5:227 6:228 7:229 8:230 9:327 10:231 12:232 14:233 16:234 18:328 20:235 22:329 24:236 28:237 30:361 32:238 36:330",
    "8-32": "4:241 5:242 6:243 7:244 8:245 9:331 10:246 12:247 14:248 16:249 18:332 20:250 22:333 24:251 28:252 30:334 32:253 36:254 40:255 44:256 48:257",
    "10-24": "4:259 5:260 6:261 7:262 8:263 9:337 10:264 12:265 14:266 16:267 18:338 20:268 22:339 24:269 28:270 30:340 32:271 36:272 40:273 44:274 48:275",
    '1/4"-20': "5:276 6:277 7:278 8:279 9:343 10:280 12:281 14:282 16:283 18:344 20:284 22:345 24:285 28:286 30:346 32:287 36:288 40:289 44:290 48:291",
    '5/16"-18': "8:294 10:295 12:296 14:297 16:298 18:350 20:299 22:351 24:300 28:301 30:352 32:302 36:303 40:304 44:305 48:306",
    '3/8"-16': "8:307 10:308 12:309 14:310 16:311 18:356 20:312 22:357 24:313 28:314 30:358 32:315 36:316 40:317 44:318 48:319",
  };
  let n = 0;
  for (const [thread, list] of Object.entries(t3)) {
    for (const [len, dash] of list.split(" ").map((x) => x.split(":"))) {
      const e = sheetOf("ms35206", "MS35206-" + dash);
      assert.deepEqual([e.attrs.thread, e.attrs.length], [thread, P.sixteenths(+len).replace("-", " ")], "-" + dash);
      n++;
    }
  }
  assert.equal(n, 137);
  // 201 to 362 with no gaps, each in cadmium and zinc
  for (let d = 201; d <= 362; d++) assert.ok(sheetOf("ms35206", "MS35206-" + d), "-" + d);
  assert.equal(Object.keys(COTS.sheets.ms35206.index).length, 324);
  assert.equal(sheetOf("ms35206", "MS35206-201Z").attrs.material, "Zinc-Plated Steel");
  assert.equal(sheetOf("ms35206", "MS35206-360").attrs.length, '3 1/2"');
  assert.equal(sheetOf("ms35206", "MS35206-328").notes.length, 0); // no footnote on this one
  assert.equal(sheetOf("ms35206", "MS35206-329").notes.length, 1);
});

test("sheets: dash numbers carry the sheet's own cautions", () => {
  assert.match(sheetOf("ms51957", "MS51957-120").notes[0], /inactive for new design/);
  assert.match(sheetOf("ms51957", "MS51957-22").notes[0], /non-stock/);
  assert.equal(sheetOf("ms51957", "MS51957-45").notes.length, 0);
  assert.equal(sheetOf("ms51957", "MS51957-1S316").attrs.material, "316 Stainless Steel");
});

test("AN bolts: actual length and grip from the sheet", () => {
  assert.deepEqual(COTS.anBoltSize("6", 10), { length: '1-5/64"', grip: '7/16"' });
  assert.deepEqual(COTS.anBoltSize("4", 4), { length: '17/32"', grip: '1/16"' }); // McMaster: 17/32"
  assert.deepEqual(COTS.anBoltSize("4", 12), { length: '1-9/32"', grip: '13/16"' }); // McMaster: 1 9/32"
  assert.deepEqual(COTS.anBoltSize("3", 3), { length: '15/32"', grip: '1/16"' });
  assert.equal(COTS.anBoltSize("20", 14), null);
  assert.equal(COTS.anBoltSize("6", 81), null);
});

test("M39012: /2, /21, /26 and /28 dash tables decode, as printed", () => {
  const L = (slash, repl, shell, dash) => COTS.m39012.lookup({ slash, repl, shell, dash });
  assert.deepEqual([L("26", "-", "0", 101).cat, L("26", "-", "0", 101).cable], ["A", "cable group VI, M17/60-RG142 or M17/128-RG400"]);
  assert.equal(L("26", "-", "0", 1).superseded, "M39012/26-0101");
  assert.equal(L("26", "B", "0", 16).cable, "M17/84-RG223");
  assert.equal(L("28", "-", "7", 503).cat, "D");
  assert.equal(L("28", "-", "0", 21).superseded, "M39012/28-0012");
  assert.deepEqual([L("02", "-", "0", 104).kind, L("02", "-", "0", 101).kind], ["receptacle", "plug"]);
  assert.equal(L("02", "-", "0", 168).cable, "M17/228-00002 (armored)");
  assert.equal(L("02", "B", "0", 44).note, "");
  assert.equal(L("21", "-", "0", 2).note, "Not for new design.");
  assert.ok(L("21", "-", "0", 4).absent);
  for (const [k, t] of Object.entries(COTS.m39012.tables)) {
    for (const [old, now] of Object.entries(t.old)) {
      assert.ok(!t.dash[old] && !t.dash[old.slice(1)], `/${k} -${old} is not both current and superseded`);
      const map = now[0] === "B" ? t.b : t.dash;
      const to = map[now.slice(1)] || map[now.slice(2)] || t.superseded?.[now.slice(2)];
      assert.ok(to, `/${k} ${now} exists`);
    }
  }
});

test("QPL-39012: makers attach to real part numbers", () => {
  const q = COTS.qpl39012;
  assert.equal(q.date, "2016-09-29");
  assert.ok(Object.keys(q.pins).length > 700);
  for (const [pn, makers] of Object.entries(q.pins)) {
    const hits = COTS.standards.filter((s) => s.family === "connectors" && P.parse(s, pn).sel);
    assert.equal(hits.length, 1, pn);
    for (const [maker, mpn] of makers) assert.ok(maker && mpn && !/,$/.test(mpn), pn);
  }
  // Same numbers on Amphenol RF's own 2014 list.
  assert.ok(q.pins["M39012/01-0005"].some((m) => m[0] === "Amphenol RF" && m[1] === "82-4352"));
  assert.ok(std("m39012-n").qpl("M39012/01-0005").makers.length > 2);
  assert.equal(std("m39012-n").qpl("M39012/01-0999"), null);
});

// ---------- search by description and parts list (find.js) ----------
const top = (q) => COTS.find.search(q).results.map((r) => r.pn);

test("search: size, length, type and material find the expected parts", () => {
  const want = {
    "10-32 x 1/2 stainless socket head": "NAS1351C3-8",
    '1/4"-20 x 1-1/4" hex bolt': "MS90725-10",
    "1/4-20 X 1 1/4 hex head cap screw": "MS90725-10",
    "4-40 x .5 pan head black oxide": "MS51957-17B",
    "5/16-18 x 1 shcs alloy": "NAS1352-5-16",
    "6-32 1/2 pan head zinc": "MS35206-230Z",
    "#10 flat washer stainless": "NAS1149C0332R",
    "1/4 lock washer 316": "MS35338-139",
    "1/4-28 nyloc nut stainless": "MS21044C4",
    "tnc plug rg-142": "M39012/26-0101",
    "n male rg214": "M39012/01-0018",
    "1-8 x 3 hex bolt": "MS90725-234",
  };
  for (const [q, pn] of Object.entries(want)) assert.ok(top(q).includes(pn), `${q} -> ${pn}, got ${top(q).slice(0, 5)}`);
});

test("search: every result matches the thread and length asked for", () => {
  for (const r of COTS.find.search("10-32 x 3/4 screw", 500).results) {
    assert.match(r.text, /10-32/, r.pn);
    if (!r.near) assert.match(r.text, /3\/4"/, r.pn);
  }
  // A length that is not exact is marked, and only offered when the standard has no exact one.
  const near = COTS.find.search("10-32 x 1/2 structural pan head").results;
  assert.ok(near.length && near.every((r) => r.near && r.std.id === "ms27039"));
  // Coarse is not offered for fine, and stainless is not offered for brass.
  assert.ok(!top("10-32 x 1/2 pan head").some((p) => p.startsWith("MS51957")));
  assert.ok(COTS.find.search("8-32 x 3/8 flat head brass").results.every((r) => /Brass/.test(r.text)));
});

test("search: says what it did not use, and does not guess", () => {
  assert.deepEqual(COTS.find.search("10-32 x 1/2 purple socket").query.ignored, ["purple"]);
  assert.equal(COTS.find.search("purple widget").total, 0);
  assert.match(COTS.find.search("M5 x 10 socket head").message, /Metric/);
  assert.equal(COTS.find.search("").total, 0);
});

test("search: every offered part number reads back as itself", () => {
  for (const q of ["screw", "bolt", "nut", "washer", "connector", "drilled bolt"]) {
    const r = COTS.find.search(q, 1e6);
    assert.ok(r.total > 10, q);
    for (const x of r.results) assert.equal(P.find(x.pn)?.pn, x.pn, x.pn);
  }
});

test("parts list: quantity on either side, spreadsheet tabs, unreadable lines kept", () => {
  const rows = COTS.find.readList("MS51957-45, 100\n25 NAS1352C3-8\r\n\nM39012/26-0101\t5\nfoo 3\nAN3H-5A x10\nMS21042L3");
  assert.deepEqual(rows.map((r) => [r.pn, r.qty]), [["MS51957-45", 100], ["NAS1352C3-8", 25], ["M39012/26-0101", 5], [null, null], ["AN3H5A", 10], ["MS21042L3", null]]);
  assert.equal(rows[3].line, "foo 3");
});

// ---------- store records ----------
test("store records: each one belongs to a part the site can show, and its link names that part", () => {
  const spell = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  let n = 0;
  for (const [vendor, recs] of Object.entries(COTS.verified)) {
    assert.ok(COTS.vendors.some((v) => v.id === vendor), vendor);
    for (const [key, r] of Object.entries(recs)) {
      if (!r.listed) continue;
      assert.ok(spell(decodeURIComponent(r.url)).includes(key) || spell(r.title).includes(key), `${vendor} ${key} ${r.url} ${r.title}`);
      assert.match(r.checked, /^2026-\d\d-\d\d$/);
      n++;
    }
  }
  assert.ok(n > 5000, String(n));
});

test("AN bolts: lengths agree with the actual lengths Univair prints in its URLs", () => {
  const inch = (p) => (p.length === 3 ? p[0] + p[1] / p[2] : p.length === 2 ? p[0] / p[1] : p[0]);
  const val = (s) => { const m = /^(?:(\d+)-)?(\d+)\/(\d+)"$/.exec(s); return m ? +(m[1] || 0) + m[2] / m[3] : parseFloat(s); };
  let same = 0;
  for (const r of Object.values(COTS.verified.univair)) {
    const m = /\/an(\d+)h?-?(\d+)a?-.*?-x-(?:x-)?([\d-]+)-inch/.exec(r.url || "");
    if (!m) continue;
    const s = COTS.anBoltSize(m[1], +m[2]);
    if (Math.abs(val(s.length) - inch(m[3].split("-").map(Number))) < 0.001) same++;
  }
  assert.ok(same >= 290, String(same));
});

// ---------- cotter pins, fine pan head screws, thread inserts ----------
const pairs = (s) => s.split(" ").map((x) => x.split(":"));

test("MS35207: lengths agree with the sheet's own AN520 replacement table", () => {
  // Table III, read separately from table I: AN520 dash = length in 1/16".
  const t3 = {
    "2-64": "3:202 4:203 5:204 6:205 7:206 8:207 10:208 12:209",
    "4-48": "3:212 4:213 5:214 6:215 7:216 8:217 12:219 14:220 16:221 20:222 24:223",
    "6-40": "4:226 5:227 6:228 7:229 8:230 10:231 12:232 14:233 16:234 20:235 24:236 28:237 32:238",
    "8-36": "4:241 5:242 6:243 7:244 8:245 10:246 12:247 14:248 16:249 20:250 24:251 28:252 32:253 36:254 40:255 44:256 48:257",
    "10-32": "4:259 5:260 6:261 7:262 8:263 10:264 12:265 14:266 16:267 20:268 24:269 28:270 32:271 36:272 40:273 44:274 48:275",
    '1/4"-28': "6:277 7:278 8:279 10:280 12:281 14:282 16:283 20:284 24:285 28:286 32:287 36:288 40:289 44:290 48:291",
  };
  for (const [thread, list] of Object.entries(t3)) for (const [len, dash] of pairs(list)) {
    const e = sheetOf("ms35207", "MS35207-" + dash);
    assert.deepEqual([e.attrs.thread, e.attrs.length], [thread, P.sixteenths(+len).replace("-", " ")], "-" + dash);
  }
  for (let d = 201; d <= 319; d++) assert.ok(sheetOf("ms35207", "MS35207-" + d), "-" + d);
  assert.equal(Object.keys(COTS.sheets.ms35207.index).length, 238);
  assert.equal(sheetOf("ms35207", "MS35207-319").attrs.length, '3"');
});

test("MS24665: sizes agree with the sheet's own AN380/AN381 replacement table", () => {
  // Table VIII. AN380 (cadmium) dash: diameter in 1/32", length in 1/4". AN381 (CRES): diameter in 1/32" (15 = 3/64", 25 = 5/64"), length in 1/16".
  const an380 = { 1: "2:5 3:7 4:9", 2: "2:132 3:134 4:136 5:138 6:140 7:142 8:143", 3: "2:281 3:283 4:285 5:287 6:289 7:291 8:292",
    4: "2:349 3:351 4:353 5:355 6:357 7:359 8:360 10:362", 5: "3:418 4:419 5:421 6:423 7:425 8:426 10:428", 6: "6:495 8:498 10:500 12:502", 8: "8:625 10:627 12:628 14:629 16:630" };
  const an381 = { 1: "8:22 12:24 16:26", 15: "8:86 12:88 16:90 20:91 24:92 28:93 32:94", 2: "8:151 12:153 16:155 20:157 24:159 28:161 32:162",
    25: "8:227 12:229 16:231 20:233 24:235 28:237 32:238", 3: "8:298 12:300 16:302 20:304 24:306 28:308 32:309", 4: "8:366 12:368 16:370 20:372 24:374 28:376 32:377 36:378",
    5: "12:436 16:437 20:439 24:441 28:443 32:444 36:445 40:446", 6: "24:513 28:515 32:516 36:517 40:518 48:520", 7: "32:580 36:581 40:582",
    8: "32:640 36:641 40:642 48:643 56:644 64:645", 10: "32:701 36:702 40:703" };
  let n = 0;
  for (const [table, per, mat] of [[an380, 4, /^Cadmium-Plated Steel$/], [an381, 1, /^Corrosion-Resistant/]]) {
    for (const [d, list] of Object.entries(table)) for (const [len, dash] of pairs(list)) {
      const a = sheetOf("ms24665", "MS24665-" + dash).attrs;
      assert.ok(Math.abs(P.sizeValue(a.size) - ({ 15: 1.5, 25: 2.5 }[d] || +d) / 32) < 1e-9, "-" + dash);
      assert.equal(P.sizeValue(a.length), (len * per) / 16, "-" + dash);
      assert.match(a.material, mat);
      n++;
    }
  }
  assert.ok(n > 95, String(n));
});

test("MS24665: every dash number is used once, and the cautions are the sheet's", () => {
  const rows = COTS.sheetRows.ms24665, per = {};
  for (const r of rows) per[r.attrs.material] = (per[r.attrs.material] || 0) + 1;
  assert.equal(new Set(rows.map((r) => r.pn)).size, rows.length);
  assert.equal(per["Phosphate-Coated Steel"], 4);
  assert.equal(per["Black-Finish Brass"], per["Cadmium-Plated Steel"] + 1); // brass alone has 7/16 x 1 1/2
  assert.equal(per["Corrosion-Resistant (Stainless) Steel"], per["Black-Finish Brass"] + 7); // -1001 to -1003 and -1010 to -1013
  const e = (d) => sheetOf("ms24665", "MS24665-" + d);
  assert.deepEqual([e(39).attrs.material, e(39).attrs.size, e(39).attrs.length], ["Black-Finish Brass", '1/32"', '1/2"']); // the sheet's example
  assert.deepEqual([e(908).attrs.length, e(927).attrs.length, e(998).attrs.length], ['6"', '6"', '6"']);
  assert.equal(e(151).attrs.hole, '0.078"');
  assert.equal(e(151).notes.length, 0);
  for (const d of [227, 691, 995, 660]) assert.match(e(d).notes[0], /not a preferred size/);
  assert.equal(e(630).notes.length, 0);
  assert.ok(!e(3)); // cancelled in table VII
});

test("MS21209: numbers and nominal lengths as printed", () => {
  // Reference lengths printed in the sheet, coarse then fine.
  const ref = { C0215: ".129", C0315: ".148", "C1-10": ".190", "C1-15": ".285", "C2-15": ".324", "C5-15": ".469", "C6-15": ".562", "C7-15": ".656", C1015: ".938", C1415: "1.312",
    C1815: "1.688", C2215: "2.062", C0325: ".248", C0625: ".345", "C5-25": ".781", "C6-25": ".938", "C7-25": "1.094", C1425: "2.188", C1825: "2.812", C2225: "3.438", C2430: "4.500",
    F0310: ".099", F0815: ".246", "F1-15": ".285", "F4-25": ".625", "F7-10": ".438", "F9-10": ".562", F1025: "1.562", F1615: "1.500", "F9-30": "1.688" };
  for (const [d, len] of Object.entries(ref)) {
    const want = (len[0] === "." ? "0" : "") + len + '"';
    assert.equal(sheetOf("ms21209", "MS21209" + d).attrs.length.split(" ")[0], want, d);
  }
  assert.equal(sheetOf("ms21209", "MS21209C0415").attrs.thread, "4-40"); // the sheet's three examples
  assert.match(sheetOf("ms21209", "MS21209F4-20L").attrs.material, /Dry Film/);
  assert.deepEqual([sheetOf("ms21209", "MS21209F1225P").attrs.thread, sheetOf("ms21209", "MS21209F1225P").attrs.material], ['3/4"-16', "Cadmium-Plated Stainless Steel"]);
  assert.equal(COTS.sheetRows.ms21209.length, (22 + 19) * 5 * 3);
  assert.ok(!sheetOf("ms21209", "MS21209C1210X"));
});

test("MS122076 thru MS122115: one number per thread, unnotched points to notched", () => {
  const t = (n) => sheetOf("ms122076", "MS122" + n)?.attrs.thread;
  assert.deepEqual(["095", "115", "076", "077", "078", "079", "080", "081", "085", "088", "090", "094"].map(t),
    ["2-56", "3-48", "4-40", "5-40", "6-32", "8-32", "10-24", '1/4"-20', '1/2"-13', '3/4"-10', '1"-8', '1 1/2"-6']);
  assert.equal(COTS.sheetRows.ms122076.length, 40); // 076 to 115, all assigned
  for (let n = 96; n <= 114; n++) {
    const e = sheetOf("ms122076", "MS122" + String(n).padStart(3, "0")), to = /MS1220(\d\d)/.exec(e.notes[0])[1];
    assert.equal(+to, n - 20);
    assert.equal(e.attrs.thread, t("0" + to));
  }
});

test("M39012 SMA: every number on DLA's qualified list is in the /55, /57, /60 and /61 sheets", () => {
  let n = 0;
  for (const pn of Object.keys(COTS.qpl39012.pins)) {
    if (!/^M39012\/(55|57|60|61)/.test(pn)) continue;
    const sel = P.parse(std("m39012-sma"), pn).sel, L = COTS.m39012.lookup(sel);
    assert.ok(L && !L.absent && !L.superseded, pn);
    assert.deepEqual(std("m39012-sma").check(sel), [], pn);
    n++;
  }
  assert.equal(n, 122);
});

test("M39012 SMA: dash tables decode, as printed", () => {
  const L = (slash, repl, shell, dash) => COTS.m39012.lookup({ slash, repl, shell, dash });
  assert.equal(L("55", "-", "3", 6).cable, "cable group I, M17/93-RG178");
  assert.match(L("55", "-", "4", 109).note, /No safety wire holes/);
  assert.match(L("55", "-", "3", 110).note, /use the 109 number.*No safety wire holes/);
  assert.equal(L("55", "-", "3", 602).cat, "D");
  assert.ok(L("57", "-", "3", 106).absent); // /57 has no version without wire holes
  assert.ok(L("57", "-", "3", 602).absent);
  assert.equal(L("55", "-", "3", 11).superseded, "M39012/55B3011");
  assert.equal(L("55", "-", "4", 124).superseded, "M39012/55B4124");
  assert.equal(L("57", "B", "3", 15).note, "Inactive for new design.");
  assert.equal(L("57", "B", "3", 22).note, "");
  assert.ok(L("55", "B", "0", 11).absent);
  assert.deepEqual([L("60", "-", "3", 1).cable, L("60", "-", "3", 2).cable].map((c) => /(\d)-hole/.exec(c)[1]), ["4", "2"]);
  assert.match(L("61", "-", "4", 1).cable, /rear mount/);
  assert.match(L("61", "-", "4", 2).cable, /front mount/);
  assert.ok(L("61", "-", "3", 3).absent);
  assert.equal(COTS.m39012.lookup({ slash: "128", repl: "-", shell: "0", dash: 1 }), null); // /128 sheet not read
  // Table VI: the field-replaceable crimp part for each B number takes one of the same cables.
  const crimp = { "011": "025", "012": "026", "013": "027", "014": "029", "015": "028", "016": "028", "017": "029" };
  const rg = (c) => c.match(/RG\d+/g);
  for (const s of ["55", "57"]) for (const [b, c] of Object.entries(crimp)) {
    const t = COTS.m39012.tables[s];
    assert.ok(rg(t.b[b]).some((x) => rg(t.dash[c][1]).includes(x)), `/${s} B${b} -> ${c}`);
    assert.equal(t.b[b], t.b[String(+b + 7).padStart(3, "0")]);
  }
});

test("search: cotter pins, inserts and SMA by cable", () => {
  const want = { "1/16 x 1/2 stainless cotter pin": "MS24665-151", "3/32 x 1 cotter pin cad": "MS24665-285", "10-32 x 1.5D helicoil": "MS21209F1-15",
    "1/4-20 threaded insert 2d": "MS21209C4-20", "8-32 free running insert": "MS122079", "10-32 x 1/2 pan head cad": "MS35207-263", "sma plug rg-316": "M39012/55-3007" };
  for (const [q, pn] of Object.entries(want)) assert.ok(top(q).includes(pn), `${q} -> ${pn}, got ${top(q).slice(0, 5)}`);
  assert.ok(COTS.find.search("8-32 locking helicoil").results.every((r) => r.std.id === "ms21209"));
  assert.deepEqual(COTS.find.search("10-32 x 1.5D helicoil").query.ignored, []);
  assert.equal(COTS.find.search("10-32 x 1/2 pan head nylon locknut").total, 0);
  assert.deepEqual(COTS.find.search("3d washer").query.tags.filter((x) => x === "3D"), []); // a length only for inserts
  for (const q of ["cotter pin", "insert"]) for (const x of COTS.find.search(q, 1e6).results) assert.equal(P.find(x.pn)?.pn, x.pn, x.pn);
});

test("M39012: every qualified number is in the /3, /4, /19, /27, /31, /79 and /93 sheets", () => {
  let n = 0;
  const unclear = [];
  for (const pn of Object.keys(COTS.qpl39012.pins)) {
    const m = /^M39012\/(03|04|19|27|31|79|93)([-B])(\d)(\d{3})$/.exec(pn);
    if (!m) continue;
    const sel = { slash: m[1], repl: m[2], shell: m[3], dash: +m[4] }, L = COTS.m39012.lookup(sel);
    assert.ok(L && !L.absent, pn);
    if (L.unclear) unclear.push(pn);
    const s = COTS.standards.find((x) => x.family === "connectors" && !P.parse(x, pn).error);
    assert.deepEqual(s.check(sel), [], pn);
    n++;
  }
  assert.deepEqual(unclear, ["M39012/27-0002"]); // named only in table V of the sheet
  assert.equal(n, 99);
});

test("M39012: /3, /4, /19, /27, /31, /79 and /93 decode, as printed", () => {
  const L = (slash, repl, shell, dash) => COTS.m39012.lookup({ slash, repl, shell, dash });
  assert.equal(L("03", "-", "0", 12).cable, "cable group X, M17/86-00001 or M17/127-RG393");
  assert.equal(L("03", "-", "7", 138).cable, "M17/228-00002 (armored)");
  assert.equal(L("03", "-", "0", 7).superseded, "M39012/03B0003");
  assert.match(L("03", "-", "0", 17).unclear, /two replacements/);
  assert.equal(L("03", "B", "0", 22).note, "");
  assert.equal(L("04", "-", "0", 2).types, "UG-58/U");
  assert.match(L("04", "-", "7", 1).cable, /hermetic/);
  assert.equal(L("19", "-", "0", 118).superseded, "M39012/19-0102");
  assert.equal(L("19", "-", "0", 101).types, "UG-909/U");
  assert.match(L("19", "-", "0", 117).unclear, /X017/);
  assert.equal(L("27", "-", "0", 135).cable, "M17/225-00002 (armored)");
  assert.ok(L("27", "-", "7", 135).absent); // printed only as 0135
  assert.equal(L("27", "-", "7", 101).cat, "A");
  assert.match(L("31", "-", "0", 2).cable, /\.250/);
  assert.equal(std("m39012-tnc").check({ slash: "31", repl: "-", shell: "7", dash: 1 }).length, 1);
  assert.deepEqual([L("79", "-", "3", 9).cat, L("79", "-", "4", 107).cat, L("79", "-", "3", 310).cat], ["A", "E", "F"]);
  assert.match(L("79", "-", "3", 207).note, /OEM/);
  assert.equal(L("79", "-", "3", 210).note, "");
  assert.ok(L("79", "-", "4", 109).absent);
  assert.match(L("79", "-", "4", 106).unclear, /contradicts/);
  assert.ok(L("79", "B", "4", 1).absent); // B4001 is not in table V
  assert.equal(L("79", "B", "3", 101).note, "Inactive for new design. No safety wire holes.");
  assert.equal(L("79", "B", "4", 104).note, "No safety wire holes.");
  assert.equal(L("79", "-", "4", 801).superseded, "M39012/79B4003");
  assert.match(L("93", "-", "3", 3).cable, /\.093/);
  assert.equal(std("m39012-sma").check({ slash: "93", repl: "-", shell: "0", dash: 1 }).length, 1);
});

test("M39012: category B cables agree with each sheet's own replacement table, except where flagged", () => {
  // [B number, crimp (C) dash] from table V of /3 and /27, table VI of /19, table VII of /79.
  const pairs = { "03": "003:013 004:014 005:015 010:020 011:021", "19": "003:013 004:014 005:013 006:014 007:015 008:016 012:017",
    "27": "005:010 006:011 007:012 008:013 009:014 015:010 016:011 019:012 020:022",
    "05": "002:004 003:005 008:014 009:004 011:017", "17": "004:013 005:014 006:013 007:014 008:015 009:016 012:017 221:222", "18": "004:013 005:014 006:013 007:014 008:015 009:016 012:017", "20": "002:006 003:007",
    "29": "005:010 006:011 007:012 008:013 009:014 015:010 016:011 019:012 020:022", "30": "005:010 006:011 007:012 008:013 009:014 015:010 016:011 020:022",
    "56": "011:025 012:026 013:027 014:029 015:028 016:028 017:029 018:025 019:026 020:027 021:029 022:028 023:028 024:029",
    "58": "011:025 012:026 013:027 014:029 015:028 016:028 017:029 018:025 019:026 020:027 021:029 022:028 023:028 024:029",
    "59": "011:025 012:026 013:027 014:029 015:028 016:028 017:029 018:025 019:026 020:027 021:029 022:028 023:028 024:029",
    "80": "3001:3005 3101:3105 3002:3006 3102:3106 003:007 103:107 004:008 104:108", "81": "3001:3005 3002:3006 003:007 004:008",
    "82": "3001:3005 3002:3006 003:007 004:008", "83": "3001:3005 3002:3006 003:007 004:008", "92": "001:003 101:103",
    "79": "3001:007 3002:008 003:011 004:012 103:111 104:112" };
  // Cables of similar size take the same crimp part: RG58/RG303 (VIA), RG142/RG223/RG400 (VIB), RG59/62/210/302 (VIIA), and so on.
  const family = { 58: "a", 303: "a", 142: "b", 223: "b", 400: "b", 122: "c", 302: "d", 71: "e", 316: "f", 174: "f", 210: "d", 59: "g", 62: "g", 144: "h", 11: "h",
    216: "i", 214: "j", 393: "j", 213: "k", 165: "k", 212: "l", 222: "l", 405: "m", 402: "n", 178: "o" };
  const fams = (c) => (c.match(/RG-?0?\d+/g) || []).map((x) => family[+x.replace(/\D/g, "")]);
  const differ = [];
  for (const [s, list] of Object.entries(pairs)) for (const p of list.split(" ")) {
    const [b, c] = p.split(":"), t = COTS.m39012.tables[s];
    if (s === "03" && b === "003") continue; // X013 prints M17/112 with the wrong RG number
    if (!fams(t.b[b]).some((f) => fams(t.dash[c][1]).includes(f))) differ.push(s + b);
  }
  assert.deepEqual(differ.sort(), ["27007", "27008", "27009", "27015"]);
  for (const d of differ) assert.match(COTS.m39012.tables["27"].bNote[d.slice(2)], /^Confirm the cable/);
});

test("search: semirigid and PC board connectors", () => {
  for (const [q, pn] of Object.entries({ "sma plug rg405": "M39012/79-3007", "sma semirigid rg-402": "M39012/79-3008", "bnc jam nut rg142": "M39012/19-0101",
    "tnc plug rg316": "M39012/27-0018", "type n jam nut rg393": "M39012/03-0012", "sma pcb jack": "M39012/93-3001", "sma right angle plug rg316": "M39012/56-3007",
    "bnc right angle rg142": "M39012/20-0101", "tnc flange rg400": "M39012/29-0101" })) assert.ok(top(q).includes(pn), `${q} -> ${pn}, got ${top(q).slice(0, 6)}`);
});

test("M39012: every qualified number resolves on every sheet we have read", () => {
  const unclear = [], unread = {};
  let n = 0;
  for (const pn of Object.keys(COTS.qpl39012.pins)) {
    const m = /^M39012\/(\d+)([-B])(\d)(\d{3})$/.exec(pn), sel = { slash: m[1], repl: m[2], shell: m[3], dash: +m[4] }, L = COTS.m39012.lookup(sel);
    if (!L) { unread[m[1]] = (unread[m[1]] || 0) + 1; continue; }
    n++;
    if (["05", "33", "17", "18", "20", "22", "23", "24", "29", "30", "32", "34", "56", "58", "59", "62", "80", "81", "82", "83", "92", "94"].includes(m[1])) {
      assert.ok(!L.absent, pn);
      if (L.unclear) unclear.push(pn.slice(7));
      else if (m[2] === "-" ) assert.deepEqual(COTS.standards.find((x) => x.family === "connectors" && !P.parse(x, pn).error).check(sel), [], pn);
    }
  }
  assert.deepEqual(unread, {});
  assert.equal(n, 711);
  assert.deepEqual(unclear.sort(), ["18-0020", "20-0111", "29-0118", "30-0021", "59B0016", "59B3103", "80-3104", "82-3013", "82-3014", "92B3003", "92B3103"]);
});

test("M39012: /17 to /34 decode, as printed", () => {
  const L = (slash, repl, shell, dash) => COTS.m39012.lookup({ slash, repl, shell, dash });
  assert.match(L("17", "-", "0", 101).cable, /RG142/);
  assert.match(L("18", "-", "0", 101).cable, /RG302/); // /18 swaps 101 and 102
  assert.match(L("18", "-", "0", 102).cable, /RG142/);
  assert.equal(L("18", "-", "0", 111).superseded, "M39012/18-0102");
  assert.equal(L("17", "-", "0", 20).superseded, "M39012/17-0015");
  assert.equal(L("17", "B", "0", 221).cable, "M17/113-RG316 or M17/119-RG174");
  assert.ok(L("18", "B", "0", 221).absent);
  assert.match(L("17", "-", "7", 503).note, /Army/);
  assert.equal(L("20", "-", "0", 108).superseded, "M39012/20-0102");
  assert.equal(L("20", "-", "0", 6).cable, "cable group VIA, M17/111-RG303");
  assert.equal(L("22", "-", "0", 1).types, "UG-290/U");
  assert.match(L("23", "-", "0", 2).cable, /\.130/);
  assert.match(L("24", "-", "7", 2).cable, /\.600/);
  assert.equal(L("29", "-", "0", 18).cat, "A");
  assert.equal(L("30", "-", "0", 18).superseded, "M39012/30-0118");
  assert.equal(L("30", "-", "0", 118).cable, "cable group II, M17/113-RG316");
  assert.match(L("30", "-", "0", 10).cable, /as printed/);
  assert.equal(L("29", "B", "0", 7).cable, "M17/29-RG59, M17/30-RG062 or M17/97-RG210");
  assert.match(L("34", "-", "0", 2).cable, /\.250/);
  for (const s of ["32", "34"]) assert.equal(std("m39012-tnc").check({ slash: s, repl: "-", shell: "7", dash: 1 }).length, 1);
});

test("M39012: /56 to /94 decode, as printed", () => {
  const L = (slash, repl, shell, dash) => COTS.m39012.lookup({ slash, repl, shell, dash });
  assert.match(L("56", "-", "3", 106).note, /No safety wire holes/);
  assert.ok(L("58", "-", "3", 106).absent);
  assert.match(L("56", "B", "3", 12).cable, /172-00001/);
  assert.ok(!/172-00001/.test(L("59", "B", "3", 12).cable));
  assert.match(L("56", "-", "4", 3).unclear, /B4008/);
  assert.equal(L("59", "-", "4", 24).superseded, "M39012/59B4024");
  assert.match(L("62", "-", "3", 1).cable, /rear mount/);
  assert.match(L("80", "-", "3", 105).note, /Inactive/);
  assert.equal(L("80", "-", "3", 5).note, ""); // the sheet marks 3105, 3006 and 3106 inactive, not 3005
  assert.ok(L("80", "-", "4", 5).absent);
  assert.equal(L("80", "-", "4", 109).cat, "A");
  assert.equal(L("80", "-", "3", 806).superseded, "M39012/80-3008");
  assert.match(L("81", "-", "3", 5).note, /Inactive/);
  assert.ok(L("81", "-", "4", 5).absent);
  assert.equal(L("83", "-", "4", 5).superseded, "M39012/83-4007");
  assert.deepEqual([213, 214, 215, 216].map((d) => /(RG\d+).*(\d)-hole/.exec(L("82", "-", "3", d).cable).slice(1).join("/")), ["RG405/2", "RG402/2", "RG405/4", "RG405/2"]);
  assert.match(L("82", "-", "3", 13).unclear, /85022SSGA/);
  assert.deepEqual([L("92", "-", "3", 2).cat, L("92", "-", "3", 103).cat, L("92", "-", "4", 302).cat], ["A", "E", "F"]);
  assert.equal(L("92", "-", "4", 101).superseded, "M39012/92B4101");
  assert.match(L("94", "-", "3", 2).cable, /\.125/);
});

test("M39012: every cited sheet is a source of its standard", () => {
  for (const s of COTS.standards.filter((x) => x.family === "connectors"))
    for (const o of s.segments.find((x) => x.key === "slash").options) {
      const t = COTS.m39012.tables[o.code];
      if (t) assert.ok(s.sources[t.src] && s.sources[t.src].title.startsWith(`MIL-PRF-39012${t.sheet}`), `${s.id} ${t.sheet}`);
    }
});

test("M39012: /5 and /33 decode, as printed", () => {
  const L = (slash, repl, shell, dash) => COTS.m39012.lookup({ slash, repl, shell, dash });
  assert.equal(L("05", "-", "0", 101).types, "UG-594/U");
  assert.equal(L("05", "-", "7", 6).cable, "cable group VIII, M17/2-RG6 or M17/112-RG304");
  assert.equal(L("05", "-", "0", 138).cable, "M17/228-00002 (armored)");
  assert.match(L("05", "-", "0", 15).unclear, /contradicts/);
  assert.equal(L("05", "-", "0", 13).superseded, "M39012/05-0016");
  assert.equal(L("05", "B", "0", 3).note, "Inactive for new design.");
  assert.equal(L("05", "B", "0", 9).note, "");
  assert.match(L("33", "-", "0", 1).cable, /\.250/);
  assert.match(L("33", "-", "0", 2).cable, /\.125/);
});

const NEW_HARDWARE = ["ms35649", "ms35650", "ms51967", "ms51968", "ms21083", "ms21045", "ms51021", "ms51023", "ms51963", "ms51964", "ms24667", "ms24671", "ms51959", "ms35190",
  "ms16997", "ms16998", "ms35307", "ms35308", "ms90726", "ms90728", "ms15795", "ms27183", "ms35333", "ms35335", "ms16562"];

test("hardware: every part number can be reached with its pickers", () => {
  for (const id of NEW_HARDWARE) {
    const s = std(id), seen = new Map();
    for (const r of P.rowsFor(s)) {
      const k = s.pickers.map((p) => r.attrs[p.key]).join("|");
      assert.equal(seen.get(k) ?? r.pn, r.pn, `${id}: ${r.pn} is hidden behind ${seen.get(k)}`);
      seen.set(k, r.pn);
      assert.equal(P.find(r.pn)?.std.id, id, r.pn);
    }
  }
});

test("hardware: attributes match the source rows", () => {
  const row = (id, pn) => COTS.listings[id].filter((r) => r.pn === pn);
  assert.deepEqual(row("ms35649", "MS35649-262")[0].attrs, { material: "Cadmium Yellow-Chromate-Plated Steel", thread: "6-32", width: '5/16"', height: '7/64"' });
  // MS51967: the dash sets the grade, not the finish
  assert.equal(row("ms51967", "MS51967-2")[0].attrs.grade, "SAE Grade 5");
  assert.deepEqual(row("ms51967", "MS51967-3").map((r) => [r.attrs.grade, r.attrs.material]).sort(), [["SAE Grade 8", "Black-Oxide Steel"], ["SAE Grade 8", "Cadmium Yellow-Chromate-Plated Steel"]]);
  for (const id of ["ms51967", "ms51968"]) {
    const g = {};
    for (const r of COTS.listings[id]) assert.equal((g[r.pn] ??= r.attrs.grade), r.attrs.grade, r.pn);
  }
  // MS15795: copper and nickel have their own headings (a missed one read as brass)
  const mat = (pn) => row("ms15795", pn)[0].attrs.material;
  assert.deepEqual(["MS15795-501", "MS15795-401", "MS15795-902", "MS15795-801", "MS15795-801B"].map(mat),
    ["Copper", "Highly Corrosion-Resistant 400 Nickel", "Black-Oxide Brass", "18-8 Stainless Steel", "Black-Oxide 18-8 Stainless Steel"]);
  for (const [series, m] of [["4", "Nickel"], ["5", "Copper"], ["9", "Brass"]])
    for (const r of COTS.listings.ms15795.filter((x) => new RegExp(`^MS15795-${series}\\d\\d$`).test(x.pn))) assert.ok(r.attrs.material.includes(m), r.pn);
  assert.deepEqual(row("ms16562", "MS16562-129")[0].attrs, { material: "Black-Phosphate-Coated Spring Steel", size: '1/8"', length: '5/8"', range: '0.125" to 0.129"' });
  for (const r of COTS.listings.ms16562) { // nominal diameter agrees with the printed range
    const lo = parseFloat(r.attrs.range), d = P.sizeValue(r.attrs.size);
    assert.ok(lo >= d - 0.001 && lo <= d + 0.004, r.pn);
  }
});

test("hardware: coarse and fine standards hold only their own threads", () => {
  const fine = /^(0-80|2-64|4-48|6-40|8-36|10-32|1\/4"-28|5\/16"-24|3\/8"-24|7\/16"-20|1\/2"-20|9\/16"-18|5\/8"-18|3\/4"-16|7\/8"-14|1"-1[24]|1 \d\/\d"-12)$/;
  for (const [id, isFine] of Object.entries({ ms35649: 0, ms35650: 1, ms51967: 0, ms51968: 1, ms51021: 0, ms51023: 1, ms51963: 0, ms51964: 1, ms24667: 0, ms24671: 0, ms16997: 0, ms16998: 1,
    ms35307: 0, ms35308: 1, ms90726: 1, ms90728: 0 }))
    for (const r of COTS.listings[id]) assert.equal(fine.test(r.attrs.thread), !!isFine, `${r.pn} ${r.attrs.thread}`);
});

test("hardware: MS16997/MS16998 sizes agree with the NAS numbers printed beside them", () => {
  let n = 0;
  for (const [id, nas] of [["ms16997", "nas1352"], ["ms16998", "nas1351"]]) {
    for (const r of COTS.listings[id]) for (const a of r.also) {
      const s = std(nas), sel = P.parse(s, a).sel;
      assert.ok(sel, a);
      assert.equal(P.sizeValue(r.attrs.length), sel.length / 16, `${r.pn} ${a}`);
      assert.equal(P.sizeValue(r.attrs.thread), P.sizeValue(P.option(s, "diameter", sel.diameter).label), `${r.pn} ${a}`);
      n++;
    }
  }
  assert.equal(n, 85);
});

test("search: common hardware", () => {
  const only = { "10-32 hex nut": ["ms35650"], "1/4-20 hex nut grade 8": ["ms51967"], "10-32 set screw": ["ms51023", "ms51964"], "1/4-20 x 1/2 alloy set screw": ["ms51963"],
    "1/4-20 x 3/4 flat head socket cap screw": ["ms24667", "ms24671"], "1/4-20 x 3/4 fhcs stainless": ["ms24671"], "8-32 x 1/2 flat head phillips 82 deg": ["ms35190", "ms51959"],
    "10-32 x 1/2 100 deg flat head": ["ms24693", "ms24694"], "#10 internal tooth lock washer": ["ms35333"], "1/4 star washer": ["ms35333", "ms35335"], "1/4 split lock washer": ["ms35338"],
    "3/8-16 x 1 hex bolt grade 8": ["ms90728"], "10-32 thin lock nut": ["ms21083"], "1/8 x 3/4 spring pin": ["ms16562"], "1/8 x 3/4 roll pin": ["ms16562"], "copper flat washer #10": ["ms15795"] };
  for (const [q, ids] of Object.entries(only)) {
    const r = COTS.find.search(q, 500);
    assert.deepEqual([...new Set(r.results.map((x) => x.std.id))].sort(), ids, q);
    assert.deepEqual(r.query.ignored, [], q);
  }
  for (const [q, pns] of Object.entries({ "8-32 x 1/2 self-locking set screw stainless": ["MS51021-137"], "10-32 x 1/2 self locking set screw alloy": ["MS51964-126"], "7/16-14 x 7/8 grade 8 hex bolt": ["MS90728-84", "MS90728-84L"] })) {
    const r = COTS.find.search(q, 500);
    assert.deepEqual([r.results.map((x) => x.pn).sort(), r.query.ignored], [pns, []], q);
  }
  assert.ok(COTS.find.search("10-32 nut self-locking", 500).results.length > 5);
  for (const x of COTS.find.search("1/4-20 x 1 socket head cap screw", 500).results) assert.match(x.std.id, /^(nas1352|ms16995|ms16997)$/);
});

/* ---------- consumables ---------- */
const CONS = ["ms28775", "m83461", "ms29513", "m83248-1", "m83248-2", "m25988", "ms28778", "ms28774", "ms16555", "ms16556", "ms20995", "ms16624", "ms16625", "ms16632", "ms16633"];
const sheetRow = (id, pn) => COTS.sheets[id].index[P.norm(pn)];

test("consumables: number of part numbers per sheet", () => {
  const n = Object.fromEntries(CONS.map((id) => [id, Object.keys(COTS.sheets[id].index).length]));
  assert.deepEqual(n, { ms28775: 349, m83461: 349, ms29513: 316, "m83248-1": 369, "m83248-2": 349, m25988: 369, ms28778: 14, ms28774: 164,
    ms16555: 373, ms16556: 496, ms20995: 28, ms16624: 468, ms16625: 414, ms16632: 130, ms16633: 106 });
});

test("consumables: every part number can be reached with its pickers, and read back", () => {
  for (const id of CONS) {
    const s = COTS.standards.find((x) => x.id === id), seen = new Set();
    for (const r of P.rowsFor(s)) {
      const key = s.pickers.map((p) => { assert.ok(r.attrs[p.key], `${r.pn} ${p.key}`); return r.attrs[p.key]; }).join("|");
      if (!r.mcmaster) { assert.ok(!seen.has(key), `${id} ${r.pn} shares its choices with another number: ${key}`); seen.add(key); }
      assert.equal(P.find(r.pn)?.pn, r.pn);
    }
  }
});

test("consumables: McMaster-Carr rows agree with the sheets on size, length, groove and thickness", () => {
  let n = 0;
  for (const id of ["ms16555", "ms16624", "ms20995", "m83248-1", "m83461", "m25988"]) for (const r of COTS.listings[id]) {
    const e = sheetRow(id, r.pn);
    assert.ok(e, `${r.pn} is in the sheet`);
    for (const k of Object.keys(r.attrs)) assert.equal(r.attrs[k], e.attrs[k], `${r.pn} ${k}`);
    n++;
  }
  const dia = (s, code) => P.sizeValue(P.option(s, s.id === "ms20392" ? "size" : "diameter", code).label);
  for (const id of ["ms20392", "ms20470", "ms20426"]) for (const r of COTS.listings[id]) {
    const s = COTS.standards.find((x) => x.id === id), sel = P.parse(s, r.pn).sel;
    assert.ok(Math.abs(P.sizeValue(r.attrs.size) - dia(s, sel.size || sel.diameter)) < 0.001, `${r.pn} diameter`);
    assert.ok(Math.abs(P.sizeValue(r.attrs.length) - sel.length / (id === "ms20392" ? 32 : 16)) < 0.001, `${r.pn} length`);
    n++;
  }
  assert.equal(n, 485);
});

test("O-rings: shared dash sizes, as printed at the ends of each run", () => {
  const want = { 1: [40, 29], 4: [70, 70], 14: [70, 489], 28: [70, 1364], 29: [70, 1489], 41: [70, 2989], 50: [70, 5239], 102: [103, 49], 112: [103, 487], 151: [103, 2987], 178: [103, 9737], 201: [139, 171],
    214: [139, 984], 222: [139, 1484], 258: [139, 5984], 274: [139, 9984], 284: [139, 17955], 309: [210, 412], 325: [210, 1475], 361: [210, 5975], 377: [210, 9975], 395: [210, 25940], 425: [275, 4475], 445: [275, 7975], 460: [275, 15475], 475: [275, 25940] };
  for (const k of Object.keys(want)) assert.deepEqual(COTS.orings.sizes[k], want[k], "-" + k);
  let last = null; // inside diameters only grow within a cross section
  for (const k of Object.keys(COTS.orings.sizes)) { const v = COTS.orings.sizes[k]; if (last && last[0] === v[0]) assert.ok(v[1] > last[1], "-" + k); last = v; }
  assert.match(sheetRow("ms28775", "MS28775-120").notes[0], /static seals only/);
  assert.match(sheetRow("ms28775", "MS28775-260").notes[0], /inactive for new design/);
  assert.equal(sheetRow("ms28775", "MS28775-214").notes.length, 0);
  assert.match(sheetRow("m83461", "M83461/1-102").notes[0], /not recommend/);
  assert.equal(P.find("MS29513-201"), null); // a gap in that sheet
  assert.equal(P.find("M25988/1-915"), null);
});

test("O-rings: number spellings, and silicone's coded number", () => {
  assert.equal(P.find("m83248-1-012").pn, "M83248/1-012");
  assert.equal(P.find("M83248/2-012").std.id, "m83248-2");
  assert.equal(P.find("A-A-55801-112A7").pn, "AA55801-112A7");
  assert.equal(P.find("AA55801-101A7"), null); // no such dash size
  assert.equal(P.find("AA55801-112A2"), null); // class 1A has no 25 durometer
  assert.match(P.find("AA55801-112C2").std.summary(P.find("AA55801-112C2").sel), /class 2A, 25 durometer/);
});

test("retaining rings: dash series and shared numbers, as printed", () => {
  assert.equal(sheetRow("ms16624", "MS16624-1100").attrs.size, '1"');
  assert.equal(sheetRow("ms16624", "MS16624-2000").attrs.size, '10"'); // cadmium, not zinc
  assert.equal(sheetRow("ms16624", "MS16624-1012"), undefined); // under 1/4" is beryllium copper only
  assert.equal(sheetRow("ms16624", "MS16624-5012-1").attrs.material, "Cadmium-Plated Beryllium Copper");
  assert.match(sheetRow("ms16625", "MS16625-1118").notes[0], /1\.181" housing, with a 1\.255" groove/);
  assert.equal(sheetRow("ms16625", "MS16625-1206").attrs.size, '2 1/16"');
  assert.equal(sheetRow("ms16625", "MS16625-1775"), undefined); // the sheet has a 7.750 row with no number
  assert.equal(sheetRow("ms16625", "MS16625-1650").attrs.groove, "not legible in our copy");
  assert.match(sheetRow("ms16625", "MS16625-2100").notes[0], /use MS16625-1100/);
  assert.equal(sheetRow("ms16633", "MS16633-5004").attrs.size, '0.040"');
  assert.equal(sheetRow("ms16633", "MS16633-1004"), undefined);
});

test("dowel pins: size runs, as printed", () => {
  const a = (pn) => { const x = sheetRow(pn.slice(0, 7).toLowerCase(), pn).attrs; return `${x.size} ${x.length} ${x.material}`; };
  assert.equal(a("MS16555-145"), '3/32" 3/16" Steel');
  assert.equal(sheetRow("ms16556", "MS16556-145"), undefined);
  assert.equal(a("MS16555-687"), '1/2" 4" 416 Stainless Steel');
  assert.equal(a("MS16556-944"), '1" 6" Cadmium-Plated Steel');
  assert.equal(a("MS16555-416"), '3/4" 6" Phosphate-Coated Steel');
  assert.equal(sheetRow("ms16555", "MS16555-97"), undefined);
  assert.match(sheetRow("ms16555", "MS16555-9").notes[0], /inactive/);
  assert.equal(sheetRow("ms16556", "MS16556-46").attrs.shear, "12,800 lb");
});

test("rivets and clevis pins: codes, as in the sheets' examples", () => {
  const rv = P.find("MS20470AD4-12A-5").sel;
  assert.deepEqual([rv.material, rv.diameter, rv.length, rv.finish, rv.half], ["AD", "4", 12, "A", "-5"]);
  // -3-5 and -35 are the same text without dashes, so -35 (never tabulated) is not offered
  assert.equal(P.find("MS20470AD4-3-5").sel.length, 3);
  assert.equal(P.find("MS20470AD4-35"), null);
  assert.equal(P.find("MS20426AD4-5").sel.length, 5);
  const cl = COTS.standards.find((s) => s.id === "ms20392"), len = cl.segments.find((s) => s.key === "length");
  assert.match(cl.summary(P.find("MS20392-1C33").sel), /1\/8" × 1\.031"/);
  assert.equal(len.decode(69, { size: "1" }).status, "absent");
  assert.equal(len.decode(67, { size: "1" }).status, "verified");
  assert.equal(P.find("MS20392-1C34"), null); // odd numbers only
});

test("no two part numbers are the same once dashes are dropped", () => {
  const seen = new Map();
  for (const s of COTS.standards.filter((x) => x.category === "Rivets")) for (const m of s.segments[0].options) for (const d of s.segments[1].options) for (let n = 2; n <= 64; n++) {
    if (!s.segments[3].valid(n)) continue;
    for (const f of s.segments[4].options) for (const h of s.segments[5].options) {
      const pn = P.build(s, { material: m.code, diameter: d.code, sep: "-", length: n, finish: f.code, half: h.code }), k = P.norm(pn);
      assert.ok(!seen.has(k), `${pn} and ${seen.get(k)}`);
      seen.set(k, pn);
    }
  }
});

test("search: consumables", () => {
  const first = (q) => COTS.find.search(q).results.map((r) => r.pn);
  assert.deepEqual(first("viton o-ring 214").sort(), ["M83248/1-214", "M83248/2-214"]);
  assert.deepEqual(first("-012 o-ring viton 75a"), ["M83248/1-012"]);
  assert.ok(first("1/2 x 1/16 o-ring").every((p) => /-014/.test(p)));
  assert.deepEqual(first("1 x 1/8 silicone o-ring"), ["AA55801-214A7"]);
  assert.deepEqual(first(".032 stainless safety wire"), ["MS20995C32"]);
  assert.deepEqual(first("backup ring 214"), ["MS28774-214"]);
  assert.deepEqual(first("1/2 internal retaining ring stainless"), ["MS16625-4050"]);
  assert.ok(first("1/4 e-clip").every((p) => p.startsWith("MS16633-")));
  assert.ok(first("1/8 x 1/2 dowel pin stainless").includes("MS16555-627"));
  assert.deepEqual(first("1/8 x 3/8 100° flush rivet 2117"), ["MS20426AD4-6"]);
  assert.ok(first("1/4 x 1.031 clevis pin").includes("MS20392-3C33"));
  assert.ok(first("10-32 x 1/2 100 deg flat head").every((p) => !/^MS204/.test(p))); // screws, not rivets
  assert.ok(first("internal tooth lock washer 1/4").every((p) => p.startsWith("MS35333")));
  assert.ok(first("1/16 cotter pin").every((p) => p.startsWith("MS24665")));
});
