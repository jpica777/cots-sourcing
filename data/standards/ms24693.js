/* MS24693 — 100° flat countersunk head machine screw, cross recess.
 * Dash numbers are a size/length table, so pick from listed rows. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms24693", mode: "table", category: "Screws & bolts", name: "MS24693", short: "100° flat head machine screw",
    title: "Machine screw, 100° flat countersunk head, Phillips", prefix: "MS24693",
    baseSources: ["mcm"],
    note: "Only rows a source lists can be picked. Length is measured from the top of the head. The same dash number with a different letter (C1, S1) is a different screw.",
    sources: {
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
