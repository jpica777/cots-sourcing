/* Consumables: O-rings and backup rings, dowel and clevis pins, retaining rings, safety wire, solid rivets.
 * Size tables are in data/sheets.js; rivets, clevis pins and silicone O-rings are coded numbers. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  var READ = "2026-12-23";
  var RINGS = "O-rings & seals", PINS = "Pins", RET = "Retaining rings", WIRE = "Safety wire", RIVETS = "Rivets";
  var MAT = { key: "material", label: "Material / finish" }, LENGTH = { key: "length", label: "Length", order: V };
  function dash(x) { return parseInt(String(x).slice(1), 10); } // '-014 (0.489" ID)' -> 14
  function first(x) { return parseFloat(x); }                  // '0.070"' -> 0.07

  /* d: [sheet name, EverySpec path, what it shows, [McMaster-Carr page, what it shows]] */
  function add(id, category, name, short, title, d, note, std) {
    var sources = { sheet: { title: d[0], url: "https://everyspec.com/" + d[1] + "/", accessed: READ, shows: d[2] } };
    if (d[3]) sources.mcm = { title: "McMaster-Carr — " + name + " search results", url: "https://www.mcmaster.com/" + d[3][0] + "/", accessed: READ, shows: d[3][1] };
    COTS.standards.push(Object.assign({
      id: id, mode: "table", category: category, name: name, short: short, title: title, prefix: name,
      baseSources: Object.keys(sources), note: note, sources: Object.assign(sources, std.moreSources),
    }, std));
  }

  /* ---------- O-rings ---------- */
  /* from: the source of the sizes when it is not the standard's own sheet */
  function oring(kind, from) {
    return { pickers: [{ key: "width", from: from, label: "Cross section", order: first, detail: "Actual thickness. 0.070\" is sold as 1/16\", 0.103\" as 3/32\", 0.139\" as 1/8\", 0.210\" as 3/16\", 0.275\" as 1/4\"." }, { key: "size", label: "Dash size", order: dash, from: from }],
      extraColumns: [{ key: "fits", label: "Fits" }, MAT], defaults: { width: '0.103"', size: '-112 (0.487" ID)' },
      searchTags: function (r) { return ["d" + dash(r.attrs.size)]; },
      measure: function (r) { return { dia: parseFloat(/\(([\d.]+)/.exec(r.attrs.size)[1]), len: first(r.attrs.width) }; },
      summary: function (r) { return r ? kind + " " + r.attrs.size + ", " + r.attrs.width + " thick" : ""; } };
  }
  var MSPEC = "MIL-SPECS/MIL-SPECS-MIL-R/";
  var SHARED = { sizes: { title: "MIL-R-25988/1A (10 July 1975): dash sizes", url: "https://everyspec.com/" + MSPEC + "MIL-R-25988-1A_18943/", accessed: READ,
    shows: "Inside diameter and cross section of dash sizes 001 to 475. MIL-P-83461/1B prints the same numbers and MS28775E's limits center on them." } };
  add("ms28775", RINGS, "MS28775", "O-ring, hydraulic fluid", "O-ring, petroleum hydraulic fluid, 275 °F",
    ["MS28775E (23 March 1984)", "MS-Specs/MS2/MS28000-MS28999/MS28775E_10932", "Title: packing, preformed, hydraulic, +275 °F (\"O\" ring). Limits for every size, and which sizes are for dynamic or static use."],
    "For petroleum hydraulic fluid. Replaced by SAE AS28775; vendors still sell it under the MS number.", oring("Hydraulic O-ring"));
  add("m83461", RINGS, "M83461/1", "O-ring, hydraulic fluid, long life", "O-ring, petroleum hydraulic fluid, improved performance, 275 °F",
    ["MIL-P-83461/1B (8 May 1989)", "MIL-SPECS/MIL-SPECS-MIL-P/MIL-P-83461_1B_45027", "Part numbers M83461/1-001 to -475, their sizes, and which ones suit hydraulic glands.", ["m83461", "O-rings listed by dash size under MIL-P-83461, with actual inside and outside diameters. The rows give no full part number; the number shown is the dash size with the M83461/1 prefix."]],
    "For petroleum hydraulic fluid. Replaced by SAE AS83461/1; vendors still sell it under the M83461 number.", oring("Hydraulic O-ring (MIL-P-83461)"));
  add("ms29513", RINGS, "MS29513", "O-ring, fuel resistant", "O-ring, hydrocarbon fuel resistant",
    ["MS29513C (16 September 1966)", "MS-Specs/MS2/MS29000-MS29999/MS29513C_5875", "Title: packing, preformed, hydrocarbon fuel resistant, \"O\" ring. Ring sizes 001 to 475 (four gaps)."],
    "For hydrocarbon fuel. Replaced by SAE AS29513; vendors still sell it under the MS number.", oring("Fuel-resistant O-ring"));
  add("m83248-1", RINGS, "M83248/1", "O-ring, Viton, 75 durometer", "O-ring, fluorocarbon (Viton) rubber, 75 durometer",
    ["MIL-R-83248/1A Notice 5 (24 July 2008)", MSPEC + "MIL-R-83248_1A_NOTICE-5_46539", "Cancels the sheet. M83248/1-001 to -475 become SAE AS3209, and the boss gaskets -901 to -932 become SAE AS3208.", ["m83248", "O-rings listed by dash size under MIL-R-83248 in 75 durometer, with actual inside and outside diameters. The rows give no full part number; the number shown is the dash size with the M83248/1 prefix."]],
    "Cancelled in 2008 in favor of SAE AS3209; vendors still sell both numbers. We have not read the size table in MIL-R-83248/1 itself: the sizes shown are the shared dash sizes that the other O-ring sheets print, and McMaster-Carr's MIL-R-83248 rings match them.",
    Object.assign(oring("Viton O-ring, 75 durometer", "sizes"), { moreSources: SHARED, sheetRefs: ["sheet", "sizes"] }));
  add("m83248-2", RINGS, "M83248/2", "O-ring, Viton, 90 durometer", "O-ring, fluorocarbon (Viton) rubber, 90 durometer",
    ["MIL-R-83248/2", MSPEC + "MIL-R-83248_2_46542", "Fluorocarbon rubber, class 2, 90 hardness. Sizes are as in MIL-R-83248/1. Example: M83248/2-016."],
    "Replaced by SAE AMS7259; vendors still sell the M83248 number. The sizes shown are the shared dash sizes that the other O-ring sheets print.",
    Object.assign(oring("Viton O-ring, 90 durometer", "sizes"), { moreSources: SHARED, sheetRefs: ["sheet", "sizes"] }));
  add("m25988", RINGS, "M25988/1", "O-ring, fluorosilicone", "O-ring, fluorosilicone rubber, 70 durometer",
    ["MIL-R-25988/1A (10 July 1975)", MSPEC + "MIL-R-25988-1A_18943", "O-ring sizes -001 to -475, and tube fitting boss gaskets -901 to -932, in fluorosilicone rubber, class 1, grade 70.", ["m25988", "O-rings listed by dash size under MIL-R-25988 in 70 durometer, with actual inside and outside diameters. The rows give no full part number; the number shown is the dash size with the M25988/1 prefix."]],
    "Numbers from -901 up are boss gaskets for straight-thread tube fittings.", oring("Fluorosilicone O-ring"));

  function ringSize(n) { var a = COTS.orings.sizes[n]; return a ? COTS.orings.attrs(n).size.replace(/^\S+ /, "") + ", " + COTS.orings.attrs(n).width + " thick" : ""; }
  var CLASS = { A: ["1A", [4, 5, 6, 7, 8]], B: ["1B", [4, 5, 6, 7, 8]], C: ["2A", [2, 4, 5, 6, 7, 8]], D: ["2B", [2, 4, 5, 6, 7, 8]], E: ["3A", [3, 5, 6]], F: ["3B", [3, 5, 6, 7, 8]] }, SIL = [];
  Object.keys(CLASS).forEach(function (c) { CLASS[c][1].forEach(function (g) { SIL.push([c + g, "Silicone, class " + CLASS[c][0] + ", " + (g === 2 ? 25 : g * 10) + " durometer", "verified", ["sheet"]]); }); });
  add("aa55801", RINGS, "A-A-55801", "O-ring, silicone", "O-ring, silicone rubber",
    ["A-A-55801A (13 February 2012)", "COMML_ITEM_DESC/A-A-55000_A-A-55999/A-A-55801A_55598", "Part number AA55801-001A7: the dash size, a letter for the class and a digit for the hardness, with the hardness each class comes in."],
    "The commercial item description for silicone O-rings. Stores mostly sell silicone rings by dash size alone, so use the size and hardness when you search.", {
      mode: "code", prefix: "AA55801-", moreSources: SHARED, rewrite: function (s) { return s.replace(/^A-A-/, "AA"); },
      segments: [
        { key: "size", label: "Dash size", type: "number", width: 3, min: 1, max: 475, valid: function (n) { return !!COTS.orings.sizes[n]; }, describe: ringSize, detail: "Shared O-ring dash size", status: "verified", sources: ["sheet", "sizes"] },
        { key: "grade", label: "Class and hardness", type: "choice", options: COTS.opts(SIL) }],
      defaults: { size: 112, grade: "A7" },
      noListings: true, unlistedNote: "No store we checked sells silicone O-rings under this number. Search by dash size, silicone and hardness instead.",
      summary: function (s) { return "Silicone O-ring -" + ("00" + s.size).slice(-3) + " " + ringSize(s.size) + ", " + COTS.pn.option(this, "grade", s.grade).label.replace("Silicone, ", ""); },
      offers: function (give) {
        Object.keys(COTS.orings.sizes).forEach(function (n) { var a = COTS.orings.sizes[n]; give({ size: +n, grade: "A7" }, { material: "Silicone", dia: a[1] / 1000, len: a[0] / 1000, tags: ["d" + n] }); });
      },
    });
  add("ms28778", RINGS, "MS28778", "O-ring, tube fitting boss", "O-ring, straight-thread tube fitting boss",
    ["MS28778C (12 April 1984)", "MS-Specs/MS2/MS28000-MS28999/MS28778C_9342", "Title: packing, preformed, straight thread tube fitting boss. Dash -2 to -32 by tube size, with inside diameter and cross section."],
    "The dash number is the tube size in sixteenths of an inch, not an O-ring dash size. Replaces AN6290; itself replaced by SAE AS28778.", {
      pickers: [{ key: "tube", label: "Tube OD", order: V }], extraColumns: [{ key: "id", label: "Inside diameter" }, { key: "width", label: "Cross section" }, MAT], defaults: { tube: '1/2"' },
      searchTags: function (r) { return ["d" + r.pn.split("-")[1]]; }, measure: function (r) { return { dia: V(r.attrs.tube) }; },
      summary: function (r) { return r ? "Boss O-ring for " + r.attrs.tube + " tube, " + r.attrs.id + " ID, " + r.attrs.width + " thick" : ""; } });
  add("ms28774", RINGS, "MS28774", "Backup ring, PTFE", "Backup ring (packing retainer), single turn, PTFE",
    ["MS28774M (23 April 2009)", "MS-Specs/MS2/MS28000-MS28999/MS28774M_16839", "Title: retainer, packing backup, single turn, polytetrafluoroethylene. Dash numbers 004 to 460 with mandrel diameter, width and thickness."],
    "Use the same dash number as the O-ring it supports. The sheet is inactive for new design but the rings are widely stocked.", {
      pickers: [{ key: "width", label: "Width", order: first }, { key: "size", label: "Dash size", order: dash }], extraColumns: [{ key: "thickness", label: "Thickness" }, MAT],
      defaults: { width: '0.085" to 0.087"', size: '-112 (0.515" mandrel)' },
      searchTags: function (r) { return ["d" + dash(r.attrs.size)]; }, measure: function (r) { return { dia: parseFloat(/\(([\d.]+)/.exec(r.attrs.size)[1]) }; },
      summary: function (r) { return r ? "PTFE backup ring " + r.attrs.size + ", " + r.attrs.width + " wide" : ""; } });

  /* ---------- Dowel pins ---------- */
  function dowel(kind, extra) {
    return { pickers: [MAT, { key: "size", label: "Diameter", order: V }, LENGTH], extraColumns: [{ key: "diameter", label: "Ground diameter" }].concat(extra || []),
      defaults: { material: "416 Stainless Steel", size: '1/8"', length: '1/2"' },
      summary: function (r) { return r ? kind + ", " + r.attrs.size + " × " + r.attrs.length + ", " + r.attrs.material : ""; } };
  }
  add("ms16555", PINS, "MS16555", "Dowel pin, standard (+0.0002\")", "Dowel pin, hardened, 0.0002\" over nominal",
    ["MS16555C (19 August 1985)", "MS-Specs/MS1/MS16000-MS16999/MS16555C_NOTICE-2_26188", "Title: pin, straight, headless (dowel, hardened, .0002 over nominal diameter). Size table per material, read from the full sheet; the link opens its Notice 2.", ["ms-16555", "416 stainless dowel pins; each row's Mil. Spec. cell names the MS16555 number."]],
    "Ground 0.0002\" over the nominal diameter. Cancelled in 2000 in favor of NASM16555, which uses the same dash numbers.", dowel("Dowel pin"));
  add("ms16556", PINS, "MS16556", "Dowel pin, oversize (+0.001\")", "Dowel pin, hardened, 0.001\" over nominal",
    ["MS16556B with its Amendment 1 (20 October 1997)", "MS-Specs/MS1/MS16000-MS16999/MS16556B_29609", "Title: pin, straight, headless (dowel, hardened, .001 over nominal diameter). Size table per material and double shear strength."],
    "Ground 0.001\" over the nominal diameter, so it needs a larger hole than MS16555. Replaced by NASM16556, which uses the same dash numbers.", dowel("Oversize dowel pin", [{ key: "shear", label: "Double shear, min." }]));

  /* ---------- Clevis pins: size code, material letter, effective length in 1/32" ---------- */
  var CLEVIS = { 1: ['1/8"', 124, 70, 7, 67, 1740], 13: ['5/32"', 155, 70, 7, 67, 2740], 2: ['3/16"', 186, 76, 7, 95, 3960], 3: ['1/4"', 248, 76, 11, 97, 7090], 4: ['5/16"', 311, 106, 11, 97, 11200], 5: ['3/8"', 373, 106, 15, 127, 16160],
    6: ['7/16"', 436, 106, 15, 127, 22130], 7: ['1/2"', 497, 106, 15, 127, 28800], 8: ['9/16"', 560, 141, 15, 127, 36600], 9: ['5/8"', 622, 141, 15, 127, 45200], 10: ['3/4"', 747, 141, 15, 127, 65280], 11: ['7/8"', 871, 171, 19, 137, 88840], 12: ['1"', 996, 171, 19, 137, 116260] };
  var CSIZE = ["1", "13", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
  function d3(n) { return (n / 1000).toFixed(3) + '"'; }
  function th32(n) { return (n / 32).toFixed(3) + '"'; }
  add("ms20392", PINS, "MS20392", "Clevis pin", "Clevis pin, headed, drilled shank",
    ["MS20392F (14 February 1995)", "MS-Specs/MS2/MS20000-MS20999/MS20392F_7616", "Title: pin, straight, headed, drilled shank. Example MS20392-1C33. Shank diameter, cotter hole, lengths and shear strength for each size code, and the material letters.", ["ms-20392", "Cadmium-plated alloy steel clevis pins; each row's Mil. Spec. cell names the MS20392 number."]],
    "The length digits are the effective (grip) length under the head in thirty-seconds of an inch. Replaces AN392 to AN396 and AN400 to AN406.", {
      mode: "code", prefix: "MS20392-",
      segments: [
        { key: "size", label: "Diameter", type: "choice", options: COTS.opts(CSIZE.map(function (c) { var x = CLEVIS[c]; return [c, x[0], "verified", ["sheet"], "Shank " + d3(x[1]) + ", cotter hole " + d3(x[2]) + ", double shear " + x[5].toLocaleString("en-US") + " lb min."]; })) },
        { key: "material", label: "Material / finish", type: "choice", options: COTS.opts([["C", "Alloy steel, cadmium plated", "verified", ["sheet"]], ["S", "8740 alloy steel, cadmium plated", "verified", ["sheet"], "Higher strength."],
          ["R", "PH13-8Mo stainless steel, chrome plated", "verified", ["sheet"]], ["P", "PH13-8Mo stainless steel, passivated", "verified", ["sheet"]], ["A", "Titanium, aluminum coated with dry film", "verified", ["sheet"]], ["T", "Titanium, no finish", "verified", ["sheet"]]]) },
        { key: "length", label: "Effective length", type: "number", min: 7, max: 137, valid: function (n) { return n % 2 === 1; }, describe: function (n) { return th32(n) + " effective"; }, detail: "Grip under the head", status: "verified", sources: ["sheet"],
          decode: function (n, s) {
            var x = CLEVIS[s.size];
            return n >= x[3] && n <= x[4] ? { text: th32(n) + " effective (grip) length under the head.", status: "verified", sources: ["sheet"] }
              : { text: "Not in the sheet for a " + x[0] + " pin.", status: "absent", sources: ["sheet"], warn: "The sheet lists " + x[0] + " pins from -" + x[3] + " to -" + x[4] + " only, so this number is not a standard part." };
          } }],
      defaults: { size: "3", material: "C", length: 33 },
      summary: function (s) { return "Clevis pin, " + CLEVIS[s.size][0] + " × " + th32(s.length) + " effective length, " + COTS.pn.option(this, "material", s.material).label; },
      offers: function (give) {
        CSIZE.forEach(function (c) { ["C", "P", "R"].forEach(function (m) { for (var n = CLEVIS[c][3]; n <= CLEVIS[c][4]; n += 2) give({ size: c, material: m, length: n }, { material: { C: "Cadmium-Plated Alloy Steel", P: "Stainless Steel", R: "Stainless Steel" }[m], dia: V(CLEVIS[c][0]), len: n / 32 }); }); });
      },
    });

  /* ---------- Retaining rings ---------- */
  function retaining(kind, label, defaults) {
    return { pickers: [MAT, { key: "size", label: label, order: V }], extraColumns: [{ key: "groove", label: "Groove" }, { key: "thickness", label: "Thickness" }],
      defaults: Object.assign({ material: "Cadmium-Plated Carbon Steel", size: '1/2"' }, defaults),
      summary: function (r) { return r ? kind + ", " + r.attrs.size + (/bore/i.test(label) ? " bore, " : " shaft, ") + r.attrs.material : ""; } };
  }
  var NODASH = "Ring size, groove, thickness and material. The rows name the standard without a dash number; the dash shown is the sheet's for that size and finish.";
  var SERIES = " The first digit of the dash number is the finish (1 cadmium, 2 zinc, 3 phosphate, 4 stainless, 5 beryllium copper); the rest is the size.";
  add("ms16624", RET, "MS16624", "Retaining ring, external", "Retaining ring, external, tapered section",
    ["MS16624D with Amendment 2", "MS-Specs/MS1/MS16000-MS16999/MS16624D_AMENDMENT-2_55732", "Title: ring, retaining, external, basic (tapered section type). Shaft size, groove, thickness and dash number for each finish.", ["ms-16624", NODASH]],
    "Snaps into a groove on a shaft." + SERIES, retaining("External retaining ring", "Shaft diameter"));
  add("ms16625", RET, "MS16625", "Retaining ring, internal", "Retaining ring, internal, tapered section",
    ["MS16625C (13 August 1968), reinstated by Notice 2 (24 February 2003)", "MS-Specs/MS1/MS16000-MS16999/MS16625C_10951", "Title: ring, retaining, internal, basic (tapered section type). Housing size, groove, thickness and dash number for each finish.", ["ms-16625", NODASH]],
    "Snaps into a groove in a bore." + SERIES, retaining("Internal retaining ring", "Bore diameter"));
  add("ms16633", RET, "MS16633", "E-ring", "Retaining ring, external, E-ring",
    ["MS16633D (1 May 2012)", "MS-Specs/MS1/MS16000-MS16999/MS16633D_48841", "Title: ring, retaining, external, E-ring (reduced section type). Shaft size, groove, thickness and dash number for each finish."],
    "Pushes on from the side of the shaft." + SERIES, retaining("E-ring", "Shaft diameter"));
  add("ms16632", RET, "MS16632", "Retaining ring, crescent", "Retaining ring, external, crescent",
    ["MS16632B (30 April 1990)", "MS-Specs/MS1/MS16000-MS16999/MS16632B_10976", "Title: ring, retaining, external, crescent (reduced section type). Shaft size, groove, thickness and dash number for each finish."],
    "Pushes on from the side of the shaft, with a low profile." + SERIES, retaining("Crescent retaining ring", "Shaft diameter"));

  /* ---------- Safety wire ---------- */
  add("ms20995", WIRE, "MS20995", "Safety wire (lockwire)", "Safety wire (lockwire)",
    ["MS20995E (17 September 1974)", "MS-Specs/MS2/MS20000-MS20999/MS20995E_6657", "Title: wire, safety or lock. Material letters, wire diameters and spool weights. Examples MS20995CY20 and MS20995AB32.", ["ms-20995", "304 stainless wire whose Mil. Spec. cell names MS20995, by diameter and spool weight. The rows give no letters or digits; the number shown is the sheet's for that diameter in stainless."]],
    "The letters give the material and the digits the diameter in thousandths of an inch. Replaced by NASM20995, but still sold under the MS number. Sold by the spool, so check the weight.", {
      pickers: [MAT, { key: "size", label: "Diameter", order: V }], defaults: { material: "Stainless Steel (302/304)", size: '0.032"' },
      summary: function (r) { return r ? "Safety wire, " + r.attrs.size + ", " + r.attrs.material : ""; } });

  /* ---------- Solid rivets: material, diameter in 1/32", length in 1/16", finish letter, -5 for another 1/32" ----------
   * lengths: the sheet's list per diameter; others are allowed by the same code */
  function list(from, to, more) { var o = []; for (var i = from; i <= to; i++) o.push(i); return o.concat(more || []); }
  var LONG = [12, 14, 16, 18, 20, 22, 24, 28, 32, 40, 48];
  var HEADS = {
    ms20426: { head: { 2: 114, 3: 179, 4: 225, 5: 286, 6: 353, 7: 415, 8: 476, 10: 564, 12: 694 },
      len: { 2: list(2, 10), 3: list(2, 10, [12, 14, 16, 20]), 4: list(3, 10, [12, 13, 14, 16, 18, 20, 22, 24, 28]), 5: list(4, 10, [12, 14, 16, 18, 20, 22, 24, 28, 32]), 6: list(5, 10, [15].concat(LONG)), 7: list(6, 10, LONG), 8: list(6, 10, LONG), 10: list(7, 10, LONG), 12: list(8, 10, LONG) } },
    ms20470: { head: { 2: 125, 3: 187, 4: 250, 5: 312, 6: 375, 7: 437, 8: 500, 10: 625, 12: 750 },
      len: { 2: list(3, 10, [12, 14, 16, 18, 20]), 3: list(3, 10, [12, 14, 16, 18, 20, 22]), 4: list(3, 10, [12, 14, 16, 18, 20, 22, 24]), 5: list(4, 10, [12, 14, 16, 18, 20, 22, 24, 28]), 6: list(4, 10, LONG), 7: list(6, 10, LONG.concat(56)), 8: list(6, 10, LONG.concat(56)),
        10: list(8, 10, LONG.concat(56, 64)), 12: list(10, 10, LONG.concat(56, 64)) } },
  };
  var RDIA = { 2: '1/16"', 3: '3/32"', 4: '1/8"', 5: '5/32"', 6: '3/16"', 7: '7/32"', 8: '1/4"', 10: '5/16"', 12: '3/8"' }, RD = [2, 3, 4, 5, 6, 7, 8, 10, 12];
  var OLDR = "The sheet marks this alloy inactive for new design.";
  function rivet(id, headName, measured) {
    var t = HEADS[id];
    return {
      mode: "code", altSeparators: true,
      segments: [
        { key: "material", label: "Alloy", type: "choice", options: COTS.opts([["AD", "2117-T4 aluminum", "verified", ["sheet"]], ["A", "1100-F aluminum", "verified", ["sheet"]], ["B", "5056-H32 aluminum", "verified", ["sheet"]], ["E", "7050-T73 aluminum", "verified", ["sheet"]],
          ["D", "2017-T4 aluminum", "verified", ["sheet"], OLDR], ["DD", "2024-T4 aluminum", "verified", ["sheet"], OLDR], ["J", "2219-T62 aluminum", "verified", ["sheet"]], ["K", "2219-T81 aluminum", "verified", ["sheet"], OLDR], ["T", "45Cb titanium", "verified", ["sheet"]]]) },
        { key: "diameter", label: "Diameter", type: "choice", options: COTS.opts(RD.map(function (d) { return [String(d), RDIA[d], "verified", ["sheet"], "Head diameter " + d3(t.head[d]) + "."]; })) },
        { key: "sep", label: "Separator", type: "choice", options: COTS.opts([["-", "separator", "verified", ["sheet"]]]) },
        { key: "length", label: "Length", type: "number", min: 2, max: 64,
          // -25, -35, -45 and -55 would read the same as -2-5 to -5-5 without dashes; the sheets tabulate none of them
          valid: function (n) { return [25, 35, 45, 55].indexOf(n) < 0; }, describe: function (n) { return COTS.pn.sixteenths(n); }, detail: measured, status: "verified", sources: ["sheet"],
          decode: function (n, s) {
            var ok = t.len[s.diameter].indexOf(n) >= 0;
            return { text: COTS.pn.sixteenths(n) + (s.half ? ' plus 1/32"' : "") + " long, measured " + measured + ".", status: "verified", sources: ["sheet"],
              warn: ok ? "" : "The sheet does not tabulate this length for a " + RDIA[s.diameter] + " rivet, but allows it with the same code." };
          } },
        { key: "finish", label: "Finish", type: "choice", options: COTS.opts([["", "standard finish", "verified", ["sheet"], "On aluminum, a gold or yellow chemical film."], ["A", "clear anodize", "verified", ["sheet"]], ["D", "dichromate-sealed anodize", "verified", ["sheet"]], ["N", "anodize, class 2", "verified", ["sheet"]], ["S", "clear chemical film", "verified", ["sheet"]], ["F", "any finish", "verified", ["sheet"]]]) },
        { key: "half", label: "Extra 1/32\" length", type: "choice", options: COTS.opts([["", "no", "verified", ["sheet"]], ["-5", "yes, adds 1/32\"", "verified", ["sheet"]]]) }],
      defaults: { material: "AD", diameter: "4", sep: "-", length: 6, finish: "", half: "" },
      summary: function (s) { return headName + ", " + RDIA[s.diameter] + " × " + COTS.pn.sixteenths(s.length) + (s.half ? ' + 1/32"' : "") + ", " + COTS.pn.option(this, "material", s.material).label; },
      offers: function (give) {
        ["AD", "A", "B", "E", "DD", "D", "T"].forEach(function (m) { RD.forEach(function (d) { t.len[d].forEach(function (n) {
          give({ material: m, diameter: String(d), sep: "-", length: n, finish: "", half: "" }, { material: m === "T" ? "Titanium" : "Aluminum", dia: d / 32, len: n / 16, tags: ["alloy " + { AD: 2117, A: 1100, B: 5056, E: 7050, DD: 2024, D: 2017, T: "" }[m]] });
        }); }); });
      },
    };
  }
  add("ms20470", RIVETS, "MS20470", "Solid rivet, universal head", "Solid rivet, universal head, aluminum and titanium",
    ["MS20470H (14 September 1993)", "MS-Specs/MS2/MS20000-MS20999/MS20470H_8074", "Title: rivet, solid, universal head, aluminum alloy and titanium columbium alloy. Example MS20470AD4-12A-5. Alloy letters, diameters, lengths and finish letters.", ["ms-20470", "2117 aluminum rivets; each row's Mil. Spec. cell names the MS20470 number."]],
    "Same dash numbers as AN470. MS20470AD4-6 is 2117 alloy, 4/32\" diameter, 6/16\" long. Usually sold by weight.", rivet("ms20470", "Universal head rivet", "under the head"));
  add("ms20426", RIVETS, "MS20426", "Solid rivet, 100° flush head", "Solid rivet, 100° countersunk head, aluminum and titanium",
    ["MS20426L (14 September 1993)", "MS-Specs/MS2/MS20000-MS20999/MS20426L_22196", "Title: rivet, solid, countersunk 100°, precision head, aluminum and titanium columbium alloy. Alloy letters, diameters, lengths and finish letters.", ["ms-20426", "2117 aluminum rivets; each row's Mil. Spec. cell names the MS20426 number."]],
    "Same dash numbers as AN426. MS20426AD4-6 is 2117 alloy, 4/32\" diameter, 6/16\" long. Usually sold by weight.", rivet("ms20426", "100° countersunk rivet", "overall, including the head"));
})(typeof window !== "undefined" ? window : globalThis);
