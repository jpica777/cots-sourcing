/* MS24665 — cotter (split) pin. Dash numbers are a material/diameter/length table. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms24665", mode: "table", category: "Pins", name: "MS24665", short: "Cotter pin",
    title: "Cotter (split) pin", prefix: "MS24665",
    baseSources: ["sheet", "notice"],
    note: "The dash number fixes the material, diameter and length. The sheet has been superseded by NASM24665. It replaced AN380 (cadmium-plated steel) and AN381 (corrosion-resistant steel).",
    sources: {
      sheet: COTS.sheetSource("MS24665F (18 June 1986)", "MS-Specs/MS2/MS24000-MS24999/MS24665F_7213/",
        "Table I dimensions and recommended hole sizes; tables II to VI dash numbers by diameter and length for brass, phosphate coated steel, cadmium plated steel, corrosion-resistant steel and nickel-copper alloy. Example: MS24665-39 = brass, 1/32 x 1/2. Table VIII: AN380 and AN381 replacements."),
      notice: COTS.sheetSource("MS24665F Notice 2 (30 November 1998)", "MS-Specs/MS2/MS24000-MS24999/MS24665F_NOTICE-2_39972/",
        "Status: cancelled, superseded by NASM24665. Read from EverySpec's page for the notice."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "size", label: "Pin diameter", order: V },
      { key: "length", label: "Length", order: V },
    ],
    extraColumns: [{ key: "hole", label: "Recommended hole" }],
    defaults: { material: "Corrosion-Resistant (Stainless) Steel", size: '1/16"', length: '1/2"' },
    summary: function (r) { return r ? "Cotter pin, " + r.attrs.size + " × " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
