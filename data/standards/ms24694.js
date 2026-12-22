/* MS24694 — 100 degree flat head structural screw. Dash numbers are a size/length table (data/sheets.js). */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms24694", mode: "table", category: "Screws & bolts", name: "MS24694", short: "100° flat head structural screw",
    title: "Structural screw, 100° flat countersunk head, Phillips", prefix: "MS24694",
    baseSources: ["sheet"],
    note: "The letter is the material: S steel, C stainless, A aluminum. Replaces AN509. We have no vendor listing for it yet, so check stock with the links below.",
    sources: {
      sheet: COTS.sheetSource("MS24694C (17 February 1969) w/Amendment 1", "MS-Specs/MS2/MS24000-MS24999/MS24694C_8056/",
        "Dash-number table by thread and length in 1/16\" steps, 8-32 to 9/16\"-18. S = cadmium-plated low-alloy steel (125,000 psi), A = anodized aluminum (62,000 psi), C = passivated corrosion-resistant steel (85,000 psi). Examples: MS24694-S1 = 9/32\", MS24694-A100 = 27/32\", MS24694-C250 = 2 1/32\". Supersedes AN509."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "thread", label: "Thread size", order: V },
      { key: "length", label: "Length", order: V },
    ],
    defaults: { material: "Cadmium-Plated Alloy Steel", thread: "10-32", length: '17/32"' },
    summary: function (r) { return r ? "100° flat head structural screw, " + r.attrs.thread + " × " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
