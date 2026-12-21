/* Part-number build/parse, driven by a standard's segments. No DOM here, so
 * it runs in the browser and under `node --test`. */
(function (root) {
  var COTS = (root.COTS = root.COTS || {});

  function esc(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function build(std, sel) {
    return std.prefix + std.segments.map(function (seg) {
      return seg.type === "number" ? String(sel[seg.key]) : sel[seg.key];
    }).join("");
  }

  function regexFor(std) {
    var parts = std.segments.map(function (seg) {
      if (seg.type === "number") return "(\\d{1,3})";
      var codes = seg.options.map(function (o) { return o.code; });
      codes.sort(function (a, b) { return b.length - a.length; }); // longest first; "" last
      return "(" + codes.map(esc).join("|") + ")";
    });
    return new RegExp("^" + esc(std.prefix) + parts.join("") + "$");
  }

  /* Returns {sel} or {error}. Input is normalised: upper-case, spaces removed. */
  function parse(std, text) {
    var s = String(text || "").toUpperCase().replace(/\s+/g, "");
    if (s.indexOf(std.prefix) !== 0) return { error: "Expected a part number starting with " + std.prefix + "." };
    var m = regexFor(std).exec(s);
    if (!m) return { error: "Could not read " + s + " as " + std.name + ". Check the codes below." };
    var sel = {};
    for (var i = 0; i < std.segments.length; i++) {
      var seg = std.segments[i];
      var v = m[i + 1];
      if (seg.type === "number") {
        var n = parseInt(v, 10);
        if (n < seg.min || n > seg.max) return { error: seg.label + " dash " + n + " is outside " + seg.min + "–" + seg.max + "." };
        sel[seg.key] = n;
      } else {
        sel[seg.key] = v;
      }
    }
    return { sel: sel, pn: build(std, sel) };
  }

  function option(std, key, code) {
    var seg = std.segments.filter(function (s) { return s.key === key; })[0];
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

  function vendorLinks(vendors, pn) {
    var out = [];
    vendors.forEach(function (v) {
      v.links.forEach(function (l) {
        out.push({ vendor: v, link: l, url: l.template.replace("{PN}", encodeURIComponent(pn)) });
      });
    });
    return out;
  }

  COTS.pn = { build: build, parse: parse, option: option, sixteenths: sixteenths, vendorLinks: vendorLinks, regexFor: regexFor };
  if (typeof module !== "undefined") module.exports = COTS.pn;
})(typeof window !== "undefined" ? window : globalThis);
