/* MS90725 — hex head cap screw, cadmium-plated steel, SAE Grade 5, coarse thread.
 * Dash numbers are a size/length table, so pick from listed rows. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms90725", mode: "table", category: "Screws & bolts", name: "MS90725", short: "Hex head cap screw, Grade 5, coarse",
    title: "Hex head cap screw, cadmium-plated steel, SAE Grade 5 (coarse thread)", prefix: "MS90725",
    baseSources: ["mcm"],
    note: "Only rows a source lists can be picked.",
    sources: {
      mcm: COTS.mcmSource("ms-90725", "MS90725 search results (Mil. Spec. steel hex head screws)",
        "'Mil. Spec. Steel Hex Head Screws', medium-strength cadmium-plated steel, SAE Grade 5 (120,000 psi), coarse thread. Each row lists its MS90725 number, e.g. MS90725-3 = 1/4\"-20 x 1/2\". Threads listed: 1/4\"-20 to 1\"-8."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "thread", label: "Thread size", order: V },
      { key: "length", label: "Length", order: V },
    ],
    defaults: { material: "Medium-Strength Cadmium-Plated Steel", thread: '3/8"-16', length: '1"' },
    summary: function (r) { return r ? "Hex head cap screw, " + r.attrs.thread + " × " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
