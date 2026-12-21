/* NAS1351 — socket head cap screw, fine thread (UNRF). Same layout as NAS1352:
 * "NAS1351" + material + diameter + "-" + length (1/16 in) + suffix. */
(function (root) {
  var COTS = root.COTS, O = COTS.opts;
  COTS.standards.push({
    id: "nas1351", mode: "code", category: "Screws & bolts", name: "NAS1351", short: "Socket head cap screw, fine",
    title: "Socket head cap screw, fine thread (UNRF)", prefix: "NAS1351",
    baseSources: ["mcm"],
    sources: {
      mcm: COTS.mcmSource("nas-1351-screws", "NAS 1351 screws",
        "NAS1351C rows under '18-8 Stainless Steel' (80,000 psi), NAS1351N under 'High-Temperature High-Strength A286 Stainless Steel' (160,000 psi), NAS1351-x-xP under 'Cadmium-Plated Alloy Steel'. Thread size per row; length per row matches dash/16 in. Cross-lists MS16996 numbers."),
    },
    segments: [
      { key: "material", label: "Material", type: "choice", options: O([
        ["-", "Alloy steel, cadmium plated", "verified", ["mcm"], "No material letter; a dash takes its place. Listed with a P suffix."],
        ["C", "18-8 stainless steel", "verified", ["mcm"], "80,000 psi tensile."],
        ["N", "A286 stainless steel", "verified", ["mcm"], "160,000 psi tensile."],
      ]) },
      { key: "diameter", label: "Thread size", type: "choice", options: O([
        ["00", "#0-80"], ["04", "#4-48"], ["3", "#10-32"], ["4", '1/4"-28'], ["5", '5/16"-24'], ["6", '3/8"-24'], ["8", '1/2"-20'],
      ]) },
      { key: "sep", label: "Head", type: "choice", options: O([["-", "Plain", "verified", ["mcm"], "Dash separates size and length."]]) },
      { key: "length", label: "Length", type: "number", min: 2, max: 96, status: "verified", sources: ["mcm"],
        detail: "Dash number = length in 1/16 in, measured under the head." },
      { key: "suffix", label: "Suffix", type: "choice", options: O([
        ["", "None"],
        ["P", "P (meaning not stated by source)", "seen", ["mcm"], "Every cadmium-plated alloy steel row ends in P (e.g. NAS1351-3-6P). The source does not say what P means."],
      ]) },
    ],
    defaults: { material: "C", diameter: "3", sep: "-", length: 8, suffix: "" },
    summary: function (s) {
      var d = COTS.pn.option(this, "diameter", s.diameter), m = COTS.pn.option(this, "material", s.material);
      return "Socket head cap screw, " + d.label + " × " + COTS.pn.sixteenths(s.length) + ", " + m.label;
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
