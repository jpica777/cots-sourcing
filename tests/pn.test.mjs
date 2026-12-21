import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const P = require("../pn.js");
require("../data/vendors.js");
require("../data/standards/nas1352.js");
const { COTS } = globalThis;
const std = COTS.standards.find((s) => s.id === "nas1352");

// Every part number here appears verbatim in a cited source.
const known = {
  "NAS1352N3-8": { material: "N", diameter: "3", head: "-", length: 8, suffix: "" },
  "NAS1352-3H14P": { material: "-", diameter: "3", head: "H", length: 14, suffix: "P" },
  "NAS1352C02-3": { material: "C", diameter: "02", head: "-", length: 3, suffix: "" },
  "NAS1352N04-24": { material: "N", diameter: "04", head: "-", length: 24, suffix: "" },
  "NAS1352-08H6": { material: "-", diameter: "08", head: "H", length: 6, suffix: "" },
  "NAS1352-08-6": { material: "-", diameter: "08", head: "-", length: 6, suffix: "" },
  "NAS1352C8-12": { material: "C", diameter: "8", head: "-", length: 12, suffix: "" },
  "NAS1352N4-96": { material: "N", diameter: "4", head: "-", length: 96, suffix: "" },
};

test("parses and rebuilds every sourced part number", () => {
  for (const [pn, sel] of Object.entries(known)) {
    const r = P.parse(std, pn);
    assert.deepEqual(r.sel, sel, pn);
    assert.equal(P.build(std, r.sel), pn);
  }
});

test("parse normalises case and spaces", () => {
  assert.equal(P.parse(std, " nas1352 n3-8 ").pn, "NAS1352N3-8");
});

test("rejects bad input with a message", () => {
  assert.ok(P.parse(std, "MS16995-1").error);
  assert.ok(P.parse(std, "NAS1352X3-8").error);
  assert.ok(P.parse(std, "NAS1352N3-200").error);
  assert.ok(P.parse(std, "NAS1352N3-1").error); // below min length
});

test("lengths are sixteenths", () => {
  assert.equal(P.sixteenths(8), '1/2"');
  assert.equal(P.sixteenths(14), '7/8"');
  assert.equal(P.sixteenths(16), '1"');
  assert.equal(P.sixteenths(20), '1-1/4"');
  assert.equal(P.sixteenths(96), '6"');
});

test("thread sizes match the McMaster rows", () => {
  assert.equal(P.option(std, "diameter", "3").label, "#10-24");
  assert.equal(P.option(std, "diameter", "8").label, '1/2"-13');
  assert.equal(P.option(std, "diameter", "02").label, "#2-56");
});

test("every option and segment cites an existing source", () => {
  for (const seg of std.segments) {
    for (const item of seg.options || [seg]) {
      assert.ok(item.sources?.length, `${seg.key}/${item.code} has no source`);
      for (const id of item.sources) assert.ok(std.sources[id], `unknown source ${id}`);
      assert.match(item.status, /^(verified|seen)$/);
    }
  }
});

test("exact links are valid part numbers for known vendors", () => {
  const ids = new Set(COTS.vendors.map((v) => v.id));
  for (const [pn, links] of Object.entries(std.exactLinks)) {
    assert.equal(P.parse(std, pn).pn, pn);
    for (const l of links) assert.ok(ids.has(l.vendor), l.vendor);
  }
});

test("vendor templates substitute the part number", () => {
  const links = P.vendorLinks(COTS.vendors, "NAS1352N3-8");
  assert.ok(links.length >= 3);
  for (const l of links) {
    assert.ok(l.url.includes("NAS1352N3-8"), l.url);
    assert.ok(l.link.checked, "template has a check date");
  }
});
