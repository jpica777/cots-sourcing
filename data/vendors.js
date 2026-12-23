/* Vendor link templates. {PN} is replaced with the URL-encoded part number.
 * families: which tabs show the vendor (default ["fasteners"]).
 * Every template records how and when it was checked. Add a vendor only after
 * its pattern has been tested; untested vendors do not belong here. */
(function (root) {
  var COTS = (root.COTS = root.COTS || {});
  COTS.vendors = [
    {
      id: "military-fasteners",
      name: "Military Fasteners",
      site: "https://military-fasteners.com/",
      notes: "Mil-spec fastener distributor. Product pages list NSN, material spec and pack pricing.",
      links: [
        {
          kind: "direct",
          label: "Product page (if listed)",
          template: "https://military-fasteners.com/catalog/pdf/{PN}",
          checked: "2026-12-20",
          howChecked:
            "Pattern tested: a listed part opened its product page and a made-up part number returned 404, so this link works only when they list the exact part.",
        },
        {
          kind: "search",
          label: "Site search",
          template: "https://military-fasteners.com/search?q={PN}",
          checked: "2026-12-20",
          howChecked: "Pattern tested: a search for a listed part returned that product.",
        },
      ],
    },
    {
      id: "mcmaster",
      name: "McMaster-Carr",
      site: "https://www.mcmaster.com/",
      notes: "Lists NAS1352C (18-8) and NAS1352N (A286) with McMaster catalog numbers.",
      links: [
        {
          kind: "search",
          label: "Search by part number",
          template: "https://www.mcmaster.com/{PN}/",
          checked: "2026-12-20",
          howChecked:
            "Returns HTTP 200; results render in the browser, so contents could not be machine-checked.",
        },
      ],
    },
    {
      id: "aircraftspruce",
      name: "Aircraft Spruce",
      site: "https://www.aircraftspruce.com/",
      notes: "Aviation supplier with one page per AN/MS/NAS part number.",
      links: [
        {
          kind: "direct",
          label: "Part-number page (if listed)",
          template: "https://www.aircraftspruce.com/catalog/pnpages/{PN}.php",
          checked: "2026-12-20",
          howChecked:
            "Pattern tested: listed parts open product pages; an unlisted number serves the store home page.",
        },
      ],
    },
    {
      id: "skygeek",
      name: "SkyGeek",
      site: "https://skygeek.com/",
      notes: "Aviation parts distributor with one product page per AN/MS/NAS part number.",
      links: [
        {
          kind: "search",
          label: "Site search",
          template: "https://skygeek.com/search.php?search_query={PN}",
          checked: "2026-12-21",
          howChecked:
            "Pattern tested: a search for a listed part returned its product page; a made-up part number returned no results.",
        },
      ],
    },
    {
      id: "univair",
      name: "Univair",
      site: "https://www.univair.com/",
      notes: "Aircraft parts supplier with one product page per AN/MS/NAS part number.",
      links: [
        {
          kind: "search",
          label: "Site search",
          template: "https://www.univair.com/search.php?search_query={PN}",
          checked: "2026-12-21",
          howChecked:
            "Pattern tested: a search for a listed part returned its product page; a made-up part number returned no results.",
        },
      ],
    },
    {
      id: "rfparts",
      families: ["connectors"],
      name: "RF Parts",
      site: "https://www.rfparts.com/",
      notes: "RF component seller. Its robots.txt disallows automated searches, so parts here are never checked by a tool.",
      links: [
        {
          kind: "search",
          label: "Site search",
          template: "https://www.rfparts.com/catalogsearch/result/?q={PN}",
          checked: "2026-12-22",
          howChecked:
            "Pattern tested once: a search for M39012/26-0101 found that part and a made-up number did not. We have not checked whether they sell this part.",
        },
      ],
    },
    {
      id: "web",
      families: ["fasteners", "connectors"],
      name: "Web search (exact part number)",
      site: "https://www.google.com/",
      notes: "Not a vendor. Finds other distributors; check each result yourself.",
      links: [
        {
          kind: "web",
          label: "Exact-match web search",
          template: "https://www.google.com/search?q=%22{PN}%22",
          checked: "2026-12-20",
          howChecked: "Generic search link.",
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
