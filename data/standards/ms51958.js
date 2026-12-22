/* MS51958 — pan head machine screw, Phillips, stainless steel, fine thread.
 * Dash numbers are a size/length table, so pick a row the sheet defines or a vendor lists. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms51958", mode: "table", category: "Screws & bolts", name: "MS51958", short: "Pan head machine screw, stainless, fine",
    title: "Machine screw, pan head, Phillips, stainless steel (fine thread)", prefix: "MS51958",
    baseSources: ["sheet", "mcm"],
    note: "Sizes come from the spec sheet; the ones McMaster-Carr lists show a catalog number, the rest say so. B at the end is black oxide.",
    sources: {
      sheet: COTS.sheetSource("MS51958C (11 February 1983)", "MS-Specs/MS5/MS51958C_6785/",
        "Dash-number table by thread and length, 0-80 to 3/8\"-24. 300 series, composition 304, 316 or equal, cleaned and descaled; B after the dash number = black oxide. 80,000 psi min. tensile."),
      mcm: COTS.mcmSource("ms-51958", "MS51958 search results (Mil. Spec. stainless steel pan head Phillips screws)",
        "'Mil. Spec. Stainless Steel Pan Head Phillips Screws', 18-8 stainless (80,000 psi) and black-oxide 18-8. Each row's spec cell lists Fed. Spec. FF-S-92, QQ-P-35 and the MS51958 number, e.g. MS51958-120 = 0-80 x 1/8\". Threads listed: 0-80, 6-40, 10-32, 1/4\"-28."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "thread", label: "Thread size", order: V },
      { key: "length", label: "Length", order: V },
    ],
    defaults: { material: "18-8 Stainless Steel", thread: "10-32", length: '1/2"' },
    summary: function (r) { return r ? "Pan head Phillips machine screw, " + r.attrs.thread + " × " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
