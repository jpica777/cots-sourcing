/* MS35338 — split (helical spring) lock washer. Dash numbers are a size table. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms35338", mode: "table", category: "Washers", name: "MS35338", short: "Split lock washer",
    title: "Lock washer, split helical spring", prefix: "MS35338",
    baseSources: ["mcm"],
    note: "Only rows a source lists can be picked. Some dash numbers are sold in more than one finish (the part number alone does not say which), so state the finish when ordering.",
    sources: {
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
