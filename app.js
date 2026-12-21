(function () {
  "use strict";
  var COTS = window.COTS, P = COTS.pn;
  var $ = function (id) { return document.getElementById(id); };
  var std, sel;

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }

  function badge(status) {
    var t = status === "verified" ? "✓ verified" : "? seen, meaning not verified";
    return el("span", { class: "badge " + status, text: t });
  }

  function srcRefs(ids) {
    var keys = Object.keys(std.sources);
    return el("span", {}, ids.map(function (id) {
      var n = keys.indexOf(id) + 1;
      return el("a", { href: "#src-" + id, class: "ref", title: std.sources[id].title, text: "[" + n + "]" });
    }));
  }

  /* ---------- state <-> URL ---------- */
  function readHash() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!h) return null;
    for (var i = 0; i < COTS.standards.length; i++) {
      var r = P.parse(COTS.standards[i], h);
      if (r.sel) return { std: COTS.standards[i], sel: r.sel };
    }
    return null;
  }
  function writeHash() {
    var pn = P.build(std, sel);
    if (location.hash !== "#" + pn) history.replaceState(null, "", "#" + pn);
  }

  /* ---------- controls ---------- */
  function renderSegments() {
    var box = $("segments");
    box.textContent = "";
    std.segments.forEach(function (seg) {
      var id = "seg-" + seg.key;
      var field = el("div", { class: "seg" }, [el("label", { for: id, text: seg.label })]);
      var input;
      if (seg.type === "number") {
        input = el("select", { id: id });
        for (var n = seg.min; n <= seg.max; n++) {
          input.appendChild(el("option", { value: String(n), text: "-" + n + "  (" + P.sixteenths(n) + ")" }));
        }
        input.value = String(sel[seg.key]);
      } else {
        input = el("select", { id: id });
        seg.options.forEach(function (o) {
          var shown = o.code === "" ? "(none)" : o.code;
          input.appendChild(el("option", { value: o.code, text: shown + " — " + o.label }));
        });
        input.value = sel[seg.key];
      }
      input.addEventListener("change", function () {
        sel[seg.key] = seg.type === "number" ? parseInt(input.value, 10) : input.value;
        update();
      });
      field.appendChild(input);
      if (seg.detail) field.appendChild(el("small", { class: "muted", text: seg.detail }));
      box.appendChild(field);
    });
  }

  /* ---------- output ---------- */
  function update() {
    var pn = P.build(std, sel);
    $("pn").textContent = pn;
    writeHash();

    var mat = P.option(std, "material", sel.material);
    var dia = P.option(std, "diameter", sel.diameter);
    var head = P.option(std, "head", sel.head);
    $("summary").textContent =
      std.title.split(",")[0] + ", " + dia.label + " × " + P.sixteenths(sel.length) +
      ", " + mat.label + (sel.head === "H" ? ", drilled head" : "");

    var tb = $("breakdown");
    tb.textContent = "";
    var warn = [];
    tb.appendChild(el("tr", {}, [el("td", {}, [el("code", { text: std.prefix })]), el("td", { text: std.title }), el("td", {}, [badge("verified")]), el("td", { text: "—" })]));
    std.segments.forEach(function (seg) {
      var code, means, status, sources;
      if (seg.type === "number") {
        code = String(sel[seg.key]); means = P.sixteenths(sel[seg.key]) + " length (" + (sel[seg.key] / 16).toFixed(4).replace(/0+$/, "") + " in)";
        status = seg.status; sources = seg.sources;
      } else {
        var o = P.option(std, seg.key, sel[seg.key]);
        code = o.code === "" ? "(none)" : o.code; means = o.label + (o.detail ? ". " + o.detail : "");
        status = o.status; sources = o.sources;
        if (o.status !== "verified") warn.push(seg.label + " code " + o.code + " has not been verified from a source.");
      }
      tb.appendChild(el("tr", {}, [el("td", {}, [el("code", { text: code })]), el("td", { text: means }), el("td", {}, [badge(status)]), el("td", {}, [srcRefs(sources)])]));
    });
    if (dia.seenWith && dia.seenWith.indexOf(sel.material) < 0) {
      warn.push("No source we checked lists " + dia.label + " in " + mat.label + ". It may not be made; the links below will confirm.");
    }
    var w = $("warn");
    w.hidden = !warn.length;
    w.textContent = warn.join(" ");

    renderLinks(pn);
  }

  function renderLinks(pn) {
    var ul = $("links");
    ul.textContent = "";
    var byId = {};
    COTS.vendors.forEach(function (v) { byId[v.id] = v; });
    (std.exactLinks[pn] || []).forEach(function (x) {
      ul.appendChild(linkItem(byId[x.vendor].name, "checked", "Checked page " + x.checked, x.url, x.note));
    });
    P.vendorLinks(COTS.vendors, pn).forEach(function (r) {
      var kind = r.link.kind === "direct" ? "Direct link" : r.link.kind === "search" ? "Search" : "Web search";
      ul.appendChild(linkItem(r.vendor.name, r.link.kind, kind + " · " + r.link.label, r.url, r.link.howChecked + " (pattern tested " + r.link.checked + ")"));
    });
  }

  function linkItem(name, kind, kindText, url, note) {
    return el("li", { class: "link " + kind }, [
      el("span", { class: "kind", text: kindText }),
      el("a", { href: url, target: "_blank", rel: "noopener noreferrer", text: name }),
      note ? el("small", { class: "muted", text: note }) : null,
    ]);
  }

  function renderSources() {
    var ol = $("sources");
    ol.textContent = "";
    Object.keys(std.sources).forEach(function (id) {
      var s = std.sources[id];
      ol.appendChild(el("li", { id: "src-" + id }, [
        el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", text: s.title }),
        " — accessed " + s.accessed + ". ",
        el("span", { class: "muted", text: s.shows }),
      ]));
    });
  }

  function setStandard(s, selection) {
    std = s;
    sel = Object.assign({}, s.defaults, selection || {});
    $("std").value = s.id;
    $("std-title").textContent = s.title;
    renderSegments();
    renderSources();
    update();
  }

  /* ---------- init ---------- */
  COTS.standards.forEach(function (s) {
    $("std").appendChild(el("option", { value: s.id, text: s.name + " — " + s.category }));
  });
  $("std").addEventListener("change", function () {
    setStandard(COTS.standards.filter(function (s) { return s.id === $("std").value; })[0]);
  });

  function decode() {
    var text = $("decode").value, msg = $("decode-msg");
    for (var i = 0; i < COTS.standards.length; i++) {
      var r = P.parse(COTS.standards[i], text);
      if (r.sel) { setStandard(COTS.standards[i], r.sel); msg.textContent = "Decoded " + r.pn + "."; msg.className = "msg ok"; return; }
    }
    msg.textContent = P.parse(std, text).error; msg.className = "msg err";
  }
  $("decode-btn").addEventListener("click", decode);
  $("decode").addEventListener("keydown", function (e) { if (e.key === "Enter") decode(); });

  $("copy").addEventListener("click", function () {
    var pn = $("pn").textContent, b = $("copy");
    try {
      navigator.clipboard.writeText(pn).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1200); });
    } catch (e) { /* clipboard unavailable: the part number is still selectable */ }
  });

  var fromHash = readHash();
  setStandard(fromHash ? fromHash.std : COTS.standards[0], fromHash ? fromHash.sel : null);
  window.addEventListener("hashchange", function () {
    var h = readHash();
    if (h && P.build(h.std, h.sel) !== P.build(std, sel)) setStandard(h.std, h.sel);
  });
})();
