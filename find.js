/* Search by description and parts-list reading. No DOM here: finder.js draws it.
 *
 *   COTS.find.search("10-32 x 1/2 stainless socket head")
 *     -> { query, results: [{ pn, std, text, stores, near }], total, message }
 *   COTS.find.readList("MS51957-45, 100\n25 NAS1352C3-8") -> [{ line, pn, std, qty }]
 *
 * Search only offers part numbers a sheet or a vendor row defines, or a valid
 * code combination, and says which stores we confirmed for each.
 */
(function (root) {
  var COTS = (root.COTS = root.COTS || {}), P = COTS.pn;

  /* What each standard is, in the words people use. */
  var KINDS = {
    nas1352: ["socket", "screw"], nas1351: ["socket", "screw"], ms16995: ["socket", "screw"], ms16996: ["socket", "screw"],
    ms24693: ["flat", "100°", "screw", "phillips"], ms24694: ["flat", "100°", "screw", "phillips", "structural"],
    ms51959: ["flat", "82°", "screw", "phillips"], ms35190: ["flat", "82°", "screw", "phillips"],
    ms24667: ["flat", "82°", "screw", "socket"], ms24671: ["flat", "82°", "screw", "socket"],
    ms16997: ["socket", "screw"], ms16998: ["socket", "screw"], ms51021: ["setscrew", "screw", "socket", "cup point"], ms51023: ["setscrew", "screw", "socket", "cup point"],
    ms51963: ["setscrew", "screw", "socket", "cup point"], ms51964: ["setscrew", "screw", "socket", "cup point"],
    ms51957: ["pan", "screw", "phillips"], ms51958: ["pan", "screw", "phillips"], ms35206: ["pan", "screw", "phillips"], ms35207: ["pan", "screw", "phillips"],
    ms27039: ["pan", "screw", "phillips", "structural"],
    ms90725: ["hex", "screw", "bolt", "grade 5"], ms90726: ["hex", "screw", "bolt", "grade 5"], ms90728: ["hex", "screw", "bolt", "grade 8"],
    ms35307: ["hex", "screw", "bolt"], ms35308: ["hex", "screw", "bolt"], "an-bolt": ["hex", "bolt"],
    ms21042: ["nut", "locknut", "metal"], ms21045: ["nut", "locknut", "metal"], ms21044: ["nut", "locknut", "nylon"], ms21083: ["nut", "locknut", "nylon", "thin"],
    ms35649: ["nut", "hex", "plain nut"], ms35650: ["nut", "hex", "plain nut"], ms51967: ["nut", "hex", "plain nut"], ms51968: ["nut", "hex", "plain nut"],
    an960: ["washer", "flatwasher"], nas1149: ["washer", "flatwasher"], ms35338: ["washer", "lockwasher", "split"], ms35333: ["washer", "lockwasher", "tooth", "internal tooth"], ms35335: ["washer", "lockwasher", "tooth", "external tooth"], ms15795: ["washer", "flatwasher"], ms27183: ["washer", "flatwasher"],
    ms28775: ["oring", "hydraulic", "nitrile"], m83461: ["oring", "hydraulic", "nitrile"], ms29513: ["oring", "fuel", "nitrile"], "m83248-1": ["oring", "viton", "75A"], "m83248-2": ["oring", "viton", "90A"],
    m25988: ["oring", "fluorosilicone", "70A"], aa55801: ["oring", "silicone", "70A"], ms28778: ["oring", "boss", "hydraulic"], ms28774: ["backup"],
    ms16555: ["dowel", "pin"], ms16556: ["dowel", "pin", "oversize"], ms20392: ["clevis", "pin"], ms20995: ["safetywire"],
    ms16624: ["retaining", "external"], ms16625: ["retaining", "internal"], ms16633: ["retaining", "external", "e-ring"], ms16632: ["retaining", "external", "crescent"],
    ms20470: ["rivet", "universal"], ms20426: ["rivet", "flat", "100°"],
    ms24665: ["cotter", "pin"], ms16562: ["springpin", "pin"], ms21209: ["insert"], ms122076: ["insert"],
    "m39012-sma": ["connector", "sma"], "m39012-n": ["connector", "typen"], "m39012-bnc": ["connector", "bnc"], "m39012-tnc": ["connector", "tnc"],
  };
  /* [pattern, tag]: removed from the query as they match, so order matters. */
  var WORDS = [
    [/\bgrade[ -]?5\b/g, "grade 5"], [/\bgrade[ -]?8\b/g, "grade 8"], // before sizes: the 8 is not a No. 8
    [/\b(slotted )?(spring|roll) pins?\b/g, "springpin"], [/\bdowels?( pins?)?\b/g, "dowel"], [/\bclevis( pins?)?\b/g, "clevis"], [/\boversized?\b/g, "oversize"],
    [/\b(safety|lock)[ -]?wire\b/g, "safetywire"], [/\bback-?up( rings?)?\b/g, "backup"], [/\bo[ -]?rings?\b/g, "oring"], [/\be[ -]?(rings?|clips?)\b/g, "e-ring"],
    [/\bcrescent( rings?)?\b/g, "crescent"], [/\binternal(?=.*\b(retaining|snap|circlip))|\b(?<=(retaining|snap) rings? .*)internal\b/g, "internal"], [/\bexternal(?=.*\b(retaining|snap|circlip))|\b(?<=(retaining|snap) rings? .*)external\b/g, "external"],
    [/\b(retaining|snap)[ -]?(rings?|clips?)\b|\bcirclips?\b/g, "retaining"], [/\b(solid )?rivets?\b/g, "rivet"], [/\buniversal( head)?\b/g, "universal"],
    [/\bfluorosilicone\b/g, "fluorosilicone"], [/\bsilicone\b/g, "silicone"], [/\bviton\b|\bfluorocarbon\b|\bfkm\b/g, "viton"], [/\bnitrile\b|\bbuna([ -]?n)?\b|\bnbr\b/g, "nitrile"],
    [/\bhydraulic( fluid)?\b/g, "hydraulic"], [/\bfuel\b/g, "fuel"], [/\bboss\b/g, "boss"], [/\b([79]0|75)[ -]?(a\b|duro(meter)?|shore( a)?)( hardness)?/g, "$1A"],
    [/\b(2117|1100|5056|7050|2024|2017)(-t\d+)?\b/g, "alloy $1"],
    [/\b(split|spring|helical)(?=[ -]*(lock[ -]*)?washers?\b)/g, "split"], [/\binternal([ -]?tooth(ed)?|[ -]star)\b/g, "internal tooth"], [/\bexternal([ -]?tooth(ed)?|[ -]star)\b/g, "external tooth"],
    [/\block[ -]*washers?\b/g, "lockwasher"], [/\b(star|tooth(ed)?) (?=washers?)/g, "tooth"],
    [/\b(flat|plain)[ -]*washers?\b/g, "flatwasher"],
    [/\bwashers?\b/g, "washer"],
    [/\b(self[ -]*locking|lock(ing)?)[ -]*(hex )?nuts?\b|\bstop nuts?\b/g, "locknut"],
    [/\bny-?loc?k?s?\b|\bnylon( insert)?\b/g, "nylon"],
    [/\ball[ -]metal\b/g, "metal"],
    [/\bcotters?( pins?)?\b|\bsplit pins?\b/g, "cotter"],
    [/\b(screw[ -]?)?locking (?=(heli|thread|insert|coil))/g, "locking"], [/\bfree[ -]?running\b/g, "freerunning"],
    [/\bself[ -]?locking\b/g, "self-locking"], // after nuts and inserts, which have their own tags
    [/\b((screw )?thread(ed)? |heli-?coil |helical( coil)? |coil )?inserts?\b|\bheli-?coils?\b/g, "insert"],
    [/\b(hex |socket |allen )*(set|grub)[ -]?screws?\b/g, "setscrew"], [/\bcup[ -]?points?\b/g, "cup point"],
    [/\b(plain|full) (hex )?nuts?\b/g, "plain nut"], [/\b(thin|low[ -]height)\b/g, "thin"],
    [/\bshcs\b|\bsocket( head)?( cap)?\b|\ballen( head)?\b/g, "socket"],
    [/\bhex( head)?( cap)?\b/g, "hex"],
    [/\bpan( head)?\b/g, "pan"],
    [/\bflat[ -]?head\b|\bcounter ?sunk\b|\bcsk\b/g, "flat"], [/\b100 ?(deg(rees?)?\b|°)/g, "100°"], [/\b82 ?(deg(rees?)?\b|°)/g, "82°"],
    [/\bphillips\b|\bcross[ -]recess(ed)?\b/g, "phillips"],
    [/\bstructural\b|\bshear\b/g, "structural"],
    [/\bbulkhead\b|\bjam[ -]?nut( mount(ed)?)?\b/g, "jam nut"], [/\bsemi[ -]?rigid\b/g, "semirigid"], [/\bpcb( mount)?\b|\bpc board\b|\bprinted circuit( board)?\b/g, "pc board"], // before nut
    [/\bnuts?\b/g, "nut"], [/\bbolts?\b/g, "bolt"], [/\b(cap |machine )?screws?\b/g, "screw"],
    [/\bpins?\b/g, "pin"],
    [/\bsma\b/g, "sma"], [/\bbnc\b/g, "bnc"], [/\btnc\b/g, "tnc"], [/\btype[ -]?n\b|\bn[ -]type\b|\bn(?= (plug|jack|male|female|receptacle|connector))/g, "typen"],
    [/\b(coax(ial)?|rf)\b|\bconnectors?\b/g, "connector"],
    [/\bplugs?\b|\bmale\b/g, "plug"], [/\breceptacles?\b|\bjacks?\b|\bfemale\b/g, "receptacle"],
    [/\bright[ -]?angled?\b|\b90 ?(deg(rees?)?\b|°)/g, "right angle"], [/\bflanged?( mount(ed)?)?\b/g, "flange"],
    [/\bblack([ -]oxide)?\b/g, "m:black"], [/\b316l?\b/g, "m:316"], [/\b(18-8|30[24]|300[ -]series)\b/g, "m:18-8"], [/\ba-?286\b/g, "m:a286"],
    [/\bstainless( steel)?\b|\bss\b|\bcres\b/g, "m:stainless"],
    [/\bcad(mium)?([ -]plated)?\b/g, "m:cad"], [/\bzinc([ -]plated)?\b/g, "m:zinc"],
    [/\balloy( steel)?\b/g, "m:alloy"], [/\bbrass\b/g, "m:brass"], [/\bbronze\b/g, "m:bronze"], [/\bcopper\b/g, "m:copper"],
    [/\bmonel\b/g, "m:monel"], [/\binconel\b/g, "m:inconel"], [/\btitanium\b/g, "m:titanium"], [/\bptfe\b|\bteflon\b/g, "m:ptfe"], [/\bphosphated?\b/g, "m:phosphate"], [/\bberyllium( copper)?\b|\bbecu\b/g, "m:beryllium"],
    [/\baluminum\b|\baluminium\b|\bal\b/g, "m:aluminum"], [/\b(carbon |plain )?steel\b/g, "m:steel"],
    [/\bdrilled( head)?\b/g, "drilled"],
    [/\b(a|an|the|with|and|for|in|of|long|length|thread(ed)?|head|size|inch(es)?|cable|plated|coarse|fine)\b/g, null],
  ];

  function materialTags(label) {
    var s = label.toLowerCase(), t = [];
    var stainless = /stainless|a286/.test(s);
    if (stainless) t.push("stainless"); else if (/steel/.test(s)) t.push("steel");
    if (/316/.test(s)) t.push("316");
    if (/18-8|300-series|^stainless/.test(s)) t.push("18-8");
    if (/a286/.test(s)) t.push("a286");
    if (/alloy steel/.test(s)) t.push("alloy");
    if (/cadmium/.test(s)) t.push("cad");
    if (/zinc/.test(s)) t.push("zinc");
    if (/black/.test(s)) t.push("black");
    ["brass", "bronze", "aluminum", "copper", "monel", "inconel", "titanium", "ptfe", "phosphate", "beryllium"].forEach(function (m) { if (s.indexOf(m) >= 0) t.push(m); });
    return t;
  }

  var TPI = { 0: [80], 1: [64, 72], 2: [56, 64], 3: [48, 56], 4: [40, 48], 5: [40, 44], 6: [32, 40], 8: [32, 36], 10: [24, 32], 12: [24, 28] };
  function gauge(n) { return 0.06 + 0.013 * n; }
  function num(w, a, b) { return (w ? +w : 0) + (a ? a / b : 0); }

  /* '10-32', '#10-32', '1/4"-20', '1-1/8"-12', 'No. 10', '3/16" (#10-32)' -> { dia, tpi } in inches */
  function thread(s) {
    var m = /(?:#|no\.? ?)(\d{1,2})(?:-(\d{2}))?(?![\d\/])/i.exec(s);
    if (m) return { dia: gauge(+m[1]), tpi: m[2] ? +m[2] : 0, text: m[0] };
    m = /(?:(\d+)[ -])?(\d+)\/(\d+)"? ?- ?(\d{1,2})(?![\d\/])/.exec(s);
    if (m) return { dia: num(m[1], m[2], m[3]), tpi: +m[4], text: m[0] };
    m = /(^|[^\d\/.-])(\d{1,2})("?)-(\d{1,2})(?![\d\/])/.exec(s);
    if (m) {
      var text = m[0].slice(m[1].length);
      if (!m[3] && TPI[m[2]] && TPI[m[2]].indexOf(+m[4]) >= 0) return { dia: gauge(+m[2]), tpi: +m[4], text: text };
      if (+m[2] <= 3) return { dia: +m[2], tpi: +m[4], text: text };
    }
    return null;
  }
  /* '1/2', '1-1/4"', '1 1/4', '.5', '2"' -> inches */
  function inches(s) {
    var m = /(?:(\d+)[ -])?(\d+)\/(\d+)/.exec(s);
    if (m) return { v: num(m[1], m[2], m[3]), text: m[0] };
    m = /\d*\.\d+|\d+/.exec(s);
    return m ? { v: +m[0], text: m[0] } : null;
  }

  var UNGAUGED = ["oring", "backup", "retaining", "e-ring", "crescent", "dowel", "clevis", "rivet", "springpin"]; // a bare 1 is an inch, not a No. 1 screw

  /* ---------- every part that can be offered ---------- */
  var items = null;
  function push(std, pn, a) {
    var tags = KINDS[std.id].concat(a.tags || []);
    if (/self-locking/.test(a.material || "") || tags.indexOf("locknut") >= 0) tags.push("self-locking");
    items.push({ pn: pn, std: std, tags: tags, mat: materialTags(a.material || ""),
      dia: a.t ? a.t.dia : null, tpi: a.t ? a.t.tpi : 0, len: a.len == null ? null : a.len, text: a.text, words: a.words || "" });
  }
  function label(std, key, code) { return P.option(std, key, code).label; }
  function each(std, key, f) { std.segments.filter(function (s) { return s.key === key; })[0].options.forEach(f); }
  function build() {
    items = [];
    COTS.standards.forEach(function (std) {
      if (!KINDS[std.id]) return;
      if (std.mode === "table") {
        var seen = {};
        P.rowsFor(std).forEach(function (r) {
          var key = r.pn + "|" + r.attrs.material;
          if (seen[key]) return;
          seen[key] = 1;
          var m = std.measure ? std.measure(r) : null;
          push(std, r.pn, m ? { material: r.attrs.material, tags: std.searchTags(r), t: { dia: m.dia, tpi: 0 }, len: m.len, text: std.summary(r) } : { material: r.attrs.material, tags: std.searchTags ? std.searchTags(r) : [], len: r.attrs.length ? P.sizeValue(r.attrs.length) : null, text: std.summary(r),
            t: r.attrs.thread ? thread(r.attrs.thread) : { dia: P.sizeValue(r.attrs.size), tpi: 0 } });
        });
      } else if (std.offers) {
        std.offers(function (sel, a) {
          sel = Object.assign({}, std.defaults, sel);
          push(std, P.build(std, sel), { material: a.material, t: { dia: a.dia, tpi: 0 }, len: a.len, tags: a.tags, text: std.summary(sel) });
        });
      } else if (std.id === "nas1352" || std.id === "nas1351") {
        var head = std.id === "nas1352" ? ["-", "H"] : [null];
        each(std, "material", function (m) { each(std, "diameter", function (d) { head.forEach(function (h) {
          for (var n = 2; n <= 96; n++) {
            var sel = Object.assign({}, std.defaults, { material: m.code, diameter: d.code, length: n });
            if (h) sel.head = h;
            push(std, P.build(std, sel), { material: m.label, t: thread(d.label), len: n / 16, sel: sel, tags: h === "H" ? ["drilled"] : [], text: std.summary(sel) });
          }
        }); }); });
      } else if (std.id === "an-bolt") {
        each(std, "diameter", function (d) { each(std, "head", function (h) { ["", "A"].forEach(function (shank) {
          for (var n = 3; n <= 87; n++) {
            if (!COTS.anBoltSize(d.code, n)) continue;
            var sel = { diameter: d.code, head: h.code, length: n, shank: shank };
            push(std, P.build(std, sel), { material: h.label, t: thread(d.label), len: Math.floor(n / 10) + (n % 10) / 8,
              tags: /H/.test(h.code) ? ["drilled"] : [], text: std.summary(sel) });
          }
        }); }); });
      } else if (std.id === "ms21042" || std.id === "ms21044") {
        each(std, "material", function (m) { each(std, "thread", function (t) {
          var sel = { material: m.code, thread: t.code };
          push(std, P.build(std, sel), { material: m.label, t: thread(t.label), text: std.summary(sel) });
        }); });
      } else if (std.family === "connectors") {
        Object.keys(COTS.qpl39012.pins).forEach(function (pn) {
          var r = P.parse(std, pn);
          if (!r.sel) return;
          var text = std.summary(r.sel), low = (text + " " + label(std, "slash", r.sel.slash)).toLowerCase(), tags = [];
          var kind = /category [a-d] (plug|receptacle)/.exec(low); // N /2 covers both; its dash says which
          ["plug", "receptacle", "right angle", "jam nut", "flange", "semirigid", "pc board"].forEach(function (w) {
            if (kind && (w === "plug" || w === "receptacle")) { if (kind[1] === w) tags.push(w); } else if (low.indexOf(w) >= 0) tags.push(w);
          });
          push(std, pn, { tags: tags, text: text, words: text.toUpperCase().replace(/[^A-Z0-9]/g, " ") });
        });
      }
    });
    return items;
  }

  function read(query) {
    var s = " " + String(query || "").toLowerCase().replace(/[“”″]/g, '"').replace(/×/g, "x").replace(/(\d)\s*in\b\.?/g, '$1"').replace(/\bfhcs\b/g, "flat head socket") + " ";
    var q = { tags: [], mat: [], cables: [], dia: null, tpi: 0, len: null, ignored: [], metric: /\bm\d+(\.\d+)?\b(?!17)/.test(s) };
    s = s.replace(/\brg[ -]?(\d+)(\/?u)?\b/g, function (_, n) { q.cables.push(+n); return " "; });
    // insert lengths are written in thread diameters: 1.5D
    if (/insert|heli/.test(s)) s = s.replace(/(?:\bx\s*)?(?:^|[\s,])(1|1\.5|2|2\.5|3)(?:\.0)?[ -]?d(?:ia(?:m(?:eters?)?)?\.?)?(?=[\s,]|$)/g, function (_, n) { q.tags.push(n + "D"); return " "; });
    WORDS.forEach(function (w) {
      if (!w[1]) return;
      s = s.replace(w[0], function () {
        var tag = w[1].replace("$1", arguments[1]);
        if (tag.indexOf("m:") === 0) q.mat.push(tag.slice(2)); else if (q.tags.indexOf(tag) < 0) q.tags.push(tag);
        return " ";
      });
    });
    // O-rings go by dash size (-214) or by nominal cross section, which is a little under the actual one.
    var ring = q.tags.indexOf("oring") >= 0 || q.tags.indexOf("backup") >= 0;
    if (ring) s = s.replace(/(^|\s)(?:-|#|dash )?(\d{3})(?=\s)/, function (_, b, n) { q.tags.push("d" + +n); return " "; });
    var by = /^(.*\d"?)\s*(?:x|\bby\b)\s*(\.?\d.*)$/.exec(s), left = by ? by[1] : s, right = by ? by[2] : "";
    var t = thread(left);
    if (!t) {
      var d = inches(left); // a bare size: 1/4 washer, 10 x 1/2
      if (d) t = { dia: /^\d+$/.test(d.text) && TPI[d.text] && !UNGAUGED.some(function (t) { return q.tags.indexOf(t) >= 0; }) && !(d.text === "1" && /1"/.test(left)) ? gauge(+d.text) : d.v, tpi: 0, text: d.text };
    }
    if (t) { q.dia = t.dia; q.tpi = t.tpi; left = left.replace(t.text, " "); }
    var l = inches(right || (t ? left : ""));
    if (l) { q.len = l.v; if (right) right = right.replace(l.text, " "); else left = left.replace(l.text, " "); }
    if (ring) {
      q.near = 0.03;
      [[1 / 16, 0.07], [3 / 32, 0.103], [1 / 8, 0.139], [3 / 16, 0.21], [1 / 4, 0.275]].forEach(function (w) { if (q.len != null && Math.abs(q.len - w[0]) < 0.001) q.len = w[1]; });
    }
    s = left + " " + right;
    WORDS.forEach(function (w) { if (!w[1]) s = s.replace(w[0], " "); });
    q.ignored = s.replace(/["(),;]/g, " ").split(/\s+/).filter(function (w) { return /[a-z0-9]/.test(w); });
    return q;
  }

  function has(list, x) { return list.indexOf(x) >= 0; }
  function fits(it, q) {
    if (q.tags.length && !q.tags.every(function (t) { return has(it.tags, t); })) return false;
    if (!q.mat.every(function (m) { return has(it.mat, m); })) return false;
    if (has(it.tags, "drilled") && !has(q.tags, "drilled")) return false; // offered only when asked for
    if (has(it.tags, "rivet") && !has(q.tags, "rivet")) return false; // "flat head" and "100°" mean screws unless rivets are asked for
    if (has(it.tags, "setscrew") && !has(q.tags, "setscrew")) return false;
    if (has(q.tags, "socket") && has(it.tags, "flat") && !has(q.tags, "flat")) return false; // a socket head cap screw is not a flat head
    if (q.dia != null && (it.dia == null || Math.abs(it.dia - q.dia) > (q.near || 0.004))) return false;
    if (q.tpi && it.tpi && it.tpi !== q.tpi) return false; // washers have no pitch
    if (q.len != null && (it.len == null || Math.abs(it.len - q.len) > (q.near ? 0.004 : 0.0635))) return false;
    if (q.cables.length && !q.cables.every(function (c) { return new RegExp("RG 0*" + c + "\\b|RG0*" + c + "\\b").test(it.words); })) return false;
    return true;
  }

  function search(query, limit) {
    var q = read(query);
    if (q.metric) return { query: q, results: [], total: 0, message: "Metric sizes are not covered yet; every standard here is inch." };
    if (!q.tags.length && q.dia == null && !q.cables.length) return { query: q, results: [], total: 0, message: 'Try a size and a type, such as "10-32 x 1/2 stainless socket head".' };
    var hits = (items || build()).filter(function (it) { return fits(it, q); });
    // Keep lengths that are not exact only for standards with no exact length.
    var exact = {};
    function off(it) { return q.near && q.dia != null ? Math.abs(it.dia - q.dia) : q.len == null ? 0 : Math.abs(it.len - q.len); }
    hits.forEach(function (it) { if (off(it) < 0.001) exact[it.std.id] = 1; });
    hits = hits.filter(function (it) { return off(it) < 0.001 || !exact[it.std.id]; });
    hits = hits.map(function (it, i) {
      return { pn: it.pn, std: it.std, text: it.text, stores: P.stores(it.std, it.pn), near: off(it) >= 0.001, off: off(it), i: i };
    });
    hits.sort(function (a, b) { return a.near - b.near || b.stores.length - a.stores.length || a.off - b.off || a.i - b.i; });
    return { query: q, results: hits.slice(0, limit || 25), total: hits.length,
      message: hits.length ? "" : "Nothing we cover matches all of that. Try fewer words, or only the size and type." };
  }

  /* One part per line, with an optional quantity before or after it. */
  function readList(text) {
    return String(text || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 500).map(function (line) {
      var tok = line.split(/[\s,;|]+/).filter(Boolean), hit = null, qty = null;
      tok.forEach(function (t) {
        if (!hit) { var h = /[a-z]/i.test(t) && P.find(t); if (h) { hit = h; return; } }
        var n = /^x?(\d{1,7})x?$/i.exec(t) || /^(\d{1,7})(?:ea|pcs?)\.?$/i.exec(t);
        if (n && qty == null) qty = +n[1];
      });
      return hit ? { line: line, pn: hit.pn, std: hit.std, sel: hit.sel, qty: qty } : { line: line, pn: null, qty: null };
    });
  }

  COTS.find = { search: search, read: read, readList: readList, kinds: KINDS };
})(typeof window !== "undefined" ? window : globalThis);
