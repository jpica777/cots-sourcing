/* AN960 — flat washer. Dash numbers are a size table, so pick from listed rows. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "an960", mode: "table", category: "Washers", name: "AN960", short: "Flat washer",
    title: "Flat washer (superseded by NAS1149; both numbers are listed)", prefix: "AN960",
    baseSources: ["mcm"],
    note: "Only rows a source lists can be picked. Pattern in the source (letters not defined there): C = 18-8 stainless, XC = black-oxide 18-8, no letter = cadmium-plated steel, D = 2024 aluminum, JD = zinc-yellow-chromate 2024 aluminum, B = brass; in every size the L part is the thinner one.",
    sources: {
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
