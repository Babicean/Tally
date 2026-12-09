import { chromium } from "playwright";
const OUT = "/tmp/claude-0/s/775355799286/scratchpad/pv";
import fs from "node:fs"; fs.mkdirSync(OUT, { recursive: true });
const URL = "file:///home/user/Tally/design-system-export/tally/preview.html";
let fails = 0; const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"}  ${n}`); if (!ok) fails++; };
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const errors = [];
async function page(w, h, scheme = "light") {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: scheme });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await p.goto(URL); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
  return { ctx, p };
}
// Desktop light
let { ctx, p } = await page(1280, 900);
check("Inter Variable loaded from the embedded data URI", await p.evaluate(() => document.fonts.check("600 16px 'Inter Variable'") && [...document.fonts].some((f) => f.family.includes("Inter") && f.status === "loaded")));
check("all 17 token swatches painted", (await p.locator(".pv-swatch").count()) === 17);
check("category grid has 8 tiles", (await p.locator("#pv-cat .cat-option").count()) === 8);
check("ring progress drawn (offset < circumference)", await p.evaluate(() => Number(document.querySelector("#pv-ring-progress").getAttribute("stroke-dashoffset")) < 728));
await p.waitForTimeout(700);
check("count-up reached 1,290", (await p.textContent("#hero-total")) === "1,290");
await p.screenshot({ path: `${OUT}/preview-desktop-light.png`, fullPage: true });
// interactions
await p.locator("#pv-range").fill("110"); await p.waitForTimeout(500);
check("past grace band → ring .over (warn)", await p.evaluate(() => document.querySelector("#pv-ring-progress").classList.contains("over")));
await p.locator("#pv-range").fill("101"); await p.waitForTimeout(100);
check("101% stays calm (inside 2% grace band)", await p.evaluate(() => !document.querySelector("#pv-ring-progress").classList.contains("over")));
await p.click('[data-pv-toast="undo"]'); await p.waitForTimeout(450);
check("undo toast shows with action", (await p.locator(".toast .toast-action").count()) === 1);
await p.click('[data-pv-open="pv-sheet-form"]'); await p.waitForTimeout(450);
check("sheet opens (centred card on wide screens)", await p.evaluate(() => { const s = document.querySelector(".sheet"); const r = s.getBoundingClientRect(); return r.width < 460 && getComputedStyle(s).borderBottomLeftRadius !== "0px"; }));
await p.keyboard.press("Escape"); await p.waitForTimeout(350);
check("Escape closes the sheet", (await p.locator(".sheet").count()) === 0);
await p.locator("#pv-bars .bar-hit").nth(2 + 1).click(); await p.waitForTimeout(100);
check("bar chart tap shows a value label", (await p.locator("#pv-bars .tip-value").count()) === 1);
await p.click("#pv-days .day-group:not(.day-gap) .day-toggle >> nth=1"); await p.waitForTimeout(350);
check("day group expands", (await p.locator("#pv-days .day-group.open").count()) === 1);
await p.locator("#pv-entries .entry-delete").first().click(); await p.waitForTimeout(400);
check("entry delete collapses the row and offers Undo", (await p.locator("#pv-entries .entry-shell").count()) === 2 && (await p.textContent(".toast")).includes("Entry deleted"));
await p.click(".toast-action"); await p.waitForTimeout(150);
check("Undo restores the row", (await p.locator("#pv-entries .entry-shell").count()) === 3);
await p.click("#pv-addform .add-submit"); await p.waitForTimeout(100);
check("empty submit → invalid field + error", (await p.locator("#pv-addform .field.invalid").count()) === 1 && (await p.locator("#pv-addform .add-error").count()) === 1);
await p.click('[data-pv-tab="2"]'); await p.waitForTimeout(350);
check("tab indicator moved to History", await p.evaluate(() => document.querySelector("#pv-tab-indicator").style.transform === "translateX(200%)"));
await p.click("#pv-accent [data-accent-opt=blush]"); await p.waitForTimeout(250);
check("accent switch sets data-accent=blush and repaints --bg", await p.evaluate(() => document.documentElement.dataset.accent === "blush" && getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() === "#fdf2f6"));
await p.click("#pv-theme [data-theme-opt=dark]"); await p.waitForTimeout(250);
check("theme switch to dark", await p.evaluate(() => getComputedStyle(document.body).backgroundColor === "rgb(12, 13, 16)"));
await p.screenshot({ path: `${OUT}/preview-desktop-dark-blush.png`, fullPage: false });
await ctx.close();
// Mobile 412 (the reference width) + sheet drag
({ ctx, p } = await page(412, 915));
check("root font 16px at 412 (same scaling as the app)", (await p.evaluate(() => getComputedStyle(document.documentElement).fontSize)) === "16px");
await p.click('[data-pv-open="pv-sheet-settings"]'); await p.waitForTimeout(450);
const h = await p.locator(".sheet-handle").boundingBox();
await p.mouse.move(h.x + h.width / 2, h.y + 20); await p.mouse.down();
for (let i = 1; i <= 12; i++) { await p.mouse.move(h.x + h.width / 2, h.y + 20 + i * 14); await p.waitForTimeout(16); }
await p.mouse.up(); await p.waitForTimeout(400);
check("drag down > 96px dismisses the sheet", (await p.locator(".sheet").count()) === 0);
await p.screenshot({ path: `${OUT}/preview-412-light.png`, fullPage: true });
await ctx.close();
console.log("JS/console errors:", errors.length ? errors : "none");
await b.close();
process.exit(fails || errors.length ? 1 : 0);
