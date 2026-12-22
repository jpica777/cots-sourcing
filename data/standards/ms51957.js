/* MS51957 — pan head machine screw, Phillips, stainless steel, coarse thread.
 * Dash numbers are a size/length table, so pick a row the sheet defines or a vendor lists. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms51957", mode: "table", category: "Screws & bolts", name: "MS51957", short: "Pan head machine screw, stainless, coarse",
    title: "Machine screw, pan head, Phillips, stainless steel (coarse thread)", prefix: "MS51957",
    baseSources: ["sheet", "mcm"],
    note: "Sizes come from the spec sheet; the ones McMaster-Carr lists show a catalog number, the rest say so. B at the end is black oxide; S316 is type 316 stainless.",
    sources: {
      sheet: COTS.sheetSource("MS51957D w/Amendment 1 (20 April 2011)", "MS-Specs/MS5/MS51957D_AMENDMENT-1_32799/",
        "Dash-number table by thread and length, 2-56 to 3/8\"-16. No suffix = any 300-series, passivated; B = black oxide (not for 316); S316 = type 316 or 316L (MS51957-1S316). 80,000 psi min. tensile. Dashes 120 to 142 are inactive for new design after 18 July 1986."),
      mcm: COTS.mcmSource("ms-51957", "MS51957 search results (Mil. Spec. stainless steel pan head Phillips screws)",
        "'Mil. Spec. Stainless Steel Pan Head Phillips Screws', 18-8 stainless (80,000 psi) and black-oxide 18-8. Each row's spec cell lists Fed. Spec. FF-S-92, QQ-P-35 and the MS51957 number, e.g. MS51957-1 = 2-56 x 1/8\". Threads listed: 2-56 to 5/16\"-18, all coarse."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "thread", label: "Thread size", order: V },
      { key: "length", label: "Length", order: V },
    ],
    defaults: { material: "18-8 Stainless Steel", thread: "8-32", length: '1/2"' },
    summary: function (r) { return r ? "Pan head Phillips machine screw, " + r.attrs.thread + " × " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
