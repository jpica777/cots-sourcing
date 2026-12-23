/* MS35207 — pan head machine screw, Phillips, plated steel, fine thread.
 * Dash numbers are a size/length table, so pick a row the sheet defines. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms35207", mode: "table", category: "Screws & bolts", name: "MS35207", short: "Pan head machine screw, plated steel, fine",
    title: "Machine screw, pan head, Phillips, plated carbon steel (fine thread)", prefix: "MS35207",
    baseSources: ["sheet", "amd", "notice"],
    note: "Sizes come from the spec sheet. No letter at the end is cadmium plated; Z is zinc plated. The sheet was canceled on 14 December 1999 in favor of NASM35207, which keeps the same part numbers.",
    sources: {
      sheet: COTS.sheetSource("MS35207F (22 October 1970)", "MS-Specs/MS3/MS35000-MS35999/MS35207F_6994/",
        "Table I dash numbers by thread and length, 2-64 to 3/8\"-24, UNF-2A. Carbon steel, cadmium plated per QQ-P-416 Type II Class 3, 60,000 psi min. tensile. Tables II and III: old numbers it replaces, including AN520 and AN526."),
      amd: COTS.sheetSource("MS35207F Amendment 2 (29 September 1999)", "MS-Specs/MS3/MS35000-MS35999/MS35207F_AMENDMENT-2_33443/",
        "Adds zinc plating, shown by Z after the dash number (MS35207-201Z). No letter = cadmium plated."),
      notice: COTS.sheetSource("MS35207F Notice 1 (14 December 1999)", "MS-Specs/MS3/MS35000-MS35999/MS35207F_NOTICE-1_33444/",
        "Cancels MS35207F in favor of NASM35207; part numbers do not change. Read from EverySpec's page for the notice."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "thread", label: "Thread size", order: V },
      { key: "length", label: "Length", order: V },
    ],
    defaults: { material: "Cadmium-Plated Steel", thread: "10-32", length: '1/2"' },
    summary: function (r) { return r ? "Pan head Phillips machine screw, " + r.attrs.thread + " × " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
