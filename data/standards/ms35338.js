/* MS35338 — split (helical spring) lock washer. Dash numbers are a size table. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms35338", mode: "table", category: "Washers", name: "MS35338", short: "Split lock washer",
    title: "Lock washer, split helical spring", prefix: "MS35338",
    baseSources: ["sheet", "mcm"],
    note: "The number does not always fix the finish: -39 to -57 may be cadmium or zinc plated, and stainless sizes above 1/4\" may be any 300-series steel. State the finish when ordering. Sizes come from the spec sheet; the ones McMaster-Carr lists show a catalog number, the rest say so.",
    sources: {
      sheet: COTS.sheetSource("MS35338L (7 April 1994)", "MS-Specs/MS3/MS35000-MS35999/MS35338L_6856/",
        "Table I dash numbers by size and material, with ID, OD and thickness. -39 to -57 carbon steel, cadmium or zinc; -58 to -72 phosphate; -96 to -114 cadmium-plated bronze or tin-brass; -115 to -133 nickel-copper-aluminum; -134 to -152 300-series stainless (316 through 1/4\"); -153 to -171 type 420 stainless. B after the dash number = black oxide, 300 series only."),
      mcm: COTS.mcmSource("mil-spec-lock-washers", "Mil. spec. lock washers",
        "MS35338 rows with screw size, ID, OD and thickness under 18-8, 316, zinc-yellow-chromate and cadmium-plated steel headings; B suffix rows under black-oxide headings. -39 to -50 appear under both zinc and cadmium; -140 to -146 under both 18-8 and 316."),
    },
    pickers: [
      { key: "material", label: "Material / finish" },
      { key: "size", label: "Screw size", order: V },
    ],
    extraColumns: [{ key: "id", label: "ID" }, { key: "od", label: "OD" }, { key: "thickness", label: "Thickness" }],
    defaults: { material: "Passivated 18-8 Stainless Steel", size: '1/4"' },
    summary: function (r) { return r ? "Split lock washer for " + r.attrs.size + " screws, " + r.attrs.material : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
