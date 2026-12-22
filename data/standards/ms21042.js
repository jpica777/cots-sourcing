/* MS21042 — self-locking nut, reduced hex, all metal (distorted thread).
 * "MS21042" + material letter (or "-") + thread code. */
(function (root) {
  var COTS = root.COTS, O = COTS.opts;
  COTS.standards.push({
    id: "ms21042", mode: "code", category: "Nuts", name: "MS21042", short: "Self-locking nut, all-metal, reduced hex",
    title: "Self-locking nut, reduced hex, all-metal (distorted thread)", prefix: "MS21042", altSeparators: true,
    baseSources: ["sheet", "mcm"],
    note: "Both versions are cadmium-plated steel, rated to 450 °F. The L is a lubricant, not a different plating: McMaster-Carr's two headings for them differ, but the spec sheet does not.",
    sources: {
      sheet: COTS.sheetSource("MS21042M (6 January 1995)", "MS-Specs/MS2/MS21000-MS21999/MS21042M_7567/",
        "\"Letter L before first dash number designates dry film lubricated nuts.\" MS21042L4 = .2500-28 nut, cadmium plated, dry film lubricated; MS21042-4 = not dry film lubricated. Steel, cadmium plated, 450 °F, 49 HRC max. Sizes 02, 04, 06, 08, 3, 4, 5, 6."),
      mcm: COTS.mcmSource("ms-21042-nuts", "MS 21042 nuts",
        "Mil. Spec. distorted-thread flange nuts, low-strength steel. MS21042Lx under 'Cadmium-Plated Steel'; MS21042-x under 'Cadmium Yellow-Chromate-Plated Steel'. Thread size per row: 02 2-56, 04 4-40, 06 6-32, 08 8-32, 3 10-32, 4 1/4-28, 5 5/16-24, 6 3/8-24."),
    },
    segments: [
      { key: "material", label: "Material / finish", type: "choice", options: O([
        ["L", "Cadmium-plated steel, dry-film lubricated", "verified", ["sheet", "mcm"], "McMaster lists it under 'Cadmium-Plated Steel'."],
        ["-", "Cadmium-plated steel, no dry-film lubricant", "verified", ["sheet", "mcm"], "No letter; a dash takes its place. McMaster lists it under 'Cadmium Yellow-Chromate-Plated Steel'."],
      ]) },
      { key: "thread", label: "Thread size", type: "choice", options: O([
        ["02", "#2-56", "verified", ["sheet", "mcm"]], ["04", "#4-40", "verified", ["sheet", "mcm"]], ["06", "#6-32", "verified", ["sheet", "mcm"]], ["08", "#8-32", "verified", ["sheet", "mcm"]], ["3", "#10-32", "verified", ["sheet", "mcm"]], ["4", '1/4"-28', "verified", ["sheet", "mcm"]], ["5", '5/16"-24', "verified", ["sheet", "mcm"]], ["6", '3/8"-24', "verified", ["sheet", "mcm"]],
      ]) },
    ],
    defaults: { material: "L", thread: "3" },
    summary: function (s) {
      return "Self-locking nut, reduced hex, " + COTS.pn.option(this, "thread", s.thread).label + ", " + COTS.pn.option(this, "material", s.material).label;
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
