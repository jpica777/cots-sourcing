/* Raw stock view: pick material, form, temper and size from sizes vendors list.
 * Hash: #stock/<material>/<form>/<temper or ->/<variant or ->/<dim values joined by "x"> */
(function () {
  "use strict";
  var COTS = window.COTS;
  var $ = function (id) { return document.getElementById(id); };
  var OFFER_VENDOR = { metalsdepot: "Metals Depot", mcmaster: "McMaster-Carr" };
  var mat, form, sel = {};

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  var BADGE = { verified: "✓ verified", seen: "? meaning not verified", listed: "✓ listed" };
  function badge(s) { return el("span", { class: "badge " + s, text: BADGE[s] || s }); }

  /* 0.5 -> 1/2", 1.5 -> 1-1/2", 0.035 -> 0.035" (fractions only when exact in 64ths). */
  function inch(v) {
    if (typeof v !== "number") return String(v);
    var n = Math.round(v * 64);
    if (Math.abs(n / 64 - v) > 1e-6) return String(v).replace(/^0\./, "0.") + '"';
    var whole = Math.floor(n / 64), rem = n % 64, d = 64;
    if (!rem) return whole + '"';
    while (rem % 2 === 0) { rem /= 2; d /= 2; }
    return (whole ? whole + "-" : "") + rem + "/" + d + '"';
  }
  function fmt(key, v) { return key === "nps" ? v + '"' : key === "schedule" ? "Sch " + v : inch(v); }

  function items() { return (COTS.stockItems || []).filter(function (i) { return i.alloy === mat.id; }); }

  /* Picker list for this form: temper, variant (when the form has one), then dimensions. */
  function pickers() {
    var out = [{ key: "temper", label: mat.pickLabel, get: function (i) { return i.temper || ""; } }];
    if (mat.variantLabel[form.id]) out.push({ key: "variant", label: mat.variantLabel[form.id], get: function (i) { return i.variant || ""; } });
    form.dims.forEach(function (d) { out.push({ key: d[0], label: d[1], dim: true, get: function (i) { return i.dims[d[0]]; } }); });
    return out;
  }

  function options(ps, k) {
    var seen = [];
    items().forEach(function (i) {
      if (i.form !== form.id) return;
      for (var j = 0; j < k; j++) if (ps[j].get(i) !== sel[ps[j].key]) return;
      var v = ps[k].get(i);
      if (seen.indexOf(v) < 0) seen.push(v);
    });
    return seen.sort(function (a, b) {
      if (typeof a === "number" && typeof b === "number") return a - b;
      var na = parseFloat(String(a).replace(/^(\d+)-(\d+)\/(\d+)$/, function (m, w, p, q) { return +w + p / q; }));
      var nb = parseFloat(String(b).replace(/^(\d+)-(\d+)\/(\d+)$/, function (m, w, p, q) { return +w + p / q; }));
      return isNaN(na) || isNaN(nb) ? String(a).localeCompare(String(b)) : na - nb;
    });
  }

  function settle(ps) {
    ps.forEach(function (p, k) {
      var opts = options(ps, k);
      if (opts.indexOf(sel[p.key]) < 0) sel[p.key] = opts[0];
    });
    return items().filter(function (i) {
      return i.form === form.id && ps.every(function (p) { return p.get(i) === sel[p.key]; });
    })[0];
  }

  function optLabel(p, v) {
    if (p.key === "temper") return (mat.tempers[v] || { label: v }).label;
    if (p.key === "variant") return v || "Not stated";
    return fmt(p.key, v);
  }

  /* ---------- hash ---------- */
  function hashFor(item) {
    var ps = pickers();
    return "stock/" + mat.id + "/" + form.id + "/" + (item.temper || "-") + "/" +
      encodeURIComponent(item.variant || "-") + "/" + form.dims.map(function (d) { return item.dims[d[0]]; }).join("x");
  }
  function readHash() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (h.indexOf("stock") !== 0) return null;
    var p = h.split("/"), m = COTS.materials.filter(function (x) { return x.id === p[1]; })[0] || COTS.materials[0];
    var f = m.forms.filter(function (x) { return x.id === p[2]; })[0];
    var s = {};
    if (f) {
      if (p[3]) s.temper = p[3] === "-" ? "" : p[3];
      if (p[4]) s.variant = p[4] === "-" ? "" : p[4];
      (p[5] || "").split("x").forEach(function (v, i) {
        var d = f.dims[i];
        if (d && v !== "") s[d[0]] = isNaN(+v) || d[0] === "nps" || d[0] === "schedule" ? v : +v;
      });
    }
    return { mat: m, form: f || m.forms[0], sel: s };
  }

  /* ---------- render ---------- */
  function field(id, label, input) {
    return el("div", { class: "seg" }, [el("label", { for: id, text: label }), input]);
  }

  function renderPickers() {
    var box = $("st-pickers");
    box.textContent = "";
    var fsel = el("select", { id: "st-form" });
    mat.forms.forEach(function (f) {
      var n = items().filter(function (i) { return i.form === f.id; }).length;
      if (n) fsel.appendChild(el("option", { value: f.id, text: f.label + " (" + n + ")" }));
    });
    fsel.value = form.id;
    fsel.addEventListener("change", function () { form = mat.forms.filter(function (f) { return f.id === fsel.value; })[0]; sel = {}; render(); });
    box.appendChild(field("st-form", "Form", fsel));
    var ps = pickers();
    settle(ps);
    ps.forEach(function (p, k) {
      var opts = options(ps, k);
      if (p.key === "variant" && opts.length < 2 && !opts[0]) return;
      var s = el("select", { id: "st-" + p.key });
      opts.forEach(function (v, n) { s.appendChild(el("option", { value: String(n), text: optLabel(p, v) })); });
      s.value = String(opts.indexOf(sel[p.key]));
      s.addEventListener("change", function () { sel[p.key] = opts[+s.value]; render(); });
      box.appendChild(field("st-" + p.key, p.label, s));
    });
  }

  function srcRefs(ids) {
    var keys = Object.keys(mat.sources);
    return el("span", {}, (ids || []).map(function (id) {
      return el("a", { href: "#st-src-" + id, class: "ref", title: mat.sources[id].title, text: "[" + (keys.indexOf(id) + 1) + "]" });
    }));
  }
  function tr(code, means, status, sources) {
    return el("tr", {}, [el("td", {}, [el("code", { text: code })]), el("td", { text: means }), el("td", {}, [badge(status)]), el("td", {}, [srcRefs(sources)])]);
  }

  function linkItem(name, kind, kindText, url, note) {
    return el("li", { class: "link " + kind }, [
      el("span", { class: "kind", text: kindText }),
      el("a", { href: url, target: "_blank", rel: "noopener noreferrer", text: name }),
      note ? el("small", { class: "muted", text: note }) : null,
    ]);
  }

  /* An offer with its page fields resolved: vendor, url, checked, specs. */
  function offer(o) {
    var pg = COTS.stockPages[o.page];
    return Object.assign({}, o, { vendor: pg[0], url: pg[1], checked: pg[2], specList: o.specs != null ? COTS.stockSpecs[o.specs] : [] });
  }
  var SRC = { metalsdepot: "md", mcmaster: "mcm" };

  function render() {
    renderPickers();
    var item = settle(pickers());
    var t = item ? mat.tempers[item.temper || ""] : null;
    var name = mat.id + (mat.pickInName ? (item && item.temper ? "-" + item.temper : "") : " stainless") + " " + form.label.toLowerCase().replace(/ \(.*\)$/, "");
    var size = item ? form.dims.map(function (d) { return d[1] + " " + fmt(d[0], item.dims[d[0]]); }).join(", ") : "";
    $("st-name").textContent = name;
    $("st-summary").textContent = item ? size + (item.variant ? " · " + item.variant : "") : "No sizes listed.";
    var tb = $("st-breakdown");
    tb.textContent = "";
    if (item) {
      var offers = item.offers.map(offer), by = {};
      offers.forEach(function (o) { (by[o.vendor] = by[o.vendor] || []).push(o); });
      var srcs = Object.keys(by).map(function (v) { return SRC[v]; });
      tb.appendChild(tr(mat.id, mat.kind + ", as the seller lists it.", "listed", srcs));
      tb.appendChild(tr(t.label, t.means, t.status, t.sources));
      tb.appendChild(tr(form.label, size + (item.variant ? ". " + item.variant + "." : "."), "listed", srcs));
      if (by.mcmaster) {
        var ms = [];
        by.mcmaster.forEach(function (o) { o.specList.forEach(function (s) { if (ms.indexOf(s) < 0) ms.push(s); }); });
        if (ms.length) tb.appendChild(tr("Specs", "McMaster-Carr lists " + (by.mcmaster.length > 1 ? "these items" : "this item") +
          " as meeting " + ms.join(", ") + ".", "listed", ["mcm"]));
      }
      if (by.metalsdepot) {
        var ps = [];
        by.metalsdepot.forEach(function (o) { o.specList.forEach(function (s) { if (ps.indexOf(s) < 0) ps.push(s); }); });
        if (ps.length) tb.appendChild(tr("Specs", "Metals Depot's page for this form lists: " + ps.join(" / ") +
          ". That line covers the whole page, not this one item.", "listed", ["md"]));
      }
      if (location.hash.replace(/^#/, "") !== hashFor(item) && !$("view-stock").hidden) history.replaceState(null, "", "#" + hashFor(item));
    }
    var warn = [mat.warn];
    if (item && !item.temper && mat.pickInName) warn.unshift("This listing does not state a temper.");
    $("st-warn").textContent = warn.join(" ");
    renderLinks(item);
  }

  function renderLinks(item) {
    var ul = $("st-links");
    ul.textContent = "";
    if (!item) return;
    var offers = item.offers.map(offer), by = {}, order = [];
    offers.forEach(function (o) { if (!by[o.vendor]) { by[o.vendor] = []; order.push(o.vendor); } by[o.vendor].push(o); });
    order.forEach(function (v) {
      var list = by[v], name = OFFER_VENDOR[v] || v;
      function href(o) { return v === "mcmaster" ? "https://www.mcmaster.com/" + o.sku + "/" : o.url; }
      function note(o) {
        return [o.type, o.size, o.length, o.note].filter(Boolean).join(", ").replace(/\.+$/, "") + "." +
          (v === "metalsdepot" ? " Stock number " + o.sku + " on this page." : "");
      }
      if (list.length <= 3) {
        list.forEach(function (o) { ul.appendChild(linkItem(name + " " + o.sku, "checked", "Listed " + o.checked, href(o), note(o))); });
        return;
      }
      // Many cut sizes of one cross-section (McMaster sheets): one line, sizes in a list.
      var det = el("details", {}, [el("summary", { text: list.length + " items" })]);
      var inner = el("ul", { class: "sub" });
      list.forEach(function (o) {
        inner.appendChild(el("li", {}, [el("a", { href: href(o), target: "_blank", rel: "noopener noreferrer", text: o.sku }), " — " + note(o)]));
      });
      det.appendChild(inner);
      ul.appendChild(el("li", { class: "link checked" }, [
        el("span", { class: "kind", text: "Listed " + list[0].checked }),
        el("a", { href: list[0].url, target: "_blank", rel: "noopener noreferrer", text: name }), det,
      ]));
    });
    var listed = order;
    ["md", "ims", "mcm"].forEach(function (k) {
      var slug = form.links[k], v = mat.vendors[k];
      if (!slug) return;
      if (k === "md" && listed.indexOf("metalsdepot") >= 0) return;
      if (k === "mcm" && listed.indexOf("mcmaster") >= 0) return;
      ul.appendChild(linkItem(v.name, "form", "Form page · checked " + v.checked, v.base + slug,
        v.note + " This page lists " + mat.id + " " + form.label.toLowerCase() + "; this exact size was not checked there."));
    });
    var q = mat.id + (mat.pickInName && item.temper ? "-" + item.temper : "") + " " + mat.searchName + " " + form.label.toLowerCase().replace(/ \(.*\)$/, "") + " " +
      form.dims.map(function (d) { return fmt(d[0], item.dims[d[0]]); }).join(" x ");
    ul.appendChild(linkItem("Web search", "web", "Web search", "https://www.google.com/search?q=" + encodeURIComponent(q),
      "Generic search for \"" + q + "\". Check each result yourself."));
  }

  function renderSources() {
    var ol = $("st-sources");
    ol.textContent = "";
    Object.keys(mat.sources).forEach(function (id) {
      var s = mat.sources[id];
      ol.appendChild(el("li", { id: "st-src-" + id }, [
        el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", text: s.title }),
        " — accessed " + s.accessed + ". ", el("span", { class: "muted", text: s.shows }),
      ]));
    });
  }

  function start(fromHash) {
    var h = fromHash || readHash();
    mat = h ? h.mat : COTS.materials[0];
    form = h ? h.form : mat.forms.filter(function (f) { return f.id === "round-bar"; })[0];
    sel = h ? h.sel : {};
    $("st-mat").textContent = "";
    COTS.materials.forEach(function (m) { $("st-mat").appendChild(el("option", { value: m.id, text: m.name })); });
    $("st-mat").value = mat.id;
    $("st-title").textContent = mat.title;
    renderSources();
    render();
  }

  $("st-mat").addEventListener("change", function () {
    var m = COTS.materials.filter(function (x) { return x.id === $("st-mat").value; })[0];
    start({ mat: m, form: m.forms.filter(function (f) { return f.id === form.id; })[0] || m.forms[0], sel: {} });
  });

  COTS.stockView = { start: start, readHash: readHash, refreshHash: function () { render(); } };
})();
