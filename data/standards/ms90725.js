/* MS90725 — hex head cap screw, cadmium-plated steel, SAE Grade 5, coarse thread.
 * Dash numbers are a size/length table, so pick a row the sheet defines or a vendor lists. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms90725", mode: "table", category: "Screws & bolts", name: "MS90725", short: "Hex head cap screw, Grade 5, coarse",
    title: "Hex head cap screw, cadmium-plated steel, SAE Grade 5 (coarse thread)", prefix: "MS90725",
    baseSources: ["sheet", "mcm"],
    note: "Sizes come from the spec sheet; the ones McMaster-Carr lists show a catalog number, the rest say so. Strength drops above 1\" diameter.",
    sources: {
      sheet: COTS.sheetSource("MS90725D (2 July 1974) and its amendment of 6 November 1992", "MS-Specs/MS9/MS90000-MS99999/MS90725D_18484/",
        "Dash-number tables by thread and length, 1/4\"-20 to 2 1/2\"-4. Medium carbon steel, Grade 5, cadmium plated. Min. tensile 120,000 psi through 1\", 105,000 psi for 1 1/8\" to 1 1/2\", 90,000 psi over 1 1/2\". The part number is the MS number plus the dash number (MS90725-1)."),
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
