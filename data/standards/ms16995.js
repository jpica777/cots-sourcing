/* MS16995 — socket head cap screw, stainless, coarse thread. Dash numbers are a size/length table (data/sheets.js). */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms16995", mode: "table", category: "Screws & bolts", name: "MS16995", short: "Socket head cap screw, stainless, coarse",
    title: "Socket head cap screw, stainless steel (coarse thread)", prefix: "MS16995",
    baseSources: ["sheet"],
    note: "Sizes come from the spec sheet; the ones McMaster-Carr lists show a catalog number, the rest say so. McMaster-Carr sells these as NAS1352C.",
    sources: {
      sheet: COTS.sheetSource("MS16995H (25 April 1997)", "MS-Specs/MS1/MS16000-MS16999/MS16995H_6763/",
        "Dash-number table by thread and length, 2-56 to 5/8\"-11, UNC-3A. No suffix = 300 series, passivated; B = black oxide; S316 = type 316 or 316L. 80,000 psi min. tensile."),
      mcm: COTS.mcmSource("nas-1352-screws", "NAS 1352 screws",
        "18-8 stainless rows name both numbers: NAS1352C and MS16995 in the same row."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "thread", label: "Thread size", order: V },
      { key: "length", label: "Length", order: V },
    ],
    defaults: { material: "18-8 Stainless Steel", thread: "10-24", length: '1/2"' },
    summary: function (r) { return r ? "Socket head cap screw, " + r.attrs.thread + " × " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
