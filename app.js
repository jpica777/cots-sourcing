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

  var BADGE = { verified: "✓ verified", seen: "? meaning not verified", listed: "✓ listed", absent: "✗ not in the sheet" };
  function badge(status) { return el("span", { class: "badge " + status, text: BADGE[status] || status }); }

  function srcRefs(ids) {
    var keys = Object.keys(std.sources);
    return el("span", {}, (ids || []).map(function (id) {
      var n = keys.indexOf(id) + 1;
      return el("a", { href: "#src-" + id, class: "ref", title: std.sources[id].title, text: "[" + n + "]" });
    }));
  }

  function currentPN() { return std.mode === "table" ? sel.row : P.build(std, sel); }

  /* ---------- state <-> URL ---------- */
  var findByPN = P.find;
  function readHash() {
    var h = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (!h || h.indexOf("stock") === 0 || COTS.listView.owns()) return null; // other tabs own these
    var byId = COTS.standards.filter(function (s) { return s.id === h; })[0];
    return byId ? { std: byId, sel: null } : findByPN(h);
  }
  function writeHash() {
    var pn = currentPN();
    if ($("view-fasteners").hidden) return;
    if (pn && location.hash !== "#" + pn) history.replaceState(null, "", "#" + pn);
  }

  /* ---------- controls ---------- */
  function field(id, label, input, detail) {
    var f = el("div", { class: "seg" }, [el("label", { for: id, text: label }), input]);
    if (detail) f.appendChild(el("small", { class: "muted", text: detail }));
    return f;
  }

  function renderSegments() {
    var box = $("segments");
    box.textContent = "";
    if (std.mode === "table") return renderPickers(box);
    std.segments.forEach(function (seg) {
      if (seg.options && seg.options.length < 2) return; // fixed literal, shown in the breakdown only
      var id = "seg-" + seg.key, input = el("select", { id: id });
      if (seg.type === "number" && seg.input === "text") {
        input = el("input", { id: id, type: "text", inputmode: "numeric", maxlength: String(seg.width || 3),
          pattern: "\\d{" + (seg.width || 1) + "}", value: P.numText(seg, sel[seg.key]), autocomplete: "off" });
      } else if (seg.type === "number") {
        var fmt = seg.describe || P.sixteenths;
        for (var n = seg.min; n <= seg.max; n++) {
          if (seg.valid && !seg.valid(n)) continue;
          input.appendChild(el("option", { value: String(n), text: "-" + n + "  (" + fmt(n) + ")" }));
        }
        input.value = String(sel[seg.key]);
      } else {
        seg.options.forEach(function (o) {
          input.appendChild(el("option", { value: o.code, text: (o.code === "" ? "(none)" : o.code) + " — " + o.label }));
        });
        input.value = sel[seg.key];
      }
      input.addEventListener("change", function () {
        if (seg.input === "text") {
          var n = parseInt(input.value, 10);
          if (!/^\d+$/.test(input.value) || n < seg.min || n > seg.max) { input.value = P.numText(seg, sel[seg.key]); return; }
          sel[seg.key] = n;
          input.value = P.numText(seg, n);
        } else sel[seg.key] = seg.type === "number" ? parseInt(input.value, 10) : input.value;
        update();
      });
      box.appendChild(field(id, seg.label, input, seg.detail));
    });
  }

  function renderPickers(box) {
    var row = P.settleTable(std, sel);
    sel.row = row ? row.pn : null;
    std.pickers.forEach(function (p, k) {
      var id = "seg-" + p.key, input = el("select", { id: id });
      P.tableOptions(std, sel, k).forEach(function (v) { input.appendChild(el("option", { value: v, text: v })); });
      input.value = sel[p.key];
      input.addEventListener("change", function () {
        sel[p.key] = input.value;
        renderSegments();
        update();
      });
      box.appendChild(field(id, p.label, input, p.detail));
    });
  }

  /* ---------- output ---------- */
  function update() {
    var pn = currentPN();
    $("pn").textContent = pn || "—";
    writeHash();
    var rows = pn ? P.listed(std, pn) : [];
    var tb = $("breakdown"), warn = [];
    tb.textContent = "";
    tb.appendChild(tr(std.prefix, std.title, "verified", std.baseSources || []));

    if (std.mode === "table") {
      var r = rows.filter(function (x) { return std.pickers.every(function (p) { return x.attrs[p.key] === sel[p.key]; }); })[0] || rows[0];
      $("summary").textContent = std.summary(r);
      std.pickers.concat(std.extraColumns || []).forEach(function (p) {
        // p.from: the value comes from that source even on a sheet row (a washer's screw size)
        var v = r && r.attrs[p.key], src = p.from && !/hole$/.test(v) ? p.from : r && r.source;
        if (v) tb.appendChild(tr(p.label, v, src === "mcm" ? "listed" : "verified", [src]));
      });
      var sheet = pn && P.sheetEntry(std, pn);
      if (sheet) {
        tb.appendChild(tr("Spec sheet", sheet.text, "verified", std.sheetRefs || ["sheet"]));
        warn = warn.concat(sheet.notes);
      }
      if (r && !P.stores(std, pn).length) warn.push("The spec sheet defines " + pn + ", but we have no vendor listing for it, so it may not be stocked. Check with the links below.");
      var finishes = rows.map(function (x) { return x.attrs.material; }).filter(function (m, i, a) { return a.indexOf(m) === i; });
      if (finishes.length > 1) {
        warn.push("The part number " + pn + " does not identify the finish: the source lists it as " +
          finishes.join(" and ") + ". Specify the finish when ordering.");
      }
    } else {
      $("summary").textContent = std.summary(sel);
      std.segments.forEach(function (seg) {
        if (seg.type === "number") {
          var n = sel[seg.key];
          if (seg.decode) { // sheet-aware: meaning and status depend on the other segments
            var d = seg.decode(n, sel);
            tb.appendChild(tr(P.numText(seg, n), d.text, d.status, d.sources));
            if (d.warn) warn.push(d.warn);
            return;
          }
          var desc = seg.describe ? seg.describe(n) + ". " : P.sixteenths(n) + " (" + (n / 16).toFixed(4).replace(/0+$/, "").replace(/\.$/, "") + " in). ";
          tb.appendChild(tr(P.numText(seg, n), desc + seg.detail, seg.status, seg.sources));
          if (seg.status !== "verified") warn.push(seg.label + " are not decoded from a source.");
        } else {
          var o = P.option(std, seg.key, sel[seg.key]);
          tb.appendChild(tr(o.code === "" ? "(none)" : o.code, o.label + (o.detail ? ". " + o.detail : ""), o.status, o.sources));
          if (o.status !== "verified") warn.push(seg.label + " code " + o.code + " has not been verified from a source.");
        }
      });
      if (std.check) warn = warn.concat(std.check(sel));
      if (!rows.length && !(P.stores(std, pn).length && typeof std.unlistedNote !== "function")) warn.push(typeof std.unlistedNote === "function" ? std.unlistedNote(sel) : std.unlistedNote || "No source we checked lists " + pn + ". It is a valid " + std.name + " number, but it may not be stocked or made. The vendor links below will tell you.");
    }

    var aka = [];
    rows.forEach(function (r) { (r.also || []).forEach(function (a) { if (aka.indexOf(a) < 0) aka.push(a); }); });
    $("aka").hidden = !aka.length;
    $("aka").textContent = aka.length ? "Also listed as: " + aka.join(", ") + " (same row in the source)." : "";

    warn = warn.filter(Boolean);
    $("warn").hidden = !warn.length;
    $("warn").textContent = warn.join(" ");
    renderLinks(pn, rows);
  }

  function tr(code, means, status, sources) {
    return el("tr", {}, [el("td", {}, [el("code", { text: code })]), el("td", { text: means }), el("td", {}, [badge(status)]), el("td", {}, [srcRefs(sources)])]);
  }

  function renderLinks(pn, rows) {
    var ul = $("links");
    ul.textContent = "";
    if (!pn) return;
    var verified = COTS.verified || {}, shown = {};
    // 1. Pages we have confirmed list this part.
    rows.forEach(function (r) {
      if (r.mcmaster && !shown["mcm" + r.mcmaster]) {
        shown["mcm" + r.mcmaster] = 1;
        ul.appendChild(linkItem("McMaster-Carr " + r.mcmaster, "checked", "Listed " + r.checked,
          "https://www.mcmaster.com/" + r.mcmaster + "/", (r.attrs.material ? r.attrs.material + ". " : "") + (r.nodash ? "The row gives " + r.nodash + " and a size, not a full part number; " + pn + " is the number for that size and material." : "Row in McMaster's mil-spec table for " + pn + ".")));
      }
    });
    (std.exactLinks && std.exactLinks[pn] || []).forEach(function (x) {
      var v = COTS.vendors.filter(function (v) { return v.id === x.vendor; })[0];
      ul.appendChild(linkItem(v.name, "checked", "Checked page " + x.checked, x.url, x.note));
      shown[x.vendor] = 1;
    });
    var vendors = COTS.vendors.filter(function (v) { return (v.families || ["fasteners"]).indexOf(family(std)) >= 0; });
    COTS.vendors.forEach(function (v) { // a confirmed page shows on any tab; searches stay with their family
      var hit = verified[v.id] && verified[v.id][P.norm(pn)];
      if (hit && hit.listed && !shown[v.id]) {
        var how = hit.method === "sitemap" ? "In product sitemap " : "Checked page ";
        ul.appendChild(linkItem(v.name, "checked", how + hit.checked, hit.url, hit.title));
        shown[v.id] = 1;
      }
    });
    // 2. Makers qualified for this number (MIL-PRF-39012 connectors), with their own part numbers.
    var qpl = std.qpl && std.qpl(pn);
    if (qpl) ul.appendChild(el("li", { class: "link qpl" }, [
      el("span", { class: "kind", text: "Qualified makers · " + qpl.date }),
      el("span", {}, qpl.makers.map(function (m) {
        return el("span", { class: "maker" }, [m[0] + ": ", el("code", { text: m[1] }), m[1] === pn ? " (sold under the M39012 number)" : ""]);
      })),
      el("small", { class: "muted", text: qpl.note }),
    ]));
    // 3. Patterns and searches.
    P.vendorLinks(vendors, pn).forEach(function (r) {
      var hit = verified[r.vendor.id] && verified[r.vendor.id][P.norm(pn)];
      if (r.link.kind === "direct" && hit) {
        if (!hit.listed) ul.appendChild(el("li", { class: "link notlisted" }, [
          el("span", { class: "kind", text: "Not listed · checked " + hit.checked }),
          el("span", { text: r.vendor.name }),
          el("small", { class: "muted", text: "Their part-number page for " + pn + " did not exist when checked." }),
        ]));
        return;
      }
      var kind = r.link.kind === "direct" ? "Direct link (unchecked)" : r.link.kind === "search" ? "Search" : "Web search";
      ul.appendChild(linkItem(r.vendor.name, r.link.kind, kind + " · " + r.link.label, r.url, r.link.howChecked));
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

  function family(s) { return s.family || "fasteners"; }
  var lastStd = {};
  var groups = {};
  function fillStandards(fam) {
    $("std").textContent = "";
    groups = {};
    COTS.standards.forEach(function (s) {
      if (family(s) !== fam) return;
      if (!groups[s.category]) groups[s.category] = $("std").appendChild(el("optgroup", { label: s.category }));
      groups[s.category].appendChild(el("option", { value: s.id, text: s.name + " — " + s.short }));
    });
    $("std").dataset.family = fam;
  }

  function setStandard(s, selection) {
    if ($("std").dataset.family !== family(s)) fillStandards(family(s));
    std = s;
    lastStd[family(s)] = { std: s, sel: sel };
    showTab(family(s));
    sel = Object.assign({}, s.defaults, selection || {});
    lastStd[family(s)].sel = sel;
    $("std").value = s.id;
    $("std-title").textContent = s.title;
    $("std-note").textContent = s.note || "";
    renderSegments();
    renderSources();
    update();
  }

  /* ---------- init ---------- */
  $("std").addEventListener("change", function () {
    setStandard(COTS.standards.filter(function (s) { return s.id === $("std").value; })[0]);
  });

  function decode() {
    var text = $("decode").value, msg = $("decode-msg"), hit = findByPN(text);
    if (hit) { setStandard(hit.std, hit.sel); msg.textContent = "Decoded " + hit.pn + "."; msg.className = "msg ok"; return; }
    var owner = COTS.standards.filter(function (s) { return P.norm(text).indexOf(P.norm(s.prefix)) === 0; })
      .sort(function (a, b) { return b.prefix.length - a.prefix.length; })[0];
    msg.textContent = owner ? P.parse(owner, text).error : "Not a standard we cover yet: " + COTS.standards.filter(function (s) { return family(s) === family(std); }).map(function (s) { return s.name; }).join(", ") + ".";
    msg.className = "msg err";
  }
  $("decode-btn").addEventListener("click", decode);
  $("decode").addEventListener("keydown", function (e) { if (e.key === "Enter") decode(); });

  $("copy").addEventListener("click", function () {
    var b = $("copy");
    try {
      navigator.clipboard.writeText($("pn").textContent).then(function () {
        b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1200);
      });
    } catch (e) { /* clipboard unavailable: the part number is still selectable */ }
  });

  /* ---------- views: fasteners | raw stock | connectors | parts list ----------
   * Hardware and connectors share the part-number view; the tab picks which
   * family of standards the list shows. */
  var TABS = { fasteners: "Hardware", stock: "Raw stock", connectors: "Connectors", list: "Parts list" };
  function showTab(name) {
    Object.keys(TABS).forEach(function (t) {
      $("tab-" + t).className = "fam" + (t === name ? " on" : "");
      $("tab-" + t).setAttribute("aria-selected", String(t === name));
    });
    document.title = "COTS Sourcing — " + TABS[name];
  }
  var stockStarted = false;
  function showView(name, stockHash) {
    var stock = name === "stock", list = name === "list";
    $("view-fasteners").hidden = stock || list;
    $("view-stock").hidden = !stock;
    $("view-list").hidden = !list;
    if (list) { showTab(name); COTS.listView.open(); return; }
    if (!stock && family(std) !== name) {
      var last = lastStd[name];
      if (last) setStandard(last.std, last.sel);
      else setStandard(COTS.standards.filter(function (s) { return family(s) === name; })[0]);
      return;
    }
    showTab(name);
    if (stock) {
      if (!stockStarted || stockHash) COTS.stockView.start(stockHash);
      else COTS.stockView.refreshHash();
      stockStarted = true;
    } else writeHash();
  }
  $("tab-fasteners").addEventListener("click", function () { showView("fasteners"); });
  $("tab-stock").addEventListener("click", function () { showView("stock"); });
  $("tab-connectors").addEventListener("click", function () { showView("connectors"); });
  $("tab-list").addEventListener("click", function () { showView("list"); });

  // Read a raw stock hash first: setStandard writes the fastener hash unless that view is hidden.
  var stockHash = COTS.stockView.readHash(), listHash = COTS.listView.owns();
  if (stockHash || listHash) $("view-fasteners").hidden = true;
  var fromHash = readHash();
  setStandard(fromHash ? fromHash.std : COTS.standards[0], fromHash ? fromHash.sel : null);
  if (stockHash) showView("stock", stockHash);
  if (listHash) showView("list");
  window.addEventListener("hashchange", function () {
    var sh = COTS.stockView.readHash();
    if (sh) { showView("stock", sh); return; }
    if (COTS.listView.owns()) { showView("list"); return; }
    if ($("view-fasteners").hidden && location.hash) { $("view-fasteners").hidden = false; $("view-stock").hidden = true; $("view-list").hidden = true; }
    if (location.hash) showTab(family(std));
    var h = readHash();
    if (h && (h.std !== std || (h.sel && currentPN() !== (h.std.mode === "table" ? h.sel.row : P.build(h.std, h.sel))))) setStandard(h.std, h.sel);
  });
})();
