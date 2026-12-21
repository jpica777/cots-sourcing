/* M39012 — RF coaxial connectors, Series SMA (MIL-DTL/MIL-PRF-39012 slash sheets).
 *
 * Part number = "M39012/" + slash sheet + replaceability + shell + dash digits
 *   M39012/55-3006 -> /55 plug, pin contact, cable mount; field replaceable;
 *                     3xxx = corrosion resistant steel shell, passivated; 006 per the /55 table
 *
 * Slash sheet, replaceability and shell come from NASA's Parts Selection List
 * pages for MIL-DTL-39012. The last three digits select cable and style from
 * each slash sheet's own dash-number table, which is not reproduced here.
 */
(function (root) {
  var COTS = root.COTS, O = COTS.opts, D = "2026-12-21";
  var NEPP = "https://nepp.nasa.gov/npsl../Connectors/m39012/";

  // [slash, configuration as NEPP states it, application from the part-number page]
  var SLASH = [
    ["55", "Plug, pin contact, cable mount", "Flexible cable"],
    ["56", "Plug, pin contact, right angle cable mount", "Flexible cable"],
    ["57", "Receptacle, socket contact, cable mount", "Flexible cable"],
    ["58", "Receptacle, socket contact, 4 hole flange mount", "Flexible cable, box or panel mount"],
    ["59", "Receptacle, socket contact, D-hole jam nut mount", "Flexible cable, box or panel mount"],
    ["60", "Receptacle, socket contact, solder cup, 4-hole or 2-hole rear flange mount", "Flexible cable, box or panel mount"],
    ["61", "Receptacle, socket contact, solder cup, rear or front D-hole jam nut mount", "Flexible cable, box or panel mount"],
    ["62", "Receptacle, socket contact, hermetic seal, solder lug, rear or front D-hole jam nut mount", "Flexible cable, box or panel mount"],
    ["79", "Plug, pin contact, cable mount, semirigid cable", "Semi-rigid cable"],
    ["80", "Plug, pin contact, right angle cable mount, semirigid cable", "Semi-rigid cable"],
    ["81", "Receptacle, socket contact, cable mount, semirigid cable", "Semi-rigid cable"],
    ["82", "Receptacle, socket contact, 4-hole or 2-hole flange mount, semirigid cable", "Semi-rigid cable"],
    ["83", "Receptacle, socket contact, rear D-hole jam nut mount, semirigid cable", "Semi-rigid cable"],
    ["93", "Receptacle, socket contact, PC board mount", "Printed circuit"],
    ["94", "Receptacle, socket contact, PC board mount, right angle", "Printed circuit"],
  ];

  COTS.standards.push({
    id: "m39012-sma", family: "connectors", mode: "code", category: "RF connectors", name: "M39012 (SMA)",
    short: "SMA coaxial connector, 50 ohm, QPL part number",
    title: "RF coaxial connector, Series SMA, 50 ohms (MIL-PRF-39012 slash sheets /55–/94)", prefix: "M39012/",
    baseSources: ["pn"],
    note: "NASA's parts list notes: only Series SMA is recommended for satellites in low earth orbit (N and TNC silver plating corrodes in atomic oxygen); " +
      "temperature range is -65 to +165 °C for flexible and semirigid connectors and -65 to +105 °C for PC mounted ones; safety wire is recommended on mated pairs.",
    noListings: true, // no source we could read lists M39012 dash numbers
    unlistedNote: "No source we could read lists dash numbers, so we cannot say whether this exact number exists. Check the slash sheet's dash-number table or the vendor links below.",
    sources: {
      pn: { title: "NASA NEPP — MIL-DTL-39012 part number/ordering explanation", url: NEPP + "39012pn.htm", accessed: D,
        shows: "'SMA Series Coaxial, 50 Ohms'. Example M39012/55-3006: M39012 = military specification number, /55 = detail specification, '-' = replaceability, 3006 = dash number. '-' = field replaceable (standard), B = non-field replaceable (not preferred). 3XXX = corrosion resistant steel shell, passivated finish; 4XXX = beryllium copper shell, gold finish. Detail spec table with gender and application." },
      sty: { title: "NASA NEPP — MIL-DTL-39012 styles (detail specifications)", url: NEPP + "39012sty.htm", accessed: D,
        shows: "Configuration of each detail specification /55–/62, /79–/83, /93 and /94, e.g. '/55 Plug, Pin Contact, Cable Mount', '/93 Receptacle, Socket Contact, PC Board Mount'." },
      aps: { title: "NASA NEPP — MIL-DTL-39012 application notes", url: NEPP + "39012aps.htm", accessed: D,
        shows: "Outgassing of silicone O-rings; temperature ranges; safety wire; B (non-field replaceable) parts need special tooling, are not preferred and most are inactive for new design; only Series SMA recommended for low earth orbit." },
    },
    segments: [
      { key: "slash", label: "Detail specification (slash sheet)", type: "choice",
        options: O(SLASH.map(function (s) { return [s[0], s[1], "verified", ["sty", "pn"], "Application: " + s[2] + "."]; })) },
      { key: "repl", label: "Replaceability", type: "choice", options: O([
        ["-", "Field replaceable (standard)", "verified", ["pn"]],
        ["B", "Non-field replaceable (not preferred)", "verified", ["pn", "aps"], "Needs special tooling to assemble; most are inactive for new design."],
      ]) },
      { key: "shell", label: "Shell", type: "choice", options: O([
        ["3", "Corrosion resistant steel shell, passivated finish", "verified", ["pn"], "First digit of the dash number (3XXX)."],
        ["4", "Beryllium copper shell, gold finish", "verified", ["pn"], "First digit of the dash number (4XXX)."],
      ]) },
      { key: "dash", label: "Dash digits (cable and style)", type: "number", width: 3, min: 0, max: 999, input: "text", status: "seen", sources: ["pn"],
        describe: function (n) { return "Dash digits " + COTS.pn.numText({ width: 3 }, n); },
        detail: "Selects the cable and contact style from the slash sheet's dash-number table. That table is not reproduced here and no source we could read decodes it." },
    ],
    defaults: { slash: "55", repl: "-", shell: "3", dash: 6 },
    summary: function (sel) {
      var s = SLASH.filter(function (x) { return x[0] === sel.slash; })[0];
      var lc = function (t) { return t.charAt(0).toLowerCase() + t.slice(1); };
      return s ? "SMA " + lc(s[1]) + " (" + lc(s[2]) + "), " + (sel.shell === "4" ? "gold-plated beryllium copper" : "passivated corrosion resistant steel") + " shell" : "";
    },
  });
})(typeof window !== "undefined" ? window : globalThis);
