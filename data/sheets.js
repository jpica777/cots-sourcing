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
})(typeof window !== "undefined" ? window : globalThis);
