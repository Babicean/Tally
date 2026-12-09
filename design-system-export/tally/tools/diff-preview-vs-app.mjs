import { chromium } from "playwright";
import fs from "node:fs";
const RT = JSON.parse(fs.readFileSync("/home/user/Tally/design-system-export/tally/references/runtime-computed.json", "utf8"));
const PROPS = ["font-family", "font-size", "font-weight", "line-height", "letter-spacing", "color", "background-color", "border-radius", "box-shadow", "padding", "gap"];
const FIXED_H = new Set([".add-submit", ".entry-repeat", ".entry-delete", ".menu-log", ".menu-pin", ".sheet-close", ".switch", ".switch-knob", ".chip-menu", ".chip:not(.chip-menu):not(.chip-ghost)", ".tab.active", ".tab:not(.active)", ".seg-btn.active", ".seg-btn:not(.active)", ".field.field-cal", ".field:not(.field-cal)", ".settings-btn", ".menu-tile", ".acct-avatar", ".hero-dot", ".tabbar", ".tab-indicator", ".data-btn.primary", ".data-btn:not(.primary)", ".menu-add:not(.quiet)", ".menu-add.quiet", ".cat-option", ".meal-check", ".beta-chip", ".entry-count", ".day-toggle"]);
// states in the app capture whose selectors also exist in the catalogue (light, azure, 412)
const STATES = ["today", "menu", "history", "sheet-settings", "toast-undo", "hero-page2", "empty", "sheet-account", "sheet-meal", "sheet-menu-item", "sheet-menu-item-edit", "today-no-goal", "history-day-open"];
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, colorScheme: "light" });
const p = await ctx.newPage();
await p.goto("file:///home/user/Tally/design-system-export/tally/preview.html");
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
// put the catalogue in the states the app capture had: undo toast, an open day
await p.click('[data-pv-toast="undo"]'); await p.waitForTimeout(500);
await p.click("#pv-days .day-group:not(.day-gap) .day-toggle >> nth=1"); await p.waitForTimeout(400);
const ALIAS = { ".add-submit": ".add-fields .add-submit", ".trend-chart .axis-label": "#pv-bars .axis-label", ".hero-dot": ".hero-dot:not(.active)" };
// catalogue-only layout overrides (inline padding on the hero specimen, chip row not bleeding): excluded and reported
const CHROME = new Set([".hero|padding", ".chips|padding"]);
const results = []; const seen = new Set();
for (const st of STATES) {
  const app = RT.components[st]; if (!app) continue;
  for (const [sel, a] of Object.entries(app)) {
    if (!a || seen.has(sel)) continue;
    const pv = await p.evaluate(({ sel, PROPS }) => {
      // skip catalogue-chrome matches (.pv-reset type samples) and template content
      const el = [...document.querySelectorAll(sel.alias || sel.sel)].find((e) => !e.closest(".pv-type, .pv-header, template"));
      if (!el) return null;
      const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); const o = { h: +r.height.toFixed(2) };
      for (const k of PROPS) o[k] = cs.getPropertyValue(k); return o;
    }, { sel: { sel, alias: ALIAS[sel] }, PROPS });
    if (!pv) continue;
    seen.add(sel);
    for (const k of PROPS) {
      const av = a[k] ?? null; if (av === null) continue; // app omitted defaults; compare only values the app reported
      if (CHROME.has(sel + "|" + k)) { results.push({ state: st, sel, prop: k, app: av, pv: pv[k], ok: true, chrome: true }); continue; }
      results.push({ state: st, sel, prop: k, app: av, pv: pv[k], ok: av === pv[k] });
    }
    if (FIXED_H.has(sel)) results.push({ state: st, sel, prop: "height", app: a.rect.h, pv: pv.h, ok: Math.abs(a.rect.h - pv.h) < 0.6 });
  }
}
const bad = results.filter((r) => !r.ok);
const sels = new Set(results.map((r) => r.sel));
const chrome = results.filter((r) => r.chrome);
console.log("excluded catalogue-layout overrides:", chrome.map((r) => `${r.sel} ${r.prop} (app ${r.app}, catalogue ${r.pv})`).join("; "));
const report = { excludedCatalogueOverrides: chrome, comparedSelectors: sels.size, comparedValues: results.length, matching: results.length - bad.length, mismatches: bad };
fs.writeFileSync("/tmp/claude-0/s/775355799286/scratchpad/pv/diff.json", JSON.stringify(report, null, 1));
console.log(`selectors compared: ${sels.size}, values compared: ${results.length}, matching: ${results.length - bad.length}, mismatches: ${bad.length}`);
for (const r of bad) console.log(`  ${r.sel} [${r.prop}] app=${r.app} | preview=${r.pv}  (${r.state})`);
await b.close();
