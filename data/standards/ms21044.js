/* MS21044 — self-locking hex nut, nylon insert. "MS21044" + material + thread code.
 * Vendors also write MS21044-N3; both spellings decode. */
(function (root) {
  var COTS = root.COTS, O = COTS.opts;
  COTS.standards.push({
    id: "ms21044", mode: "code", category: "Nuts", name: "MS21044", short: "Self-locking nut, nylon insert",
    title: "Self-locking hex nut, nylon insert (250 °F max per source)", prefix: "MS21044", altSeparators: true,
    baseSources: ["mcm"],
    note: "Letter meanings below are the material group the source lists each part under; the source does not define the letters.",
    sources: {
      mcm: COTS.mcmSource("ms-21044-nuts", "MS 21044 nuts",
        "Nylon-insert locknuts, insert max. temp. 250 °F. MS21044Nx (written MS21044-Nx) under 'Cadmium Yellow-Chromate-Plated Steel'; MS21044Cx under '18-8 Stainless Steel'. Thread size per row. Some rows cross-list MS17830 numbers."),
    },
    segments: [
      { key: "material", label: "Material / finish", type: "choice", options: O([
        ["N", "Steel, cadmium yellow-chromate plated", "verified", ["mcm"], "Listed under 'Cadmium Yellow-Chromate-Plated Steel'."],
        ["C", "18-8 stainless steel", "verified", ["mcm"], "Listed under '18-8 Stainless Steel'."],
      ]) },
      { key: "thread", label: "Thread size", type: "choice", options: O([
        ["02", "#2-56"], ["04", "#4-40"], ["06", "#6-32"], ["08", "#8-32"], ["3", "#10-32"], ["4", '1/4"-28'], ["5", '5/16"-24'],
        ["6", '3/8"-24'], ["7", '7/16"-20'], ["8", '1/2"-20'], ["10", '5/8"-18'],
      ]) },
    ],
    defaults: { material: "N", thread: "3" },
    summary: function (s) {
      return "Self-locking hex nut, nylon insert, " + COTS.pn.option(this, "thread", s.thread).label + ", " + COTS.pn.option(this, "material", s.material).label;
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
