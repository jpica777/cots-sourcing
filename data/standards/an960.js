/* AN960 — flat washer. Dash numbers are a size table, so pick from listed rows. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "an960", mode: "table", category: "Washers", name: "AN960", short: "Flat washer",
    title: "Flat washer (superseded by NAS1149; both numbers are listed)", prefix: "AN960",
    baseSources: ["sheet", "mcm"],
    note: "Only rows a source lists can be picked. Letters after AN960: none = cadmium-plated carbon steel, C = stainless, XC = black-oxide stainless, D = 2024 aluminum, JD = chemically treated aluminum, B = brass; L after the size = thinner. The sheet is inactive for new design: use NAS1149.",
    sources: {
      sheet: COTS.sheetSource("AN960 Rev 21 (6 August 1992)", "AN-SPECS/AN100-AN999/AN960_REV-21_5378/",
        "\"Inactive for new design. NAS 1149 may be substituted in all applications.\" Material codes: none carbon steel, C corrosion-resistant steel, D 2024 aluminum, B brass. Coating codes: none cadmium (steel), passivated (CRES) or natural (brass); K anodize; J chemical surface treatment; X black oxide (CRES only); P anodize or chemical treatment."),
      mcm: COTS.mcmSource("an-washers", "AN washers",
        "AN960 rows with screw size, ID, OD and thickness, grouped under '18-8 Stainless Steel' (C), 'Black-Oxide 18-8 Stainless Steel' (XC) and 'Low-Friction Cadmium-Plated Steel' (no letter). Each row also names the NAS1149 equivalent."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "size", label: "Screw size", order: V },
      { key: "thickness", label: "Thickness", order: V },
    ],
    extraColumns: [{ key: "id", label: "ID" }, { key: "od", label: "OD" }],
    defaults: { material: "18-8 Stainless Steel", size: "No. 10" },
    summary: function (r) { return r ? "Flat washer for " + r.attrs.size + " screws, " + r.attrs.thickness + " thick, " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
