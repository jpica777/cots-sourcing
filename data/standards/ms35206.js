/* MS35206 — pan head machine screw, Phillips, cadmium-plated steel.
 * Dash numbers are a size/length table, so pick a row the sheet defines or a vendor lists. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms35206", mode: "table", category: "Screws & bolts", name: "MS35206", short: "Pan head machine screw, plated steel",
    title: "Machine screw, pan head, Phillips, plated carbon steel (coarse thread)", prefix: "MS35206",
    baseSources: ["sheet", "amd", "notice", "mcm"],
    note: "Sizes come from the spec sheet; the ones McMaster-Carr lists show a catalog number, the rest say so. No letter at the end is cadmium plated; Z is zinc plated. The sheet was canceled on 29 February 2000 in favor of NASM35206, which keeps the same part numbers.",
    sources: {
      sheet: COTS.sheetSource("MS35206H (14 June 1991)", "MS-Specs/MS3/MS35000-MS35999/MS35206H_6993/",
        "Table I dash numbers by thread and length, 2-56 to 3/8\"-16, UNC-2A, with the manufacturer's non-stock sizes marked. Carbon steel, cadmium plated per QQ-P-416 Type II Class 3, 60,000 psi min. tensile. MS35206-201 = 2-56 x .125. Replaces AN515 and AN526 in part."),
      amd: COTS.sheetSource("MS35206H Amendment 1 (29 September 1999)", "MS-Specs/MS3/MS35000-MS35999/MS35206H_AMENDMENT-1_27643/",
        "Adds zinc plating, shown by Z after the dash number: MS35206-201Z = 2-56 x .125, zinc plated. No letter = cadmium plated."),
      notice: COTS.sheetSource("MS35206H Notice 1 (29 February 2000)", "MS-Specs/MS3/MS35000-MS35999/MS35206H_NOTICE-1_27644/",
        "Cancels MS35206H in favor of NASM35206; part numbers do not change. Read from EverySpec's page for the notice."),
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
