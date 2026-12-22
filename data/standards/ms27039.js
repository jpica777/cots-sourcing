/* MS27039 — pan head structural screw. Dash numbers are a size/length table (data/sheets.js). */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms27039", mode: "table", category: "Screws & bolts", name: "MS27039", short: "Pan head structural screw",
    title: "Structural screw, pan head, Phillips", prefix: "MS27039",
    baseSources: ["sheet"],
    note: "The dash number is the thread size, then a length code (0809 = 8-32, 1-09 = 10-32). The letter before it is the material: none steel, C A286 stainless, DD aluminum, BP plated bronze, B bronze. We have no vendor listing for it yet, so check stock with the links below.",
    sources: {
      sheet: COTS.sheetSource("MS27039F (15 November 1995)", "MS-Specs/MS2/MS27000-MS27999/MS27039F_8903/",
        "Dash-number tables by thread, length and grip, 8-32 to 1/2\"-20. MS27039-0809 cadmium-plated alloy steel (125,000 to 145,000 psi); C A286 (130,000 psi); DD anodized 2024 aluminum (62,000 psi); BP cadmium-plated and B uncoated manganese bronze (85,000 psi). All 0809 examples: .164-32 x .594."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "thread", label: "Thread size", order: V },
      { key: "length", label: "Length", order: V },
    ],
    defaults: { material: "Cadmium-Plated Alloy Steel", thread: "10-32", length: '19/32"' },
    summary: function (r) { return r ? "Pan head structural screw, " + r.attrs.thread + " × " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
