import fs from "node:fs";
import path from "node:path";
const ROOT = "/home/user/Tally/src";
const css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
const lines = css.split("\n");
// Collect TS/TSX source text
const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(tsx?|ts)$/.test(f) && !/\.test\./.test(f)) files.push(p); } };
walk(ROOT);
const src = files.map((f) => fs.readFileSync(f, "utf8")).join("\n");

// 1. class names in CSS + first line
const classLines = new Map();
lines.forEach((l, i) => {
  if (l.includes("{") || /^[.:@a-z*].*,\s*$/i.test(l.trim())) {
    for (const m of l.matchAll(/\.([a-zA-Z][\w-]*)/g)) {
      if (/^\d/.test(m[1])) continue;
      if (!classLines.has(m[1])) classLines.set(m[1], []);
      classLines.get(m[1]).push(i + 1);
    }
  }
});
// dynamic class fragments used in templates
const dynamic = { "toast-confirm": /toast-\$\{/, "toast-streak": /toast-\$\{/, "toast-undo": /toast-\$\{/, azure: /accent-dot \$\{/, emerald: /accent-dot \$\{/, blush: /accent-dot \$\{/, greeting: /topbar-label \$\{phase\}/, day: /topbar-label \$\{phase\}/ };
const unused = [];
for (const [cls, ls] of classLines) {
  const re = new RegExp(`(["'\`\\s{])${cls.replace(/[-]/g, "\\-")}(["'\`\\s}$]|$)`, "m");
  const inSrc = re.test(src) || (dynamic[cls] && dynamic[cls].test(src));
  if (!inSrc) unused.push(`${cls} (styles.css:${ls.join(",")})`);
}
console.log("CLASSES IN CSS:", classLines.size);
console.log("UNUSED (not found in any .ts/.tsx):", unused.length); unused.forEach((u) => console.log("  ", u));

// 2. class names used in TSX but with no CSS rule
const used = new Set();
for (const m of src.matchAll(/className=\{?[`"]([^`"]+)[`"]/g)) for (const t of m[1].replace(/\$\{[^}]*\}/g, " ").split(/\s+/)) if (t) used.add(t);
for (const m of src.matchAll(/className\s*=\s*"([^"]+)"/g)) for (const t of m[1].split(/\s+/)) used.add(t);
for (const m of src.matchAll(/\? "\s*([\w-]+)"|: "\s*([\w-]+)"/g)) { const t = m[1] || m[2]; if (t) used.add(t); }
const noRule = [...used].filter((c) => !classLines.has(c) && /^[a-z][\w-]+$/.test(c));
console.log("\nUSED IN TSX WITHOUT A CSS RULE:", noRule.join(", "));

// 3. hardcoded colors outside :root token blocks
console.log("\nHARDCODED COLOURS OUTSIDE TOKEN BLOCKS:");
let inRoot = false; let depth = 0;
lines.forEach((l, i) => {
  if (/^\s*:root|^@media \(prefers-color-scheme/.test(l) && i < 160) inRoot = true;
  if (i >= 160) inRoot = false;
  if (!inRoot && /(#[0-9a-fA-F]{3,8}\b|rgba?\()/.test(l)) console.log(`  styles.css:${i + 1}: ${l.trim()}`);
});
// 4. px usages (excluding comments)
console.log("\nPX VALUES IN DECLARATIONS:");
lines.forEach((l, i) => { const t = l.trim(); if (/^\/?\*/.test(t)) return; if (/\d(\.\d+)?px/.test(t) && !/0px\)/.test(t)) console.log(`  styles.css:${i + 1}: ${t}`); });
// 5. selectors declared more than once at top level
console.log("\nSELECTORS WITH MULTIPLE RULE BLOCKS:");
const sel = new Map();
lines.forEach((l, i) => { const m = l.match(/^([^@\s/*][^{]*)\{\s*$/); if (m) { const s = m[1].trim(); if (!sel.has(s)) sel.set(s, []); sel.get(s).push(i + 1); } });
for (const [s, ls] of sel) if (ls.length > 1) console.log(`  ${s}: lines ${ls.join(", ")}`);
// 6. all distinct durations and easings
const durs = new Map(); const eases = new Map();
lines.forEach((l, i) => { for (const m of l.matchAll(/(\d+(?:\.\d+)?)ms/g)) { if (!durs.has(m[1])) durs.set(m[1], []); durs.get(m[1]).push(i + 1); } for (const m of l.matchAll(/cubic-bezier\([^)]*\)/g)) { if (!eases.has(m[0])) eases.set(m[0], []); eases.get(m[0]).push(i + 1); } });
console.log("\nDURATIONS (ms):", [...durs.keys()].map(Number).sort((a, b) => a - b).join(", "));
console.log("\nEASINGS:"); for (const [e, ls] of eases) console.log(`  ${e}  x${ls.length}  lines ${ls.join(",")}`);
// 7. z-index
console.log("\nZ-INDEX:"); lines.forEach((l, i) => { const m = l.match(/z-index:\s*(\d+)/); if (m) { let j = i; while (j > 0 && !lines[j].includes("{")) j--; console.log(`  ${m[1]}  ${lines[j].trim()}  (styles.css:${i + 1})`); } });
// 8. distinct font-size, radii, letter-spacing, font-weight
const grab = (prop) => { const m = new Map(); lines.forEach((l, i) => { const r = l.match(new RegExp(`^\\s*${prop}:\\s*([^;]+);`)); if (r) { if (!m.has(r[1])) m.set(r[1], []); m.get(r[1]).push(i + 1); } }); return m; };
for (const p of ["font-size", "border-radius", "letter-spacing", "font-weight", "line-height", "gap", "box-shadow"]) {
  const m = grab(p); console.log(`\n${p.toUpperCase()} (${m.size} distinct):`); for (const [v, ls] of [...m].sort()) console.log(`  ${v}  x${ls.length}  [${ls.slice(0, 12).join(",")}${ls.length > 12 ? ",…" : ""}]`);
}
