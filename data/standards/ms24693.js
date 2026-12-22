/* MS24693 — 100° flat countersunk head machine screw, cross recess.
 * Dash numbers are a size/length table, so pick a row the sheet defines or a vendor lists. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms24693", mode: "table", category: "Screws & bolts", name: "MS24693", short: "100° flat head machine screw",
    title: "Machine screw, 100° flat countersunk head, Phillips", prefix: "MS24693",
    baseSources: ["sheet", "mcm"],
    note: "Sizes come from the spec sheet; the ones McMaster-Carr lists show a catalog number, the rest say so. The letter is the material: C1 and S1 are the same size in different metals. The sheet was canceled on 21 June 2000 in favor of NASM24693.",
    sources: {
      sheet: COTS.sheetSource("MS24693K (28 March 1995)", "MS-Specs/MS2/MS24000-MS24999/MS24693K_7909/",
        "Table II dash numbers by thread and length. Letter before the dash number: A anodized aluminum, B brass, BB black brass, C corrosion-resistant steel, CB cadmium-plated brass, N nickel-copper, NB nickel-plated brass, S cadmium-plated carbon steel, U copper-silicon. B after it = black oxide corrosion-resistant steel. Examples: MS24693-C202 = 4-48 x .250."),
      mcm: COTS.mcmSource("ms-24693-machine-screws", "MS 24693 machine screws",
        "Mil. Spec. Phillips flat head screws, 100°. MS24693-Cxxx under '18-8 Stainless Steel' (70,000 psi), MS24693-xxxB under 'Black-Oxide 18-8 Stainless Steel', MS24693-Sxxx under 'Cadmium-Plated Steel' (60,000 psi). Thread size and length per row, e.g. MS24693-C274 = 10-32 x 3/4\"."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "thread", label: "Thread size", order: V },
      { key: "length", label: "Length", order: V },
    ],
    defaults: { material: "18-8 Stainless Steel", thread: "10-32", length: '1/2"' },
    summary: function (r) { return r ? "100° flat head machine screw, " + r.attrs.thread + " × " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
