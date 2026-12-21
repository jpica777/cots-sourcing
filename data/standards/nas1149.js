/* NAS1149 — flat washer (replaces AN960). Dash numbers are a size table, so pick from listed rows. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "nas1149", mode: "table", category: "Washers", name: "NAS1149", short: "Flat washer",
    title: "Flat washer (AN960 replacement; both numbers are listed)", prefix: "NAS1149",
    baseSources: ["mcm"],
    note: "Only rows a source lists can be picked. Pattern in the source (letters not defined there): first letter C = 18-8, D = 2024 aluminum, E = A286, F = steel, B = brass; last letter R = plain stainless, B = black oxide, P = cadmium, H = plain aluminum or brass, J = zinc-yellow-chromate aluminum.",
    sources: {
      mcm: COTS.mcmSource("an-washers", "AN washers (NAS1149 cross-reference)",
        "AN960 rows with screw size, ID, OD and thickness, grouped under '18-8 Stainless Steel' (C), 'Black-Oxide 18-8 Stainless Steel' (XC) and 'Low-Friction Cadmium-Plated Steel' (no letter). Each row names its NAS1149 number, which is where these NAS1149 rows come from."),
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
