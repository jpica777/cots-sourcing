/* AN3–AN8 hex head aircraft bolts.
 * "AN" + diameter (1/16 in) + optional "H" (drilled head) + "-" + length code + optional "A" (undrilled shank).
 * Length code = whole inches then eighths: -5 = 5/8", -10 = 1", -12 = 1-1/4". */
(function (root) {
  var COTS = root.COTS, O = COTS.opts, D = COTS.D;
  COTS.standards.push({
    id: "an-bolt", mode: "code", category: "Screws & bolts", name: "AN3–AN8", short: "Hex head aircraft bolt",
    title: "Hex head aircraft bolt, AN3 through AN8", prefix: "AN",
    baseSources: ["spruce"],
    note: "AN9 and larger exist but are not in this reference yet. Aircraft Spruce also states that \"C\" means Type 431 stainless steel; where the C goes in the part number is not shown, so it is not offered here.",
    sources: {
      spruce: { title: "Aircraft Spruce — AN3-5A / AN7-10A / AN8-10A part pages", url: "https://www.aircraftspruce.com/catalog/pnpages/AN7-10A.php", accessed: D,
        shows: "Alloy steel (4037 or 8740), min. tensile 125,000 psi, cadmium plated per QQ-P-416A Type II Class 3. \"Specify bolts to have undrilled shank by adding letter A after the dash number. For bolts with drilled head add letter H after the AN number.\" \"C\" represents Type 431 stainless steel. Thread series: AN3 10-32, AN7 7/16-20, AN8 1/2-20. Pages titled \"Bolt Drilled AN3-5\" and \"Bolt Undrilled AN3-5A\"." },
      mcm: COTS.mcmSource("an-hex-head-screws", "AN hex head screws",
        "AN4/AN5/AN6 rows: 1/4\"-28, 5/16\"-24, 3/8\"-24. Rows without A under 'Mil. Spec. Steel Cotter-Pin-Locking Hex Head Screws' with a cotter-pin hole; rows with A under 'Mil. Spec. Steel Hex Head Screws'. Listed lengths step by 1/8\" per dash number: AN4-4 17/32\", AN4-10 1 1/32\", AN4-12 1 9/32\"."),
    },
    segments: [
      { key: "diameter", label: "Diameter / thread", type: "choice", options: O([
        ["3", '3/16" (#10-32)', "verified", ["spruce"]], ["4", '1/4"-28', "verified", ["mcm"]], ["5", '5/16"-24', "verified", ["mcm"]],
        ["6", '3/8"-24', "verified", ["mcm"]], ["7", '7/16"-20', "verified", ["spruce"]], ["8", '1/2"-20', "verified", ["spruce"]],
      ]) },
      { key: "head", label: "Head", type: "choice", options: O([
        ["", "Plain hex head", "verified", ["spruce"]],
        ["H", "Drilled head (safety wire)", "verified", ["spruce"], "H goes right after the AN number."],
      ]) },
      { key: "sep", label: "Separator", type: "choice", options: O([["-", "Dash before the length code", "verified", ["spruce"]]]) },
      { key: "length", label: "Length", type: "number", min: 3, max: 47, status: "verified", sources: ["mcm", "spruce"],
        valid: function (n) { return n % 10 <= 7; }, describe: function (n) { return COTS.pn.anLength(n) + " nominal"; },
        detail: "Code is whole inches then eighths (-12 = 1-2/8\"). Length is measured under the head; McMaster lists actual lengths 1/32\" over nominal." },
      { key: "shank", label: "Shank", type: "choice", options: O([
        ["", "Drilled for cotter pin", "verified", ["spruce", "mcm"]],
        ["A", "Undrilled (for self-locking nuts)", "verified", ["spruce", "mcm"], "A goes after the length code."],
      ]) },
    ],
    defaults: { diameter: "4", head: "", sep: "-", length: 10, shank: "A" },
    summary: function (s) {
      var d = COTS.pn.option(this, "diameter", s.diameter);
      return "Hex head bolt, " + d.label + " × " + COTS.pn.anLength(s.length) + ", cadmium-plated alloy steel" +
        (s.head === "H" ? ", drilled head" : "") + (s.shank === "A" ? ", undrilled shank" : ", drilled shank");
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
