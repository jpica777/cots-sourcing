/* MS35206 — pan head machine screw, Phillips, cadmium-plated steel.
 * Dash numbers are a size/length table, so pick from listed rows. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms35206", mode: "table", category: "Screws & bolts", name: "MS35206", short: "Pan head machine screw, cadmium-plated steel",
    title: "Machine screw, pan head, Phillips, cadmium-plated steel", prefix: "MS35206",
    baseSources: ["mcm"],
    note: "Only rows a source lists can be picked: we have the sheet's 1999 amendment but not the sheet itself. A Z after the dash number (MS35206-201Z) means zinc plated instead of cadmium.",
    sources: {
      sheet: COTS.sheetSource("MS35206H Amendment 1 (29 September 1999)", "MS-Specs/MS3/MS35000-MS35999/MS35206H_AMENDMENT-1_27643/",
        "Adds zinc plating, shown by Z after the dash number: MS35206-201Z = 2-56 x .125, zinc plated. No letter = cadmium plated."),
      mcm: COTS.mcmSource("ms-35206", "MS35206 search results (Mil. Spec. steel pan head Phillips screws)",
        "'Mil. Spec. Steel Pan Head Phillips Screws', cadmium-plated steel (60,000 psi). Each row's spec cell lists Fed. Spec. FF-S-92, QQ-P-416 and the MS35206 number, e.g. MS35206-201 = 2-56 x 1/8\". Threads listed: 2-56 to 5/16\"-18, all coarse."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "thread", label: "Thread size", order: V },
      { key: "length", label: "Length", order: V },
    ],
    defaults: { material: "Cadmium-Plated Steel", thread: "6-32", length: '1/2"' },
    summary: function (r) { return r ? "Pan head Phillips machine screw, " + r.attrs.thread + " × " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
