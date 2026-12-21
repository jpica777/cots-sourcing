/* NAS1352 — socket head cap screw, coarse (UNRC) thread.
 *
 * Part number = "NAS1352" + material + diameter + head + length + suffix
 *   NAS1352 N 3 - 8      -> A286, 10-24, plain head, 8/16" = 1/2" long
 *   NAS1352 - 3 H 14 P   -> alloy steel, 10-24, drilled head, 14/16" = 7/8", suffix P
 *
 * Every code cites the sources below. status:
 *   "verified"   — a source states it or shows it on a matching row
 *   "seen"       — part numbers using it appear in listings, meaning not stated
 * Nothing here comes from memory; unknown stays unknown.
 * The controlling document is the NAS1352 standard itself (AIA, current rev
 * cited by vendors as "80205-NAS1352 Rev 11"), which is not reproduced here.
 */
(function (root) {
  var COTS = (root.COTS = root.COTS || {});
  COTS.standards = COTS.standards || [];

  var D = "2026-12-20";
  var sources = {
    mf3H14P: {
      title: "Military Fasteners — NAS1352-3H14P product page",
      url: "https://military-fasteners.com/catalog/pdf/NAS1352-3H14P",
      accessed: D,
      shows:
        "10-24 UNRC-3A, 0.875 in, alloy steel, cadmium plate, FF-S-86, fastener type 'Drilled head' (6 holes, 0.044–0.050 in), NSN 5305-00-211-9260, spec 80205-NAS1352 Rev 11.",
    },
    mfN3_8: {
      title: "Military Fasteners — NAS1352N3-8 product page",
      url: "https://military-fasteners.com/catalog/pdf/NAS1352N3-8",
      accessed: D,
      shows:
        "10-24 UNRC-3A, 0.5 in, A286 heat-resistant steel, passivated, AMS5731 or AMS5737, fastener type 'Plain', NSN 5305-01-234-1438.",
    },
    mcm: {
      title: "McMaster-Carr — NAS 1352 screws",
      url: "https://www.mcmaster.com/nas-1352-screws",
      accessed: D,
      shows:
        "NAS1352C rows under '18-8 Stainless Steel' (80,000 psi); NAS1352-x-xP rows under 'Cadmium-Plated Alloy Steel'; NAS1352N rows under 'High-Temperature High-Strength A286 Stainless Steel' (160,000 psi). Thread size per diameter code and lengths per row, e.g. NAS1352C3-8 = 10-24 x 1/2, NAS1352N4-96 = 1/4-20 x 6. NAS1352N3-8 = McMaster 92423A721. Rows cross-list MS16995 numbers.",
    },
    listings: {
      title: "Military Fasteners catalog listings (search-engine index)",
      url: "https://military-fasteners.com/search?q=NAS1352",
      accessed: D,
      shows:
        "Listed part numbers include NAS1352-08-6, NAS1352-08H6, NAS1352-4-28P, NAS1352-8-14P, NAS1352-8-32, NAS1352-5-32, NAS1352N04-24, NAS1352N5-16.",
    },
  };

  // Diameter dash codes. Thread sizes verified from McMaster rows (C and N).
  // seenWith lists material codes for which a source shows that size.
  var dia = [
    { code: "02", label: "#2-56", inch: 0.086, seenWith: ["C", "N"] },
    { code: "03", label: "#3-48", inch: 0.099, seenWith: ["N"] },
    { code: "04", label: "#4-40", inch: 0.112, seenWith: ["C", "N"] },
    { code: "06", label: "#6-32", inch: 0.138, seenWith: ["C", "N"] },
    { code: "08", label: "#8-32", inch: 0.164, seenWith: ["C", "N", "-"] },
    { code: "3", label: "#10-24", inch: 0.19, seenWith: ["C", "N", "-"] },
    { code: "4", label: '1/4"-20', inch: 0.25, seenWith: ["C", "N", "-"] },
    { code: "5", label: '5/16"-18', inch: 0.3125, seenWith: ["C", "N", "-"] },
    { code: "6", label: '3/8"-16', inch: 0.375, seenWith: ["C", "N"] },
    { code: "8", label: '1/2"-13', inch: 0.5, seenWith: ["C", "N", "-"] },
  ].map(function (d) {
    d.status = "verified";
    d.sources = d.seenWith.indexOf("-") >= 0 ? ["mcm", "listings"] : ["mcm"];
    return d;
  });

  COTS.standards.push({
    id: "nas1352",
    mode: "code",
    category: "Screws & bolts",
    short: "Socket head cap screw, coarse",
    baseSources: ["mcm"],
    name: "NAS1352",
    title: "Socket head cap screw, coarse thread (UNRC-3A)",
    prefix: "NAS1352",
    summary: function (s) {
      var d = COTS.pn.option(this, "diameter", s.diameter), m = COTS.pn.option(this, "material", s.material);
      return "Socket head cap screw, " + d.label + " × " + COTS.pn.sixteenths(s.length) + ", " + m.label + (s.head === "H" ? ", drilled head" : "");
    },
    sources: sources,
    segments: [
      {
        key: "material",
        label: "Material",
        type: "choice",
        options: [
          {
            code: "-",
            label: "Alloy steel, cadmium plated",
            detail: "No material letter; a dash takes its place. Material spec FF-S-86.",
            status: "verified",
            sources: ["mf3H14P"],
          },
          {
            code: "C",
            label: "18-8 stainless steel",
            detail: "80,000 psi tensile (McMaster).",
            status: "verified",
            sources: ["mcm"],
          },
          {
            code: "N",
            label: "A286 heat-resistant steel, passivated",
            detail: "160,000 psi tensile (McMaster). AMS5731 or AMS5737.",
            status: "verified",
            sources: ["mcm", "mfN3_8"],
          },
        ],
      },
      { key: "diameter", label: "Thread size", type: "choice", options: dia },
      {
        key: "head",
        label: "Head",
        type: "choice",
        options: [
          { code: "-", label: "Plain", detail: "Dash separates size and length.", status: "verified", sources: ["mfN3_8"] },
          {
            code: "H",
            label: "Drilled head (safety wire)",
            detail: "H replaces the dash before the length.",
            status: "verified",
            sources: ["mf3H14P"],
          },
        ],
      },
      {
        key: "length",
        label: "Length",
        type: "number",
        unit: "sixteenths",
        min: 2,
        max: 96,
        detail: "Dash number = length in 1/16 in, measured under the head.",
        status: "verified",
        sources: ["mcm", "mf3H14P", "mfN3_8"],
      },
      {
        key: "suffix",
        label: "Suffix",
        type: "choice",
        options: [
          { code: "", label: "None", status: "verified", sources: ["mfN3_8"] },
          {
            code: "P",
            label: "P (meaning not stated by source)",
            detail:
              "Every cadmium-plated alloy steel row in McMaster's NAS1352 table ends in P (e.g. NAS1352-3-8P), as does NAS1352-3H14P. No source we checked says what P means; read the NAS1352 standard before relying on it.",
            status: "seen",
            sources: ["mcm", "mf3H14P"],
          },
        ],
      },
    ],
    defaults: { material: "C", diameter: "3", head: "-", length: 8, suffix: "" },
    // Exact product pages checked by hand. Keyed by part number.
    exactLinks: {
      "NAS1352N3-8": [
        { vendor: "military-fasteners", url: "https://military-fasteners.com/catalog/pdf/NAS1352N3-8", checked: D, note: "NSN 5305-01-234-1438. Out of stock when checked." },
        { vendor: "mcmaster", url: "https://www.mcmaster.com/92423A721/", checked: D, note: "McMaster 92423A721." },
      ],
      "NAS1352-3H14P": [
        { vendor: "military-fasteners", url: "https://military-fasteners.com/catalog/pdf/NAS1352-3H14P", checked: D, note: "NSN 5305-00-211-9260. Pack of 20 when checked." },
      ],
      "NAS1352C3-8": [
        { vendor: "military-fasteners", url: "https://military-fasteners.com/catalog/pdf/NAS1352C3-8", checked: D, note: "Redirects to the product page." },
      ],
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
