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

  /* ================= common hardware (data/standards/hardware.js) =================
   * Sheets read 2026-12-23. Lengths stay in 1/32". */

  /* Several tables of one standard: parts = [[dashes, variants, describe], ...] */
  function addParts(id, prefix, parts) {
    var index = {}, rows = [];
    parts.forEach(function (p) {
      add(id, prefix, p[0], p[1], p[2]);
      Object.assign(index, COTS.sheets[id].index);
      rows = rows.concat(COTS.sheetRows[id]);
    });
    COTS.sheets[id] = { index: index };
    COTS.sheetRows[id] = rows;
  }
  function inactive(list, date) {
    var f = has(list), t = ["The sheet marks this dash number inactive for new design after " + date + "."];
    return function (n) { return f(n) ? t : []; };
  }
  /* Consecutive lengths of a list, from one value to another. */
  function slice(list) { return function (from, to) { return list.slice(list.indexOf(from), list.indexOf(to) + 1); }; }
  function mx(x) { return in0(x) + " max."; }
  function nutText(a) { return "Hex nut, " + a.thread + ", " + a.width + " across flats, " + a.height + " thick"; }

  /* ---------- MS35649H and MS35650G w/Amendment 1: plain hex nuts, machine screw sizes ----------
   * [thread, width max, height max, cadmium, phosphate, CRES, brass, copper-silicon] */
  function machineNuts(id, prefix, table) {
    function col(c) {
      return table.filter(function (r) { return r[c]; }).map(function (r) { return [String(r[c]), { thread: r[0], width: mx(r[1]), height: mx(r[2]) }, []]; });
    }
    var parts = [
      [col(3), [["-", "", "Cadmium Yellow-Chromate-Plated Steel", "Carbon steel, cadmium plated."]], nutText],
      [col(4), [["-", "", "Phosphate-Coated Steel", "Carbon steel, phosphate coated."]], nutText],
      [col(5), [["-", "", "18-8 Stainless Steel", "Corrosion-resistant steel (302 to 305, 316, 317 or 347), passivated."],
        ["-", "B", "Black-Oxide 18-8 Stainless Steel", "Corrosion-resistant steel (302 to 305, 316, 317 or 347), black oxide."]], nutText],
      [col(6), [["-", "B", "Black-Oxide Brass", "Brass, black oxide."],
        ["-", "", "Black-Oxide Brass (older number, no B)", "Brass, black oxide. Numbers before revision F left the B off; the sheet calls for black oxide either way."],
        ["-", "N", "Nickel-Plated Brass", "Brass, nickel plated."], ["-", "S", "Silver-Plated Brass", "Brass, silver plated."], ["-", "T", "Tin-Plated Brass", "Brass, tin plated."]], nutText],
    ];
    if (col(7).length) parts.push([col(7), [["-", "", "Copper-Silicon", "Copper-silicon alloy 651."]], nutText]);
    addParts(id, prefix, parts);
  }
  machineNuts("ms35649", "MS35649", [
    ["2-56", ".187", ".066", 222, 23, 224, 225, 226], ["4-40", ".250", ".098", 242, 43, 244, 245, 246], ["6-32", ".312", ".114", 262, 63, 264, 265, 266],
    ["8-32", ".344", ".130", 282, 83, 284, 286, 287], ["10-24", ".375", ".130", 202, 103, 204, 205, 206], ['1/4"-20', ".437", ".193", 2252, 0, 2254, 2255, 2256],
    ['5/16"-18', ".562", ".225", 2312, 0, 2314, 2315, 2316], ['3/8"-16', ".625", ".257", 2382, 0, 2384, 2385, 2386]]);
  machineNuts("ms35650", "MS35650", [
    ["0-80", ".158", ".050", 312, 13, 314, 315], ["2-64", ".189", ".066", 322, 23, 324, 325], ["4-48", ".251", ".098", 342, 43, 344, 345],
    ["6-40", ".315", ".114", 362, 63, 364, 365], ["8-36", ".346", ".130", 382, 83, 384, 386], ["10-32", ".377", ".130", 302, 103, 304, 305],
    ['1/4"-28', ".440", ".193", 3252, 0, 3254, 3255], ['5/16"-24', ".564", ".225", 3312, 0, 3314, 3315], ['3/8"-24', ".627", ".257", 3382, 0, 3384, 3385],
    ['1/2"-20', ".814", ".442", 3392, 0, 3394, 3395], ['5/8"-18', "1.002", ".553", 3402, 0, 3404, 3405]]);

  /* ---------- MS51967D and MS51968C: plain hex nuts by grade ----------
   * Three dash numbers per size, in order: Grade A (cancelled), B, C. */
  var NUTS = [["7/16", "7/32"], ["1/2", "17/64"], ["9/16", "21/64"], ["11/16", "3/8"], ["3/4", "7/16"], ["7/8", "31/64"], ["15/16", "35/64"], ["1 1/8", "41/64"],
    ["1 5/16", "3/4"], ["1 1/2", "55/64"], ["1 11/16", "31/32"], ["1 7/8", "1 1/16"], ["2 1/16", "1 11/64"], ["2 1/4", "1 9/32"], ["2 5/8", "1 1/2"], ["3", "1 23/32"],
    ["3 3/8", "1 59/64"], ["3 3/4", "2 9/64"], ["4 1/8", "2 23/64"], ["4 1/2", "2 37/64"]];
  function gradeNuts(id, prefix, threads) {
    function g(k, label, notes) {
      return threads.map(function (t, i) {
        return [String(3 * i + k), { thread: t, grade: label, width: NUTS[i][0] + '"', height: NUTS[i][1] + '"' }, notes ? notes(3 * i + 2) : []];
      });
    }
    var steel = "Cadmium Yellow-Chromate-Plated Steel";
    addParts(id, prefix, [
      [g(2, "SAE Grade 5"), [["-", "", steel, "Carbon steel, cadmium plated, Grade B on the sheet (Grade 5 at McMaster-Carr)."]], nutText],
      [g(3, "SAE Grade 8"), [["-", "", steel, "Carbon steel, cadmium plated, Grade C on the sheet (Grade 8 at McMaster-Carr)."]], nutText],
      [g(1, "Grade A (cancelled)", function (n) { return ["The sheet cancels Grade A nuts after 8 September 1966. Use " + prefix + "-" + n + " (Grade B) instead."]; }),
        [["-", "", steel, "Carbon steel, cadmium plated, Grade A."]], nutText],
    ]);
  }
  gradeNuts("ms51967", "MS51967", ['1/4"-20', '5/16"-18', '3/8"-16', '7/16"-14', '1/2"-13', '9/16"-12', '5/8"-11', '3/4"-10', '7/8"-9', '1"-8', '1 1/8"-7', '1 1/4"-7',
    '1 3/8"-6', '1 1/2"-6', '1 3/4"-5', '2"-4 1/2', '2 1/4"-4 1/2', '2 1/2"-4', '2 3/4"-4', '3"-4']);
  gradeNuts("ms51968", "MS51968", ['1/4"-28', '5/16"-24', '3/8"-24', '7/16"-20', '1/2"-20', '9/16"-18', '5/8"-18', '3/4"-16', '7/8"-14', '1"-12', '1 1/8"-12', '1 1/4"-12',
    '1 3/8"-12', '1 1/2"-12']);

  /* ---------- MS21083H and MS21045L: self-locking nuts ---------- [size code, thread, width max, height max] */
  function lockNuts(rows) { return rows.map(function (r) { return [r[0], { thread: r[1], width: mx(r[2]), height: mx(r[3]) }, []]; }); }
  add("ms21083", "MS21083", lockNuts([["02", "2-56", ".251", ".125"], ["04", "4-40", ".251", ".125"], ["06", "6-32", ".313", ".141"], ["08", "8-32", ".345", ".188"],
    ["3", "10-32", ".376", ".188"], ["4", '1/4"-28', ".439", ".219"], ["5", '5/16"-24', ".502", ".266"], ["6", '3/8"-24', ".564", ".282"], ["7", '7/16"-20', ".690", ".328"],
    ["8", '1/2"-20', ".752", ".328"], ["9", '9/16"-18', ".877", ".375"], ["10", '5/8"-18', ".940", ".407"], ["12", '3/4"-16', "1.064", ".422"], ["14", '7/8"-14', "1.252", ".485"],
    ["16", '1"-12', "1.440", ".578"], ["18", '1 1/8"-12', "1.627", ".672"], ["20", '1 1/4"-12', "1.815", ".766"], ["22", '1 3/8"-12', "2.008", ".828"], ["24", '1 1/2"-12', "2.197", ".828"]]), [
    ["C", "", "18-8 Stainless Steel", "Corrosion-resistant steel, passivated, nonmetallic insert, for shear applications."],
    ["N", "", "Cadmium Yellow-Chromate-Plated Steel", "Steel, cadmium plated, nonmetallic insert, for shear applications."],
    ["D", "", "Anodized or Chem-Film Aluminum", "Aluminum alloy, anodized or chemical film, nonmetallic insert, for shear applications."],
    ["B", "", "Cadmium-Plated Brass", "Copper-base alloy, cadmium plated, nonmetallic insert, for shear applications."],
  ], nutText);
  add("ms21045", "MS21045", lockNuts([["04", "4-40", ".251", ".167"], ["06", "6-32", ".313", ".188"], ["08", "8-32", ".345", ".250"], ["3", "10-32", ".376", ".250"],
    ["4", '1/4"-28', ".439", ".328"], ["5", '5/16"-24', ".502", ".360"], ["6", '3/8"-24', ".564", ".469"], ["7", '7/16"-20', ".690", ".469"], ["8", '1/2"-20', ".752", ".610"],
    ["9", '9/16"-18', ".877", ".704"], ["10", '5/8"-18', ".940", ".766"], ["12", '3/4"-16', "1.064", ".891"], ["14", '7/8"-14', "1.252", "1.016"], ["16", '1"-12', "1.440", "1.141"],
    ["18", '1 1/8"-12', "1.627", "1.266"], ["20", '1 1/4"-12', "1.814", "1.454"]]), [
    ["-", "", "Cadmium-Plated Steel", "Steel, cadmium plated, soluble lubricant."],
    ["L", "", "Cadmium-Plated Steel, Dry Film Lubricated", "Steel, cadmium plated, dry film lubricant."],
    ["C", "", "Stainless Steel, Dry Film Lubricated", "Corrosion-resistant steel, passivated, dry film lubricant."],
  ], nutText);

  /* ---------- MS51021C, MS51023C, MS51963C, MS51964E: cup point set screws ----------
   * Plain and self-locking screws have separate dash numbers. */
  var SET = [4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 56, 64, 80, 96], st = slice(SET);
  /* st without the 7/16" and 9/16" lengths */
  function s2(from, to) { return st(from, to).filter(function (x) { return x !== 14 && x !== 18; }); }
  function s1(from, to) { return st(from, to).filter(function (x) { return x !== 18; }); }
  function setScrews(id, prefix, label, says, plain, locking, notes) {
    addParts(id, prefix, [
      [screws(plain, notes), [["-", "", label, says]], screwText],
      [screws(locking, notes), [["-", "", label + ", self-locking", says + " Self-locking."]], screwText]]);
  }
  setScrews("ms51021", "MS51021", "18-8 Stainless Steel", "300-series stainless steel, passivated.", {
    "2-56": [[1, s2(4, 8)]], "4-40": [[9, st(4, 16)]], "6-32": [[21, s2(4, 12)]], "8-32": [[31, s2(6, 12)], [36, [16]]],
    "10-24": [[42, s2(6, 12)], [47, [16, 20, 24]]], '1/4"-20': [[55, s2(6, 12)], [60, [16, 20, 24, 32]]], '5/16"-18': [[68, s2(8, 12)], [72, [16, 20, 24, 32]]],
    '3/8"-16': [[80, [10, 12]], [83, [16, 20, 24, 32]]], '1/2"-13': [[91, [12]], [93, [16, 20, 24, 32]]],
  }, { "4-40": [[101, st(4, 20)]], "6-32": [[111, st(4, 28)]], "8-32": [[131, st(4, 32)]] });
  setScrews("ms51023", "MS51023", "18-8 Stainless Steel", "300-series stainless steel, passivated.", {
    "0-80": [[1, s2(4, 8)]], "2-64": [[9, s2(4, 10)]], "4-48": [[18, s2(4, 10)]], "6-40": [[27, s2(4, 16)]], "8-36": [[38, s2(8, 20)]],
    "10-32": [[48, s2(6, 24)]], '1/4"-28': [[60, s2(6, 24)]], '5/16"-24': [[72, s2(8, 24)]], '3/8"-24': [[83, s2(10, 24)]], '1/2"-20': [[93, s2(12, 24)]],
  }, { "10-32": [[101, st(4, 24)], [111, [32]]], '1/4"-28': [[112, st(6, 48)]], '5/16"-24': [[125, s2(8, 64)]], '3/8"-24': [[137, s2(12, 64)]], '1/2"-20': [[147, s2(12, 96)]] },
  inactive([101, 72, 77, 83, 86, 87, 95, 96], "29 December 1972"));
  setScrews("ms51963", "MS51963", "Cadmium-Plated Alloy Steel", "Alloy steel, HRC 45 to 53, cadmium plated.", {
    "2-56": [[1, s2(4, 8)]], "4-40": [[9, s1(4, 20)]], "6-32": [[20, s1(4, 32)]], "8-32": [[33, s1(4, 32)]], "10-24": [[46, s1(6, 40)]], '1/4"-20': [[62, s1(6, 64)]],
    '5/16"-18': [[81, s1(8, 64)]], '3/8"-16': [[99, s1(8, 80)]], '7/16"-14': [[118, s1(12, 80)]], '1/2"-13': [[135, s1(12, 96)]], '5/8"-11': [[153, s1(16, 96)]],
    '3/4"-10': [[169, s1(20, 96)]], '7/8"-9': [[184, s1(28, 96)]], '1"-8': [[197, s1(32, 96)]],
  }, { "4-40": [[210, st(4, 20)]], "6-32": [[220, st(4, 28)]], "8-32": [[240, st(4, 32)]] });
  var TWICE = "The sheet prints -120 twice: here, and for a plain 7/16\"-20 × 1/2\" screw (inactive). State the thread and length when ordering.";
  var late51964 = inactive([].concat(range(253, 263, 1), range(268, 278, 1), range(283, 291, 1), range(295, 303, 1)), "30 June 1988");
  var old51964 = inactive([9, 10, 11, 42, 52, 67, 81, 95, 111, 112, 118, 119, 120, 125, 127, 135, 137], "29 December 1972");
  setScrews("ms51964", "MS51964", "Cadmium-Plated Alloy Steel", "Alloy steel, cadmium plated.", {
    "0-80": [[1, s2(4, 8)]], "2-64": [[9, s2(4, 8)]], "4-48": [[17, s2(4, 12)]], "6-40": [[27, s2(4, 12)]], "8-36": [[37, st(4, 16)]],
    "10-32": [[48, s1(6, 24)], [56, [32, 40]]], '1/4"-28': [[63, s1(6, 24)], [71, [32, 40]]], '5/16"-24': [[78, s1(8, 24)], [85, [32, 40]]],
    '3/8"-24': [[92, s1(8, 24)], [99, [32, 40, 48]]], '7/16"-20': [[118, [12, 14]]], '1/2"-20': [[107, [16, 20, 24, 32, 40, 48]]],
    '5/8"-18': [[253, s1(16, 96)]], '3/4"-16': [[268, s1(16, 96)]], '7/8"-14': [[283, s1(24, 96)]], '1"-14': [[295, s1(24, 96)]],
  }, { "10-32": [[120, st(4, 24)], [130, [32]]], '1/4"-28': [[131, st(6, 48)]], '5/16"-24': [[144, s2(8, 64)]], '3/8"-24': [[156, s2(12, 64)]], '1/2"-20': [[166, s2(12, 96)]] },
  function (n) { return old51964(n).concat(late51964(n), n === 120 ? [TWICE] : []); });

  /* ---------- MS24667D and MS24671C: flat head socket cap screws, 82 degrees ---------- */
  var fl = slice([8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 72, 80, 88, 96]);
  add("ms24667", "MS24667", screws({
    "4-40": [[1, fl(8, 24)]], "6-32": [[7, fl(8, 24)]], "8-32": [[13, fl(12, 32)]], "10-24": [[19, fl(12, 48)]], '1/4"-20': [[27, fl(12, 64)]], '5/16"-18': [[37, fl(12, 80)]],
    '3/8"-16': [[49, fl(16, 96)]], '7/16"-14': [[62, fl(24, 96)]], '1/2"-13': [[73, fl(24, 96)]], '5/8"-11': [[84, fl(40, 96)]], '3/4"-10': [[93, fl(40, 96)]],
  }, inactive(range(62, 71, 1), "28 July 1975")), [
    ["-", "", "Cadmium-Plated Alloy Steel", "Alloy steel, cadmium plated. The sheet makes cadmium inactive for new design after 31 December 1994; add Z for zinc."],
    ["-", "L", "Cadmium-Plated Alloy Steel, self-locking", "Alloy steel, cadmium plated, self-locking. The sheet makes cadmium inactive for new design after 31 December 1994."],
    ["-", "Z", "Zinc-Coated Alloy Steel", "Alloy steel, zinc coated."],
    ["-", "ZL", "Zinc-Coated Alloy Steel, self-locking", "Alloy steel, zinc coated, self-locking."],
  ], screwText);
  add("ms24671", "MS24671", screws({
    "4-40": [[1, fl(8, 24)]], "6-32": [[7, fl(8, 24)]], "8-32": [[13, fl(12, 32)]], "10-24": [[19, fl(12, 48)]], '1/4"-20': [[27, fl(12, 48)]], '5/16"-18': [[37, fl(12, 80)]],
    '3/8"-16': [[49, fl(16, 96)]], '7/16"-14': [[110, [20]], [62, [24]], [111, [28]], [63, fl(32, 96)]], '1/2"-13': [[73, fl(24, 96)], [112, [28]]],
    '5/8"-11': [[84, fl(40, 96)], [113, [28, 32]]], '3/4"-10': [[93, fl(40, 96)], [115, [32]]],
  }, inactive(range(62, 71, 1).concat(range(110, 115, 1)), "20 February 1974")),
  [["-", "", "18-8 Stainless Steel", "Corrosion-resistant steel, passivated."]], screwText);

  /* ---------- MS51959D and MS35190F: 82 degree flat head, cross recess ---------- */
  var ns59 = has([10, 22, 54, 55, 56, 57, 58, 74, 75, 90, 91, 105, 106]);
  add("ms51959", "MS51959", screws({
    "2-56": [[1, pan(4, 28)]], "4-40": [[11, pan(4, 48)]], "6-32": [[24, pan(4, 64)]], "8-32": [[39, pan(4, 96)]], "10-24": [[58, pan(6, 96)]],
    '1/4"-20': [[76, pan(10, 96)]], '5/16"-18': [[92, pan(12, 96)]], '3/8"-16': [[107, pan(16, 96)]],
  }, function (n) { return ns59(n) ? [NONSTOCK] : []; }), [
    ["-", "", "18-8 Stainless Steel", "300-series stainless steel, passivated, 80,000 psi min. tensile."],
    ["-", "B", "Black-Oxide 18-8 Stainless Steel", "300-series stainless steel, black oxide, 80,000 psi min. tensile."],
    ["-", "S316", "316 Stainless Steel", "Type 316 or 316L stainless steel, 80,000 psi min. tensile."],
  ], screwText);
  add("ms35190", "MS35190", screws({
    "1-64": [[201, pan(4, 20)]], "2-56": [[209, pan(4, 28)]], "4-40": [[219, pan(4, 48)]], "6-32": [[232, pan(4, 64)]], "8-32": [[247, pan(4, 96)]], "10-24": [[266, pan(6, 96)]],
    '1/4"-20': [[284, pan(10, 96)]], '5/16"-18': [[300, pan(12, 96)]], '3/8"-16': [[315, pan(16, 96)]], '7/16"-14': [[328, pan(20, 96)]], '1/2"-13': [[340, pan(24, 96)]],
  }, inactive(range(201, 208, 1).concat(range(328, 339, 1)), "2 February 1976")), [
    ["-", "", "Cadmium-Plated Steel", "Carbon steel, cadmium plated, 60,000 psi min. tensile."],
    ["-", "L", "Cadmium-Plated Steel, self-locking", "Carbon steel, cadmium plated, 60,000 psi min. tensile, self-locking."],
  ], screwText);

  /* ---------- MS16997D and MS16998E: socket head cap screws, alloy steel ---------- */
  var sk = slice([6, 8, 12, 16, 20, 24, 28].concat(range(32, 112, 8), range(128, 224, 16), [256]));
  var shcs = [["-", "", "Cadmium-Plated Alloy Steel", "Alloy steel, cadmium plated, 160,000 psi min. tensile."],
    ["-", "L", "Cadmium-Plated Alloy Steel, self-locking", "Alloy steel, cadmium plated, 160,000 psi min. tensile, self-locking."]];
  add("ms16997", "MS16997", screws({
    "2-56": [[1, sk(6, 16)]], "4-40": [[9, sk(8, 24)]], "6-32": [[18, sk(8, 32)]], "8-32": [[30, sk(8, 48)]], "10-24": [[43, sk(12, 64)]], '1/4"-20': [[57, sk(12, 96)]],
    '5/16"-18': [[75, sk(12, 112)]], '3/8"-16': [[95, sk(16, 160)]], '7/16"-14': [[117, sk(16, 128)]], '1/2"-13': [[137, sk(16, 256)]], '5/8"-11': [[164, sk(32, 256)]],
    '3/4"-10': [[187, sk(40, 256)]], '7/8"-9': [[209, sk(64, 256)]], '1"-8': [[228, sk(64, 256)]],
  }, inactive(range(117, 132, 1).concat(range(209, 223, 1)), "31 December 1976")), shcs, screwText);
  add("ms16998", "MS16998", screws({
    "0-80": [[1, [4, 6, 8, 12, 16]]], "6-40": [[9, sk(8, 24)]], "8-36": [[18, [12, 16]], [21, [24]]], "10-32": [[26, sk(12, 64)]], '1/4"-28': [[40, sk(12, 72)]],
    '5/16"-24': [[55, sk(16, 80)]], '3/8"-24': [[70, sk(16, 80)], [81, [96]]], '7/16"-20': [[86, [32, 40, 48, 64]]], '1/2"-20': [[95, sk(32, 80)], [102, [96]]],
    '5/8"-18': [[106, sk(32, 80)], [113, [96]]],
  }, inactive(range(86, 89, 1), "31 December 1976")), shcs, screwText);

  /* ---------- MS35307E, MS35308E, MS90726B, MS90728G: hex cap screws ----------
   * All use the MS90725 dash runs; the stainless ones start 300 higher. */
  var HEXCOL = [[1, 12, 160], [27, 12, 160], [53, 12, 160], [79, 14, 160], [104, 16, 192], [130, 18, 192], [155, 20, 192], [179, 24, 192], [202, 28, 192], [224, 32, 192],
    [245, 36, 192], [265, 40, 192], [284, 44, 192], [302, 48, 192], [319, 56, 192], [335, 72, 192], [349, 88, 192], [361, 88, 192]];
  function hexCols(threads, offset) {
    var o = {};
    threads.forEach(function (t, i) { o[t] = [[HEXCOL[i][0] + offset, hex(HEXCOL[i][1], HEXCOL[i][2])]]; });
    return o;
  }
  var UNC = ['1/4"-20', '5/16"-18', '3/8"-16', '7/16"-14', '1/2"-13', '9/16"-12', '5/8"-11', '3/4"-10', '7/8"-9', '1"-8', '1 1/8"-7', '1 1/4"-7', '1 3/8"-6', '1 1/2"-6',
    '1 3/4"-5', '2"-4 1/2', '2 1/4"-4 1/2', '2 1/2"-4'];
  var UNF = ['1/4"-28', '5/16"-24', '3/8"-24', '7/16"-20', '1/2"-20', '9/16"-18', '5/8"-18', '3/4"-16', '7/8"-14', '1"-12', '1 1/8"-12', '1 1/4"-12', '1 3/8"-12', '1 1/2"-12'];
  var CRESHEX = "passivated. Min. tensile 80,000 psi through 5/8\", 70,000 psi over 5/8\".";
  add("ms35307", "MS35307", screws(hexCols(UNC.slice(0, 12), 300)), [
    ["-", "", "18-8 Stainless Steel", "300-series stainless steel, " + CRESHEX],
    ["-", "S316", "316 Stainless Steel", "Type 316 stainless steel, " + CRESHEX]], screwText);
  add("ms35308", "MS35308", screws(hexCols(UNF.slice(0, 12), 300)), [["-", "", "18-8 Stainless Steel", "300-series stainless steel, " + CRESHEX]], screwText);
  add("ms90726", "MS90726", screws(hexCols(UNF, 0)), [["-", "", "Medium-Strength Cadmium-Plated Steel", "Grade 5 steel, cadmium plated."]], screwText);
  /* McMaster-Carr prints these seven 7/16"-14 numbers beside screws one length
   * shorter than the sheet's: -84 is 7/8" on the sheet, 3/4" there. Its other 125
   * numbers agree. The sheet decides, so those rows are set aside. */
  var offByOne = has(["84", "86", "88", "90", "93", "98", "102"]);
  COTS.disputed = {};
  if ((COTS.listings || {}).ms90728) {
    COTS.disputed.ms90728 = COTS.listings.ms90728.filter(function (r) { return offByOne(r.pn.split("-")[1]); });
    COTS.listings.ms90728 = COTS.listings.ms90728.filter(function (r) { return !offByOne(r.pn.split("-")[1]); });
  }
  var old90728 = inactive([].concat(range(79, 103, 1), range(130, 154, 1), range(202, 223, 1)), "21 June 1976");
  function notes90728(n) {
    var r = (COTS.disputed.ms90728 || []).filter(function (x) { return x.pn === "MS90728-" + n; })[0];
    return old90728(n).concat(r ? ["McMaster-Carr prints this number beside " + r.mcmaster + ", which is " + r.attrs.length + " long. The sheet's length is the one shown here, so check the length before ordering by this number."] : []);
  }
  add("ms90728", "MS90728", screws(hexCols(UNC, 0), notes90728), [
    ["-", "", "High-Strength Zinc-Yellow-Chromate-Plated Steel", "Grade 8 alloy steel, zinc coated. Min. tensile 150,000 psi through 1 1/2\", 120,000 psi over 1 1/2\". Not for airborne use."],
    ["-", "L", "High-Strength Zinc-Coated Steel, self-locking", "Grade 8 alloy steel, zinc coated, self-locking. Min. tensile 150,000 psi through 1 1/2\", 120,000 psi over 1 1/2\". Not for airborne use."],
  ], screwText);

  /* ---------- MS15795G and MS27183J: flat washers ----------
   * [last two dash digits, hole, OD, thickness max, thickness min] in thousandths.
   * The sheets give the hole, not a screw size. The size shown is the one
   * McMaster-Carr prints for that hole, or the hole itself where it prints none. */
  function in3(n) { return (n / 1000).toFixed(3) + '"'; }
  function flat(id, first, list, notes) {
    var rows = ((COTS.listings || {})[id] || []), num = function (s) { return Math.round(parseFloat(s) * 1000); };
    function sizeFor(hole, od) {
      function pick(test) {
        var s = [];
        rows.forEach(function (r) { if (test(r.attrs) && s.indexOf(r.attrs.size) < 0) s.push(r.attrs.size); });
        return s.length === 1 ? s[0] : null;
      }
      var sameHole = function (a) { return Math.abs(num(a.id) - hole) <= 1; };
      return pick(function (a) { return sameHole(a) && num(a.od) === od; }) || pick(sameHole) || in3(hole) + " hole";
    }
    return list.map(function (w) {
      return [String(first + w[0]), { size: sizeFor(w[1], w[2]), id: in3(w[1]), od: in3(w[2]), thickness: in3(w[4]) + " to " + in3(w[3]) }, (notes || {})[first + w[0]] || []];
    });
  }
  function flatText(a) { return "Flat washer, ID " + a.id + ", OD " + a.od + ", " + a.thickness + " thick"; }
  // Dash numbers 1 to 43 mean the same size in all five materials.
  var FLAT = [[1, 78, 188, 25, 16], [2, 94, 250, 25, 16], [3, 125, 250, 28, 17], [4, 125, 312, 40, 25], [5, 156, 312, 48, 27], [6, 156, 375, 65, 36], [7, 188, 375, 65, 36],
    [41, 188, 438, 65, 36], [8, 219, 438, 65, 36], [42, 219, 500, 65, 36], [9, 250, 562, 80, 51], [10, 281, 625, 80, 51], [11, 312, 734, 80, 51], [12, 344, 688, 80, 51],
    [13, 375, 875, 104, 64], [14, 406, 812, 80, 51], [15, 438, 1000, 104, 64], [16, 469, 922, 80, 51], [17, 500, 1250, 104, 64], [18, 531, 1062, 121, 74], [19, 562, 1375, 132, 86],
    [43, 594, 1469, 112, 90], [40, 604, 1469, 112, 90], [20, 656, 1312, 121, 74], [21, 688, 1750, 160, 108], [22, 812, 1469, 160, 108], [23, 812, 2000, 177, 122],
    [24, 938, 1750, 160, 108], [25, 938, 2250, 192, 136], [26, 1062, 2000, 160, 108], [27, 1062, 2500, 192, 136], [28, 1250, 2750, 192, 136], [29, 1375, 3000, 192, 136],
    [30, 1500, 3250, 213, 153], [31, 1625, 3500, 213, 153], [32, 1750, 3750, 213, 153], [33, 1875, 4000, 213, 153], [34, 2000, 4250, 213, 153], [35, 2125, 4500, 213, 153],
    [36, 2375, 4750, 248, 193], [37, 2625, 5000, 280, 210], [38, 2875, 5250, 310, 228], [39, 3125, 5500, 327, 249]];
  function repl(to) { return ["The sheet replaces this washer with " + to + "; existing stock may be used up."]; }
  addParts("ms15795", "MS15795", [
    [flat("ms15795", 800, FLAT.concat([[44, 94, 218, 22, 18], [45, 172, 281, 39, 29], [56, 172, 312, 39, 29], [46, 203, 375, 21, 19], [47, 203, 562, 35, 29], [48, 203, 562, 69, 57],
      [49, 203, 625, 45, 35], [57, 203, 734, 45, 25], [50, 203, 1062, 23, 17], [51, 250, 688, 75, 65], [52, 266, 625, 36, 26], [53, 266, 688, 54, 46], [58, 266, 458, 46, 28],
      [54, 296, 438, 35, 29], [55, 531, 1250, 112, 90]]), { 804: repl("AN960-C4 (black oxide: AN960-XC4)") }), [
      ["-", "", "18-8 Stainless Steel", "300-series stainless steel, passivated."], ["-", "B", "Black-Oxide 18-8 Stainless Steel", "300-series stainless steel, black oxide."]], flatText],
    [flat("ms15795", 400, FLAT.concat([[44, 266, 688, 54, 46], [45, 281, 734, 71, 56], [46, 344, 562, 72, 52], [47, 344, 875, 70, 58], [48, 406, 625, 80, 51], [49, 500, 875, 70, 58],
      [50, 688, 1187, 197, 177], [51, 688, 1500, 265, 235], [52, 750, 1000, 40, 30], [53, 781, 1500, 101, 85], [54, 812, 1312, 121, 74], [55, 875, 1500, 101, 85], [56, 938, 1750, 452, 422]])),
      [["-", "", "Highly Corrosion-Resistant 400 Nickel", "Nickel-copper alloy, uncoated."]], flatText],
    [flat("ms15795", 900, FLAT.concat([[44, 141, 312, 32, 24], [45, 141, 406, 45, 36], [46, 203, 406, 45, 36], [47, 219, 469, 65, 36], [48, 250, 438, 20, 13], [49, 250, 500, 65, 36],
      [50, 266, 500, 120, 100], [51, 375, 875, 45, 35], [52, 406, 688, 34, 24], [53, 562, 968, 65, 36], [54, 1062, 1671, 80, 51]])),
      [["-", "", "Black-Oxide Brass", "Brass, black oxide."]], flatText],
    [flat("ms15795", 500, FLAT.concat([[44, 141, 406, 45, 35], [45, 219, 438, 37, 27], [46, 312, 500, 50, 30], [47, 344, 562, 37, 27], [48, 406, 625, 37, 27], [49, 469, 1125, 71, 56],
      [50, 500, 812, 37, 32], [51, 500, 1125, 71, 59], [52, 625, 1000, 37, 27], [53, 1625, 2250, 80, 51]])),
      [["-", "", "Copper", "Copper, uncoated."]], flatText],
    [flat("ms15795", 700, FLAT.concat([[44, 78, 250, 19, 13], [56, 94, 500, 80, 51], [45, 172, 1000, 44, 36], [46, 203, 625, 68, 60], [47, 203, 688, 45, 35], [48, 203, 953, 45, 35],
      [49, 203, 1188, 69, 59], [50, 250, 1250, 68, 60], [51, 266, 1150, 70, 58], [52, 281, 531, 34, 29], [53, 312, 1062, 67, 59], [54, 375, 938, 17, 15], [55, 594, 968, 112, 90]]),
      { 704: repl("AN960-KD4") }), [["-", "", "Anodized Aluminum", "Aluminum alloy, anodized."]], flatText],
  ]);
  // MS27183 numbers 1 to 19, 41 and 42 match the list above; 20 is its own size, and 21 to 40 are 20 to 39 above.
  var F27 = FLAT.filter(function (w) { return w[0] !== 40 && w[0] !== 43; }).map(function (w) { return [w[0] >= 20 && w[0] <= 39 ? w[0] + 1 : w[0]].concat(w.slice(1)); });
  add("ms27183", "MS27183", flat("ms27183", 0, F27.concat([[20, 594, 1156, 121, 74], [43, 156, 250, 20, 13], [44, 125, 375, 40, 25], [45, 141, 281, 40, 25], [46, 188, 500, 80, 51],
    [47, 219, 365, 40, 25], [48, 250, 938, 80, 51], [49, 250, 562, 40, 25], [50, 250, 625, 40, 25], [51, 250, 1000, 80, 51], [52, 281, 734, 80, 51], [53, 312, 875, 75, 51],
    [54, 312, 500, 48, 27], [55, 375, 734, 94, 64], [56, 375, 625, 48, 27], [57, 406, 875, 70, 51], [58, 412, 625, 40, 25], [59, 438, 1365, 104, 64], [60, 438, 875, 80, 51],
    [61, 438, 1625, 104, 51], [62, 469, 734, 80, 51], [63, 656, 2125, 115, 80]])),
  [["-", "", "Low-Friction Cadmium-Plated Steel", "Carbon steel, cadmium plated."]], flatText);

  /* ---------- MS35333K and MS35335G: tooth lock washers ----------
   * [size, ID min, OD max, thickness min, thickness max, dash per material...] in thousandths, 0 = none */
  function toothText(a) { return "For " + a.size + " screws: ID " + a.id + " min., OD " + a.od + " max., " + a.thickness + " thick"; }
  function tooth(list, col, notes) {
    return list.filter(function (r) { return r[col]; }).map(function (r) {
      return [String(r[col]), { size: r[0], id: in3(r[1]), od: in3(r[2]), thickness: in3(r[3]) + " to " + in3(r[4]) }, notes || []];
    });
  }
  var BRONZE = "Highly Corrosion-Resistant Phosphor Bronze", T410 = "Wear-Resistant 410 Stainless Steel";
  var INT = [["No. 2", 89, 200, 10, 15, 35, 69, 0, 103], ["No. 4", 115, 270, 15, 19, 36, 70, 153, 104], ["No. 6", 141, 295, 17, 21, 37, 71, 154, 105],
    ["No. 8", 168, 340, 18, 23, 38, 72, 155, 106], ["No. 10", 195, 381, 20, 25, 39, 73, 0, 107], ['1/4"', 256, 478, 23, 28, 40, 74, 0, 108], ['5/16"', 320, 610, 28, 34, 41, 75, 0, 109],
    ['3/8"', 384, 692, 32, 40, 42, 76, 0, 110], ['7/16"', 448, 789, 32, 40, 43, 77, 0, 111], ['1/2"', 512, 900, 37, 45, 44, 78, 0, 113], ['5/8"', 640, 1071, 42, 50, 46, 80, 0, 115],
    ['3/4"', 769, 1245, 47, 55, 47, 81, 0, 116], ['7/8"', 894, 1410, 52, 60, 48, 82, 0, 117], ['1"', 1019, 1637, 59, 67, 49, 83, 0, 118], ['1 1/4"', 1275, 1975, 59, 67, 51, 85, 0, 120]];
  // Table II. The 300-series 1/4" dash number is not legible in the copy we read, so it is left out.
  var INT2 = [['1/4"', 256, 410, 16, 20, 125, 135, 0, 145], ['3/8"', 383, 507, 20, 30, 0, 134, 0, 0], ['7/16"', 440, 592, 16, 20, 131, 141, 0, 151], ['15/32"', 472, 607, 13, 23, 126, 136, 0, 146],
    ['9/16"', 570, 690, 13, 23, 127, 137, 0, 147], ['5/8"', 630, 800, 17, 27, 128, 138, 0, 148], ['3/4"', 775, 1077, 17, 27, 129, 139, 0, 149], ['1"', 1010, 1390, 23, 28, 130, 140, 0, 150]];
  var SMALL = ["Small-OD washer from the sheet's Table II, generally for mounting electronic components."];
  var CARBON = ["-", "", "Corrosion-Resistant Cadmium-Plated Steel", "Carbon steel, cadmium plated or mechanically zinc plated (the number does not say which)."];
  var SS410 = ["-", "", T410, "Type 410 stainless steel, passivated."], PB = ["-", "", BRONZE, "Tin-brass or phosphor bronze."];
  addParts("ms35333", "MS35333", [
    [tooth(INT, 5), [CARBON], toothText], [tooth(INT, 6), [SS410], toothText],
    [tooth(INT, 7), [["-", "", "300-Series Stainless Steel", "300-series stainless steel, passivated."]], toothText], [tooth(INT, 8), [PB], toothText],
    [tooth(INT2, 5, SMALL), [CARBON, ["-", "B", "Black-Finish Steel", "Carbon steel, black chromium plated."]], toothText],
    [tooth(INT2, 6, SMALL), [SS410], toothText], [tooth(INT2, 8, SMALL), [PB], toothText]]);
  var EXT = [["No. 4", 115, 260, 15, 19], ["No. 6", 141, 320, 16, 22], ["No. 8", 168, 381, 18, 23], ["No. 10", 195, 410, 20, 25], ['1/4"', 256, 510, 23, 28], ['5/16"', 320, 610, 28, 34],
    ['3/8"', 384, 694, 32, 40], ['7/16"', 448, 760, 32, 40], ['1/2"', 513, 900, 37, 45], ['9/16"', 576, 985, 37, 45], ['5/8"', 641, 1070, 42, 50], ['3/4"', 768, 1260, 47, 55],
    ['7/8"', 897, 1410, 52, 60], ['1"', 1025, 1620, 59, 67]].map(function (r, i) { return r.concat([29 + i, 57 + i, 85 + i]); });
  addParts("ms35335", "MS35335", [
    [tooth(EXT, 5), [["-", "", "Zinc-Plated Steel", "Carbon steel, mechanically zinc plated."]], toothText],
    [tooth(EXT, 6), [SS410], toothText], [tooth(EXT, 7), [PB], toothText]]);

  /* ---------- MS16562C: slotted spring pins ----------
   * [size, recommended hole min, max, first dash, lengths]; phosphate is +94, CRES +188 */
  var p1 = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32], p2 = [32, 40, 48, 56, 64, 80, 96];
  var springs = [];
  [['1/16"', 62, 65, 1, [6, 8, 10, 12, 14, 16, 18, 20, 22, 24]], ['5/64"', 78, 81, 11, p1], ['3/32"', 94, 97, 21, p1], ['1/8"', 125, 129, 31, p1.slice(2).concat(40)],
    ['5/32"', 156, 160, 40, [16, 20, 24, 28, 32, 40]], ['3/16"', 187, 192, 46, [16, 20, 24, 28, 32, 40, 48, 56]], ['7/32"', 219, 224, 54, [24, 28].concat(p2.slice(0, 6))],
    ['1/4"', 250, 256, 62, [24, 28].concat(p2.slice(0, 6))], ['5/16"', 312, 318, 70, p2], ['3/8"', 375, 382, 77, p2], ['7/16"', 437, 445, 84, p2.slice(1)], ['1/2"', 500, 510, 90, p2.slice(2)]]
    .forEach(function (g) { g[4].forEach(function (len, i) { springs.push([g[3] + i, { size: g[0], length: inches(len, 32), range: in3(g[1]) + " to " + in3(g[2]) }]); }); });
  function springText(a) { return a.size + " × " + a.length + " slotted spring pin, recommended hole " + a.range; }
  addParts("ms16562", "MS16562", [[0, "Cadmium-Plated Spring Steel", "Carbon spring steel, cadmium plated."], [94, "Black-Phosphate-Coated Spring Steel", "Carbon spring steel, phosphate coated."],
    [188, "Wear-Resistant 400 Series Stainless Steel", "Type 410 or 420 stainless steel, passivated."]].map(function (m) {
    return [springs.map(function (s) { return [String(s[0] + m[0]), s[1], []]; }), [["-", "", m[1], m[2]]], springText];
  }));

  /* ================= consumables (data/standards/consumables.js) ================= */
  /* 1188 (thousandths) -> '1 3/16"' when that is a 64th to three decimals, else '1.181"'. */
  function frac3(n) {
    var f = Math.round(n * 64 / 1000);
    return f && Math.abs(f * 1000 / 64 - n) <= 0.5 ? inches(f, 64) : in3(n);
  }

  /* ---------- MS16555C and MS16556B: hardened dowel pins ----------
   * [size, nominal in ten-thousandths, first dash, shortest and longest length in 1/16", then odd dashes: length] */
  var DL = slice([3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64]);
  var DOWELS = [['1/16"', 625, 1, 3, 12, {}, 800, 610], ['5/64"', 781, 9, 4, 14, {}, 1240, 700], ['3/32"', 938, 17, 5, 16, {}, 1800, 1000], ['1/8"', 1250, 25, 6, 24, {}, 3200, 1800],
    ['5/32"', 1562, 34, 8, 20, {}, 5000, 2800], ['3/16"', 1875, 40, 10, 24, {}, 7200, 4000], ['1/4"', 2500, 46, 12, 32, {}, 12800, 7200], ['5/16"', 3125, 53, 16, 40, {}, 20000, 11000],
    ['3/8"', 3750, 60, 20, 48, {}, 28000, 16000], ['7/16"', 4375, 68, 24, 48, {}, 38000, 22000], ['1/2"', 5000, 77, 24, 64, {}, 50000, 29000],
    ['5/8"', 6250, 88, 32, 64, { 98: 72, 100: 80 }, 78000, 45000], ['3/4"', 7500, 101, 36, 64, { 110: 72, 112: 80, 116: 96 }, 114000, 65000],
    ['7/8"', 8750, 117, 44, 64, { 124: 72, 126: 80, 130: 96 }, 156000, 88000], ['1"', 10000, 132, 48, 64, { 138: 72, 140: 80, 144: 96 }, 204000, 110000]];
  var DOWELOLD = ["The sheet marks this diameter inactive for new design after 8 April 1975."];
  function in4(n) { return (n / 10000).toFixed(4) + '"'; }
  /* off: added to every dash for the material; over: [min, max] over nominal; shear: column, or 0 for a sheet that gives none */
  function dowels(off, over, shear, extra) {
    var o = [];
    DOWELS.forEach(function (d) {
      function row(dash, len) {
        var a = { size: d[0], length: inches(len, 16), diameter: in4(d[1] + over[0]) + " to " + in4(d[1] + over[1]) };
        if (shear) a.shear = d[shear].toLocaleString("en-US") + " lb";
        o.push([String(dash + off), a, d[0] === '5/64"' || d[0] === '5/32"' ? DOWELOLD : []]);
      }
      if (extra && d[0] === '3/32"') row(145, 3);
      DL(d[3], d[4]).forEach(function (len, i) { row(d[2] + i, len); });
      Object.keys(d[5]).forEach(function (k) { row(+k, d[5][k]); });
    });
    return o;
  }
  function dowelText(a) { return a.size + " × " + a.length + " dowel pin, ground to " + a.diameter + (a.shear ? ", " + a.shear + " min. double shear" : ""); }
  var PIN416 = ["-", "", "416 Stainless Steel", "Corrosion-resistant steel (410 or 416), passivated."];
  addParts("ms16555", "MS16555", [
    [dowels(0, [1, 3], 0, true), [["-", "", "Steel", "Carbon or alloy steel, case or through hardened."]], dowelText],
    [dowels(300, [1, 3], 0), [["-", "", "Phosphate-Coated Steel", "Carbon or alloy steel, phosphate coated."]], dowelText],
    [dowels(600, [1, 3], 0), [PIN416], dowelText]]);
  addParts("ms16556", "MS16556", [
    [dowels(0, [9, 11], 6), [["-", "", "Steel", "Carbon or alloy steel, case or through hardened."]], dowelText],
    [dowels(300, [9, 11], 6), [["-", "", "Phosphate-Coated Steel", "Carbon or alloy steel, phosphate coated."]], dowelText],
    [dowels(800, [9, 11], 6), [["-", "", "Cadmium-Plated Steel", "Carbon or alloy steel, cadmium plated."]], dowelText],
    [dowels(600, [9, 11], 7), [PIN416], dowelText]]);

  /* ---------- O-rings: the AS568 dash sizes ----------
   * Inside diameters as MIL-R-25988/1A and MIL-P-83461/1B print them (both read, identical);
   * MS28775E's limits center on the same numbers. */
  var RINGS = {};
  function rings(width, first, ids) { ids.forEach(function (id, i) { RINGS[first + i] = [typeof width === "number" ? width : width[i], id]; }); return first + ids.length; }
  function run(width, first, last, start, step) { for (var n = first; n <= last; n++) RINGS[n] = [width, start + (n - first) * step]; }
  rings([40, 50, 60], 1, [29, 42, 56]);
  rings(70, 4, [70, 101, 114, 145, 176, 208, 239, 301, 364, 426, 489, 551, 614, 676, 739, 801, 864, 926, 989, 1051, 1114, 1176, 1239, 1301, 1364]);
  run(70, 29, 41, 1489, 125); run(70, 42, 50, 3239, 250);
  rings(103, 102, [49, 81, 112, 143, 174, 206, 237, 299, 362, 424, 487, 549, 612, 674, 737, 799, 862, 924, 987, 1049, 1112, 1174, 1237, 1299, 1362, 1424, 1487, 1549, 1612, 1674, 1737, 1799, 1862, 1925,
    1987, 2050, 2112, 2175, 2237, 2300, 2362, 2425, 2487, 2550, 2612, 2675, 2737, 2800, 2862, 2987]);
  run(103, 152, 178, 3237, 250);
  rings(139, 201, [171, 234, 296, 359, 421, 484, 546, 609, 671, 734, 796, 859, 921, 984, 1046, 1109, 1171, 1234, 1296, 1359, 1421, 1484]);
  run(139, 223, 258, 1609, 125); run(139, 259, 274, 6234, 250); run(139, 275, 278, 10484, 500); run(139, 279, 281, 12984, 1000); run(139, 282, 284, 15955, 1000);
  rings(210, 309, [412, 475, 537, 600, 662, 725, 787, 850, 912, 975, 1037, 1100, 1162, 1225, 1287, 1350]);
  run(210, 325, 361, 1475, 125); run(210, 362, 377, 6225, 250); run(210, 378, 381, 10475, 500); run(210, 382, 384, 12975, 1000); run(210, 385, 391, 15955, 1000); run(210, 392, 395, 22940, 1000);
  run(275, 425, 437, 4475, 125); run(275, 438, 445, 6225, 250); run(275, 446, 460, 8475, 500); run(275, 461, 469, 15955, 500); run(275, 470, 471, 20955, 1000); run(275, 472, 475, 22940, 1000);
  function dash3(n) { return ("00" + n).slice(-3); }
  function ringAttrs(n) { return { width: in3(RINGS[n][0]), size: "-" + dash3(n) + " (" + in3(RINGS[n][1]) + " ID)" }; }
  COTS.orings = { sizes: RINGS, attrs: ringAttrs };
  function between(list) { return function (n) { return list.some(function (r) { return n >= r[0] && n <= r[1]; }); }; }
  function ringRows(ok, notes) {
    return Object.keys(RINGS).map(Number).filter(ok || function () { return true; }).map(function (n) { return [dash3(n), ringAttrs(n), notes ? notes(n) : []]; });
  }
  function ringText(a) { return "O-ring size " + a.size + ", " + a.width + " thick"; }
  /* Tube fitting boss gaskets: [tube OD, width, ID] */
  var BOSS = { 1: ['3/32"', 56, 185], 2: ['1/8"', 64, 239], 3: ['3/16"', 64, 301], 4: ['1/4"', 72, 351], 5: ['5/16"', 72, 414], 6: ['3/8"', 78, 468], 7: ['7/16"', 82, 530], 8: ['1/2"', 87, 644], 9: ['9/16"', 97, 706],
    10: ['5/8"', 97, 755], 11: ['11/16"', 116, 863], 12: ['3/4"', 116, 924], 13: ['13/16"', 116, 986], 14: ['7/8"', 116, 1047], 16: ['1"', 116, 1171], 18: ['1 1/8"', 116, 1355], 20: ['1 1/4"', 118, 1475],
    24: ['1 1/2"', 118, 1720], 28: ['1 3/4"', 118, 2090], 32: ['2"', 118, 2337] };
  function bossText(a) { return "Boss gasket " + a.size + ", " + a.width + " thick, for " + a.fits + " fittings"; }
  function bossRows() {
    return Object.keys(BOSS).map(function (k) { var b = BOSS[k], d = "9" + ("0" + k).slice(-2); return [d, { width: in3(b[1]), size: "-" + d + " (" + in3(b[2]) + " ID)", fits: b[0] + " tube" }, []]; });
  }

  var MID = between([[13, 28], [117, 149], [223, 247]]);
  var STATIC = "The sheet lists this size for static seals only.";
  var STAT75 = between([[13, 50], [117, 178], [223, 247]]), OLD75 = between([[248, 284], [350, 395], [461, 475]]);
  add("ms28775", "MS28775", ringRows(null, function (n) {
    return OLD75(n) ? ["The sheet lists this size for static use only, as a non-standard size inactive for new design."] : STAT75(n) ? [STATIC] : [];
  }), [["-", "", "Hydraulic-fluid rubber (MIL-P-25732)", "Rubber for petroleum hydraulic fluid to 275 °F."]], ringText);
  add("m83461", "M83461/1", ringRows(null, function (n) {
    return between([[1, 28], [110, 149], [210, 247], [325, 349], [425, 460]])(n) ? (MID(n) ? [STATIC] : []) : ["The sheet does not recommend this size for hydraulic applications."];
  }), [["-", "", "Hydraulic-fluid rubber (MIL-P-83461)", "Rubber for petroleum hydraulic fluid to 275 °F."]], ringText);
  add("ms29513", "MS29513", ringRows(between([[1, 50], [110, 178], [210, 284], [325, 395], [425, 475]])),
    [["-", "", "Fuel-resistant rubber (MIL-P-5315)", "Rubber for hydrocarbon fuel."]], ringText);
  addParts("m25988", "M25988/1", [[ringRows(), [["-", "", "Fluorosilicone, 70 durometer", "Fluorosilicone rubber, class 1, grade 70."]], ringText],
    [bossRows(), [["-", "", "Fluorosilicone, 70 durometer", "Fluorosilicone rubber, class 1, grade 70."]], bossText]]);
  var VITON75 = [["-", "", "Fluorocarbon (Viton), 75 durometer", "Fluorocarbon rubber, class 1, 75 hardness. The notice we read gives the number range; the size is the shared dash size from the other O-ring sheets."]];
  addParts("m83248-1", "M83248/1", [[ringRows(), VITON75, ringText], [bossRows(), VITON75, bossText]]);
  add("m83248-2", "M83248/2", ringRows(), [["-", "", "Fluorocarbon (Viton), 90 durometer", "Fluorocarbon rubber, class 2, 90 hardness. The sheet takes its sizes from MIL-R-83248/1; the size is the shared dash size from the other O-ring sheets."]], ringText);
  add("ms28778", "MS28778", [2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32].map(function (k) {
    var b = BOSS[k]; return [String(k), { tube: b[0], id: in3(b[2]), width: in3(b[1]) }, []];
  }), [["-", "", "Hydraulic-fluid rubber (MIL-P-5510)", "Rubber for petroleum hydraulic fluid."]], function (a) { return "Straight-thread boss gasket for " + a.tube + " tube, ID " + a.id + ", " + a.width + " thick"; });

  /* ---------- MS28774M: single-turn PTFE backup rings, by the O-ring dash they support ---------- */
  var BACK = [[4, [109, 124, 140, 171, 202, 234, 265, 327, 390, 455, 518, 580, 643, 705, 768, 830, 898, 960, 1023, 1085, 1148, 1210, 1273, 1335, 1398], [45, 52], [52, 54]],
    [110, [390, 452, 515, 577, 640, 702, 765, 832, 895, 957, 1020, 1082, 1145, 1207, 1270, 1332, 1397, 1459, 1522, 1584, 1647, 1709, 1772, 1834, 1897, 1959, 2022, 2084, 2147, 2209, 2258, 2320, 2383, 2445, 2508, 2570, 2633, 2695, 2758, 2820], [45, 52], [85, 87]],
    [210, [766, 828, 891, 953, 1016, 1078, 1141, 1203, 1266, 1334, 1397, 1459, 1522, 1647, 1772, 1897, 2022, 2147, 2272, 2397, 2522, 2631, 2756, 2881, 3006, 3131, 3256, 3381, 3506, 3631, 3756, 3881, 4006, 4131, 4256, 4381, 4506, 4631], [45, 52], [118, 120]],
    [325, [1513, 1638, 1763, 1888, 2013, 2138, 2268, 2393, 2518, 2643, 2768, 2893, 3018, 3143, 3273, 3398, 3523, 3648, 3773, 3898, 4028, 4153, 4278, 4403, 4528], [65, 75], [182, 184]],
    [425, [4551, 4676, 4801, 4926, 5051, 5176, 5301, 5426, 5551, 5676, 5801, 5926, 6051, 6274, 6524, 6774, 7024, 7274, 7524, 7774, 8024, 8524, 9024, 9524, 10024, 10524, 11024, 11524, 12024, 12524, 13024, 13524, 14024, 14524, 15024, 15524], [100, 110], [235, 237]]];
  var UNCUT = between([[140, 149], [231, 247], [438, 460]]), backs = [];
  BACK.forEach(function (g) {
    g[1].forEach(function (m, i) {
      var n = g[0] + i;
      backs.push([dash3(n), { size: "-" + dash3(n) + " (" + in3(m) + " mandrel)", width: in3(g[3][0]) + " to " + in3(g[3][1]), thickness: in3(g[2][0]) + " to " + in3(g[2][1]) },
        ["The sheet marks MS28774 inactive for new design after 25 March 1989."].concat(UNCUT(n) ? ["For this size it prefers the uncut ring, MS27595."] : [])]);
    });
  });
  add("ms28774", "MS28774", backs, [["-", "", "PTFE", "Single turn, scarf cut, PTFE."]], function (a) { return "Backup ring for O-ring size " + a.size + ", " + a.width + " wide, " + a.thickness + " thick"; });

  /* ---------- MS20995E: safety wire. The digits are the diameter in thousandths. ---------- */
  function wire(sizes, note) { return sizes.map(function (n) { return [String(n), { size: in3(n) }, note ? note(n) : []]; }); }
  function wireText(a) { return "Safety wire, " + a.size + " diameter, " + (parseFloat(a.size) < 0.045 ? "1 to 5 lb spools" : "5 to 10 lb spools"); }
  addParts("ms20995", "MS20995", [
    [wire([15, 20, 32, 41, 47, 91]), [["C", "", "Stainless Steel (302/304)", "Corrosion-resistant steel, for general use."]], wireText],
    [wire([20, 32, 40, 51, 91]), [["NC", "", "Monel", "Nickel-copper alloy, for temperatures to 700 °F."], ["N", "", "Inconel", "Nickel-chromium-iron alloy, for 700 °F and over."]], wireText],
    [wire([20, 32, 41, 47, 91]), [["F", "", "Zinc-Coated Steel", "Carbon steel, zinc coated."]], wireText],
    [wire([20, 32, 41, 47, 91], function (n) { return n === 32 ? ["The sheet also accepts AB31 for this size."] : []; }), [["AB", "", "Blue-Anodized 5056 Aluminum", "Aluminum alloy 5056, anodized and dyed blue, for magnesium parts."]], wireText],
    [wire([15, 20], function () { return ["Copper wire is for shear and seal wiring, not for securing fasteners, and the sheet bars cadmium-plated copper from space use."]; }),
      [["CY", "", "Cadmium-Plated Copper", "Copper, cadmium plated, dyed yellow, for shear and seal wiring."]], wireText]]);

  /* ---------- Retaining rings ----------
   * Dash = finish series × 1000 + size suffix. Rows: [shaft or housing in thousandths, suffix, thickness, groove diameter, groove width, notes] */
  var SPRING = [[1, "Cadmium-Plated Carbon Steel", "Carbon spring steel, cadmium plated."], [2, "Zinc-Plated Carbon Steel", "Carbon spring steel, zinc coated."], [3, "Black-Phosphate Carbon Steel", "Carbon spring steel, phosphate coated."],
    [4, "15-7 PH Stainless Steel", "Corrosion-resistant steel (15-7 precipitation hardening)."]];
  var BECU = [5, "Beryllium Copper", "Beryllium copper, plain."];
  var FOOD = "The sheet says to use the stainless ring in food machinery, in fuel or lubrication systems, or above 450 °F.";
  function ringSeries(id, table, series, text, notes) {
    addParts(id, id.toUpperCase(), series.map(function (s) {
      return [table.filter(s[3] || function () { return true; }).map(function (r) {
        return [String(s[0] * 1000 + r[1]), { size: frac3(r[0]), thickness: in3(r[2]), groove: r[3] ? in3(r[3]) + " dia. × " + in3(r[4]) + " wide" : "not legible in our copy" }, (r[5] || []).concat(notes ? notes(s[0], r) : [])];
      }), [["-", s[4] || "", s[1], s[2]]], text];
    }));
  }
  function by100(r) { return [r[0], Math.floor(r[0] / 10)].concat(r.slice(1)); }
  /* t: thickness, w: groove width shared by a run of [size, groove diameter] */
  function group(t, w, list) { return list.map(function (x) { return by100([x[0], t, x[1], w]); }); }
  var RG24 = [].concat(
    group(10, 12, [[125, 117], [156, 146]]), group(15, 18, [[188, 175], [197, 185], [219, 205], [236, 222]]),
    group(25, 30, [[250, 230], [276, 255], [281, 261], [312, 290], [344, 321], [354, 330], [375, 352], [394, 369], [406, 382], [438, 412], [469, 443]]),
    group(35, 40, [[500, 468], [551, 519], [562, 530], [594, 559], [625, 588], [669, 629], [672, 631]]),
    group(42, 47, [[688, 646], [750, 704], [781, 733], [812, 762], [875, 821], [938, 882], [984, 926], [1000, 940], [1023, 961]]),
    group(50, 56, [[1062, 998], [1125, 1059], [1188, 1118], [1250, 1176], [1312, 1232], [1375, 1291], [1438, 1350], [1500, 1406]]),
    group(62, 68, [[1562, 1468], [1625, 1529], [1688, 1589], [1750, 1650], [1772, 1669], [1812, 1708], [1875, 1769], [1969, 1857], [2000, 1886]]),
    group(78, 86, [[2062, 1946], [2125, 2003], [2156, 2032], [2250, 2120], [2312, 2178], [2375, 2239], [2438, 2299], [2500, 2360], [2559, 2419], [2625, 2481], [2688, 2541]]),
    group(93, 103, [[2750, 2602], [2875, 2721], [2938, 2779], [3000, 2838], [3062, 2898], [3125, 2957], [3156, 2986], [3250, 3076], [3346, 3166], [3438, 3257]]),
    group(109, 120, [[3500, 3316], [3543, 3357], [3625, 3435], [3688, 3493], [3750, 3552], [3875, 3673], [3938, 3734], [4000, 3792], [4250, 4065], [4375, 4190], [4500, 4310], [4750, 4550], [5000, 4790]]),
    group(125, 139, [[5250, 5030], [5500, 5265], [5750, 5505], [6000, 5745]]), group(156, 174, [[6250, 5985], [6500, 6225], [6750, 6465], [7000, 6705]]),
    group(187, 209, [[7500, 7180], [8000, 7660], [8500, 8140], [9000, 8620], [9500, 9100], [10000, 9575]]));
  function big(r) { return r[0] >= 250; }
  function small(r) { return r[0] <= 2000; }
  function steelNote(s) { return s < 4 ? [FOOD] : []; }
  function extText(a) { return "External retaining ring, " + a.size + " shaft, " + a.thickness + " thick, groove " + a.groove; }
  ringSeries("ms16624", RG24, SPRING.map(function (s) { return s.concat([big]); }).concat([BECU.concat([small]), [5, "Cadmium-Plated Beryllium Copper", "Beryllium copper, cadmium plated.", small, "-1"]]), extText, steelNote);

  var RG33 = [[62, 10, 52, 14], [94, 15, 74, 20], [110, 15, 79, 20], [125, 15, 95, 20], [140, 25, 105, 30], [156, 25, 116, 30], [172, 25, 127, 30], [188, 25, 147, 30], [219, 25, 188, 30], [250, 25, 210, 30], [312, 25, 250, 30],
    [375, 35, 303, 40], [438, 35, 343, 40], [500, 42, 396, 47], [625, 42, 485, 47], [744, 50, 625, 56], [750, 50, 580, 56], [875, 50, 675, 56], [984, 50, 835, 56], [1188, 62, 1079, 68], [1375, 62, 1230, 68]].map(by100);
  ringSeries("ms16633", [by100([40, 10, 26, 12])].concat(RG33), SPRING.map(function (s) { return s.concat([function (r) { return r[0] > 40; }]); }).concat([BECU]), // 0.040" is beryllium copper only
    function (a) { return "E-ring, " + a.size + " shaft, " + a.thickness + " thick, groove " + a.groove; }, steelNote);

  var RG32 = [].concat(group(15, 20, [[125, 106], [156, 135], [188, 165]]), group(25, 30, [[219, 193], [236, 208], [250, 220], [281, 247], [312, 276], [375, 335], [406, 364], [438, 393]]), group(35, 40, [[500, 450], [562, 507], [625, 563]]),
    group(42, 47, [[688, 619], [750, 676], [812, 732], [875, 789], [938, 843], [1000, 900]]), group(50, 56, [[1125, 1013], [1250, 1126], [1375, 1237], [1500, 1350]]), group(62, 68, [[1750, 1576], [2000, 1800]]));
  ringSeries("ms16632", RG32, SPRING.concat([BECU]), function (a) { return "Crescent retaining ring, " + a.size + " shaft, " + a.thickness + " thick, groove " + a.groove; }, steelNote);

  /* Housings; a third number is a second housing size the sheet gives the same dash number, with its groove. */
  function bores(t, w, list) {
    return list.map(function (x) {
      var r = [x[0], x[4] || Math.floor(x[0] / 10), t, x[1], w];
      return r.concat([x[2] ? ["The sheet uses the same number for a " + in3(x[2]) + " housing, with a " + in3(x[3]) + " groove."] : []]);
    });
  }
  var RG25 = [].concat(
    bores(15, 18, [[250, 268], [312, 330]]), bores(25, 29, [[375, 397], [438, 461], [453, 477]]), bores(35, 39, [[500, 530], [512, 542], [562, 596], [625, 665], [688, 732], [750, 796]]),
    bores(42, 46, [[777, 825], [812, 862], [866, 920], [875, 931], [901, 959], [938, 1000], [1000, 1066], [1023, 1091]]),
    bores(50, 56, [[1062, 1130], [1125, 1197], [1188, 1262, 1181, 1255], [1250, 1330, 1259, 1339], [1312, 1396], [1375, 1461, 1378, 1464], [1438, 1528], [1456, 1548], [1500, 1594]]),
    bores(62, 68, [[1562, 1658, 1575, 1671], [1625, 1725], [1653, 1755], [1688, 1792], [1750, 1858], [1812, 1922], [1850, 1962], [1875, 1989], [1938, 2056], [2000, 2122]]),
    bores(78, 86, [[2062, 2186, 2047, 2171], [2125, 2251], [2188, 2318, 2165, 2295], [2250, 2382], [2312, 2450], [2375, 2517], [2440, 2584], [2500, 2648, 2531, 2681]]),
    bores(93, 103, [[2562, 2714], [2625, 2781], [2688, 2848, 2677, 2837], [2750, 2914], [2812, 2980, 2835, 3006], [2875, 3051], [3000, 3182, 2953, 3135]]),
    bores(109, 120, [[3062, 3248], [3125, 3315], [3156, 3348, 3149, 3341], [3250, 3446], [3346, 3546], [3469, 3675], [3500, 3710], [3562, 3776, 3543, 3755, 354], [3625, 3841], [3750, 3974, 3740, 3964], [3875, 4107], [3938, 4174],
      [4000, 4240], [4125, 4365], [4250, 4490], [4330, 4571], [4500, 4740], [4625, 4865], [4750, 4995, 4724, 4969], [5000, 5260]]),
    bores(125, 139, [[5250, 5520], [5375, 5650], [5500, 5770], [5750, 6020], [6000, 6270]]), bores(156, 174, [[6250, 6530], [6500, 0], [6625, 0], [6750, 7055], [7000, 7315]]),
    bores(187, 209, [[7250, 7575], [7500, 7840], [8000, 8360], [8250, 8620], [8500, 8880], [8750, 9145], [9000, 9405], [9250, 9668], [9500, 9930], [9750, 10190], [10000, 10450]]));
  ringSeries("ms16625", RG25, SPRING.concat([BECU.concat([small])]), function (a) { return "Internal retaining ring, " + a.size + " bore, " + a.thickness + " thick, groove " + a.groove; }, function (s, r) {
    return (s === 2 ? ["The sheet marks zinc-plated rings inactive for new design; use MS16625-" + (1000 + r[1]) + " (cadmium)."] : []).concat(s < 4 ? ["The sheet says to use the stainless ring in food machinery or above 450 °F."] : []);
  });
})(typeof window !== "undefined" ? window : globalThis);
