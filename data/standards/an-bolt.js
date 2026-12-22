/* AN3–AN20 hex head aircraft bolts.
 * "AN" + diameter (1/16 in) + material and head letters, or "-" when there are none + length code + optional "A".
 * The sheet puts the letters in place of the dash: AN6-10, AN6C10, AN6H10A, AN6DDH10A.
 * Length code = whole inches then eighths: -5 = 5/8", -10 = 1", -12 = 1-1/4". */
(function (root) {
  var COTS = root.COTS, O = COTS.opts, D = COTS.D;
  /* First dash number, then actual length and grip in 1/64" there; each further eighth adds 8/64 to both.
   * short: a shorter first dash that does not follow the step. max: last dash in the sheet. */
  var SIZE = {
    "3": { first: 4, len: 34, grip: 8, short: [3, 30, 4], max: 80 }, "4": { first: 4, len: 34, grip: 4, short: [3, 30, 4], max: 80 },
    "5": { first: 4, len: 38, grip: 4, max: 81 }, "6": { first: 5, len: 45, grip: 4, max: 80 }, "7": { first: 5, len: 46, grip: 4, max: 80 },
    "8": { first: 6, len: 54, grip: 4, max: 87 }, "9": { first: 7, len: 66, grip: 8, short: [6, 62, 4], max: 80 },
    "10": { first: 7, len: 65, grip: 4, max: 80 }, "12": { first: 10, len: 74, grip: 4, max: 80 }, "14": { first: 11, len: 84, grip: 4, max: 80 },
    "16": { first: 12, len: 96, grip: 8, max: 82 }, "17": { first: 12, len: 96, grip: 8, max: 82 },
    "18": { first: 13, len: 100, grip: 4, max: 81 }, "20": { first: 15, len: 116, grip: 8, max: 81 },
  };
  function eighths(n) { return Math.floor(n / 10) * 8 + n % 10; }
  function frac(n) {
    var w = Math.floor(n / 64), r = n % 64, d = 64;
    while (r && r % 2 === 0) { r /= 2; d /= 2; }
    return r ? (w ? w + "-" : "") + r + "/" + d + '"' : w + '"';
  }
  /* { length, grip } for a dash number, or null when the sheet does not have it. */
  function size(diameter, n) {
    var s = SIZE[diameter];
    if (!s || n > s.max || n % 10 > 7) return null;
    if (s.short && n === s.short[0]) return { length: frac(s.short[1]), grip: frac(s.short[2]) };
    if (n < s.first) return null;
    var more = 8 * (eighths(n) - eighths(s.first));
    return { length: frac(s.len + more), grip: frac(s.grip + more) };
  }
  COTS.anBoltSize = size; // for tests

  COTS.standards.push({
    id: "an-bolt", mode: "code", category: "Screws & bolts", name: "AN3–AN20", short: "Hex head aircraft bolt",
    title: "Hex head aircraft bolt, AN3 through AN20", prefix: "AN",
    baseSources: ["sheet", "spruce"],
    note: "Some vendors keep the dash after a letter (AN3H-5A); that spelling decodes too.",
    sources: {
      sheet: COTS.sheetSource("AN3 thru AN20 Rev 12 (14 January 1991)", "AN-SPECS/AN100-AN999/AN3_THRU_AN20_REV-12_6281/",
        "Thread, length and grip tables for AN3 to AN20. C before the dash number = corrosion-resistant steel, DD = aluminum alloy, no letter = cadmium-plated steel; H before it = drilled head; A after it = undrilled shank. Examples: AN6-10, AN6C10, AN6DD10, AN6H10A, AN6DDH10A. AN6-10 is 1-5/64\" long with a 7/16\" grip. AN16 is inactive for design after 15 June 1966. Length tolerance +1/32, -1/64."),
      spruce: { title: "Aircraft Spruce — AN3-5A / AN7-10A / AN8-10A part pages", url: "https://www.aircraftspruce.com/catalog/pnpages/AN7-10A.php", accessed: D,
        shows: "Alloy steel (4037 or 8740), min. tensile 125,000 psi, cadmium plated per QQ-P-416A Type II Class 3. \"Specify bolts to have undrilled shank by adding letter A after the dash number. For bolts with drilled head add letter H after the AN number.\" \"C\" represents Type 431 stainless steel. Thread series: AN3 10-32, AN7 7/16-20, AN8 1/2-20. Pages titled \"Bolt Drilled AN3-5\" and \"Bolt Undrilled AN3-5A\"." },
      mcm: COTS.mcmSource("an-hex-head-screws", "AN hex head screws",
        "AN4/AN5/AN6 rows: 1/4\"-28, 5/16\"-24, 3/8\"-24. Rows without A under 'Mil. Spec. Steel Cotter-Pin-Locking Hex Head Screws' with a cotter-pin hole; rows with A under 'Mil. Spec. Steel Hex Head Screws'. Listed lengths step by 1/8\" per dash number: AN4-4 17/32\", AN4-10 1 1/32\", AN4-12 1 9/32\"."),
    },
    segments: [
      { key: "diameter", label: "Diameter / thread", type: "choice", options: O([
        ["3", '3/16" (#10-32)', "verified", ["sheet", "spruce"]], ["4", '1/4"-28', "verified", ["sheet", "mcm"]], ["5", '5/16"-24', "verified", ["sheet", "mcm"]],
        ["6", '3/8"-24', "verified", ["sheet", "mcm"]], ["7", '7/16"-20', "verified", ["sheet", "spruce"]], ["8", '1/2"-20', "verified", ["sheet", "spruce"]],
        ["9", '9/16"-18', "verified", ["sheet"]], ["10", '5/8"-18', "verified", ["sheet"]], ["12", '3/4"-16', "verified", ["sheet"]],
        ["14", '7/8"-14', "verified", ["sheet"]], ["16", '1"-14', "verified", ["sheet"], "Inactive for design after 15 June 1966."],
        ["17", '1"-12', "verified", ["sheet"]], ["18", '1-1/8"-12', "verified", ["sheet"]], ["20", '1-1/4"-12', "verified", ["sheet"]],
      ]) },
      { key: "head", label: "Material and head", type: "choice", options: O([
        ["-", "Cadmium-plated steel, plain head", "verified", ["sheet", "spruce"]],
        ["H", "Cadmium-plated steel, drilled head", "verified", ["sheet", "spruce"], "Head drilled for safety wire. The letter takes the place of the dash."],
        ["C", "Stainless steel, plain head", "verified", ["sheet", "spruce"], "The sheet says corrosion-resistant steel; Aircraft Spruce says type 431."],
        ["CH", "Stainless steel, drilled head", "verified", ["sheet"], "C and H together, in the order the sheet uses for DDH."],
        ["DD", "Aluminum, plain head", "verified", ["sheet"]],
        ["DDH", "Aluminum, drilled head", "verified", ["sheet"]],
      ]) },
      { key: "length", label: "Length", type: "number", min: 3, max: 87, status: "verified", sources: ["sheet", "mcm"],
        valid: function (n) { return n % 10 <= 7; }, describe: function (n) { return COTS.pn.anLength(n) + " nominal"; },
        detail: "Code is whole inches then eighths (-12 = 1-2/8\"), measured under the head.",
        decode: function (n, sel) {
          var s = size(sel.diameter, n), nom = COTS.pn.anLength(n) + " nominal";
          if (!s) return { text: nom + ". Not in the sheet's AN" + sel.diameter + " table.", status: "absent", sources: ["sheet"],
            warn: "The sheet has no AN" + sel.diameter + " bolt with dash number " + n + "." };
          return { text: nom + ": " + s.length + " long under the head, " + s.grip + " grip (unthreaded).", status: "verified", sources: ["sheet"] };
        } },
      { key: "shank", label: "Shank", type: "choice", options: O([
        ["", "Drilled for cotter pin", "verified", ["sheet", "spruce", "mcm"]],
        ["A", "Undrilled (for self-locking nuts)", "verified", ["sheet", "spruce", "mcm"], "A goes after the length code."],
      ]) },
    ],
    defaults: { diameter: "4", head: "-", length: 10, shank: "A" },
    // Accept the vendor spelling that keeps the dash after the letter.
    rewrite: function (s) { return s.replace(/^(AN\d{1,2}(?:H|CH?|DDH?))-(?=\d)/, "$1"); },
    check: function (sel) { return sel.diameter === "16" ? ["AN16 is inactive for design; AN17 is the 1\" bolt with the 12-pitch thread."] : []; },
    summary: function (s) {
      var d = COTS.pn.option(this, "diameter", s.diameter), h = COTS.pn.option(this, "head", s.head);
      return "Hex head bolt, " + d.label + " × " + COTS.pn.anLength(s.length) + ", " + h.label.charAt(0).toLowerCase() + h.label.slice(1) +
        (s.shank === "A" ? ", undrilled shank" : ", drilled shank");
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
