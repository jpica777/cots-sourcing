/* 304 and 316 stainless: forms, grades as listed, sources and form-level vendor pages.
 * Sizes come from data/stock.js (generated from vendor listings). The "temper"
 * slot of the raw stock view holds the grade exactly as the item states it. */
(function (root) {
  var COTS = (root.COTS = root.COTS || {});
  COTS.materials = COTS.materials || [];
  var D = "2026-12-22", MD = "https://www.metalsdepot.com/stainless-steel-products/",
    IMS = "https://www.industrialmetalsupply.com/products/stainless-steel/";

  /* pages: form id -> [Metals Depot page, Industrial Metal Supply page] */
  function add(id, grades, pages) {
    var DIMS = {
      "sheet-plate": ["Sheet and plate", [["thickness", "Thickness"]]],
      "flat-bar": ["Flat bar (rectangular)", [["thickness", "Thickness"], ["width", "Width"]]],
      "square-bar": ["Square bar", [["width", "Size"]]],
      "round-bar": ["Round bar (rod)", [["diameter", "Diameter"]]],
      "round-tube": ["Round tube", [["od", "OD"], ["wall", "Wall"]]],
      "square-tube": ["Square tube", [["width", "Size"], ["wall", "Wall"]]],
      "rect-tube": ["Rectangular tube", [["width", "Width"], ["height", "Height"], ["wall", "Wall"]]],
      pipe: ["Pipe", [["nps", "Nominal size"], ["schedule", "Schedule"]]],
      angle: ["Angle", [["leg1", "Leg"], ["leg2", "Other leg"], ["thickness", "Thickness"]]],
      channel: ["Channel", [["depth", "Depth"], ["width", "Flange width"], ["web", "Web"]]],
    };
    var tempers = {};
    grades.forEach(function (g) {
      tempers[g] = { label: g.replace("-", "/"), status: "listed", sources: ["md"],
        means: g.indexOf("-") > 0 ? "The seller lists the item under both grades, " + g.replace("-", " and ") + "." : "Grade as the seller lists it." };
    });
    COTS.materials.push({
      id: id, name: id + " stainless steel", category: "Stainless steel", kind: id + " stainless steel", searchName: "stainless steel",
      title: id + " stainless steel: sheet, plate, bar" + (pages.pipe ? ", tube, pipe and shapes" : " and angle"),
      pickLabel: "Grade", pickInName: false,
      warn: "304, 304L, 316 and 316L are separate grades. Order the one your drawing calls for and ask for a material certificate. Sheet sold by gauge is shown by the decimal thickness the seller prints, which is approximate.",
      sources: {
        md: { title: "Metals Depot \u2014 stainless steel product pages", url: MD.replace(/\/$/, ""), accessed: D,
          shows: "One page per form. Each item row gives a stock number, size and product type such as '304/304L Stainless Steel Sheet - 2B Mill Finish'. A few pages also have a 'SPECIFICATIONS' line such as 'Type 316/316L, ASTM A240'." },
        ims: { title: "Industrial Metal Supply \u2014 stainless steel pages and locations", url: "https://www.industrialmetalsupply.com/products/stainless-steel", accessed: D,
          shows: "A page per form and grade." },
      },
      tempers: tempers,
      forms: Object.keys(pages).map(function (f) {
        var links = { md: pages[f][0] };
        if (pages[f][1]) links.ims = pages[f][1];
        return { id: f, label: DIMS[f][0], dims: DIMS[f][1], links: links };
      }),
      vendors: {
        md: { name: "Metals Depot", base: MD, checked: D, note: "Online metal supplier." },
        ims: { name: "Industrial Metal Supply", base: IMS, checked: D, note: "Walk-in branches in CA and AZ, including San Jose; same-day will call." },
      },
      variantLabel: { "sheet-plate": "Finish", "flat-bar": "Type", "round-tube": "Process / finish", pipe: "Type", channel: "Shape" },
    });
  }

  add("304", ["304", "304-304L"], {
    "sheet-plate": ["stainless-steel-sheet-plate", "304-2b-sheet-plate"],
    "flat-bar": ["stainless-steel-flat", "304-304l-rectangle-bar"],
    "square-bar": ["stainless-steel-square", "304-304l-square-bar"],
    "round-bar": ["stainless-steel-round", "304-304l-round-bar"],
    "round-tube": ["stainless-steel-round-tube", "304-mill-finish-round-tube"],
    "square-tube": ["stainless-steel-square-tube", "304-square-tube"],
    "rect-tube": ["stainless-rectangle-tube", "304-rectangle-tube"],
    pipe: ["stainless-steel-pipe", "304-pipe"],
    angle: ["stainless-steel-angle", "304-angle"],
    channel: ["stainless-steel-channel"],
  });
  add("316", ["316-316L", "316L"], {
    "sheet-plate": ["stainless-sheet-316", "316-sheet-plate"],
    "flat-bar": ["stainless-steel-flat-316-"],
    "square-bar": ["stainless-steel-square-316-"],
    "round-bar": ["stainless-steel-round-316-", "316l-round-bar"],
    angle: ["stainless-steel-angle-316-", "316-angle"],
  });
})(typeof window !== "undefined" ? window : globalThis);
