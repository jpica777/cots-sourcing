/* M39012 — RF coaxial connectors (MIL-PRF-39012 slash sheets): Series SMA, N, BNC and TNC.
 *
 * Part number = "M39012/" + slash sheet + replaceability + shell digit + three dash digits
 *   M39012/16-0101 -> /16 BNC plug, pin contact, cabled; "-" standard military PIN;
 *                     0 = silver plated brass body; 101 = category A, cable group VI (table I of /16)
 *
 * Where each piece comes from:
 *   slash sheets   — MIL-PRF-39012F Supplement 1 (the list of specification sheets)
 *   "-" / "B"      — MIL-PRF-39012F w/Amendment 3, 1.2.3
 *   shell digit    — MIL-PRF-39012F w/Amendment 3, 1.2.3 (0, 3, 4 or 7)
 *   dash digits    — only for sheets we have read: /1, /2 (N), /16, /21 (BNC), /26, /28 (TNC),
 *                    /55, /57, /60, /61 (SMA).
 *                    Every other sheet's digits are shown as not decoded.
 *   SMA notes      — NASA NEPP parts selection list pages for MIL-DTL-39012.
 * The PDFs were read from EverySpec, Arrow and DLA QuickSearch copies; check ASSIST for newer revisions.
 */
(function (root) {
  var COTS = root.COTS, O = COTS.opts, D = "2026-12-21";
  var NEPP = "https://nepp.nasa.gov/npsl../Connectors/m39012/";
  var ES = "https://everyspec.com/MIL-PRF/MIL-PRF-030000-79999/";
  var QS = "https://quicksearch.dla.mil/"; // DLA has no lasting link per document: search the Document ID there
  var pad3 = function (n) { return COTS.pn.numText({ width: 3 }, n); };
  var lc = function (t) { return t.charAt(0).toLowerCase() + t.slice(1); };

  var SRC = {
    sup: { title: "MIL-PRF-39012F Supplement 1 (11 March 2016) — list of specification sheets", url: ES + "MIL-PRF-39012F_SUPPLEMENT-1_54089/", accessed: D,
      shows: "Title of every MIL-PRF-39012 slash sheet, e.g. '/1 Connectors, Plug … (Series N (Cabled), Pin Contact, Class 2)', '/16 … (Series BNC (Cabled), Pin Contact, Class 2)', '/26 … (Series TNC (Cabled), Pin Contact, Class 2)', '/55 … (Series SMA (Cabled) - Plug, Pin Contact, Class 2)'." },
    base: { title: "MIL-PRF-39012F w/Amendment 3 (18 May 2017) — general specification", url: ES + "MIL-PRF-39012F_AMENDMENT-3_55804/", accessed: D,
      shows: "1.2.3: PIN is 'M' + specification sheet number + four-digit dash number. First dash digit is body material and plating: 0 silver plated brass, 3 passivated corrosion-resistant steel, 4 gold plated copper beryllium, 7 nickel plated brass. '-' is a standard military PIN; 'B' (e.g. M39012/01BXXXX) is for OEM use only, assembled with special tooling. 1.2.2: categories A (field serviceable), B (non-field replaceable), C, D, E, F. 3.3.1.2: nickel plated connectors may cause passive intermodulation (PIM) problems." },
    s01: { title: "MIL-PRF-39012/1H w/Amendment 2 (1 March 2011) — Series N plug, pin contact, cabled", url: ES + "MIL-PRF-39012_1H_AMENDMENT-2_41005/", accessed: D,
      shows: "Table I dash numbers by category (A, C, D) with M17 cables; table III category B numbers; table IV superseded PINs and UG type designations. X = body plating, silver or nickel over brass only. Engineering data: 50 ohms, 0 to 11 GHz, -65 to +165 °C." },
    s16: { title: "MIL-PRF-39012/16H w/Amendment 1 (20 April 2009) — Series BNC plug, pin contact, cabled", url: ES + "MIL-PRF-39012_16H_AMENDMENT-1_2202/", accessed: D,
      shows: "Table I dash numbers by category (A, C, D) with M17 cables; table III category B numbers; table IV superseded PINs and UG type designations. X = body plating, silver or nickel over brass only; silver preferred. Engineering data: 50 ohms, 0 to 4 GHz, -65 to +165 °C." },
    s02: { title: "MIL-PRF-39012/2H w/Amendment 2 (4 May 2010) — flange mounted plugs and receptacles, socket contact, cabled", url: ES + "MIL-PRF-39012_2H_AMENDMENT-2_41006/", accessed: "2026-12-22",
      shows: "Table I dash numbers by category (A, C, D), plug or receptacle, with M17 cables; table III category B numbers; table IV superseded PINs. X = body plating, silver or nickel over brass only. 0 to 11 GHz, -65 to +165 °C. The title prints Series TNC, but figure 1 note 8 says 'Series N, socket contact interface', which agrees with Supplement 1." },
    s21: { title: "MIL-PRF-39012/21B w/Amendment 1 (20 April 2009) — Series BNC jam nut receptacle, socket contact, uncabled", url: ES + "MIL-PRF-39012_21B_AMENDMENT-1_40098/", accessed: "2026-12-22",
      shows: "Table I: -X001 for panels .045 to .130 in, -X002 (not for new design) and -X003 for .045 to .260 in. Table III: -0001 replaces UG-625/U, -0002 replaces UG-1094/U. Silver or nickel over brass only. 50 ohms, 0 to 4 GHz, -65 to +165 °C." },
    s26: { title: "MIL-PRF-39012/26H w/Amendment 4 (14 April 2023) — Series TNC plug, pin contact, cabled", url: QS, accessed: "2026-12-22",
      shows: "Table I dash numbers by category (A, C, D) with M17 cables; table III category B numbers (inactive for new design); table IV superseded PINs. Silver or nickel over brass only. 50 ohms, 0 to 11 GHz, -65 to +165 °C." },
    s28: { title: "MIL-PRF-39012/28H w/Amendment 4 (25 January 2018) — Series TNC jam nut receptacle, socket contact, cabled", url: "https://static6.arrow.com/aropdfconversion/c69fd56ee6fba46b574d133db74401ede361caef/prf39012ss28.pdf", accessed: "2026-12-22",
      shows: "Table I dash numbers by category (A, C, D) with M17 cables; table III category B numbers (inactive for new design); table IV superseded PINs. Silver or nickel over brass only. 0 to 11 GHz, -65 to +165 °C." },
    s55: { title: "MIL-PRF-39012/55H w/Amendment 3 (15 May 2022) — Series SMA plug, pin contact, cabled", url: QS, accessed: "2026-12-22",
      shows: "Table I dash numbers by category (A, C, D) with cable groups; table V category B numbers; table VII superseded PINs. 3XXX and 4XXX bodies only; the second digit 1 or 6 (31XX, 36XX) means no safety wire holes. 50 ohms, 0 to 12.4 GHz, -65 to +165 °C." },
    s57: { title: "MIL-PRF-39012/57H w/Amendment 2 (10 November 2021) — Series SMA, socket contact, cabled", url: QS, accessed: "2026-12-22",
      shows: "Table I dash numbers by category (A, C, D) with cable groups; table V category B numbers; table VII superseded PINs. 3XXX and 4XXX bodies only. 50 ohms, 0 to 12.4 GHz, -65 to +165 °C." },
    s60: { title: "MIL-PRF-39012/60D w/Amendment 3 (13 October 2023) — Series SMA receptacle, flange mounted, uncabled", url: QS, accessed: "2026-12-22",
      shows: "Figure 1: 4-hole flange is -3001 and -4001, 2-hole flange is -3002 and -4002. Panels up to .090 in thick; solder pocket for wire up to .029 in diameter. 50 ohms, frequency not rated, -65 to +165 °C." },
    s61: { title: "MIL-PRF-39012/61D w/Amendment 3 (17 November 2023) — Series SMA receptacle, jam nut mounted, uncabled", url: QS, accessed: "2026-12-22",
      shows: "Figure 1: rear mount is -3001 and -4001, front mount is -3002 and -4002. Panels .045 to .103 in thick, D-shaped hole .281 in; solder pocket for wire up to .029 in diameter. 50 ohms, frequency not rated, -65 to +165 °C." },
    qpl: { title: "DLA — Supplemental Information Sheet for Electronic QPL-39012 (29 September 2016)", url: "https://qpldocs.dla.mil/search/parts.aspx?qpl=1140", accessed: "2026-12-22",
      shows: "Which makers were qualified for each M39012 number, and their own part numbers. Read from a copy of the 2016 sheet; the link is DLA's live search, which has the current status." },
    pn: { title: "NASA NEPP — MIL-DTL-39012 part number/ordering explanation", url: NEPP + "39012pn.htm", accessed: D,
      shows: "'SMA Series Coaxial, 50 Ohms'. Example M39012/55-3006. '-' = field replaceable (standard), B = non-field replaceable (not preferred). 3XXX = corrosion resistant steel shell, passivated finish; 4XXX = beryllium copper shell, gold finish." },
    sty: { title: "NASA NEPP — MIL-DTL-39012 styles (detail specifications)", url: NEPP + "39012sty.htm", accessed: D,
      shows: "Configuration of each SMA detail specification /55–/62, /79–/83, /93 and /94." },
    aps: { title: "NASA NEPP — MIL-DTL-39012 application notes", url: NEPP + "39012aps.htm", accessed: D,
      shows: "Only Series SMA recommended for low earth orbit (N and TNC silver plating corrodes in atomic oxygen); temperature ranges; safety wire; B parts need special tooling and are not preferred." },
  };

  /* Dash-number tables, as printed in the sheets we have.
   * dash:  "-" numbers by their last three digits -> [category, cable text, note]
   * b:     "B" numbers (printed B0xxx) by last three digits
   * old:   superseded four-digit "-" numbers (table IV) -> preferred PIN
   * types: type designations each preferred PIN replaces (table IV) */
  var CAT = { A: "Category A (field serviceable, no special tools)", C: "Category C (field replaceable, MIL-DTL-22520 crimp tool)",
    D: "Category D (field replaceable, defined piece parts)", B: "Category B (non-field replaceable, OEM use only)", U: "Uncabled" };
  var TABLES = {
    "01": { src: "s01", sheet: "/1", plating: ["0", "7"],
      dash: {
        "101": ["A", "cable group VIII, M17/112-RG304"], "104": ["A", "cable group XIV, M17/79-RG218"],
        "005": ["A", "cable group X, M17/86-00001 or M17/127-RG393"], "015": ["A", "cable group XII, M17/78-RG217"],
        "125": ["A", "cable group XI, M17/74-RG215 or M17/189-00002 (armored)"],
        "030": ["A", "M17/220-00001"], "130": ["A", "M17/220-00002 (armored)"], "031": ["A", "M17/221-00001"], "131": ["A", "M17/221-00002 (armored)"],
        "032": ["A", "M17/222-00001"], "132": ["A", "M17/222-00002 (armored)"], "033": ["A", "M17/223-00001"], "133": ["A", "M17/223-00002 (armored)"],
        "034": ["A", "M17/224-00001"], "134": ["A", "M17/224-00002 (armored)"], "035": ["A", "M17/225-00001"], "135": ["A", "M17/225-00002 (armored)"],
        "036": ["A", "M17/226-00001"], "136": ["A", "M17/226-00002 (armored)"], "037": ["A", "M17/227-00001"], "137": ["A", "M17/227-00002 (armored)"],
        "038": ["A", "M17/228-00001"], "138": ["A", "M17/228-00002 (armored)"],
        "016": ["C", "cable group VIII, M17/112-RG304"], "017": ["C", "cable group XA, M17/65-RG165"], "018": ["C", "cable group XB, M17/75-RG214"],
        "023": ["C", "cable group XC, M17/62-RG144"], "024": ["C", "cable group XD, M17/77-RG216"],
        "501": ["D", "cable group XB, M17/127-RG393"], "502": ["D", "cable group XA, M17/65-RG165"],
        "503": ["D", "cable group VIB, M17/60-RG142 or M17/128-RG400"], "504": ["D", "cable group VIA, M17/111-RG303"],
      },
      b: {
        "006": "M17/73-RG212 or M17/162-00001", "007": "M17/74-RG213", "008": "M17/75-RG214", "011": "M17/65-RG165",
        "012": "M17/86-00001", "013": "M17/6-RG11 or M17/62-RG144", "014": "M17/77-RG216", "026": "M17/2-RG6",
      },
      bActive: { "026": true }, // table III: every B number but B0026 is marked inactive for new design
      old: {
        "0002": "-0005", "0003": "-0015", "0020": "-0016", "0027": "-0016", "0021": "-0017", "0022": "-0018",
        "0001": "-0101", "0004": "-0104", "0025": "-0125", "0010": "B0006", "0006": "B0006", "0007": "B0007",
        "0008": "B0008", "0011": "B0011", "0012": "B0012", "0013": "B0013", "0014": "B0014", "0026": "B0026",
      },
      types: { "005": "UG-21/U, UG-1185A/U", "015": "UG-204/U, UG-1487A/U", "101": "UG-18/U", "104": "UG-167/U", "125": "UG-941", "504": "UG-536/U" },
    },
    "16": { src: "s16", sheet: "/16", plating: ["0", "7"],
      dash: {
        "101": ["A", "cable group VI, M17/60-RG142 or M17/128-RG400"], "102": ["A", "cable group VII, M17/110-RG302"],
        "103": ["A", "cable group IV, M17/54-RG122"],
        "220": ["A", "cable group II, M17/113-RG316", "Table I also lists -X015 as superseding -X220."],
        "225": ["A", "cable group X, M17/127-RG393"],
        "013": ["C", "cable group VIA, M17/111-RG305 (as printed)"], "014": ["C", "cable group VIB, M17/60-RG142 or M17/128-RG400"],
        "015": ["C", "cable group VIIA, M17/110-RG302"], "016": ["C", "cable group IV, M17/54-RG122"],
        "017": ["C", "cable group VIIB, M17/90-RG71"], "222": ["C", "cable group IIA, M17/113-RG316"],
        "501": ["D", "cable group IV, M17/54-RG122"], "502": ["D", "cable group V, M17/95-RG180"],
        "503": ["D", "cable group VIB, M17/60-RG142 or M17/128-RG400"], "504": ["D", "cable group VIA, M17/111-RG303"],
      },
      b: {
        "004": "M17/28-RG058", "005": "M17/84-RG223", "006": "M17/111-RG303", "007": "M17/60-RG142",
        "008": "M17/29-RG59, M17/30-RG062 or M17/97-RG210", "009": "M17/54-RG122", "012": "M17/90-RG71", "019": "M17/110-RG302",
      },
      bActive: {},
      superseded: { "111": "-X101", "118": "-X102" }, // table I: "X101 (superseding -X111)", "X102 (superseding -0118)"
      old: {
        "0001": "-0101", "0002": "-0102", "0018": "-0102", "0003": "-0103", "0004": "B0004", "0005": "B0005", "0006": "B0006",
        "0007": "B0007", "0008": "B0008", "0009": "B0009", "0011": "-0111", "0012": "B0012", "0019": "B0019",
      },
      types: { "101": "UG-88/U", "102": "UG-260/U", "103": "UB-1033/U (as printed)", "225": "UG-959/U" },
    },
    /* The /2H title says Series TNC, but its figure notes call for the Series N interface, its superseded
     * UG numbers are Type N, and Supplement 1 lists it as Series N, so it stays under N. */
    "02": { src: "s02", sheet: "/2", plating: ["0", "7"],
      dash: {
        "101": ["A", "cable group VIII, M17/112-RG304", "", "plug"], "003": ["A", "cable group X, M17/86-00001 or M17/127-RG393", "", "plug"], "131": ["A", "cable group XI, M17/74-RG215 (armored)", "", "plug"],
        "134": ["A", "cable group XII, M17/78-RG217", "", "plug"], "104": ["A", "cable group VIII, M17/112-RG304", "", "receptacle"], "006": ["A", "cable group X, M17/86-00001 or M17/127-RG393", "", "receptacle"],
        "132": ["A", "cable group XI, M17/74-RG215 (armored)", "", "receptacle"], "133": ["A", "cable group XII, M17/78-RG217", "", "receptacle"], "050": ["A", "M17/220-00001", "", "plug"],
        "150": ["A", "M17/220-00002 (armored)", "", "plug"], "051": ["A", "M17/221-00001", "", "plug"], "151": ["A", "M17/221-00002 (armored)", "", "plug"],
        "052": ["A", "M17/222-00001", "", "plug"], "152": ["A", "M17/222-00002 (armored)", "", "plug"], "053": ["A", "M17/223-00001", "", "plug"],
        "153": ["A", "M17/223-00002 (armored)", "", "plug"], "054": ["A", "M17/224-00001", "", "plug"], "154": ["A", "M17/224-00002 (armored)", "", "plug"],
        "055": ["A", "M17/225-00001", "", "plug"], "155": ["A", "M17/225-00002 (armored)", "", "plug"], "056": ["A", "M17/226-00001", "", "plug"],
        "156": ["A", "M17/226-00002 (armored)", "", "plug"], "057": ["A", "M17/227-00001", "", "plug"], "157": ["A", "M17/227-00002 (armored)", "", "plug"],
        "058": ["A", "M17/228-00001", "", "plug"], "158": ["A", "M17/228-00002 (armored)", "", "plug"], "060": ["A", "M17/220-00001", "", "receptacle"],
        "160": ["A", "M17/220-00002 (armored)", "", "receptacle"], "061": ["A", "M17/221-00001", "", "receptacle"], "161": ["A", "M17/221-00002 (armored)", "", "receptacle"],
        "062": ["A", "M17/222-00001", "", "receptacle"], "162": ["A", "M17/222-00002 (armored)", "", "receptacle"], "063": ["A", "M17/223-00001", "", "receptacle"],
        "163": ["A", "M17/223-00002 (armored)", "", "receptacle"], "064": ["A", "M17/224-00001", "", "receptacle"], "164": ["A", "M17/224-00002 (armored)", "", "receptacle"],
        "065": ["A", "M17/225-00001", "", "receptacle"], "165": ["A", "M17/225-00002 (armored)", "", "receptacle"], "066": ["A", "M17/226-00001", "", "receptacle"],
        "166": ["A", "M17/226-00002 (armored)", "", "receptacle"], "067": ["A", "M17/227-00001", "", "receptacle"], "167": ["A", "M17/227-00002 (armored)", "", "receptacle"],
        "068": ["A", "M17/228-00001", "", "receptacle"], "168": ["A", "M17/228-00002 (armored)", "", "receptacle"], "019": ["C", "cable group VIII, M17/112-RG304", "", "plug"],
        "020": ["C", "cable group XA, M17/65-RG165", "", "plug"], "021": ["C", "cable group XB, M17/86-00001 or M17/127-RG393", "", "plug"], "026": ["C", "cable group XC, M17/62-RG144", "", "plug"],
        "039": ["C", "cable group XD, M17/77-RG216", "", "plug"], "027": ["C", "cable group VIII, M17/112-RG304", "", "receptacle"], "028": ["C", "cable group XA, M17/65-RG165", "", "receptacle"],
        "029": ["C", "cable group XB, M17/86-00001 or M17/127-RG393", "", "receptacle"], "030": ["C", "cable group XD, M17/77-RG216", "", "receptacle"], "042": ["C", "cable group XC, M17/62-RG144", "", "receptacle"],
        "501": ["D", "cable group XB, M17/127-RG393", "", "plug"], "502": ["D", "cable group XA, M17/65-RG165", "", "plug"], "503": ["D", "cable group VIB, M17/60-RG142 or M17/128-RG400", "", "plug"],
        "504": ["D", "cable group VIA, M17/111-RG303", "", "plug"], "511": ["D", "cable group XB, M17/127-RG393", "", "receptacle"], "512": ["D", "cable group XA, M17/65-RG165", "", "receptacle"],
        "513": ["D", "cable group VIB, M17/60-RG142 or M17/128-RG400", "", "receptacle"], "514": ["D", "cable group VIA, M17/111-RG303", "", "receptacle"],
      },
      b: {
        "007": "M17/73-RG212 or RG-222/U", "008": "M17/74-RG213", "009": "M17/75-RG214", "012": "M17/65-RG165", "013": "RG-225/U",
        "014": "M17/62-RG144 or M17/6-RG11", "018": "M17/77-RG216", "044": "M17/2-RG006",
        "015": "M17/73-RG212 or RG-222/U", "016": "M17/74-RG213", "017": "M17/75-RG214", "035": "M17/65-RG165",
        "036": "M17/6-RG11 or M17/62-RG144", "037": "M17/77-RG216", "038": "M17/2-RG006",
      },
      bKind: { "007": "plug", "008": "plug", "009": "plug", "012": "plug", "013": "plug", "014": "plug", "018": "plug", "044": "plug",
        "015": "receptacle", "016": "receptacle", "017": "receptacle", "035": "receptacle", "036": "receptacle", "037": "receptacle", "038": "receptacle" },
      bActive: { "044": true, "035": true, "036": true, "037": true, "038": true }, // not marked "Inactive for new design"
      // -0024 is left out: table IV gives it two replacements, -0020 (plug) and -0029 (receptacle).
      old: {
        "0001": "-0101", "0002": "-0003", "0004": "-0104", "0005": "-0006", "0007": "B0007", "0011": "B0007", "0008": "B0008", "0009": "B0009",
        "0012": "B0012", "0013": "B0013", "0014": "B0014", "0015": "B0015", "0016": "B0016", "0017": "B0017", "0018": "B0018",
        "0023": "-0019", "0040": "-0019", "0025": "-0021", "0043": "-0027", "0041": "-0028", "0031": "-0131", "0032": "-0132",
        "0033": "-0511", "0035": "B0035", "0036": "B0036", "0037": "B0037", "0038": "B0038", "0044": "B0044",
      },
      types: { "131": "UG-940C/U", "132": "UG-935D/U", "514": "UG-1095/U" },
    },
    "21": { src: "s21", sheet: "/21", plating: ["0", "7"],
      dash: {
        "001": ["U", "panels .045 to .130 in thick"], "002": ["U", "panels .045 to .260 in thick", "Not for new design."],
        "003": ["U", "panels .045 to .260 in thick"],
      },
      b: {}, bActive: {}, old: {},
      types: { "001": "UG-625/U", "002": "UG-1094/U" },
    },
    "26": { src: "s26", sheet: "/26", plating: ["0", "7"],
      dash: {
        "101": ["A", "cable group VI, M17/60-RG142 or M17/128-RG400"], "102": ["A", "cable group VII, M17/110-RG302"], "103": ["A", "cable group IV, M17/54-RG122"],
        "018": ["A", "cable group II, M17/113-RG316"], "225": ["A", "cable group X, M17/127-RG393"], "030": ["A", "M17/220-00001"],
        "130": ["A", "M17/220-00002 (armored)"], "031": ["A", "M17/221-00001"], "131": ["A", "M17/221-00002 (armored)"],
        "032": ["A", "M17/222-00001"], "132": ["A", "M17/222-00002 (armored)"], "033": ["A", "M17/223-00001"],
        "133": ["A", "M17/223-00002 (armored)"], "034": ["A", "M17/224-00001"], "134": ["A", "M17/224-00002 (armored)"],
        "035": ["A", "M17/225-00001"], "135": ["A", "M17/225-00002 (armored)"], "010": ["C", "cable group VIA, M17/111-RG305 (as printed)"],
        "011": ["C", "cable group VIB, M17/60-RG142 or M17/128-RG400"], "012": ["C", "cable group VIIA, M17/110-RG302"], "013": ["C", "cable group IV, M17/54-RG122"],
        "014": ["C", "cable group VIIB, M17/90-RG71"], "022": ["C", "cable group IIA, M17/113-RG316"], "023": ["C", "cable group V, M17/95-RG180"],
        "501": ["D", "cable group IV, M17/54-RG122"], "502": ["D", "cable group V, M17/95-RG180"], "503": ["D", "cable group VIB, M17/60-RG142 or M17/128-RG400"],
        "504": ["D", "cable group VIA, M17/111-RG303"],
      },
      b: {
        "005": "M17/28-RG058", "006": "M17/60-RG142 or M17/128-RG400", "007": "M17/29-RG59, M17/30-RG062 or M17/97-RG210", "008": "M17/54-RG122",
        "009": "M17/90-RG71", "015": "M17/111-RG303", "016": "M17/84-RG223", "019": "M17/110-RG302", "020": "M17/113-RG316 or M17/119-RG174",
      },
      bActive: {},
      // -0004 is left out: table IV prints it against both -0101 and -0102.
      old: { "0001": "-0101", "0104": "-0101", "0002": "-0102", "0117": "-0102", "0003": "-0103", "0221": "-0012",
        "0005": "B0005", "0006": "B0006", "0007": "B0007", "0008": "B0008", "0009": "B0009", "0015": "B0015", "0016": "B0016", "0019": "B0019", "0020": "B0020" },
      types: {},
    },
    "28": { src: "s28", sheet: "/28", plating: ["0", "7"],
      dash: {
        "101": ["A", "cable group VI, M17/60-RG142 or M17/128-RG400"], "102": ["A", "cable group VII, M17/110-RG302"], "103": ["A", "cable group IV, M17/54-RG122"],
        "018": ["A", "cable group II, M17/113-RG316"], "225": ["A", "cable group X, M17/127-RG393"], "030": ["A", "M17/220-00001"],
        "130": ["A", "M17/220-00002 (armored)"], "031": ["A", "M17/221-00001"], "131": ["A", "M17/221-00002 (armored)"],
        "032": ["A", "M17/222-00001"], "132": ["A", "M17/222-00002 (armored)"], "033": ["A", "M17/223-00001"],
        "133": ["A", "M17/223-00002 (armored)"], "034": ["A", "M17/224-00001"], "134": ["A", "M17/224-00002 (armored)"],
        "035": ["A", "M17/225-00001"], "135": ["A", "M17/225-00002 (armored)"], "010": ["C", "cable group VIA, M17/111-RG303"],
        "011": ["C", "cable group VIB, M17/60-RG142 or M17/128-RG400"], "012": ["C", "cable group VIIA, M17/110-RG302"], "013": ["C", "cable group IV, M17/54-RG122"],
        "014": ["C", "cable group VIIB, M17/90-RG71"], "022": ["C", "cable group IIA, M17/113-RG316"], "023": ["C", "cable group V, M17/95-RG180"],
        "501": ["D", "cable group IV, M17/54-RG122"], "502": ["D", "cable group V, M17/95-RG180"], "503": ["D", "cable group VIB, M17/60-RG142 or M17/128-RG400"],
        "504": ["D", "cable group VIA, M17/111-RG303"],
      },
      b: {
        "005": "M17/28-RG058", "006": "M17/60-RG142 or M17/128-RG400", "007": "M17/29-RG59, M17/30-RG062 or M17/97-RG210", "008": "M17/54-RG122",
        "009": "M17/90-RG71", "015": "M17/111-RG303", "016": "M17/84-RG223", "019": "M17/110-RG302", "020": "M17/113-RG316 or M17/119-RG174",
      },
      bActive: {},
      // Table IV prints B0017 as the replacement for -0019, but table III has no B0017, so -0019 is left out.
      old: { "0001": "-0101", "0004": "-0101", "0104": "-0101", "0002": "-0102", "0017": "-0102", "0117": "-0102", "0003": "-0103", "0021": "-0012",
        "0005": "B0005", "0006": "B0006", "0007": "B0007", "0008": "B0008", "0009": "B0009", "0015": "B0015", "0016": "B0016", "0020": "B0020" },
      types: {},
    },
  };

  /* ---------- Series SMA: /55, /57, /60, /61 ----------
   * Bodies are 3 (CRES) or 4 (beryllium copper) only. */
  var SMA_BODY = { plating: ["3", "4"], bShells: ["3", "4"], platingText: "passivated corrosion-resistant steel (3) or gold plated copper beryllium (4) bodies", superTable: "VII" };
  var OLD10 = "Inactive for new design: use the 009 number, which takes the same cable group.";
  var SMA_DASH = {
    "006": ["A", "cable group I, M17/93-RG178"], "007": ["A", "cable group II, M17/113-RG316"], "008": ["A", "cable group IV, M17/54-RG122"],
    "009": ["A", "cable group VI, M17/60-RG142, M17/128-RG400 or M17/84-RG223"], "010": ["A", "cable group VI, M17/111-RG303", OLD10],
    "030": ["A", "cable group III, M17/152-00001"],
    "025": ["C", "cable group I, M17/93-RG178"], "026": ["C", "cable group IIa, M17/113-RG316"], "027": ["C", "cable group IV, M17/54-RG122"],
    "028": ["C", "cable group VIb, M17/60-RG142, M17/128-RG400 or M17/84-RG223"], "029": ["C", "cable group VIa, M17/111-RG303 or M17/28-RG058"],
    "502": ["D", "cable group VIb, M17/60-RG142 or M17/128-RG400"],
  };
  var SMA_B = {}; // table V: 011 to 017 are inactive for new design, 018 to 024 take the same cables
  ["M17/93-RG178 or M17/169-00001", "M17/119-RG174, M17/113-RG316, M17/173-00001 or M17/172-00001", "M17/54-RG122 or M17/157-00001",
    "M17/28-RG058 or M17/155-00001", "M17/60-RG142 or M17/158-00001", "M17/84-RG223 or M17/167-00001", "M17/111-RG303 or M17/170-00001"].forEach(function (c, i) {
    SMA_B[pad3(11 + i)] = SMA_B[pad3(18 + i)] = c;
  });
  function sma(sheet, plug) {
    var t = Object.assign({ src: "s" + sheet, sheet: "/" + sheet, dash: {}, b: {}, bActive: {}, bNote: {}, superseded: {}, old: {}, types: {} }, SMA_BODY);
    Object.keys(SMA_DASH).forEach(function (d) {
      var e = SMA_DASH[d];
      t.dash[d] = e;
      if (plug) t.dash[pad3(+d + 100)] = [e[0], e[1], (e[2] ? e[2].replace("009", "109") + " " : "") + "No safety wire holes."]; // 006 -> 106, 502 -> 602
    });
    Object.keys(SMA_B).forEach(function (d) {
      (plug ? [d, pad3(+d + 100)] : [d]).forEach(function (k) {
        // The /57 sheet prints M17/173-00001 twice for this cable set; only /55 has M17/172-00001.
        t.b[k] = plug ? SMA_B[d] : SMA_B[d].replace("M17/119-RG174, M17/113-RG316, M17/173-00001 or M17/172-00001", "M17/119-RG174, M17/113-RG316 or M17/173-00001");
        t.bActive[k] = +d >= 18;
        if (k !== d) t.bNote[k] = "No safety wire holes.";
        t.superseded[k] = "BX" + k; // table VII: -X011 is now BX011
      });
    });
    return t;
  }
  TABLES["55"] = sma("55", true);
  TABLES["57"] = sma("57", false);
  function uncabled(sheet, one, two) {
    return Object.assign({}, SMA_BODY, { src: "s" + sheet, sheet: "/" + sheet, dash: { "001": ["U", one], "002": ["U", two] }, b: {}, bActive: {}, old: {}, types: {} });
  }
  TABLES["60"] = uncabled("60", "panels up to .090 in thick, 4-hole flange", "panels up to .090 in thick, 2-hole flange");
  TABLES["61"] = uncabled("61", "panels .045 to .103 in thick, rear mount", "panels .045 to .103 in thick, front mount");

  /* What the sheet's tables say about the selected number. */
  function lookup(sel) {
    var t = TABLES[sel.slash];
    if (!t) return null;
    var d = pad3(sel.dash), full = sel.shell + d;
    if (sel.repl === "B") {
      if (!t.b[d] || (t.bShells || ["0"]).indexOf(sel.shell) < 0) return { t: t, absent: true };
      return { t: t, cat: "B", cable: t.b[d], kind: t.bKind && t.bKind[d], note: [t.bActive[d] ? "" : "Inactive for new design.", t.bNote && t.bNote[d]].filter(Boolean).join(" ") };
    }
    if (t.old[full]) return { t: t, superseded: "M39012/" + sel.slash + t.old[full] };
    if (t.superseded && t.superseded[d]) return { t: t, superseded: "M39012/" + sel.slash + t.superseded[d].replace("X", sel.shell) };
    var e = t.dash[d];
    if (!e) return { t: t, absent: true };
    return { t: t, cat: e[0], cable: e[1], note: e[2] || "", kind: e[3], types: t.types[d] };
  }

  function dashSegment(sma) {
    return {
      key: "dash", label: "Dash digits (cable and style)", type: "number", width: 3, min: 0, max: 999, input: "text", status: "seen",
      sources: sma ? ["pn"] : ["base"],
      describe: function (n) { return "Dash digits " + pad3(n); },
      detail: "Selects the cable and contact style from the slash sheet's dash-number table.",
      decode: function (n, sel) {
        var L = lookup(sel);
        if (!L) return { text: "Dash digits " + pad3(n) + ". They select cable and style from the " + "/" + +sel.slash + " sheet's dash-number table, which we have not read.",
          status: "seen", sources: sma ? ["pn"] : ["base"], warn: "The dash digits are not decoded: we have not read the /" + +sel.slash + " sheet." };
        var src = [L.t.src];
        if (L.superseded) return { text: "Superseded number. Table " + (L.t.superTable || "IV") + " of the " + L.t.sheet + " sheet replaces it with " + L.superseded + ".", status: "verified", sources: src,
          warn: "This is a superseded PIN; the " + L.t.sheet + " sheet's preferred number is " + L.superseded + "." };
        if (L.absent) return { text: "Not in the " + L.t.sheet + " sheet's dash-number tables.", status: "absent", sources: src,
          warn: "The " + L.t.sheet + " sheet (revision we read) does not list " + (sel.repl === "B" ? "B" : "-") + sel.shell + pad3(n) + "." };
        return { text: CAT[L.cat] + (L.kind ? " " + L.kind : "") + ": " + L.cable + "." + (L.note ? " " + L.note : "") + (L.types ? " Replaces type designation " + L.types + "." : ""),
          status: "verified", sources: src };
      },
    };
  }

  var REPL = function (sma) {
    return {
      key: "repl", label: "Replaceability", type: "choice", options: O([
        ["-", "Standard military PIN", "verified", sma ? ["base", "pn"] : ["base"], "Field replaceable (categories A, C, D, E or F)."],
        ["B", "OEM use only (category B, non-field replaceable)", "verified", sma ? ["base", "pn", "aps"] : ["base"],
          "Assembled to the cable with special tooling. Acquisition by anyone but OEMs is prohibited; the '-' equivalent is substituted."],
      ]),
    };
  };
  var SHELL = {
    key: "shell", label: "Body material and plating", type: "choice", options: O([
      ["0", "Silver plated brass", "verified", ["base"], "First digit of the dash number (0XXX)."],
      ["3", "Passivated corrosion-resistant steel", "verified", ["base"], "First digit of the dash number (3XXX)."],
      ["4", "Gold plated copper beryllium", "verified", ["base"], "First digit of the dash number (4XXX)."],
      ["7", "Nickel plated brass", "verified", ["base"], "First digit of the dash number (7XXX). The spec cautions that nickel plated connectors may cause passive intermodulation (PIM) problems."],
    ]),
  };
  var BODY = { "0": "silver plated brass", "3": "passivated corrosion-resistant steel", "4": "gold plated copper beryllium", "7": "nickel plated brass" };

  /* Makers qualified for a number on DLA's 2016 list, or null. */
  function qpl(pn) {
    var m = COTS.qpl39012 && COTS.qpl39012.pins[pn];
    return m ? { date: COTS.qpl39012.date, makers: m,
      note: "Maker part numbers from DLA's QPL-39012 sheet. Qualification may have changed since; ask for current status when ordering." } : null;
  }

  /* series: [id suffix, series name, slash list [code, configuration, sources, detail], defaults, note] */
  function make(id, series, sheets, defaults, note, extra) {
    var sma = series === "SMA";
    var sheetNums = sheets.map(function (s) { return +s[0]; });
    COTS.standards.push(Object.assign({
      id: id, family: "connectors", mode: "code", category: "RF connectors", name: "M39012 (" + series + ")",
      short: series + " coaxial connector, QPL part number",
      title: "RF coaxial connector, Series " + series + " (MIL-PRF-39012 slash sheets /" + sheetNums.join(", /") + ")", prefix: "M39012/",
      baseSources: ["sup", "base"],
      note: note,
      noListings: true, // no vendor or distributor rows for M39012 numbers yet
      unlistedNote: function (sel) {
        var L = lookup(sel);
        if (qpl(COTS.pn.build(this, sel))) return "";
        var not = "DLA's 2016 list has no maker qualified for this exact number, so it may not be made. ";
        if (L && !L.absent && !L.superseded) return "The " + L.t.sheet + " sheet lists this number, but " + not + "Use the links below.";
        return not + "Use the links below.";
      },
      qpl: qpl,
      // Accept the slash sheet without its leading zero (M39012/1-0005 for M39012/01-0005).
      rewrite: function (s) { return s.replace(/^M39012\/(\d)(?=[-B]\d{4}$)/, "M39012/0$1"); },
      check: function (sel) {
        var t = TABLES[sel.slash], out = [];
        if (t && sel.repl === "-" && t.plating.indexOf(sel.shell) < 0)
          out.push("The " + t.sheet + " sheet allows only " + (t.platingText || "silver (0) or nickel (7) plated brass bodies") + ".");
        if (sma && !t && (sel.shell === "0" || sel.shell === "7"))
          out.push("NASA's parts list shows only 3XXX and 4XXX dash numbers for Series SMA; we have not read this SMA sheet to confirm others.");
        return out;
      },
      sources: Object.assign({ sup: SRC.sup, base: SRC.base, qpl: SRC.qpl }, extra || {}),
      segments: [
        { key: "slash", label: "Slash sheet (configuration)", type: "choice",
          options: O(sheets.map(function (s) { return [s[0], s[1], "verified", s[2] || ["sup"], s[3]]; })) },
        REPL(sma), SHELL, dashSegment(sma),
      ],
      defaults: defaults,
      summary: function (sel) {
        var s = sheets.filter(function (x) { return x[0] === sel.slash; })[0];
        if (!s) return "";
        var L = lookup(sel), tail = "";
        if (L && L.cat) tail = (L.cat === "U" ? "" : ", category " + L.cat + (L.kind ? " " + L.kind : "")) + ", for " + L.cable.replace(/^cable group [^,]+, /, "");
        return series + " " + lc(s[1]) + ", " + BODY[sel.shell] + " body" + tail;
      },
    }, {}));
  }

  var SMA_SRC = ["sup", "sty", "pn"];
  make("m39012-sma", "SMA", [
    ["55", "Plug, pin contact, cable mount", SMA_SRC.concat("s55"), "The /55 sheet: 50 ohms, 0 to 12.4 GHz, -65 to +165 °C. Mates only with connectors of the same body material."],
    ["56", "Plug, pin contact, right angle cable mount", SMA_SRC, "Application: flexible cable."],
    ["57", "Receptacle, socket contact, cable mount", SMA_SRC.concat("s57"), "The /57 sheet: 50 ohms, 0 to 12.4 GHz, -65 to +165 °C. Its title calls it a plug and NASA's list a receptacle; it has the socket contact and mates with /55 of the same body material."],
    ["58", "Receptacle, socket contact, 4 hole flange mount", SMA_SRC, "Application: flexible cable, box or panel mount."],
    ["59", "Receptacle, socket contact, D-hole jam nut mount", SMA_SRC, "Application: flexible cable, box or panel mount."],
    ["60", "Receptacle, socket contact, solder cup, 4-hole or 2-hole rear flange mount", SMA_SRC.concat("s60"), "The dash digits pick the 4-hole or 2-hole flange. Uncabled: the wire solders to the rear pocket."],
    ["61", "Receptacle, socket contact, solder cup, rear or front D-hole jam nut mount", SMA_SRC.concat("s61"), "The dash digits pick rear or front mounting. Uncabled: the wire solders to the rear pocket."],
    ["62", "Receptacle, socket contact, hermetic seal, solder lug, rear or front D-hole jam nut mount", SMA_SRC, "Application: flexible cable, box or panel mount."],
    ["79", "Plug, pin contact, cable mount, semirigid cable", SMA_SRC, "Application: semi-rigid cable."],
    ["80", "Plug, pin contact, right angle cable mount, semirigid cable", SMA_SRC, "Application: semi-rigid cable."],
    ["81", "Receptacle, socket contact, cable mount, semirigid cable", SMA_SRC, "Application: semi-rigid cable."],
    ["82", "Receptacle, socket contact, 4-hole or 2-hole flange mount, semirigid cable", SMA_SRC, "Application: semi-rigid cable."],
    ["83", "Receptacle, socket contact, rear D-hole jam nut mount, semirigid cable", SMA_SRC, "Application: semi-rigid cable."],
    ["92", "Plug, without contact, .141 semirigid cable", ["sup"]],
    ["93", "Receptacle, socket contact, PC board mount", SMA_SRC, "Application: printed circuit."],
    ["94", "Receptacle, socket contact, PC board mount, right angle", SMA_SRC, "Application: printed circuit."],
  ], { slash: "55", repl: "-", shell: "3", dash: 6 },
  "NASA's parts list notes: only Series SMA is recommended for satellites in low earth orbit (N and TNC silver plating corrodes in atomic oxygen); " +
    "temperature range is -65 to +165 °C for flexible and semirigid connectors and -65 to +105 °C for PC mounted ones; safety wire is recommended on mated pairs.",
  { pn: SRC.pn, sty: SRC.sty, aps: SRC.aps, s55: SRC.s55, s57: SRC.s57, s60: SRC.s60, s61: SRC.s61 });

  make("m39012-n", "N", [
    ["01", "Plug, pin contact, cabled", ["sup", "s01"], "The /1 sheet: 50 ohms, 0 to 11 GHz, -65 to +165 °C; three safety wire holes in the coupling nut."],
    ["02", "Plugs and receptacles, flange mounted, socket contact, cabled", ["sup", "s02"], "The dash digits pick plug or receptacle."],
    ["03", "Receptacle, jam nut mounted, socket contact, cabled"],
    ["04", "Receptacle, jam nut and flange mounted, socket contact, uncabled"],
    ["05", "Plug, right angle, pin contact, cabled"],
  ], { slash: "01", repl: "-", shell: "0", dash: 5 },
  "NASA's parts list recommends only Series SMA for low earth orbit: N and TNC silver plating corrodes in atomic oxygen.",
  { s01: SRC.s01, s02: SRC.s02, aps: SRC.aps });

  make("m39012-bnc", "BNC", [
    ["16", "Plug, pin contact, cabled", ["sup", "s16"], "The /16 sheet: 50 ohms, 0 to 4 GHz, -65 to +165 °C."],
    ["17", "Plug, socket contact, cabled"],
    ["18", "Receptacle, socket contact, flange mounted, cabled"],
    ["19", "Receptacle, socket contact, jam nut mounted, cabled"],
    ["20", "Plug, pin contact, right angle, cabled"],
    ["21", "Receptacle, socket contact, jam nut mounted, uncabled", ["sup", "s21"], "The dash digits pick the panel thickness range."],
    ["22", "Receptacle, socket contact, flange mounted, uncabled"],
    ["23", "Receptacle, socket contact, right angle, uncabled"],
    ["24", "Receptacle, socket contact, hermetic sealed, jam nut mounted, uncabled"],
    ["128", "Receptacle, solder pocket, socket contact, jam nut mounted, isolated"],
  ], { slash: "16", repl: "-", shell: "0", dash: 101 }, "", { s16: SRC.s16, s21: SRC.s21 });

  make("m39012-tnc", "TNC", [
    ["26", "Plug, pin contact, cabled", ["sup", "s26"], "The /26 sheet: 50 ohms, 0 to 11 GHz, -65 to +165 °C; three safety wire holes in the coupling nut."],
    ["27", "Plug, socket contact, cabled"],
    ["28", "Receptacle, socket contact, jam nut mounted, cabled", ["sup", "s28"], "The /28 sheet: 0 to 11 GHz, -65 to +165 °C."],
    ["29", "Receptacle, socket contact, flange mounted, cabled"],
    ["30", "Plug, pin contact, right angle, cabled"],
    ["31", "Receptacle, socket, jam nut mounted, uncabled"],
    ["32", "Receptacle, socket, flange mounted, uncabled"],
    ["33", "Receptacle, socket, right angle, uncabled"],
    ["34", "Receptacle, socket, hermetic sealed, jam nut mounted, uncabled"],
  ], { slash: "26", repl: "-", shell: "0", dash: 101 },
  "NASA's parts list recommends only Series SMA for low earth orbit: N and TNC silver plating corrodes in atomic oxygen.",
  { s26: SRC.s26, s28: SRC.s28, aps: SRC.aps });

  COTS.m39012 = { lookup: lookup, tables: TABLES }; // for tests
})(typeof window !== "undefined" ? window : globalThis);
