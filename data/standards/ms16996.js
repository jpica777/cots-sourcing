/* MS16996 — socket head cap screw, stainless, fine thread. Dash numbers are a size/length table (data/sheets.js). */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms16996", mode: "table", category: "Screws & bolts", name: "MS16996", short: "Socket head cap screw, stainless, fine",
    title: "Socket head cap screw, stainless steel (fine thread)", prefix: "MS16996",
    baseSources: ["sheet"],
    note: "Sizes come from the spec sheet; the ones McMaster-Carr lists show a catalog number, the rest say so. McMaster-Carr sells these as NAS1351C.",
    sources: {
      sheet: COTS.sheetSource("MS16996F (24 November 1993)", "MS-Specs/MS1/MS16000-MS16999/MS16996F_6764/",
        "Dash-number table by thread and length, 0-80 to 3/8\"-24, UNF-3A. Corrosion-resistant steel; B after the dash number = black oxide. 80,000 psi min. tensile."),
      mcm: COTS.mcmSource("nas-1351-screws", "NAS 1351 screws",
        "18-8 stainless rows name both numbers: NAS1351C and MS16996 in the same row."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "thread", label: "Thread size", order: V },
      { key: "length", label: "Length", order: V },
    ],
    defaults: { material: "18-8 Stainless Steel", thread: "10-32", length: '1/2"' },
    summary: function (r) { return r ? "Socket head cap screw, " + r.attrs.thread + " × " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
