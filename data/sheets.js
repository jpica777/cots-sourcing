/* Dash-number tables transcribed from the military spec sheets.
 *
 * Read from the page images of the sheets (their text layers are scrambled),
 * then cross-checked against every McMaster-Carr row for the same part number
 * by tests/pn.test.mjs. Each standard file cites its sheet as source "sheet".
 *
 * Lengths are in 1/32 inch, so 8 is 1/4" and 48 is 1 1/2".
 *   COTS.sheets[id].index[normalised part number] -> { text, notes }
 *   COTS.sheetRows[id] -> rows in the same shape as COTS.listings, with no
 *                         vendor number, for parts McMaster does not list
 */
(function (root) {
  var COTS = (root.COTS = root.COTS || {});
  COTS.sheets = {};
  COTS.sheetRows = {};

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  /* 3 of 32 -> '3/32"', 40 of 32 -> '1 1/4"' */
  function inches(n, d) {
    var whole = Math.floor(n / d), rem = n % d;
    if (!rem) return whole + '"';
    var g = gcd(rem, d);
    return (whole ? whole + " " : "") + rem / g + "/" + d / g + '"';
  }
  function norm(s) { return s.toUpperCase().replace(/[^A-Z0-9]/g, ""); }

  /* dashes: [[dash text, attrs, [notes]]]; variants: [[before dash, after dash, material label, what the sheet says]] */
  function add(id, prefix, dashes, variants, describe, opt) {
    var index = {}, rows = [], listed = {};
    ((COTS.listings || {})[id] || []).forEach(function (r) { listed[norm(r.pn)] = 1; });
    variants.forEach(function (v) {
      dashes.forEach(function (d) {
        var pn = prefix + v[0] + d[0] + v[1], attrs = Object.assign({ material: v[2] }, d[1]);
        index[norm(pn)] = { pn: pn, attrs: attrs, text: describe(d[1]) + ". " + v[3], notes: d[2] || [] };
        var x = opt && opt.vendor && opt.vendor[norm(pn)];
        if (x) rows.push(Object.assign({}, x, { pn: pn, attrs: attrs }));
        else if (!listed[norm(pn)]) rows.push({ pn: pn, attrs: attrs, also: [], source: "sheet" });
      });
    });
    COTS.sheets[id] = { index: index };
    COTS.sheetRows[id] = rows;
  }
  function screwText(a) { return a.thread + " × " + a.length; }

  /* cols: { thread: [[first dash, [lengths]], ...] }, dashes run on by one */
  function screws(cols, notes) {
    var out = [];
    Object.keys(cols).forEach(function (t) {
      var part = [];
      cols[t].forEach(function (run) {
        run[1].forEach(function (len, i) { part.push([run[0] + i, len]); });
      });
      part.sort(function (a, b) { return a[1] - b[1]; });
      part.forEach(function (p) {
        out.push([String(p[0]), { thread: t, length: inches(p[1], 32) }, notes ? notes(p[0]) : []]);
      });
    });
    return out;
  }
  function range(a, b, step) { var o = []; for (var i = a; i <= b; i += step) o.push(i); return o; }
  function has(list) { return function (n) { return list.indexOf(n) >= 0; }; }

  /* ---------- MS51957D w/Amendment 1 and MS51958C: pan head, CRES ---------- */
  // Lengths of the active dash numbers, 1/8" to 3".
  var PAN = [4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80, 88, 96];
  function pan(from, to) { return PAN.slice(PAN.indexOf(from), PAN.indexOf(to) + 1); }
  var INACT = "The sheet marks this dash number inactive for new design after 18 July 1986.";
  var NONSTOCK = "The sheet marks this dash number as a manufacturer's non-stock item.";
  var ns57 = has([22, 58, 74, 75, 90, 91, 105, 106]);
  add("ms51957", "MS51957", screws({
    "2-56": [[1, pan(4, 28)], [141, [18]], [142, [32]]],
    "4-40": [[11, pan(4, 48)], [120, [18]], [121, [36]], [122, [44]]],
    "6-32": [[24, pan(4, 64)], [123, [18]], [124, [36]], [125, [44]]],
    "8-32": [[39, pan(4, 96)], [126, [18]], [127, [36]], [128, [44]]],
    "10-24": [[58, pan(6, 96)], [129, [18]], [130, [36]], [131, [44]]],
    '1/4"-20': [[76, pan(10, 96)], [132, [18]], [133, [36]], [134, [44]]],
    '5/16"-18': [[92, pan(12, 96)], [135, [18]], [136, [36]], [137, [44]]],
    '3/8"-16': [[107, pan(16, 96)], [138, [18]], [139, [36]], [140, [44]]],
  }, function (n) { return n >= 120 ? [INACT] : ns57(n) ? [NONSTOCK] : []; }), [
    ["-", "", "18-8 Stainless Steel", "300-series stainless steel, passivated, 80,000 psi min. tensile."],
    ["-", "B", "Black-Oxide 18-8 Stainless Steel", "300-series stainless steel, black oxide, 80,000 psi min. tensile."],
    ["-", "S316", "316 Stainless Steel", "Type 316 or 316L stainless steel, 80,000 psi min. tensile."],
  ], screwText);

  var ns58 = has([10, 22, 23, 54, 55, 56, 57, 58, 74, 75, 90, 91, 105, 106]);
  add("ms51958", "MS51958", screws({
    "0-80": [[120, pan(4, 16)]],
    "2-64": [[1, pan(4, 28)]],
    "4-48": [[11, pan(4, 48)]],
    "6-40": [[24, pan(4, 64)]],
    "8-36": [[39, pan(4, 96)]],
    "10-32": [[58, pan(6, 96)]],
    '1/4"-28': [[76, pan(10, 96)]],
    '5/16"-24': [[92, pan(12, 96)]],
    '3/8"-24': [[107, pan(16, 96)]],
  }, function (n) { return ns58(n) ? [NONSTOCK] : []; }), [
    ["-", "", "18-8 Stainless Steel", "300-series stainless steel (304, 316 or equal), cleaned and descaled, 80,000 psi min. tensile."],
    ["-", "B", "Black-Oxide 18-8 Stainless Steel", "300-series stainless steel (304, 316 or equal), black oxide, 80,000 psi min. tensile."],
  ], screwText);

  /* ---------- MS35206H w/Amendment 1: pan head, carbon steel ---------- */
  // The first numbering run skips 9/16", 1 1/8", 1 3/8" and 1 7/8"; numbers from 320 up fill those and the ends.
  var P06 = [4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80, 88, 96];
  function p06(from, to) { return P06.slice(P06.indexOf(from), P06.indexOf(to) + 1); }
  var LATE = [18, 36, 44, 60, 104, 112];
  var ns06 = has([320, 321, 322, 323, 324, 325, 326, 327, 329, 330, 331, 333, 334, 335, 336, 337, 339, 340, 341, 342,
    343, 345, 346, 347, 348, 349, 351, 352, 353, 354, 355, 357, 358, 359, 360, 361]);
  add("ms35206", "MS35206", screws({
    "2-56": [[201, p06(4, 28)], [320, [18, 32, 48]]],
    "4-40": [[211, p06(4, 48)], [323, [18, 36, 44, 56]]],
    "6-32": [[224, p06(4, 64)], [327, [18, 36, 44, 72]], [361, [60, 80]]],
    "8-32": [[239, p06(4, 96)], [331, LATE]],
    "10-24": [[258, p06(6, 96)], [337, LATE]],
    '1/4"-20': [[276, p06(10, 96)], [343, LATE]],
    '5/16"-18': [[292, p06(12, 96)], [349, LATE]],
    '3/8"-16': [[307, p06(16, 96)], [355, LATE]],
  }, function (n) { return ns06(n) ? [NONSTOCK] : []; }), [
    ["-", "", "Cadmium-Plated Steel", "Carbon steel, cadmium plated, 60,000 psi min. tensile."],
    ["-", "Z", "Zinc-Plated Steel", "Carbon steel, zinc plated (added by Amendment 1), 60,000 psi min. tensile."],
  ], screwText);

  /* ---------- MS35207F w/Amendment 2: pan head, carbon steel, fine thread ---------- */
  add("ms35207", "MS35207", screws({
    "2-64": [[201, pan(4, 28)]],
    "4-48": [[211, pan(4, 48)]],
    "6-40": [[224, pan(4, 64)]],
    "8-36": [[239, pan(4, 96)]],
    "10-32": [[258, pan(6, 96)]],
    '1/4"-28': [[276, pan(10, 96)]],
    '5/16"-24': [[292, pan(12, 96)]],
    '3/8"-24': [[307, pan(16, 96)]],
  }), [
    ["-", "", "Cadmium-Plated Steel", "Carbon steel, cadmium plated, 60,000 psi min. tensile."],
    ["-", "Z", "Zinc-Plated Steel", "Carbon steel, zinc plated (added by Amendment 2), 60,000 psi min. tensile."],
  ], screwText);

  /* ---------- MS90725D: hex cap screw, Grade 5, cadmium ---------- */
  var HEX = [12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64].concat(range(72, 160, 8), [176, 192]);
  function hex(from, to) { return HEX.slice(HEX.indexOf(from), HEX.indexOf(to) + 1); }
  add("ms90725", "MS90725", screws({
    '1/4"-20': [[1, hex(12, 160)]],
    '5/16"-18': [[27, hex(12, 160)]],
    '3/8"-16': [[53, hex(12, 160)]],
    '7/16"-14': [[79, hex(14, 160)]],
    '1/2"-13': [[104, hex(16, 192)], [400, [224, 256]]],
    '9/16"-12': [[130, hex(18, 192)]],
    '5/8"-11': [[155, hex(20, 192)]],
    '3/4"-10': [[179, hex(24, 192)]],
    '7/8"-9': [[202, hex(28, 192)]],
    '1"-8': [[224, hex(32, 192)]],
    '1 1/8"-7': [[245, hex(36, 192)]],
    '1 1/4"-7': [[265, hex(40, 192)]],
    '1 3/8"-6': [[284, hex(44, 192)]],
    '1 1/2"-6': [[302, hex(48, 192)]],
    '1 3/4"-5': [[319, hex(56, 192)]],
    '2"-4 1/2': [[335, hex(72, 192)]],
    '2 1/4"-4 1/2': [[349, hex(88, 192)]],
    '2 1/2"-4': [[361, hex(88, 192)]],
  }), [["-", "", "Medium-Strength Cadmium-Plated Steel",
    "Grade 5 medium carbon steel, cadmium plated. Min. tensile 120,000 psi through 1\", 105,000 psi over 1\" through 1 1/2\", 90,000 psi over 1 1/2\"."]], screwText);

  /* ---------- MS24693K: 100 degree flat head ---------- */
  var FINE = [8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 88, 96];
  function fine(from, to) { return FINE.slice(FINE.indexOf(from), FINE.indexOf(to) + 1); }
  // Above 1 1/4" the coarse sizes (and 5/16, 3/8 fine) use every second dash number.
  function evens(first, lens) { return lens.map(function (l, i) { return [first + 2 * i, [l]]; }); }
  add("ms24693", "MS24693", screws({
    "2-56": [[15, [3, 4, 5]]],
    "4-40": [[1, [6].concat(fine(8, 40))], [14, [48]]],
    "6-32": [[23, [6].concat(fine(8, 40))]].concat(evens(36, [48, 56, 64, 80])),
    "8-32": [[46, fine(8, 40)]].concat(evens(58, [48, 56, 64, 80, 96])),
    "10-24": [[69, fine(10, 40)]].concat(evens(80, [48, 56, 64, 80, 96])),
    '1/4"-20': [[91, fine(10, 40)]].concat(evens(102, [48, 56, 64, 80, 96])),
    '5/16"-18': [[116, fine(16, 40)]].concat(evens(124, [48, 56, 64, 80, 96])),
    '3/8"-16': [[138, fine(16, 40)]].concat(evens(146, [48, 56, 64, 80, 96])),
    "0-80": [[217, [3, 4, 5]], [420, [6, 8, 10, 12, 14, 16]]],
    "4-48": [[201, [6].concat(fine(8, 56))]],
    "6-40": [[224, fine(8, 80)]],
    "8-36": [[246, fine(8, 96)]],
    "10-32": [[268, fine(8, 96)]],
    '1/4"-28': [[292, fine(12, 96)]],
    '5/16"-24': [[316, fine(16, 40)]].concat(evens(324, [48, 56, 64, 80, 96])),
    '3/8"-24': [[338, fine(16, 40)]].concat(evens(346, [48, 56, 64, 80, 96])),
  }), [
    ["C", "", "18-8 Stainless Steel", "Corrosion-resistant steel, cleaned and descaled."],
    ["-", "B", "Black-Oxide 18-8 Stainless Steel", "Corrosion-resistant steel, black oxide."],
    ["S", "", "Cadmium-Plated Steel", "Carbon steel, cadmium plated."],
    ["A", "", "Anodized Aluminum", "Aluminum alloy, anodized."],
    ["B", "", "Brass", "Brass, uncoated."],
    ["BB", "", "Black-Finish Brass", "Brass, black chemical finish."],
    ["CB", "", "Cadmium-Plated Brass", "Brass, cadmium plated."],
    ["NB", "", "Nickel-Plated Brass", "Brass, nickel plated."],
    ["N", "", "Nickel-Copper", "Nickel-copper alloy, uncoated."],
    ["U", "", "Copper-Silicon", "Copper-silicon alloy, uncoated."],
  ], screwText);

  /* ---------- MS16995H and MS16996F: socket head cap screws, CRES ----------
   * McMaster prints these numbers in the same row as an NAS1352C or NAS1351C
   * number, so those rows supply the vendor number. */
  function crossListed(id, prefix) {
    var map = {};
    ((COTS.listings || {})[id] || []).forEach(function (r) {
      (r.also || []).forEach(function (a) {
        if (a.indexOf(prefix) === 0) map[norm(a)] = { mcmaster: r.mcmaster, also: [r.pn], source: "mcm", page: r.page, checked: r.checked };
      });
    });
    return map;
  }
  var S = [12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80, 88, 96];
  function soc(from, to) { return S.slice(S.indexOf(from), S.indexOf(to) + 1); }
  add("ms16995", "MS16995", screws({
    "2-56": [[1, [6, 8, 12, 16]]],
    "4-40": [[9, [8].concat(soc(12, 24))]],
    "6-32": [[16, [8].concat(soc(12, 24), [32])]],
    "8-32": [[25, soc(12, 32)]],
    "10-24": [[35, soc(12, 48)]],
    '1/4"-20': [[47, soc(12, 64)]],
    '5/16"-18': [[61, soc(12, 80)]],
    '3/8"-16': [[77, soc(16, 80)]],
    '1/2"-13': [[92, soc(24, 96)]],
    '5/8"-11': [[107, soc(32, 96)]],
  }), [
    ["-", "", "18-8 Stainless Steel", "300-series stainless steel, passivated, 80,000 psi min. tensile."],
    ["-", "B", "Black-Oxide 18-8 Stainless Steel", "300-series stainless steel, black oxide, 80,000 psi min. tensile."],
    ["-", "S316", "316 Stainless Steel", "Type 316 or 316L stainless steel, 80,000 psi min. tensile."],
  ], screwText, { vendor: crossListed("nas1352", "MS16995") });
  add("ms16996", "MS16996", screws({
    "0-80": [[1, [4, 6, 8, 12]]],
    "10-32": [[9, soc(12, 48)]],
    '1/4"-28': [[21, [16, 20, 24, 32, 40, 48]]],
    '5/16"-24': [[31, [24, 32, 40, 48]]],
    '3/8"-24': [[39, [24, 32, 40, 48]]],
  }), [
    ["-", "", "18-8 Stainless Steel", "Corrosion-resistant steel, 80,000 psi min. tensile."],
    ["-", "B", "Black-Oxide 18-8 Stainless Steel", "Corrosion-resistant steel, black oxide, 80,000 psi min. tensile."],
  ], screwText, { vendor: crossListed("nas1351", "MS16996") });

  /* ---------- MS24694C: 100 degree flat head, structural ----------
   * Lengths step by 1/16". [thread, first dash, last dash, first length] */
  var d94 = [];
  [["8-32", 1, 35, 9], ["10-32", 46, 90, 9], ['1/4"-28', 92, 135, 11], ['5/16"-24', 137, 180, 11], ['3/8"-24', 181, 224, 13],
    ['7/16"-20', 225, 267, 15], ['1/2"-20', 270, 328, 15], ['9/16"-18', 330, 387, 17]].forEach(function (c) {
    for (var n = c[1]; n <= c[2]; n++) d94.push([String(n), { thread: c[0], length: inches(c[3] + 2 * (n - c[1]), 32) }, []]);
  });
  add("ms24694", "MS24694", d94, [
    ["-S", "", "Cadmium-Plated Alloy Steel", "Low-alloy steel, cadmium plated, 125,000 psi min. tensile."],
    ["-C", "", "Passivated Stainless Steel", "Corrosion-resistant steel, passivated, 85,000 psi min. tensile."],
    ["-A", "", "Anodized Aluminum", "Aluminum alloy, anodized, 62,000 psi min. tensile."],
  ], screwText);

  /* ---------- MS27039F: pan head, structural ----------
   * [thread, size digits, first, last, first length in 1/64", step in 1/64"] */
  var d27 = [];
  [["8-32", "08", 4, 38, 18, 4], ["10-32", "1-", 4, 56, 18, 4], ['1/4"-28', "4-", 4, 48, 18, 4], ['5/16"-24', "5-", 5, 48, 23, 4],
    ['3/8"-24', "6-", 5, 48, 26, 4], ['7/16"-20', "7-", 6, 48, 29, 4], ['1/2"-20', "8-", 6, 48, 29, 4]].forEach(function (c) {
    for (var n = c[2]; n <= c[3]; n++) d27.push([c[1] + (n < 10 ? "0" : "") + n, { thread: c[0], length: inches(c[4] + c[5] * (n - c[2]), 64) }, []]);
  });
  add("ms27039", "MS27039", d27, [
    ["-", "", "Cadmium-Plated Alloy Steel", "Alloy steel, cadmium plated, 125,000 to 145,000 psi tensile."],
    ["C", "", "A286 Stainless Steel", "A286 heat and corrosion-resistant steel, passivated, 130,000 psi min. tensile."],
    ["DD", "", "Anodized Aluminum", "2024 aluminum alloy, anodized, 62,000 psi min. tensile."],
    ["BP", "", "Cadmium-Plated Manganese Bronze", "Manganese bronze, cadmium plated, 85,000 psi min. tensile."],
    ["B", "", "Manganese Bronze", "Manganese bronze, uncoated, 85,000 psi min. tensile."],
  ], screwText);

  /* ---------- MS35338L: split lock washers ---------- */
  // size, ID min, OD max, thickness min
  var W = [["No. 2", ".088", ".172", ".020"], ["No. 4", ".114", ".209", ".025"], ["No. 6", ".141", ".250", ".031"], ["No. 8", ".167", ".293", ".040"],
    ["No. 10", ".193", ".334", ".047"], ['1/4"', ".252", ".487", ".062"], ['5/16"', ".314", ".583", ".078"], ['3/8"', ".377", ".680", ".094"],
    ['7/16"', ".440", ".776", ".109"], ['1/2"', ".502", ".869", ".125"], ['9/16"', ".564", ".965", ".141"], ['5/8"', ".628", "1.073", ".156"],
    ['3/4"', ".753", "1.265", ".188"], ['7/8"', ".878", "1.459", ".219"], ['1"', "1.003", "1.656", ".250"], ['1 1/8"', "1.129", "1.847", ".281"],
    ['1 1/4"', "1.254", "2.036", ".312"], ['1 3/8"', "1.379", "2.219", ".344"], ['1 1/2"', "1.504", "2.419", ".375"]];
  function in0(x) { return (x.charAt(0) === "." ? "0" : "") + x + '"'; }
  var washers = { index: {} }, wrows = [];
  [[39, 19, "", "Carbon Steel, Cadmium or Zinc Plated", "Carbon steel, cadmium plated or mechanically zinc plated (the number does not say which)."],
    [58, 15, "", "Phosphate-Coated Steel", "Carbon steel, phosphate coated."],
    [96, 19, "", "Cadmium-Plated Bronze or Tin-Brass", "Phosphor bronze or tin-brass, cadmium plated."],
    [115, 19, "", "Nickel-Copper-Aluminum", "Nickel-copper-aluminum alloy, uncoated."],
    [134, 19, "", "300-Series Stainless Steel", "Type 316 through 1/4\", any 300 series above; passivated."],
    [134, 19, "B", "Black-Oxide 300-Series Stainless Steel", "Type 316 through 1/4\", any 300 series above; black oxide."],
    [153, 19, "", "420 Stainless Steel", "Type 420 (magnetic) stainless steel, passivated."]].forEach(function (g) {
    var dashes = W.slice(0, g[1]).map(function (w, i) {
      return [String(g[0] + i), { size: w[0], id: in0(w[1]) + " min.", od: in0(w[2]) + " max.", thickness: in0(w[3]) + " min." }, []];
    });
    add("ms35338", "MS35338", dashes, [["-", g[2], g[3], g[4]]], function (a) {
      return "For " + a.size + " screws: ID " + a.id + ", OD " + a.od + ", " + a.thickness.replace(" min.", " min. thickness");
    });
    Object.assign(washers.index, COTS.sheets.ms35338.index);
    wrows = wrows.concat(COTS.sheetRows.ms35338);
  });
  COTS.sheets.ms35338 = washers;
  COTS.sheetRows.ms35338 = wrows;

  /* ---------- MS24665F: cotter pins (tables II to VI) ----------
   * Lengths in 1/32". One line per diameter: "length:dash", and a dash on its
   * own takes the next length the table prints. */
  var PINLEN = [8, 10, 12, 14, 16, 24, 32, 40, 48, 56, 64, 72, 80, 88, 96, 112, 128, 144, 160, 192];
  var HOLE = { "1/32": ".047", "3/64": ".062", "1/16": ".078", "5/64": ".094", "3/32": ".109", "1/8": ".141", "5/32": ".172", "3/16": ".203",
    "7/32": ".234", "1/4": ".266", "5/16": ".312", "3/8": ".375", "7/16": ".438", "1/2": ".500", "5/8": ".625", "3/4": ".750" };
  var NOTPREF = "The sheet marks this as not a preferred size: do not use for new design.";
  var PINS = [
    ["Cadmium-Plated Steel", "Carbon steel, cadmium plated.", {
      "1/32": "8:1 16:5 7 9 10 11 12 13 80:14 96:15", "3/64": "8:65 16:69 71 73 74 75 76 77 80:78 96:79",
      "1/16": "16:132 134 136 138 140 142 143 80:144 96:145", "5/64": "16:208 210 212 214 216 218 219 80:220 96:221",
      "3/32": "16:281 283 285 287 289 291 292 293 294 96:295", "1/8": "16:349 351 353 355 357 359 360 361 362 96:363",
      "5/32": "24:418 419 421 423 425 426 427 428 429 430 431 432", "3/16": "24:490 491 493 495 497 498 499 500 501 502 503 504",
      "7/32": "32:561 562 563 564 565 566 567 96:568 569 570", "1/4": "32:621 622 623 624 625 626 627 96:628 629 630 631 632 633",
      "5/16": "32:681 682 683 684 685 686 687 96:688 689 690 691 692 694", "3/8": "48:747 748 749 750 751 96:752 753 754 755 756 758",
      "7/16": "56:840 841 842 843 96:845 846 847 848 849 850", "1/2": "64:899 900 901 96:903 904 905 906 907 908",
      "5/8": "96:947 948 949 950 951 952", "3/4": "96:977 978 979 980 981 982" }],
    ["Phosphate-Coated Steel", "Carbon steel, phosphate coated.", { "1/16": "16:814 816", "1/8": "24:830 40:834" }],
    ["Corrosion-Resistant (Stainless) Steel", "Corrosion-resistant steel, passivated.", {
      "1/32": "8:18 1001 1002 1003 22 24 26 27 28 29 30 80:31 96:32", "3/64": "8:82 16:86 88 90 91 92 93 94 80:95 96:96",
      "1/16": "8:1010 1011 1012 1013 151 153 155 157 159 161 162 80:163 96:164", "5/64": "16:227 229 231 233 235 237 238 80:239 96:240",
      "3/32": "16:298 300 302 304 306 308 309 310 311 96:312", "1/8": "16:366 368 370 372 374 376 377 378 379 96:380",
      "5/32": "24:436 437 439 441 443 444 445 446 447 448 449 450", "3/16": "24:508 509 511 513 515 516 517 518 519 520 521 522",
      "7/32": "32:576 577 578 579 580 581 582 96:583 584 585", "1/4": "32:636 637 638 639 640 641 642 96:643 644 645 646 647 648",
      "5/16": "32:697 698 699 700 701 702 703 96:704 705 706 707 708 710", "3/8": "48:763 764 765 766 767 96:768 769 770 771 772 774",
      "7/16": "48:851 852 853 854 855 96:857 858 859 860 861 862", "1/2": "64:909 910 911 96:913 914 915 916 917 918",
      "5/8": "96:953 954 955 956 957 958", "3/4": "96:983 984 985 986 987 988" }],
    ["Black-Finish Brass", "Brass, black chemical finish.", {
      "1/32": "8:35 16:39 41 43 44 45 46 47 80:48 96:49", "3/64": "8:99 16:103 105 107 108 109 110 111 80:112 96:113",
      "1/16": "16:170 172 174 176 178 180 181 80:182 96:183", "5/64": "16:246 248 250 252 254 256 257 80:258 96:259",
      "3/32": "16:315 317 319 321 323 325 326 327 328 96:329", "1/8": "16:383 385 387 389 391 393 394 395 396 96:397",
      "5/32": "24:454 455 457 459 461 462 463 464 465 466 467 468", "3/16": "24:526 527 529 531 533 534 535 536 537 538 539 540",
      "7/32": "32:591 592 593 594 595 596 597 96:598 599 600", "1/4": "32:651 652 653 654 655 656 657 96:658 659 660 661 662 663",
      "5/16": "32:713 714 715 716 717 718 719 96:720 721 722 723 724 726", "3/8": "48:779 780 781 782 783 96:784 785 786 787 788 790",
      "7/16": "48:863 864 865 866 867 96:869 870 871 872 873 874", "1/2": "64:919 920 921 96:922 923 924 925 926 927",
      "5/8": "96:959 960 961 962 963 964", "3/4": "96:989 990 991 992 993 994" }],
    ["Nickel-Copper", "Nickel-copper alloy.", {
      "1/16": "16:189 191 193 195 197 199 200 80:201 96:202", "5/64": "16:265 267 269 271 273 275 276 80:277 96:278",
      "3/32": "16:332 334 336 338 340 342 343 80:345 96:346", "1/8": "16:400 402 404 406 408 410 411 80:413 96:414",
      "5/32": "24:472 473 475 477 479 480 80:482 96:484 128:486", "3/16": "24:544 545 547 549 551 552 80:554 96:556 128:558",
      "7/32": "32:606 607 608 609 610 80:612 96:613 128:615", "1/4": "32:666 667 668 669 670 80:672 96:673 128:675 160:677 678",
      "5/16": "32:729 730 731 732 733 80:735 96:736 128:738 160:740 742", "3/8": "48:795 796 797 80:799 96:800 128:802 160:804 806",
      "7/16": "48:875 876 877 80:879 96:881 128:883 160:885 886", "1/2": "64:928 80:930 96:932 128:934 160:936 937",
      "5/8": "96:965 128:967 160:969 970", "3/4": "96:995 128:996 160:997 998" }],
  ];
  var pins = { index: {} }, prows = [];
  PINS.forEach(function (m) {
    var dashes = [];
    Object.keys(m[2]).forEach(function (dia) {
      var at = -1;
      m[2][dia].split(" ").forEach(function (x) {
        var p = x.split(":"), dash = p[p.length - 1];
        at = p.length === 2 ? PINLEN.indexOf(+p[0]) : at + 1;
        var len = PINLEN[at];
        // 5/64, 7/32, 7/16 and 3/4 diameters and the 4 1/2" length; brass -660 is also marked.
        var marked = ["5/64", "7/32", "7/16", "3/4"].indexOf(dia) >= 0 || len === 144 || dash === "660";
        dashes.push([dash, { size: dia + '"', length: inches(len, 32), hole: in0(HOLE[dia]) }, marked ? [NOTPREF] : []]);
      });
    });
    add("ms24665", "MS24665", dashes, [["-", "", m[0], m[1]]], function (a) {
      return a.size + " × " + a.length + " cotter pin, recommended hole " + a.hole;
    });
    Object.assign(pins.index, COTS.sheets.ms24665.index);
    prows = prows.concat(COTS.sheetRows.ms24665);
  });
  COTS.sheets.ms24665 = pins;
  COTS.sheetRows.ms24665 = prows;

  /* ---------- MS21209E: screw-locking helical coil inserts ----------
   * [size code, thread, basic diameter in 1/10000"]. A one-digit code is
   * followed by a dash (C1-15), a two-digit one is not (C0415). */
  var INSERTS = {
    C: [["02", "2-56", 860], ["03", "3-48", 990], ["04", "4-40", 1120], ["05", "5-40", 1250], ["06", "6-32", 1380], ["08", "8-32", 1640],
      ["1", "10-24", 1900], ["2", "12-24", 2160], ["4", '1/4"-20', 2500], ["5", '5/16"-18', 3125], ["6", '3/8"-16', 3750], ["7", '7/16"-14', 4375],
      ["8", '1/2"-13', 5000], ["9", '9/16"-12', 5625], ["10", '5/8"-11', 6250], ["12", '3/4"-10', 7500], ["14", '7/8"-9', 8750], ["16", '1"-8', 10000],
      ["18", '1 1/8"-7', 11250], ["20", '1 1/4"-7', 12500], ["22", '1 3/8"-6', 13750], ["24", '1 1/2"-6', 15000]],
    F: [["03", "3-56", 990], ["04", "4-48", 1120], ["06", "6-40", 1380], ["08", "8-36", 1640], ["1", "10-32", 1900], ["4", '1/4"-28', 2500],
      ["5", '5/16"-24', 3125], ["6", '3/8"-24', 3750], ["7", '7/16"-20', 4375], ["8", '1/2"-20', 5000], ["9", '9/16"-18', 5625], ["10", '5/8"-18', 6250],
      ["12", '3/4"-16', 7500], ["14", '7/8"-14', 8750], ["16", '1"-12', 10000], ["18", '1 1/8"-12', 11250], ["20", '1 1/4"-12', 12500],
      ["22", '1 3/8"-12', 13750], ["24", '1 1/2"-12', 15000]],
  };
  /* Ten-thousandths to three decimals, halves to even, as the sheet rounds (.5625 is .562, .9375 is .938). */
  function mils(t) {
    var n = Math.floor(t / 10), r = t % 10;
    if (r > 5 || (r === 5 && n % 2)) n++;
    return in0((n / 1000).toFixed(3).replace(/^0/, ""));
  }
  var ins = [];
  ["C", "F"].forEach(function (series) {
    INSERTS[series].forEach(function (x) {
      [10, 15, 20, 25, 30].forEach(function (d) {
        ins.push([series + x[0] + (x[0].length === 1 ? "-" : "") + d,
          { thread: x[1], length: mils(x[2] * d / 10) + " (" + d / 10 + "D)", diameters: d / 10 + "D" }, []]);
      });
    });
  });
  function insertText(a) { return a.thread + " thread, " + a.length + " nominal length"; }
  add("ms21209", "MS21209", ins, [
    ["", "", "Stainless Steel", "Screw-locking, corrosion-resistant steel, bare (dyed red)."],
    ["", "L", "Stainless Steel, Dry Film Lubricated", "Screw-locking, corrosion-resistant steel, dry film lubricant (dark grey)."],
    ["", "P", "Cadmium-Plated Stainless Steel", "Screw-locking, corrosion-resistant steel, cadmium plated (olive drab)."],
  ], insertText);

  /* ---------- MS122076 thru MS122115D: free-running inserts, coarse, 1 diameter long ---------- */
  var free = INSERTS.C.filter(function (x) { return x[1] !== "12-24"; }); // no 12-24 in this sheet
  function freeRow(num, x, style, notes) {
    return [num, { style: style, thread: x[1], length: mils(x[2]) + " (1D)", diameters: "1D" }, notes];
  }
  var f122 = [freeRow("095", free[0], "Notched", []), freeRow("115", free[1], "Notched", [])];
  free.slice(2).forEach(function (x, i) {
    f122.push(freeRow("0" + (76 + i), x, "Notched", []));
  });
  free.slice(2).forEach(function (x, i) {
    f122.push(freeRow(String(96 + i).padStart(3, "0"), x, "Unnotched (inactive)",
      ["Unnotched inserts are inactive for design after 15 October 1969. The sheet says to use the notched one, MS1220" + (76 + i) + ", which can replace it."]));
  });
  add("ms122076", "MS122", f122, [["", "", "Stainless Steel", "Free-running, corrosion-resistant steel."]], insertText);
})(typeof window !== "undefined" ? window : globalThis);
