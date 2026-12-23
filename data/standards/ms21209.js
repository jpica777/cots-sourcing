/* MS21209 — screw-locking helical coil insert. MS122076 thru MS122115 — the
 * free-running coarse insert, one diameter long, with one MS number per size. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  COTS.standards.push({
    id: "ms21209", mode: "table", category: "Thread inserts", name: "MS21209", short: "Helical coil insert, screw-locking",
    title: "Helical coil thread insert, screw-locking, corrosion-resistant steel", prefix: "MS21209",
    baseSources: ["sheet"],
    note: "C is coarse thread and F is fine; the last two digits are the length in tenths of a thread diameter (15 = 1.5 diameters). Add L for dry film lubricant or P for cadmium plating. The tapped hole is the one in MS33537. The sheet has been superseded by NASM21209.",
    sources: {
      sheet: COTS.sheetSource("MS21209E (21 February 1978)", "MS-Specs/MS2/MS21000-MS21999/MS21209E_7864/",
        "Coarse and fine dash numbers in lengths of 1, 1.5, 2, 2.5 and 3 diameters, 2-56 to 1 1/2. Examples: MS21209C0415 = No. 4 coarse, 1.5 diameters; MS21209F4-20L = 1/4-28, dry film lubricant; MS21209F1225P = 3/4-16, 2.5 diameters, cadmium plated. Tapped hole per MS33537. EverySpec shows it as superseded by NASM21209."),
    },
    pickers: [
      { key: "material", label: "Finish" },
      { key: "thread", label: "Thread size", order: V },
      { key: "length", label: "Nominal length", order: V },
    ],
    defaults: { material: "Stainless Steel", thread: "10-32", length: '0.285" (1.5D)' },
    searchTags: function (r) { return ["locking", r.attrs.diameters]; },
    summary: function (r) { return r ? "Screw-locking helical coil insert, " + r.attrs.thread + ", " + r.attrs.length + ", " + r.attrs.material : ""; },
  });
  COTS.standards.push({
    id: "ms122076", mode: "table", category: "Thread inserts", name: "MS122076–MS122115", short: "Helical coil insert, free-running, 1D",
    title: "Helical coil thread insert, free-running, coarse thread, 1 diameter long", prefix: "MS122",
    baseSources: ["sheet", "notice"],
    note: "Each size has its own MS number. These are 1 diameter long and coarse thread only; longer free-running inserts are in other MS sheets we have not read. The sheet was canceled in favor of NASM122076 thru NASM122115, which keeps the same part numbers.",
    sources: {
      sheet: COTS.sheetSource("MS122076 thru MS122115D (24 February 1976)", "MS-Specs/MS1/MS120000-MS129999/MS122076_THRU_MS122115D_8463/",
        "Notched and unnotched part numbers by thread, 2-56 to 1 1/2-6, nominal length one diameter. Unnotched inserts are inactive for design after 15 October 1969. Corrosion-resistant steel per AMS 7245. Tapped hole per MS33537."),
      notice: COTS.sheetSource("MS122076 thru MS122115D Notice 1", "MS-Specs/MS1/MS120000-MS129999/MS122076_THRU_MS122115D_NOTICE-1_24253/",
        "Cancels the sheet in favor of NASM122076 thru 122115; part numbers do not change. Read from EverySpec's page for the notice."),
    },
    pickers: [
      { key: "style", label: "Style" },
      { key: "thread", label: "Thread size", order: V },
    ],
    extraColumns: [{ key: "length", label: "Nominal length" }, { key: "material", label: "Material" }],
    defaults: { style: "Notched", thread: "10-24" },
    searchTags: function (r) { return ["freerunning", r.attrs.diameters]; },
    summary: function (r) { return r ? "Free-running helical coil insert, " + r.attrs.thread + ", " + r.attrs.length + ", " + r.attrs.material + (r.attrs.style === "Notched" ? "" : ", unnotched") : ""; },
  });
})(typeof window !== "undefined" ? window : globalThis);
