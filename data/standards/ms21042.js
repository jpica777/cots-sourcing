/* MS21042 — self-locking nut, reduced hex, all metal (distorted thread).
 * "MS21042" + material letter (or "-") + thread code. */
(function (root) {
  var COTS = root.COTS, O = COTS.opts;
  COTS.standards.push({
    id: "ms21042", mode: "code", category: "Nuts", name: "MS21042", short: "Self-locking nut, all-metal, reduced hex",
    title: "Self-locking nut, reduced hex, all-metal (distorted thread)", prefix: "MS21042", altSeparators: true,
    baseSources: ["mcm"],
    note: "Letter meanings below are the material group the source lists each part under; the source does not define the letters.",
    sources: {
      mcm: COTS.mcmSource("ms-21042-nuts", "MS 21042 nuts",
        "Mil. Spec. distorted-thread flange nuts, low-strength steel. MS21042Lx under 'Cadmium-Plated Steel'; MS21042-x under 'Cadmium Yellow-Chromate-Plated Steel'. Thread size per row: 02 2-56, 04 4-40, 06 6-32, 08 8-32, 3 10-32, 4 1/4-28, 5 5/16-24, 6 3/8-24."),
    },
    segments: [
      { key: "material", label: "Material / finish", type: "choice", options: O([
        ["L", "Steel, cadmium plated", "verified", ["mcm"], "Listed under 'Cadmium-Plated Steel'."],
        ["-", "Steel, cadmium yellow-chromate plated", "verified", ["mcm"], "No letter; a dash takes its place. Listed under 'Cadmium Yellow-Chromate-Plated Steel'."],
      ]) },
      { key: "thread", label: "Thread size", type: "choice", options: O([
        ["02", "#2-56"], ["04", "#4-40"], ["06", "#6-32"], ["08", "#8-32"], ["3", "#10-32"], ["4", '1/4"-28'], ["5", '5/16"-24'], ["6", '3/8"-24'],
      ]) },
    ],
    defaults: { material: "L", thread: "3" },
    summary: function (s) {
      return "Self-locking nut, reduced hex, " + COTS.pn.option(this, "thread", s.thread).label + ", " + COTS.pn.option(this, "material", s.material).label;
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
