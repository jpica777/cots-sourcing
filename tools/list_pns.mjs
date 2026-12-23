/* Print every part number the site can show, as JSON: [{ pn, std, spellings }].
 *
 * Usage: node tools/list_pns.mjs > SCRATCH/pns.json
 *
 * Table standards: every row a vendor lists or a spec sheet defines.
 * Code standards: every valid combination of codes (numbers the sheet rules
 * out are skipped). Connectors: numbers on DLA's QPL sheet.
 * spellings: the same number as stores write it. The site's own parser must
 * read each spelling back as the same part, so none is a guess.
 */
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
for (const [, src] of html.matchAll(/<script src="([^"]+)"/g)) {
  if (/^(app|stock|finder)\.js$/.test(src)) continue;
  vm.runInThisContext(fs.readFileSync(path.join(root, src), "utf8"), { filename: src });
}
const { COTS } = globalThis, P = COTS.pn, out = new Map();

function add(std, pn) {
  if (out.has(pn)) return;
  const tries = [pn, pn.replace(/^([A-Z]+\d+)-(?=[A-Z])/, "$1"), pn.replace(/^([A-Z]+\d+)(?=[A-Z])/, "$1-"), pn.replace(/^(AN\d+(?:DDH|DD|CH|C|H))(?=\d)/, "$1-"),
    pn.replace(/^(MS21209[CF]\d\d)(?=\d\d)/, "$1-")];
  const spellings = [...new Set(tries)].filter((s) => P.parse(std, s).pn === pn);
  out.set(pn, { pn, std: std.id, spellings });
}
for (const std of COTS.standards) {
  if (std.family === "connectors") {
    for (const pn of Object.keys(COTS.qpl39012.pins)) if (P.parse(std, pn).sel) add(std, pn);
  } else if (std.mode === "table") {
    for (const r of [...(COTS.listings[std.id] || []), ...(COTS.sheetRows[std.id] || [])]) add(std, r.pn);
  } else {
    let sels = [{}];
    for (const seg of std.segments) {
      const vals = [];
      if (seg.type === "number") { for (let n = seg.min; n <= seg.max; n++) if (!seg.valid || seg.valid(n)) vals.push(n); }
      else vals.push(...seg.options.map((o) => o.code));
      sels = sels.flatMap((s) => vals.filter((v) => !(seg.decode && seg.decode(v, s).status === "absent")).map((v) => ({ ...s, [seg.key]: v })));
    }
    for (const s of sels) add(std, P.build(std, s));
  }
}
process.stdout.write(JSON.stringify([...out.values()]));
