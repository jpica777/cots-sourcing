/* MS21044 — self-locking hex nut, nylon insert. "MS21044" + material + thread code.
 * Vendors also write MS21044-N3; both spellings decode. */
(function (root) {
  var COTS = root.COTS, O = COTS.opts;
  COTS.standards.push({
    id: "ms21044", mode: "code", category: "Nuts", name: "MS21044", short: "Self-locking nut, nylon insert",
    title: "Self-locking hex nut, nylon insert (250 °F max per source)", prefix: "MS21044", altSeparators: true,
    baseSources: ["sheet", "mcm"],
    note: "Rated to 250 °F because of the nylon insert. Steel, brass and stainless are designed for 125,000 psi bolts, aluminum for 60,000 psi.",
    sources: {
      sheet: COTS.sheetSource("MS21044H (21 September 1993)", "MS-Specs/MS2/MS21000-MS21999/MS21044H_6837/",
        "MS21044N4 steel, cadmium plated; MS21044D4 aluminum, anodized; MS21044B4 brass, cadmium plated; MS21044C4 corrosion-resistant steel, passivated. All .2500-28, non-metallic insert, 250 °F. Sizes 02 (2-56) to 20 (1 1/4-12)."),
      mcm: COTS.mcmSource("ms-21044-nuts", "MS 21044 nuts",
        "Nylon-insert locknuts, insert max. temp. 250 °F. MS21044Nx (written MS21044-Nx) under 'Cadmium Yellow-Chromate-Plated Steel'; MS21044Cx under '18-8 Stainless Steel'. Thread size per row. Some rows cross-list MS17830 numbers."),
    },
    segments: [
      { key: "material", label: "Material / finish", type: "choice", options: O([
        ["N", "Steel, cadmium plated", "verified", ["sheet", "mcm"], "McMaster lists it under 'Cadmium Yellow-Chromate-Plated Steel'."],
        ["C", "Stainless steel, passivated", "verified", ["sheet", "mcm"], "McMaster lists it under '18-8 Stainless Steel'."],
        ["D", "Aluminum, anodized", "verified", ["sheet"], "The sheet dyes sizes through 1/4\" blue."],
        ["B", "Brass, cadmium plated", "verified", ["sheet"]],
      ]) },
      { key: "thread", label: "Thread size", type: "choice", options: O([
        ["02", "#2-56", "verified", ["sheet", "mcm"]], ["04", "#4-40", "verified", ["sheet", "mcm"]], ["06", "#6-32", "verified", ["sheet", "mcm"]], ["08", "#8-32", "verified", ["sheet", "mcm"]], ["3", "#10-32", "verified", ["sheet", "mcm"]], ["4", '1/4"-28', "verified", ["sheet", "mcm"]], ["5", '5/16"-24', "verified", ["sheet", "mcm"]],
        ["6", '3/8"-24', "verified", ["sheet", "mcm"]], ["7", '7/16"-20', "verified", ["sheet", "mcm"]], ["8", '1/2"-20', "verified", ["sheet", "mcm"]], ["9", '9/16"-18', "verified", ["sheet"]], ["10", '5/8"-18', "verified", ["sheet", "mcm"]],
        ["12", '3/4"-16', "verified", ["sheet"]], ["14", '7/8"-14', "verified", ["sheet"]], ["16", '1"-12', "verified", ["sheet"]],
        ["18", '1-1/8"-12', "verified", ["sheet"]], ["20", '1-1/4"-12', "verified", ["sheet"]],
      ]) },
    ],
    defaults: { material: "N", thread: "3" },
    summary: function (s) {
      return "Self-locking hex nut, nylon insert, " + COTS.pn.option(this, "thread", s.thread).label + ", " + COTS.pn.option(this, "material", s.material).label;
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
