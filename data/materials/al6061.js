/* 6061 aluminum: forms, tempers, sources and form-level vendor pages.
 * Sizes come from data/stock.js (generated from vendor listings). */
(function (root) {
  var COTS = (root.COTS = root.COTS || {});
  COTS.materials = COTS.materials || [];
  var D = "2026-12-21", MD = "https://www.metalsdepot.com/aluminum-products/",
    IMS = "https://www.industrialmetalsupply.com/products/aluminum/",
    MCM = "https://www.mcmaster.com/6061-aluminum/multipurpose-6061-aluminum-";

  COTS.materials.push({
    id: "6061", name: "6061 aluminum", category: "Aluminum", kind: "Aluminum alloy 6061", searchName: "aluminum",
    pickLabel: "Temper", pickInName: true,
    warn: "Tempers are not interchangeable: the Aluminum Association says each one is its own processing with its own minimum properties. Order the temper your drawing calls for and ask for a material certificate.",
    title: "6061 aluminum: sheet, plate, bar, tube and structural shapes",
    sources: {
      md: { title: "Metals Depot — 6061 aluminum product pages", url: MD.replace(/\/$/, ""), accessed: D,
        shows: "One page per form. Each item row gives a stock number, size and product type such as '6061-T6511 Aluminum Round'; each page has a 'SPECIFICATIONS' line such as '6061-T6, 6061-T6511; ASTM B221; AMS-QQ-A-200/8'." },
      mcm: { title: "McMaster-Carr — Multipurpose 6061 aluminum rods, bars, sheets and round tubes", url: MCM.replace(/multipurpose-6061-aluminum-$/, ""), accessed: D,
        shows: "One row per catalog number with temper designation, fabrication (for example cold rolled or extruded), 'Specs. Met' (for example ASTM B209, SAE AMS4027) and the lengths sold." },
      aa: { title: "The Aluminum Association — PS19-107 interpretation response, temper designations (ASC H35, 2019-04-22)",
        url: "https://www.aluminum.org/sites/default/files/2021-11/PS19107ANSIInterpretationQuestionResponseTemperDesignations.pdf", accessed: D,
        shows: "Each temper designation is its own processing with its own minimum mechanical properties, so a different temper may not meet the properties of the one specified. T651 is cold-finished material (rolled or drawn); T6511 is extruded rod, bar, profiles, tube and drawn tube." },
      ims: { title: "Industrial Metal Supply — 6061 aluminum pages and locations", url: "https://www.industrialmetalsupply.com/locations", accessed: D,
        shows: "A page per 6061 form, sold cut to length. Eight branches in California and Arizona (including San Jose) with same-day will call." },
    },
    tempers: {
      T6: { label: "T6", status: "seen", sources: ["md"],
        means: "Temper as the vendor lists it. No source we read defines T6 itself; the definition is in ANSI H35.1 from the Aluminum Association." },
      T651: { label: "T651", status: "verified", sources: ["aa"],
        means: "Cold-finished material, such as rolled plate. A separate temper from T6 and T6511, with its own minimum properties." },
      T6511: { label: "T6511", status: "verified", sources: ["aa"],
        means: "Extruded rod, bar, profiles and tube. A separate temper from T6 and T651, with its own minimum properties." },
      "": { label: "Not stated", status: "seen", sources: ["md"],
        means: "The item names the alloy but not the temper. Ask the seller for the temper and a certificate." },
    },
    /* dims: [key, label]. Sizes are in inches. links: form-level pages, checked on D. */
    forms: [
      { id: "sheet-plate", label: "Sheet and plate", dims: [["thickness", "Thickness"]],
        links: { md: "6061-aluminum-sheet-plate", ims: "6061-sheet-plate", mcm: "sheets~~/" } },
      { id: "flat-bar", label: "Flat bar (rectangular)", dims: [["thickness", "Thickness"], ["width", "Width"]],
        links: { md: "aluminum-flat-bar", ims: "6061-rectangle-bar", mcm: "bars~~/" } },
      { id: "square-bar", label: "Square bar", dims: [["width", "Size"]],
        links: { md: "aluminum-square-bar", ims: "6061-square-bar", mcm: "bars~~/" } },
      { id: "round-bar", label: "Round bar (rod)", dims: [["diameter", "Diameter"]],
        links: { md: "aluminum-round-bar", ims: "6061-round-bar", mcm: "rods~~/" } },
      { id: "round-tube", label: "Round tube", dims: [["od", "OD"], ["wall", "Wall"]],
        links: { md: "aluminum-round-tube", ims: "6061-round-tube", mcm: "round-tubes~~/" } },
      { id: "square-tube", label: "Square tube", dims: [["width", "Size"], ["wall", "Wall"]],
        links: { md: "aluminum-square-tube", ims: "6061-square-tube" } },
      { id: "rect-tube", label: "Rectangular tube", dims: [["width", "Width"], ["height", "Height"], ["wall", "Wall"]],
        links: { md: "aluminum-rectangle-tube", ims: "6061-rectangle-tube", mcm: "rectangular-tubes~~/" } },
      { id: "pipe", label: "Pipe", dims: [["nps", "Nominal size"], ["schedule", "Schedule"]],
        links: { md: "aluminum-pipe", ims: "6061-pipe" } },
      { id: "angle", label: "Angle", dims: [["leg1", "Leg"], ["leg2", "Other leg"], ["thickness", "Thickness"]],
        links: { md: "aluminum-angle-6061", ims: "6061-equal-angle", mcm: "90-angles~~/" } },
      { id: "channel", label: "Channel", dims: [["depth", "Depth"], ["width", "Flange width"], ["web", "Web"]],
        links: { md: "aluminum-channel-6061", ims: "6061-channel", mcm: "u-channels~~/" } },
      { id: "beam", label: "I-beam / H-beam", dims: [["depth", "Depth"], ["width", "Flange width"], ["web", "Web"]],
        links: { md: "aluminum-beams", ims: "6061-beam" } },
    ],
    vendors: {
      md: { name: "Metals Depot", base: MD, checked: D, note: "Online metal supplier." },
      ims: { name: "Industrial Metal Supply", base: IMS, checked: D, note: "Walk-in branches in CA and AZ, including San Jose; same-day will call." },
      mcm: { name: "McMaster-Carr", base: MCM, checked: D, note: "Lengths and prices are listed per catalog number." },
    },
    variantLabel: { channel: "Series", beam: "Shape / series", "round-tube": "Process", "square-tube": "Corners" },
  });
})(typeof window !== "undefined" ? window : globalThis);
