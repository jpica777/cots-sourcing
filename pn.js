/* Part-number logic. No DOM here, so it runs in the browser and under node.
 *
 * Two kinds of standard:
 *   mode "code"  — the part number is built from coded segments (NAS1352N3-8).
 *                  Any valid combination can be built, listed or not.
 *   mode "table" — dash numbers are table lookups (MS24693C274). Only rows
 *                  that a source lists, or the spec sheet defines, can be picked.
 * Both use COTS.listings[std.id]: rows a source lists, with vendor numbers.
 */
(function (root) {
  var COTS = (root.COTS = root.COTS || {});

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function norm(s) { return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); }

  /* ---------- code mode ---------- */
  /* A number segment with width (M39012 dash digits) is zero-padded: 6 -> "006". */
  function numText(seg, n) {
    var t = String(n);
    while (seg.width && t.length < seg.width) t = "0" + t;
    return t;
  }

  function build(std, sel) {
    return std.prefix + std.segments.map(function (seg) {
      return seg.type === "number" ? numText(seg, sel[seg.key]) : sel[seg.key];
    }).join("");
  }

  function regexFor(std) {
    var parts = std.segments.map(function (seg) {
      if (seg.type === "number") return seg.width ? "(\\d{" + seg.width + "})" : "(\\d{1,3})";
      var codes = seg.options.map(function (o) { return o.code; });
      codes.sort(function (a, b) { return b.length - a.length; }); // longest first; "" last
      return "(" + codes.map(esc).join("|") + ")";
    });
    return new RegExp("^" + esc(std.prefix) + parts.join("") + "$");
  }

  function parseCode(std, s) {
    var m = regexFor(std).exec(s);
    if (!m && std.altSeparators) {
      // Accept vendor spellings with an extra dash after the base (MS21044-N3).
      m = regexFor(std).exec(s.replace(new RegExp("^" + esc(std.prefix) + "-(?=[A-Z])"), std.prefix));
    }
    if (!m) return { error: "Could not read " + s + " as " + std.name + ". Check the codes below." };
    var sel = {};
    for (var i = 0; i < std.segments.length; i++) {
      var seg = std.segments[i], v = m[i + 1];
      if (seg.type === "number") {
        var n = parseInt(v, 10);
        if (n < seg.min || n > seg.max) return { error: seg.label + " dash " + n + " is outside " + seg.min + "–" + seg.max + "." };
        if (seg.valid && !seg.valid(n)) return { error: seg.label + " dash " + n + " is not a valid " + std.name + " length code." };
        sel[seg.key] = n;
      } else sel[seg.key] = v;
    }
    return { sel: sel, pn: build(std, sel) };
  }

  /* ---------- table mode ---------- */
  /* Rows a vendor lists, then rows only the spec sheet defines (data/sheets.js). */
  var allRows = {};
  function rowsFor(std) {
    var id = std.id;
    if (!allRows[id]) allRows[id] = ((COTS.listings || {})[id] || []).concat((COTS.sheetRows || {})[id] || []);
    return allRows[id];
  }
  /* What the spec sheet's dash table says about a part number, or null. */
  function sheetEntry(std, pn) { return (COTS.sheets && COTS.sheets[std.id] && COTS.sheets[std.id].index[norm(pn)]) || null; }

  function parseTable(std, s) {
    var n = norm(s);
    var hits = rowsFor(std).filter(function (r) { return norm(r.pn) === n; });
    if (!hits.length) return { error: s + " is not in the " + std.name + " rows we have sources for." };
    return { sel: Object.assign({ row: hits[0].pn }, hits[0].attrs), pn: hits[0].pn };
  }

  /* Options for picker k, given choices already made for pickers before it. */
  function tableOptions(std, sel, k) {
    var before = std.pickers.slice(0, k);
    var seen = [], out = [];
    rowsFor(std).forEach(function (r) {
      for (var i = 0; i < before.length; i++) if (r.attrs[before[i].key] !== sel[before[i].key]) return;
      var v = r.attrs[std.pickers[k].key];
      if (seen.indexOf(v) < 0) { seen.push(v); out.push(v); }
    });
    var order = std.pickers[k].order;
    if (order) out.sort(function (a, b) { return order(a) - order(b); });
    return out;
  }

  /* Make sel consistent: each picker's value must be one of its options. */
  function settleTable(std, sel) {
    for (var k = 0; k < std.pickers.length; k++) {
      var opts = tableOptions(std, sel, k), key = std.pickers[k].key;
      if (opts.indexOf(sel[key]) < 0) sel[key] = opts[0];
    }
    var row = rowsFor(std).filter(function (r) {
      return std.pickers.every(function (p) { return r.attrs[p.key] === sel[p.key]; });
    })[0];
    return row;
  }

  /* ---------- shared ---------- */
  function parse(std, text) {
    var s = String(text || "").toUpperCase().replace(/\s+/g, "");
    if (norm(s).indexOf(norm(std.prefix)) !== 0) return { error: "Expected a part number starting with " + std.prefix + "." };
    if (std.rewrite) s = std.rewrite(s); // e.g. M39012/1-0005 -> M39012/01-0005
    return std.mode === "table" ? parseTable(std, s) : parseCode(std, s);
  }

  /* Listed rows for a part number (several when finish is not in the PN). */
  function listed(std, pn) {
    var n = norm(pn);
    return rowsFor(std).filter(function (r) { return norm(r.pn) === n; });
  }

  /* The first standard that reads the text as a part number: { std, sel, pn } or null. */
  function find(text) {
    for (var i = 0; i < COTS.standards.length; i++) {
      var r = parse(COTS.standards[i], text);
      if (r.sel) return { std: COTS.standards[i], sel: r.sel, pn: r.pn };
    }
    return null;
  }

  /* Stores confirmed to list a part number: [{ name, url }]. Search links do not count. */
  function stores(std, pn) {
    var out = [], n = norm(pn), row = listed(std, pn).filter(function (r) { return r.mcmaster; })[0];
    if (row) out.push({ id: "mcmaster", name: "McMaster-Carr", url: "https://www.mcmaster.com/" + row.mcmaster + "/" });
    (COTS.vendors || []).forEach(function (v) {
      var hit = COTS.verified && COTS.verified[v.id] && COTS.verified[v.id][n];
      var exact = (std.exactLinks && std.exactLinks[pn] || []).filter(function (x) { return x.vendor === v.id; })[0];
      if (hit && hit.listed) out.push({ id: v.id, name: v.name, url: hit.url });
      else if (exact) out.push({ id: v.id, name: v.name, url: exact.url });
    });
    return out;
  }

  function option(std, key, code) {
    var seg = (std.segments || []).filter(function (s) { return s.key === key; })[0];
    return seg && seg.options ? seg.options.filter(function (o) { return o.code === code; })[0] : null;
  }

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  /* 14 -> '7/8"', 16 -> '1"', 20 -> '1-1/4"' */
  function sixteenths(n) {
    var whole = Math.floor(n / 16), rem = n % 16;
    if (!rem) return whole + '"';
    var g = gcd(rem, 16), frac = rem / g + "/" + 16 / g;
    return (whole ? whole + "-" : "") + frac + '"';
  }

  /* AN bolt length code: inches then eighths. 5 -> '5/8"', 10 -> '1"', 12 -> '1-1/4"'. */
  function anLength(n) {
    var inch = Math.floor(n / 10), e = n % 10;
    if (!e) return inch + '"';
    var g = gcd(e, 8), frac = e / g + "/" + 8 / g;
    return (inch ? inch + "-" : "") + frac + '"';
  }

  function vendorLinks(vendors, pn) {
    var out = [];
    vendors.forEach(function (v) {
      v.links.forEach(function (l) {
        out.push({ vendor: v, link: l, url: l.template.replace("{PN}", encodeURIComponent(pn)) });
      });
    });
    return out;
  }

  /* Sort key for sizes like "No. 10", '1 1/4"', '1/4"-20', '10-32', '0.028" to 0.036"'. */
  function sizeValue(v) {
    var s = String(v || "").replace(/^#/, "No. ");
    var m = /^No\. (\d+)/.exec(s) || /^(\d+)-\d+$/.exec(s);
    if (m) return 0.06 + 0.013 * parseInt(m[1], 10);
    m = /^(?:(\d+)[ -])?(\d+)\/(\d+)"/.exec(s);
    if (m) return (m[1] ? parseInt(m[1], 10) : 0) + parseInt(m[2], 10) / parseInt(m[3], 10);
    m = /^(\d*\.?\d+)"/.exec(s);
    return m ? parseFloat(m[1]) : 999;
  }

  COTS.pn = {
    sizeValue: sizeValue, anLength: anLength, numText: numText,
    build: build, parse: parse, option: option, sixteenths: sixteenths, vendorLinks: vendorLinks,
    find: find, stores: stores, rowsFor: rowsFor,
    regexFor: regexFor, norm: norm, listed: listed, sheetEntry: sheetEntry, tableOptions: tableOptions, settleTable: settleTable,
  };
  if (typeof module !== "undefined") module.exports = COTS.pn;
})(typeof window !== "undefined" ? window : globalThis);
