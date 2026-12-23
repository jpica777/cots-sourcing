/* Page code for the search box and the Parts list tab. Logic is in find.js. */
(function () {
  "use strict";
  var COTS = window.COTS, P = COTS.pn, F = COTS.find;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === "text") e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function partLink(pn) { return el("a", { href: "#" + encodeURIComponent(pn).replace(/%2F/g, "/"), class: "part", text: pn }); }

  /* ---------- search ---------- */
  function runSearch() {
    var text = $("find").value.trim(), box = $("find-results"), msg = $("find-msg");
    box.textContent = "";
    msg.textContent = "";
    if (!text) return;
    var pn = P.find(text);
    if (pn) { location.hash = "#" + pn.pn; msg.textContent = "Showing " + pn.pn + "."; return; }
    var r = F.search(text), bits = [];
    if (r.total) bits.push(r.total + (r.total === 1 ? " match" : " matches") + (r.total > r.results.length ? ", first " + r.results.length + " shown" : "") + ". Parts we confirmed at the most stores come first.");
    if (r.message) bits.push(r.message);
    if (r.query.ignored.length && !r.query.metric) bits.push("Not used: " + r.query.ignored.join(", ") + ".");
    msg.textContent = bits.join(" ");
    r.results.forEach(function (x) {
      box.appendChild(el("li", {}, [
        partLink(x.pn),
        el("span", { text: x.text + (x.near ? " (closest length)" : "") }),
        el("small", { class: x.stores.length ? "ok" : "muted", text: x.stores.length ? "✓ " + x.stores.map(function (s) { return s.name; }).join(", ")
          : x.std.family === "connectors" ? "Qualified makers listed" : "No store confirmed" }),
      ]));
    });
  }
  $("find-btn").addEventListener("click", runSearch);
  $("find").addEventListener("keydown", function (e) { if (e.key === "Enter") runSearch(); });

  /* ---------- parts list ---------- */
  var rows = [];
  function describe(r) { return r.std.mode === "table" ? r.std.summary(P.listed(r.std, r.pn)[0]) : r.std.summary(r.sel); }
  function hashFor() {
    return "#list=" + rows.filter(function (r) { return r.pn; }).map(function (r) {
      return encodeURIComponent(r.pn).replace(/%2F/g, "/") + (r.qty == null ? "" : "*" + r.qty);
    }).join(",");
  }
  function runList(keepHash) {
    rows = F.readList($("list-in").value);
    var tb = $("list-rows"), bad = 0, none = 0;
    tb.textContent = "";
    rows.forEach(function (r) {
      if (!r.pn) {
        bad++;
        tb.appendChild(el("tr", { class: "bad" }, [el("td", { text: "" }), el("td", {}, [el("code", { text: r.line })]), el("td", { text: "Not a part number we cover" }), el("td", { text: "—" })]));
        return;
      }
      var stores = P.stores(r.std, r.pn), cell = el("td");
      stores.forEach(function (s, i) {
        if (i) cell.appendChild(document.createTextNode(", "));
        cell.appendChild(el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", text: s.name }));
      });
      if (!stores.length) { none++; cell.textContent = "None confirmed; open the part for search links"; }
      tb.appendChild(el("tr", {}, [el("td", { text: r.qty == null ? "" : String(r.qty) }), el("td", {}, [partLink(r.pn)]), el("td", { text: describe(r) }), cell]));
    });
    $("list-out").hidden = !rows.length;
    $("list-msg").textContent = !rows.length ? "Paste at least one part number." :
      rows.length + (rows.length === 1 ? " line" : " lines") + ": " + (rows.length - bad - none) + " confirmed at a store, " + none + " not confirmed, " + bad + " not read.";
    if (!keepHash && rows.length) history.replaceState(null, "", hashFor());
  }
  function csvCell(v) {
    v = String(v == null ? "" : v);
    if (/^[=+\-@\t]/.test(v)) v = "'" + v; // keep spreadsheets from running pasted text as a formula
    return '"' + v.replace(/"/g, '""') + '"';
  }
  function csv() {
    var out = [["Qty", "Part number", "Description", "Confirmed at", "Links"]];
    rows.forEach(function (r) {
      if (!r.pn) { out.push(["", r.line, "Not a part number we cover", "", ""]); return; }
      var s = P.stores(r.std, r.pn);
      out.push([r.qty, r.pn, describe(r), s.map(function (x) { return x.name; }).join("; "), s.map(function (x) { return x.url; }).join(" ")]);
    });
    return out.map(function (l) { return l.map(csvCell).join(","); }).join("\r\n") + "\r\n";
  }
  $("list-btn").addEventListener("click", function () { runList(); });
  $("list-csv").addEventListener("click", function () {
    var a = el("a", { href: URL.createObjectURL(new Blob(["\ufeff" + csv()], { type: "text/csv" })), download: "parts-list.csv" });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $("list-copy").addEventListener("click", function () {
    var b = $("list-copy");
    history.replaceState(null, "", hashFor());
    try {
      navigator.clipboard.writeText(location.href).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy link to this list"; }, 1200); });
    } catch (e) { /* clipboard unavailable: the address bar holds the same link */ }
  });

  COTS.listView = {
    /* "#list" or "#list=PN*qty,PN" -> true when the hash belongs to this tab */
    owns: function () { return /^#list(=|$)/.test(location.hash); },
    open: function () {
      var m = /^#list=(.+)$/.exec(location.hash);
      if (m) {
        var text = "";
        try { text = decodeURIComponent(m[1]); } catch (e) { text = ""; }
        $("list-in").value = text.split(",").map(function (x) { return x.split("*").join(" "); }).join("\n");
        runList(true);
      } else history.replaceState(null, "", rows.length ? hashFor() : "#list");
    },
    csv: csv,
  };
})();
