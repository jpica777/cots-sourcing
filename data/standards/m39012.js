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
 *   dash digits    — only for sheets we have read: /1 (N plug) and /16 (BNC plug).
 *                    Every other sheet's digits are shown as not decoded.
 *   SMA notes      — NASA NEPP parts selection list pages for MIL-DTL-39012.
 * The PDFs were read from EverySpec copies; check ASSIST for newer revisions.
 */
(function (root) {
  var COTS = root.COTS, O = COTS.opts, D = "2026-12-21";
  var NEPP = "https://nepp.nasa.gov/npsl../Connectors/m39012/";
  var ES = "https://everyspec.com/MIL-PRF/MIL-PRF-030000-79999/";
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
    D: "Category D (field replaceable, defined piece parts)", B: "Category B (non-field replaceable, OEM use only, inactive for new design)" };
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
  };

  /* What the sheet's tables say about the selected number. */
  function lookup(sel) {
    var t = TABLES[sel.slash];
    if (!t) return null;
    var d = pad3(sel.dash), full = sel.shell + d;
    if (sel.repl === "B") {
      if (!t.b[d] || sel.shell !== "0") return { t: t, absent: true };
      return { t: t, cat: "B", cable: t.b[d], note: t.bActive[d] ? "" : "Inactive for new design." };
    }
    if (t.old[full]) return { t: t, superseded: "M39012/" + sel.slash + t.old[full] };
    if (t.superseded && t.superseded[d]) return { t: t, superseded: "M39012/" + sel.slash + t.superseded[d].replace("X", sel.shell) };
    var e = t.dash[d];
    if (!e) return { t: t, absent: true };
    return { t: t, cat: e[0], cable: e[1], note: e[2] || "", types: t.types[d] };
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
        if (L.superseded) return { text: "Superseded number. Table IV of the " + L.t.sheet + " sheet replaces it with " + L.superseded + ".", status: "verified", sources: src,
          warn: "This is a superseded PIN; the " + L.t.sheet + " sheet's preferred number is " + L.superseded + "." };
        if (L.absent) return { text: "Not in the " + L.t.sheet + " sheet's dash-number tables.", status: "absent", sources: src,
          warn: "The " + L.t.sheet + " sheet (revision we read) does not list " + (sel.repl === "B" ? "B" : "-") + sel.shell + pad3(n) + "." };
        return { text: CAT[L.cat] + ": " + L.cable + "." + (L.note ? " " + L.note : "") + (L.types ? " Replaces type designation " + L.types + "." : ""),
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
        if (L && !L.absent && !L.superseded) return "The " + L.t.sheet + " sheet lists this number, but we have no vendor rows for it yet. Use the links below.";
        return "We have no vendor rows for M39012 numbers yet, so we cannot say whether this exact number is made or stocked. Use the links below.";
      },
      // Accept the slash sheet without its leading zero (M39012/1-0005 for M39012/01-0005).
      rewrite: function (s) { return s.replace(/^M39012\/(\d)(?=[-B]\d{4}$)/, "M39012/0$1"); },
      check: function (sel) {
        var t = TABLES[sel.slash], out = [];
        if (t && sel.repl === "-" && t.plating.indexOf(sel.shell) < 0)
          out.push("The " + t.sheet + " sheet allows only silver (0) or nickel (7) plated brass bodies.");
        if (sma && (sel.shell === "0" || sel.shell === "7"))
          out.push("NASA's parts list shows only 3XXX and 4XXX dash numbers for Series SMA; we have not read the SMA sheets to confirm others.");
        return out;
      },
      sources: Object.assign({ sup: SRC.sup, base: SRC.base }, extra || {}),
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
        if (L && L.cat) tail = ", category " + L.cat + ", for " + L.cable.replace(/^cable group [^,]+, /, "");
        return series + " " + lc(s[1]) + ", " + BODY[sel.shell] + " body" + tail;
      },
    }, {}));
  }

  var SMA_SRC = ["sup", "sty", "pn"];
  make("m39012-sma", "SMA", [
    ["55", "Plug, pin contact, cable mount", SMA_SRC, "Application: flexible cable."],
    ["56", "Plug, pin contact, right angle cable mount", SMA_SRC, "Application: flexible cable."],
    ["57", "Receptacle, socket contact, cable mount", SMA_SRC, "Application: flexible cable."],
    ["58", "Receptacle, socket contact, 4 hole flange mount", SMA_SRC, "Application: flexible cable, box or panel mount."],
    ["59", "Receptacle, socket contact, D-hole jam nut mount", SMA_SRC, "Application: flexible cable, box or panel mount."],
    ["60", "Receptacle, socket contact, solder cup, 4-hole or 2-hole rear flange mount", SMA_SRC, "Application: flexible cable, box or panel mount."],
    ["61", "Receptacle, socket contact, solder cup, rear or front D-hole jam nut mount", SMA_SRC, "Application: flexible cable, box or panel mount."],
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
  { pn: SRC.pn, sty: SRC.sty, aps: SRC.aps });

  make("m39012-n", "N", [
    ["01", "Plug, pin contact, cabled", ["sup", "s01"], "The /1 sheet: 50 ohms, 0 to 11 GHz, -65 to +165 °C; three safety wire holes in the coupling nut."],
    ["02", "Plugs and receptacles, flange mounted, socket contact, cabled"],
    ["03", "Receptacle, jam nut mounted, socket contact, cabled"],
    ["04", "Receptacle, jam nut and flange mounted, socket contact, uncabled"],
    ["05", "Plug, right angle, pin contact, cabled"],
  ], { slash: "01", repl: "-", shell: "0", dash: 5 },
  "NASA's parts list recommends only Series SMA for low earth orbit: N and TNC silver plating corrodes in atomic oxygen.",
  { s01: SRC.s01, aps: SRC.aps });

  make("m39012-bnc", "BNC", [
    ["16", "Plug, pin contact, cabled", ["sup", "s16"], "The /16 sheet: 50 ohms, 0 to 4 GHz, -65 to +165 °C."],
    ["17", "Plug, socket contact, cabled"],
    ["18", "Receptacle, socket contact, flange mounted, cabled"],
    ["19", "Receptacle, socket contact, jam nut mounted, cabled"],
    ["20", "Plug, pin contact, right angle, cabled"],
    ["21", "Receptacle, socket contact, jam nut mounted, uncabled"],
    ["22", "Receptacle, socket contact, flange mounted, uncabled"],
    ["23", "Receptacle, socket contact, right angle, uncabled"],
    ["24", "Receptacle, socket contact, hermetic sealed, jam nut mounted, uncabled"],
    ["128", "Receptacle, solder pocket, socket contact, jam nut mounted, isolated"],
  ], { slash: "16", repl: "-", shell: "0", dash: 101 }, "", { s16: SRC.s16 });

  make("m39012-tnc", "TNC", [
    ["26", "Plug, pin contact, cabled"],
    ["27", "Plug, socket contact, cabled"],
    ["28", "Receptacle, socket contact, jam nut mounted, cabled"],
    ["29", "Receptacle, socket contact, flange mounted, cabled"],
    ["30", "Plug, pin contact, right angle, cabled"],
    ["31", "Receptacle, socket, jam nut mounted, uncabled"],
    ["32", "Receptacle, socket, flange mounted, uncabled"],
    ["33", "Receptacle, socket, right angle, uncabled"],
    ["34", "Receptacle, socket, hermetic sealed, jam nut mounted, uncabled"],
  ], { slash: "26", repl: "-", shell: "0", dash: 101 },
  "NASA's parts list recommends only Series SMA for low earth orbit: N and TNC silver plating corrodes in atomic oxygen.",
  { aps: SRC.aps });

  COTS.m39012 = { lookup: lookup, tables: TABLES }; // for tests
})(typeof window !== "undefined" ? window : globalThis);
