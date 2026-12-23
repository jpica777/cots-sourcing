/* Common hardware: plain and lock nuts, set screws, flat head and cap screws, washers, pins.
 * Dash numbers are size tables, transcribed from the spec sheets in data/sheets.js. */
(function (root) {
  var COTS = root.COTS, V = function (x) { return COTS.pn.sizeValue(x); };
  var READ = "2026-12-23";
  var FROM = "Sizes come from the spec sheet; the ones McMaster-Carr lists show a catalog number, the rest say so.";
  var MAT = { key: "material", label: "Material / finish" }, THREAD = { key: "thread", label: "Thread size", order: V }, LENGTH = { key: "length", label: "Length", order: V };

  /* The size table, materials and part-number codes were read from the page images. */
  function sheet(name, path, title) {
    return { title: name, url: "https://everyspec.com/MS-Specs/" + path + "/", accessed: READ, shows: "Title: " + title + ". Every dash number's size, the materials and finishes, and the letters after the dash." };
  }
  function add(id, category, short, title, d, o) {
    var name = id.toUpperCase();
    COTS.standards.push(Object.assign({
      id: id, mode: "table", category: category, name: name, short: short, title: title, prefix: name, baseSources: ["sheet", "mcm"],
      note: FROM + (o.more ? " " + o.more : ""),
      sources: {
        sheet: sheet(d[0], d[1], d[2]),
        mcm: { title: "McMaster-Carr — " + name + " search results", url: "https://www.mcmaster.com/ms-" + (o.page || name.slice(2)) + "/", accessed: READ,
          shows: "Each row's Mil. Spec. cell names the " + name + " number, under a material heading. " + (o.shows || "") },
      },
    }, o.std));
  }
  function screw(kind, defaults) {
    return { pickers: [MAT, THREAD, LENGTH], defaults: defaults,
      summary: function (r) { return r ? kind + ", " + r.attrs.thread + " × " + r.attrs.length + ", " + r.attrs.material : ""; } };
  }
  function nut(kind, defaults) {
    return { pickers: [MAT, THREAD], extraColumns: [{ key: "width", label: "Width" }, { key: "height", label: "Height" }], defaults: defaults,
      summary: function (r) { return r ? kind + ", " + r.attrs.thread + ", " + r.attrs.material : ""; } };
  }
  /* The dash number fixes the grade, so grade is picked first. */
  function gradeNut(defaults) {
    var s = nut("Plain hex nut", defaults);
    s.pickers = [{ key: "grade", label: "Grade" }, MAT, THREAD];
    s.searchTags = function (r) { return [r.attrs.grade.replace("SAE ", "").toLowerCase()]; };
    s.summary = function (r) { return r ? "Plain hex nut, " + r.attrs.thread + ", " + r.attrs.grade + ", " + r.attrs.material : ""; };
    return s;
  }
  function washer(kind, defaults, sizeFrom) {
    return { pickers: [MAT, { key: "size", label: "Screw size", order: V, from: sizeFrom }, { key: "od", label: "OD", order: V }, { key: "thickness", label: "Thickness", order: V }, { key: "id", label: "ID", order: V }], defaults: defaults,
      summary: function (r) { return r ? kind + " for " + (/hole$/.test(r.attrs.size) ? "a " + r.attrs.size : r.attrs.size + " screws") + ", " + r.attrs.od + " OD, " + r.attrs.thickness + " thick, " + r.attrs.material : ""; } };
  }
  var WASHERS = "Washers", NUTS = "Nuts", SCREWS = "Screws & bolts";
  var CRES = "18-8 Stainless Steel", CAD = "Cadmium-Plated Alloy Steel";

  add("ms35649", NUTS, "Hex nut, machine screw sizes, coarse", "Plain hex nut, machine screw sizes (coarse thread)",
    ["MS35649H (12 February 1988)", "MS3/MS35000-MS35999/MS35649H_6857", "nut, plain, hexagon, machine screw, UNC-2B"],
    { std: nut("Plain hex nut", { material: CRES, thread: "8-32" }) });
  add("ms35650", NUTS, "Hex nut, machine screw sizes, fine", "Plain hex nut, machine screw sizes (fine thread)",
    ["MS35650G (7 October 1985), with the size table from Amendment 1 (21 July 2000)", "MS3/MS35000-MS35999/MS35650G_6858", "nut, plain, hexagon, machine screw, UNF-2B"],
    { std: nut("Plain hex nut", { material: CRES, thread: "10-32" }) });
  add("ms51967", NUTS, "Hex nut, plated steel, coarse", "Plain hex nut, plated carbon steel (coarse thread)",
    ["MS51967D (30 March 1970)", "MS5/MS51967D_19828", "nut, plain, hexagon, carbon steel, cadmium plated, UNC-2B"],
    { std: gradeNut({ grade: "SAE Grade 5", thread: '1/4"-20' }), more: "The sheet makes every one cadmium plated, but McMaster-Carr lists some Grade 8 numbers in black oxide too. State the finish when ordering." });
  add("ms51968", NUTS, "Hex nut, plated steel, fine", "Plain hex nut, plated carbon steel (fine thread)",
    ["MS51968C (30 March 1970)", "MS5/MS51968C_14594", "nut, plain, hexagon, carbon steel, cadmium plated, UNF-2B"],
    { std: gradeNut({ grade: "SAE Grade 5", thread: '1/4"-28' }), more: "The sheet makes every one cadmium plated, but McMaster-Carr lists some Grade 8 numbers in black oxide too. State the finish when ordering." });
  add("ms21083", NUTS, "Thin lock nut, nylon insert", "Self-locking hex nut, nonmetallic insert, low height",
    ["MS21083H (28 September 1993)", "MS2/MS21000-MS21999/MS21083H_7931", "nut, self-locking, hexagon, nonmetallic insert, low height, 250 °F"],
    { std: nut("Thin nylon-insert lock nut", { material: CRES, thread: "10-32" }) });

  add("ms21045", NUTS, "Lock nut, all-metal, regular height", "Self-locking hex nut, all-metal, regular height",
    ["MS21045L (5 November 1994)", "MS2/MS21000-MS21999/MS21045L_6838", "nut, self-locking, hexagon, regular height, 450 °F, 125 ksi Ftu"],
    { std: nut("All-metal lock nut", { material: "Cadmium-Plated Steel", thread: "10-32" }) });

  add("ms51021", SCREWS, "Set screw, cup point, stainless, coarse", "Set screw, hex socket, cup point, stainless steel (coarse thread)",
    ["MS51021C (29 December 1972)", "MS5/MS51021C_7342", "setscrew, hexagon socket, cup point, corrosion resisting steel, passivated, UNC"],
    { std: screw("Cup point set screw", { material: CRES, thread: '1/4"-20', length: '1/2"' }) });
  add("ms51023", SCREWS, "Set screw, cup point, stainless, fine", "Set screw, hex socket, cup point, stainless steel (fine thread)",
    ["MS51023C (29 December 1972)", "MS5/MS51023C_7343", "setscrew, hexagon socket, cup point, corrosion-resisting steel, passivated, UNF-3A, plain and self-locking"],
    { std: screw("Cup point set screw", { material: CRES, thread: "10-32", length: '1/4"' }) });
  add("ms51963", SCREWS, "Set screw, cup point, alloy steel, coarse", "Set screw, hex socket, cup point, cadmium-plated alloy steel (coarse thread)",
    ["MS51963C (29 December 1972)", "MS5/MS51963C_19819", "setscrew, hexagon socket, cup point, alloy steel, cadmium plated, UNC-3A, plain and self-locking"],
    { std: screw("Cup point set screw", { material: CAD, thread: '1/4"-20', length: '1/2"' }) });
  add("ms51964", SCREWS, "Set screw, cup point, alloy steel, fine", "Set screw, hex socket, cup point, cadmium-plated alloy steel (fine thread)",
    ["MS51964E (15 September 1988)", "MS5/MS51964E_19821", "setscrew, hexagon socket, cup point, alloy steel, cadmium plated, UNF-3A, plain and self-locking"],
    { std: screw("Cup point set screw", { material: CAD, thread: "10-32", length: '1/4"' }), page: "51965" });
  add("ms24667", SCREWS, "Flat head socket screw, 82°, alloy steel", "Socket cap screw, 82° flat countersunk head, alloy steel (coarse thread)",
    ["MS24667D (30 April 1994)", "MS2/MS24000-MS24999/MS24667D_16186", "screw, cap, socket head, flat countersunk, 82 deg., alloy steel, UNC-3A"],
    { std: screw("82° flat head socket screw", { material: CAD, thread: '1/4"-20', length: '3/4"' }) });
  add("ms24671", SCREWS, "Flat head socket screw, 82°, stainless", "Socket cap screw, 82° flat countersunk head, stainless steel (coarse thread)",
    ["MS24671C (20 February 1974) and its Amendment 1", "MS2/MS24000-MS24999/MS24671C_38195", "screw, cap, socket head, flat countersunk, 82 deg., corrosion resisting steel, UNC-3A"],
    { std: screw("82° flat head socket screw", { material: CRES, thread: '1/4"-20', length: '3/4"' }) });
  add("ms51959", SCREWS, "Flat head machine screw, 82°, stainless", "Machine screw, 82° flat countersunk head, Phillips, stainless steel",
    ["MS51959D (25 April 1997)", "MS5/MS51959D_6161", "screw, machine, flat countersunk head, 82 deg., cross-recessed, corrosion resistant steel"],
    { std: screw("82° flat head Phillips machine screw", { material: CRES, thread: "8-32", length: '1/2"' }) });
  add("ms16997", SCREWS, "Socket head cap screw, plated alloy, coarse", "Socket head cap screw, cadmium-plated alloy steel (coarse thread)",
    ["MS16997D (31 December 1976)", "MS1/MS16000-MS16999/MS16997D_6765", "screw, cap, socket head, and self-locking, alloy steel, cadmium plated"],
    { std: screw("Socket head cap screw", { material: CAD, thread: '1/4"-20', length: '3/4"' }), more: "McMaster-Carr prints the matching NAS1352 number on the same rows." });
  add("ms16998", SCREWS, "Socket head cap screw, plated alloy, fine", "Socket head cap screw, cadmium-plated alloy steel (fine thread)",
    ["MS16998E (31 December 1976)", "MS1/MS16000-MS16999/MS16998E_6766", "screw, cap, socket head, and self-locking, alloy steel, cadmium plated"],
    { std: screw("Socket head cap screw", { material: CAD, thread: "10-32", length: '1/2"' }), more: "McMaster-Carr prints the matching NAS1351 number on the same rows." });
  add("ms35307", SCREWS, "Hex cap screw, stainless, coarse", "Hex head cap screw, stainless steel (coarse thread)",
    ["MS35307E (25 April 1997)", "MS3/MS35000-MS35999/MS35307E_6776", "screw, cap, hexagon head (finished hexagon bolt), steel, corrosion resisting, passivated"],
    { std: screw("Hex head cap screw", { material: CRES, thread: '1/4"-20', length: '1"' }) });
  add("ms35308", SCREWS, "Hex cap screw, stainless, fine", "Hex head cap screw, stainless steel (fine thread)",
    ["MS35308E and its Amendment 1 (26 June 1996)", "MS3/MS35000-MS35999/MS35308E_50957", "screw, cap, hexagon head (finished bolt), steel, corrosion resisting"],
    { std: screw("Hex head cap screw", { material: CRES, thread: '1/4"-28', length: '1"' }) });
  add("ms90726", SCREWS, "Hex cap screw, Grade 5, fine", "Hex head cap screw, plated steel, Grade 5 (fine thread)",
    ["MS90726B (1 May 1969) and its amendments of 6 November 1992 and 18 August 1998", "MS9/MS90000-MS99999/MS90726B_18490", "screw, cap, hexagon head (finished hexagon bolt), steel, grade 5"],
    { std: screw("Grade 5 hex head cap screw", { thread: '1/4"-28', length: '1"' }) });
  add("ms90728", SCREWS, "Hex cap screw, Grade 8, coarse", "Hex head cap screw, zinc-coated alloy steel, Grade 8 (coarse thread)",
    ["MS90728G (4 November 1988)", "MS9/MS90000-MS99999/MS90728G_18498", "screw, cap, hexagon head (finished hexagon bolt), alloy steel, grade 8, zinc coated, plain and self-locking"],
    { std: screw("Grade 8 hex head cap screw", { thread: '1/4"-20', length: '1"' }), more: "McMaster-Carr prints seven 7/16\"-14 numbers one length too short, so those follow the sheet and carry no McMaster-Carr link." });
  add("ms35190", SCREWS, "Flat head machine screw, 82°, plated steel", "Machine screw, 82° flat countersunk head, Phillips, plated carbon steel",
    ["MS35190F (28 July 1976)", "MS3/MS35000-MS35999/MS35190F_7035", "screw, machine, 82 degree flat countersunk head, cross-recessed, carbon steel, cadmium plated"],
    { std: screw("82° flat head Phillips machine screw", { material: "Cadmium-Plated Steel", thread: "8-32", length: '1/2"' }) });

  add("ms15795", WASHERS, "Flat washer, general purpose", "Flat washer, round, general purpose",
    ["MS15795G (10 July 1986)", "MS1/MS15000-MS15999/MS15795G_5426", "washer, flat, metal, round, general purpose"],
    { std: washer("Flat washer", { material: CRES, size: "No. 10" }, "mcm"), more: "The sheet gives the hole size, not a screw size: the screw size shown is McMaster-Carr's for that hole, or just the hole where it gives none or more than one. Check the ID." });
  add("ms27183", WASHERS, "Flat washer, plated steel", "Flat washer, round, plated steel, general purpose",
    ["MS27183J (11 March 1996)", "MS2/MS27000-MS27999/MS27183J_5659", "washer, flat (round, steel, cadmium plated), general purpose"],
    { std: washer("Flat washer", { size: '1/4"' }, "mcm"), more: "The sheet gives the hole size, not a screw size: the screw size shown is McMaster-Carr's for that hole, or just the hole where it gives none or more than one. Check the ID." });
  add("ms35333", WASHERS, "Lock washer, internal tooth", "Lock washer, flat, internal tooth",
    ["MS35333K (13 December 1993)", "MS3/MS35000-MS35999/MS35333K_6843", "washer, lock, flat, internal tooth"],
    { std: washer("Internal tooth lock washer", { size: "No. 10" }) });
  add("ms35335", WASHERS, "Lock washer, external tooth", "Lock washer, flat, external tooth",
    ["MS35335G (2 February 2004)", "MS3/MS35000-MS35999/MS35335G_5305", "washer, lock, flat, external tooth"],
    { std: washer("External tooth lock washer", { size: "No. 10" }) });

  add("ms16562", "Pins", "Spring pin, slotted", "Spring pin, tubular, slotted",
    ["MS16562C (14 March 1986)", "MS1/MS16000-MS16999/MS16562C_7588", "pin, spring, tubular, slotted"],
    { std: { pickers: [MAT, { key: "size", label: "Diameter", order: V }, LENGTH], extraColumns: [{ key: "range", label: "Recommended hole" }],
      defaults: { size: '1/8"', length: '3/4"' },
      summary: function (r) { return r ? "Slotted spring pin, " + r.attrs.size + " × " + r.attrs.length + ", " + r.attrs.material : ""; } } });
})(typeof window !== "undefined" ? window : globalThis);
