/* Shared helpers for standard definitions. Loaded before the standards. */
(function (root) {
  var COTS = (root.COTS = root.COTS || {});
  COTS.standards = COTS.standards || [];
  COTS.D = "2026-12-20";
  /* Source entry for a McMaster-Carr spec table read on COTS.D. */
  COTS.mcmSource = function (slug, title, shows) {
    return { title: "McMaster-Carr — " + title, url: "https://www.mcmaster.com/" + slug + "/", accessed: COTS.D, shows: shows };
  };
  /* Source entry for a military spec sheet read as an EverySpec copy. */
  COTS.sheetSource = function (title, path, shows) {
    return { title: title, url: "https://everyspec.com/" + path, accessed: "2026-12-22", shows: shows };
  };
  /* Choice options from [code, label, status, sources, detail]. */
  COTS.opts = function (list) {
    return list.map(function (o) { return { code: o[0], label: o[1], status: o[2] || "verified", sources: o[3] || ["mcm"], detail: o[4] }; });
  };
})(typeof window !== "undefined" ? window : globalThis);
