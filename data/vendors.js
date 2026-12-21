/* Vendor link templates. {PN} is replaced with the URL-encoded part number.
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
            "NAS1352C3-8 redirected to its product page; a made-up part number (NAS1352C3-999) returned 404. So this link works only when the vendor lists the exact part.",
        },
        {
          kind: "search",
          label: "Site search",
          template: "https://military-fasteners.com/search?q={PN}",
          checked: "2026-12-20",
          howChecked: "A search for NAS1352C3-8 returned that product.",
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
      id: "web",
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
