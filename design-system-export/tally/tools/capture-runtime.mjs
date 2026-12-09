import { chromium } from "playwright";
import fs from "node:fs";
import { execSync } from "node:child_process";

const OUT = "/home/user/Tally/design-system-export/tally/references";
const SHOTS = `${OUT}/screens`;
const BASE = "http://localhost:4173/";
const FIXED = "2026-12-09T18:30:00+11:00"; // a Wednesday evening, AEDT
const TZ = "Australia/Sydney";
const LOCALE = "en-AU";
const log = (...a) => console.log(...a);
const manifest = [];

/* ---------- demo data (generic, no personal data) ---------- */
function seed(opts) {
  const o = Object.assign({
    entriesToday: true, history: true, goal: 2200, theme: "light", accent: "azure",
    trackProtein: true, trackMicros: false, trackCaffeine: false, trackWeight: true,
    weightToday: false, menu: true, welcomed: true, session: false, unit: "kcal",
    over: false, unitHintSeen: true,
  }, opts);
  const pad = (n) => String(n).padStart(2, "0");
  const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const at = (daysAgo, h, m) => { const d = new Date(2026, 11, 9 - daysAgo, h, m, 0, 0); return d; };
  let n = 0;
  const e = (daysAgo, h, m, description, calories, protein, fat, micros) => {
    const d = at(daysAgo, h, m);
    const out = { id: `e${++n}`, calories, description, timestamp: d.getTime(), day: key(d), protein, fat };
    if (micros) out.micros = micros;
    return out;
  };
  const entries = [];
  if (o.entriesToday) {
    entries.push(
      e(0, 7, 45, "Oat porridge with berries", 380, 14, 9, { sodium: 90, potassium: 420, magnesium: 80, calcium: 160 }),
      e(0, 10, 30, "Flat white", 120, 6, 6, { calcium: 180, caffeine: 130 }),
      e(0, 12, 50, "Chicken salad wrap", 520, 38, 18, { sodium: 820, potassium: 560 }),
      e(0, 15, 10, "Flat white", 120, 6, 6, { calcium: 180, caffeine: 130 }),
      e(0, 18, 5, "Greek yoghurt", 150, 15, 4, { calcium: 200, potassium: 240 }),
    );
    if (o.over) entries.push(e(0, 18, 20, "Pasta bake", 1150, 42, 38));
  }
  if (o.history) {
    const days = [
      [1, [["Oat porridge with berries", 380, 14, 9], ["Flat white", 120, 6, 6], ["Banana", 105, 1, 0], ["Chicken salad wrap", 520, 38, 18], ["Salmon and rice", 690, 44, 24]]],
      [2, [["Flat white", 120, 6, 6], ["Banana", 105, 1, 0], ["Protein shake", 210, 30, 3], ["Stir-fry noodles", 740, 32, 22], ["Dark chocolate", 170, 2, 12]]],
      [3, [["Oat porridge with berries", 380, 14, 9], ["Flat white", 120, 6, 6], ["Chicken salad wrap", 520, 38, 18], ["Pasta bake", 820, 36, 28]]],
      // day 4 deliberately empty: a gap row
      [5, [["Flat white", 120, 6, 6], ["Banana", 105, 1, 0], ["Burrito bowl", 760, 40, 24], ["Greek yoghurt", 150, 15, 4]]],
      [6, [["Oat porridge with berries", 380, 14, 9], ["Protein shake", 210, 30, 3], ["Salmon and rice", 690, 44, 24]]],
      [7, [["Flat white", 120, 6, 6], ["Chicken salad wrap", 520, 38, 18], ["Stir-fry noodles", 740, 32, 22]]],
      [8, [["Banana", 105, 1, 0], ["Burrito bowl", 760, 40, 24], ["Dark chocolate", 170, 2, 12], ["Greek yoghurt", 150, 15, 4]]],
      [9, [["Oat porridge with berries", 380, 14, 9], ["Flat white", 120, 6, 6], ["Pasta bake", 820, 36, 28]]],
    ];
    const times = [[7, 50], [10, 20], [13, 0], [18, 40], [20, 15]];
    for (const [ago, list] of days) list.forEach(([d, c, p, f], i) => entries.push(e(ago, times[i][0], times[i][1], d, c, p, f)));
  }
  localStorage.setItem("tally.store", JSON.stringify({ version: 1, entries }));
  if (o.menu) {
    const now = new Date(2026, 11, 1).getTime();
    const items = [
      { id: "m1", name: "Oat porridge with berries", calories: 380, protein: 14, fat: 9, pinned: false, category: "meal", createdAt: now },
      { id: "m2", name: "Flat white", calories: 120, protein: 6, fat: 6, pinned: true, category: "coffee", createdAt: now + 1, micros: { calcium: 180, caffeine: 130 } },
      { id: "m3", name: "Chicken salad wrap", calories: 520, protein: 38, fat: 18, pinned: false, category: "meat", createdAt: now + 2 },
      { id: "m4", name: "Protein shake", calories: 210, protein: 30, fat: 3, pinned: true, category: "shake", createdAt: now + 3 },
      { id: "m5", name: "Greek yoghurt", calories: 150, protein: 15, fat: 4, pinned: false, category: "snack", createdAt: now + 4 },
      { id: "m6", name: "Sparkling water", calories: 0 + 1, protein: null, fat: null, pinned: false, category: "drink", createdAt: now + 5 },
      { id: "m7", name: "Dark chocolate", calories: 170, protein: 2, fat: 12, pinned: false, category: "sweet", createdAt: now + 6 },
      { id: "m8", name: "Usual breakfast", calories: 500, protein: 20, fat: 15, pinned: false, category: "meal", createdAt: now + 7, componentIds: ["m1", "m2"] },
    ];
    localStorage.setItem("tally.menu", JSON.stringify({ version: 1, items }));
  }
  if (o.trackWeight) {
    const weights = [];
    const base = [78.4, 78.6, 78.1, 78.0, 77.9, 78.2, 77.8, 77.6, 77.7, 77.4, 77.5, 77.2, 77.3, 77.0, 76.9, 77.1, 76.8, 76.7];
    base.forEach((kg, i) => { const ago = base.length - i + (o.weightToday ? -1 : 0); const d = at(ago, 8, 0); weights.push({ day: key(d), kg }); });
    localStorage.setItem("tally.weights", JSON.stringify({ version: 1, weights }));
  }
  localStorage.setItem("tally.settings", JSON.stringify({ version: 1, settings: {
    dailyGoal: o.goal, theme: o.theme, accent: o.accent, trackProtein: o.trackProtein, proteinTarget: 140, fatTarget: 70,
    trackWeight: o.trackWeight, goalSeen: true, unit: o.unit, unitHintSeen: o.unitHintSeen, trackMicros: o.trackMicros,
    trackCaffeine: o.trackCaffeine, microTargets: { sodium: 2000, potassium: 3800, magnesium: 400, calcium: 1000, caffeine: 400 }, showSteps: false,
  } }));
  if (o.welcomed) localStorage.setItem("tally.welcomed", "1");
  if (o.session) {
    localStorage.setItem("tally.session", JSON.stringify({ accessToken: "demo", refreshToken: "demo", expiresAt: 4102444800,
      user: { id: "00000000-0000-0000-0000-000000000000", email: "you@example.com", verified: true, createdAt: "2026-07-12T00:00:00Z" } }));
  }
}

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });

async function open({ w = 412, h = 915, dpr = 2, scheme = "light", seedOpts = {}, fresh = false, wait = 4300, reduce = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, colorScheme: scheme,
    timezoneId: TZ, locale: LOCALE, isMobile: true, hasTouch: true, reducedMotion: reduce ? "reduce" : "no-preference" });
  await ctx.route("**/auth/v1/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: "{}" }));
  await ctx.route("**/rest/v1/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(FIXED));
  if (!fresh) await page.addInitScript(seed, seedOpts);
  await page.goto(BASE);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(wait);
  return { ctx, page };
}

async function shot(page, name, meta = {}) {
  const vp = page.viewportSize();
  const file = `${name}.png`;
  await page.screenshot({ path: `${SHOTS}/${file}`, ...(meta.full ? { fullPage: true } : {}) });
  manifest.push({ file: `screens/${file}`, viewport: `${vp.width}x${vp.height}`, ...meta });
  log("  shot", file);
}

const tab = (page, label) => page.click(`.tab:has-text("${label}")`).then(() => page.waitForTimeout(500));
const sheetScroll = (page, frac) => page.evaluate((f) => { const b = document.querySelector(".sheet-body"); b.scrollTop = (b.scrollHeight - b.clientHeight) * f; }, frac);
const winScroll = (page, y) => page.evaluate((y) => window.scrollTo(0, y === "end" ? document.body.scrollHeight : y), y);

/* ---------- computed-value capture ---------- */
const PROPS = ["font-family", "font-size", "font-weight", "line-height", "letter-spacing", "text-transform", "color",
  "background-color", "background-image", "border-radius", "border-top", "box-shadow", "padding", "margin", "gap",
  "width", "height", "opacity", "backdrop-filter", "transition", "animation", "z-index", "position", "outline"];
async function measure(page, selectors) {
  return page.evaluate(({ selectors, PROPS }) => {
    const out = {};
    for (const s of selectors) {
      const el = document.querySelector(s);
      if (!el) { out[s] = null; continue; }
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const o = { rect: { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) } };
      for (const p of PROPS) { const v = cs.getPropertyValue(p); if (v && v !== "none" && v !== "normal" && v !== "auto" && v !== "0px" && v !== "rgba(0, 0, 0, 0)" && v !== "all 0s ease 0s" && v !== "none 0s ease 0s 1 normal none running") o[p] = v; }
      out[s] = o;
    }
    return out;
  }, { selectors, PROPS });
}
const runtime = { meta: {}, rootFontSize: {}, tokens: {}, components: {} };

/* ---------- 0. metadata ---------- */
runtime.meta = {
  sourceCommit: execSync("git -C /home/user/Tally rev-parse HEAD").toString().trim(),
  sourceBranch: "claude/tally-delighters", appVersion: JSON.parse(fs.readFileSync("/home/user/Tally/package.json", "utf8")).version,
  capturedWith: `Playwright ${JSON.parse(fs.readFileSync("node_modules/playwright/package.json", "utf8")).version}, Chromium ${browser.version()}`,
  server: "vite preview of `npm run build` (production bundle)", fixedClock: FIXED, timezone: TZ, locale: LOCALE,
  referenceViewport: "412x915 CSS px, deviceScaleFactor 2, isMobile, hasTouch",
  note: "Web build in desktop Chromium emulating a phone. Not the Android WebView or iOS WKWebView. Native safe-area insets are 0 here.",
};

/* ---------- 1. root font size across widths ---------- */
for (const w of [320, 360, 375, 390, 393, 412, 430, 768, 1024]) {
  const { ctx, page } = await open({ w, h: 800, dpr: 1, wait: 300 });
  runtime.rootFontSize[w] = await page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  await ctx.close();
}
log("root font", runtime.rootFontSize);

/* ---------- 2. token values per mode ---------- */
const TOKENS = ["--bg", "--card", "--card-press", "--ink", "--ink-2", "--ink-3", "--accent", "--accent-strong", "--accent-ink", "--accent-soft",
  "--accent-text", "--fill-quiet", "--danger", "--warn", "--hairline", "--shadow-card", "--shadow-float", "--blur-bg", "--focus-ring", "--sat", "--sab"];
const modes = [
  ["light/azure", "light", "light", "azure"], ["dark(forced)/azure", "dark", "light", "azure"], ["dark(system)/azure", "system", "dark", "azure"],
  ["light/emerald", "light", "light", "emerald"], ["dark(forced)/emerald", "dark", "light", "emerald"], ["dark(system)/emerald", "system", "dark", "emerald"],
  ["light/blush", "light", "light", "blush"], ["dark(forced)/blush", "dark", "light", "blush"], ["dark(system)/blush", "system", "dark", "blush"],
];
for (const [name, theme, scheme, accent] of modes) {
  const { ctx, page } = await open({ dpr: 1, scheme, seedOpts: { theme, accent }, wait: 300 });
  runtime.tokens[name] = await page.evaluate((T) => { const cs = getComputedStyle(document.documentElement); const o = {}; for (const t of T) o[t] = cs.getPropertyValue(t).trim(); o["body background"] = getComputedStyle(document.body).backgroundColor; o["body color"] = getComputedStyle(document.body).color; return o; }, TOKENS);
  await ctx.close();
}
log("tokens captured", Object.keys(runtime.tokens).length);

/* ---------- 3. full screen + sheet capture, light and dark ---------- */
const COMPONENT_SELECTORS = {
  today: [".app", ".top-bar", ".wordmark", ".settings-btn", ".hero", ".hero-date", ".streak-line", ".ring", ".ring-total", ".ring-caption", ".ring-track", ".ring-progress", ".macro-row", ".macro-cell", ".hero-protein", ".macro-label", ".protein-bar", ".protein-bar-fill", ".chips", ".chip-menu", ".chip:not(.chip-menu):not(.chip-ghost)", ".chip-ghost", ".chip-label", ".chip-cal", ".card.add-card", ".add-fields", ".field.field-cal", ".field.field-cal input", ".field-cal .unit", ".field:not(.field-cal)", ".field:not(.field-cal) input", ".add-submit", ".add-macros-toggle", ".section-label", ".section-label .count", ".card.entry-list", ".entry-row", ".entry-main", ".entry-title", ".entry-time", ".entry-count", ".entry-cal", ".entry-cal .unit", ".entry-repeat", ".entry-delete", ".bottom-scrim", ".tabbar-wrap", ".tabbar", ".tab-indicator", ".tab.active", ".tab:not(.active)"],
  menu: [".history-title", ".menu-head", ".menu-add:not(.quiet)", ".menu-add.quiet", ".card.menu-list", ".menu-row", ".menu-main", ".menu-tile", ".menu-name", ".menu-detail", ".menu-pin", ".menu-pin.pinned", ".menu-log"],
  history: [".history-title", ".card.insights-card", ".trend-label", ".seg.two", ".seg-btn.active", ".seg-btn:not(.active)", ".trend-avg", ".trend-avg .unit", ".trend-avg-caption", ".trend-chart", ".trend-chart .bar", ".trend-chart .bar.dim", ".trend-chart .axis-label", ".trend-chart .axis-label.today", ".trend-chart .avg-line", ".trend-stats", ".tstat", ".tstat-v", ".tstat-v .u", ".tstat-l", ".insights-sub", ".ifood", ".ifood-name", ".ifood-count", ".ifood-cal", ".insights-more", ".isplit", ".isplit-bar", ".isplit-fill", ".weight-card", ".weight-pill", ".exline", ".exdot", ".card.history-days", ".day-toggle", ".day-label", ".day-total", ".day-chevron", ".day-gap .day-label", ".day-gap-note", ".day-gap-add"],
  sheet: [".sheet-backdrop", ".sheet", ".sheet-handle", ".sheet-grabber", ".sheet-title", ".sheet-close", ".sheet-body", ".sheet-sub", ".settings-label", ".seg", ".seg-btn.active", ".seg-btn:not(.active)", ".accent-row", ".accent-btn.active", ".accent-dot", ".settings-row", ".settings-row-title", ".settings-row-sub", ".switch", ".switch.on", ".switch-knob", ".target-grid", ".target-label", ".target-cell .field input", ".target-note", ".data-sub", ".data-btn.primary", ".data-btn:not(.primary)", ".settings-link", ".settings-icon", ".chevron", ".settings-foot", ".settings-target"],
};

for (const scheme of ["light", "dark"]) {
  const T = scheme;
  log(`== ${T}`);
  // Welcome
  {
    const { ctx, page } = await open({ fresh: true, scheme, wait: 900 });
    await shot(page, `welcome--${T}`, { screen: "Welcome (first launch)", theme: T, accent: "azure" });
    if (T === "light") runtime.components["welcome"] = await measure(page, [".welcome", ".welcome-top", ".welcome-logo", ".welcome-mark", ".welcome-body", ".welcome-title", ".welcome-line", ".welcome-actions", ".welcome-actions .add-submit", ".welcome-actions .sheet-secondary"]);
    await ctx.close();
  }
  // Today: populated
  {
    const { ctx, page } = await open({ scheme, seedOpts: { theme: T } });
    await shot(page, `today--${T}`, { screen: "Today (goal ring, macros, chips, add form)", theme: T });
    if (T === "light") runtime.components["today"] = await measure(page, COMPONENT_SELECTORS.today);
    if (T === "dark") runtime.components["today-dark"] = await measure(page, [".card.add-card", ".chip", ".tabbar", ".tab-indicator", ".tab.active", ".field.field-cal", ".add-submit"]);
    await shot(page, `today-full--${T}`, { screen: "Today (full scroll height)", theme: T, full: true });
    await winScroll(page, "end"); await page.waitForTimeout(300);
    await shot(page, `today-scrolled--${T}`, { screen: "Today scrolled to entries; floating tab bar and scrim", theme: T });
    // field focus state
    await winScroll(page, 0); await page.waitForTimeout(200);
    await page.focus('.add-card input[aria-label="Calories"]'); await page.waitForTimeout(250);
    if (T === "light") runtime.components["field-focus"] = await measure(page, [".add-card .field.field-cal"]);
    await page.locator(".add-card").screenshot({ path: `${SHOTS}/state-field-focus--${T}.png` }); manifest.push({ file: `screens/state-field-focus--${T}.png`, screen: "Add form: field focus-within", theme: T, viewport: "element" });
    // error state
    await page.click(".add-card .add-submit"); await page.waitForTimeout(120);
    if (T === "light") runtime.components["field-invalid"] = await measure(page, [".add-card .field.invalid", ".add-error"]);
    await page.waitForTimeout(400);
    await page.locator(".add-card").screenshot({ path: `${SHOTS}/state-add-error--${T}.png` }); manifest.push({ file: `screens/state-add-error--${T}.png`, screen: "Add form: empty submit -> invalid field + error", theme: T, viewport: "element" });
    // macros reveal
    await page.click(".add-macros-toggle"); await page.waitForTimeout(250);
    await page.locator(".add-card").screenshot({ path: `${SHOTS}/state-add-macros--${T}.png` }); manifest.push({ file: `screens/state-add-macros--${T}.png`, screen: "Add form: + macros revealed", theme: T, viewport: "element" });
    // keyboard focus-visible on a button
    await page.keyboard.press("Escape"); await page.click("body", { position: { x: 5, y: 5 } }).catch(() => {});
    await page.focus(".settings-btn"); await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Tab"); await page.waitForTimeout(150);
    if (T === "light") runtime.components["focus-visible"] = await page.evaluate(() => { const a = document.activeElement; const cs = getComputedStyle(a); return { element: a.className, outline: cs.outline, outlineOffset: cs.outlineOffset }; });
    // confirm toast via chip
    await page.click(".chip:not(.chip-menu):not(.chip-ghost)"); await page.waitForTimeout(450);
    await shot(page, `toast-confirm--${T}`, { screen: "Confirm toast after one-tap chip log (fly-to-total in flight)", theme: T });
    if (T === "light") runtime.components["toast-confirm"] = await measure(page, [".toast-wrap", ".toast", ".toast-check", ".fly-cal"]);
    await page.waitForTimeout(1800);
    // undo toast via delete
    await winScroll(page, "end"); await page.waitForTimeout(200);
    await page.locator(".entry-delete").last().click(); await page.waitForTimeout(700);
    await shot(page, `toast-undo--${T}`, { screen: "Undo toast after deleting an entry", theme: T });
    if (T === "light") runtime.components["toast-undo"] = await measure(page, [".toast", ".toast-action"]);
    // edit entry sheet
    await page.waitForTimeout(400);
    await page.locator(".entry-main").first().click(); await page.waitForTimeout(500);
    await shot(page, `sheet-edit-entry--${T}`, { screen: "Edit entry sheet", theme: T });
    if (T === "light") runtime.components["sheet-edit-entry"] = await measure(page, [".sheet .field.sheet-name", ".sheet .sheet-fields", ".sheet .when-display", ".sheet-actions", ".sheet-actions .add-submit"]);
    await page.keyboard.press("Escape"); await page.waitForTimeout(400);
    // menu pick sheet
    await winScroll(page, 0); await page.waitForTimeout(200);
    await page.click(".chip-menu"); await page.waitForTimeout(500);
    await shot(page, `sheet-menu-pick--${T}`, { screen: "From the Menu picker sheet", theme: T });
    if (T === "light") runtime.components["sheet-menu-pick"] = await measure(page, [".pick-list", ".pick-row", ".pick-row .menu-tile", ".pick-row .menu-log"]);
    await page.keyboard.press("Escape"); await page.waitForTimeout(400);
    // weight sheet via ghost chip
    await page.click(".chip-ghost"); await page.waitForTimeout(500);
    await shot(page, `sheet-weight--${T}`, { screen: "Weight sheet (single-field sheet)", theme: T });
    if (T === "light") runtime.components["sheet-weight"] = await measure(page, [".sheet .field.sheet-field", ".sheet .field.sheet-field input"]);
    await page.keyboard.press("Escape"); await page.waitForTimeout(400);
    // settings sheet
    await page.click(".settings-btn"); await page.waitForTimeout(600);
    await shot(page, `sheet-settings-top--${T}`, { screen: "Settings sheet (top)", theme: T });
    if (T === "light") runtime.components["sheet-settings"] = await measure(page, COMPONENT_SELECTORS.sheet);
    await sheetScroll(page, 0.5); await page.waitForTimeout(250);
    await shot(page, `sheet-settings-middle--${T}`, { screen: "Settings sheet (middle: tracking switches + target grids)", theme: T });
    await sheetScroll(page, 1); await page.waitForTimeout(250);
    await shot(page, `sheet-settings-bottom--${T}`, { screen: "Settings sheet (bottom: your data, account row, footer)", theme: T });
    await page.click(".settings-link"); await page.waitForTimeout(500);
    await shot(page, `sheet-account-signed-out--${T}`, { screen: "Account pane (signed out, drill-in)", theme: T });
    await page.click('.sheet .sheet-secondary.quiet:has-text("Log in")'); await page.waitForTimeout(300);
    await shot(page, `sheet-account-login--${T}`, { screen: "Account pane: log-in form", theme: T });
    if (T === "light") runtime.components["sheet-account-login"] = await measure(page, [".drill-back", ".pw-toggle", ".sheet .sheet-secondary.quiet", ".sheet-actions"]);
    await page.keyboard.press("Escape"); await page.waitForTimeout(400);
    await ctx.close();
  }
  // Today: page two (electrolytes + caffeine)
  {
    const { ctx, page } = await open({ scheme, seedOpts: { theme: T, trackMicros: true, trackCaffeine: true } });
    await shot(page, `today-hero-page1-dots--${T}`, { screen: "Today hero with page dots (micros on)", theme: T });
    await page.locator(".hero-dot").nth(1).click(); await page.waitForTimeout(900);
    await shot(page, `today-hero-page2--${T}`, { screen: "Today hero page 2: electrolytes + caffeine rows", theme: T });
    if (T === "light") runtime.components["hero-page2"] = await measure(page, [".hero-dots", ".hero-dot", ".hero-dot.active", ".micro-panel", ".micro-ratio-v", ".micro-ratio-l", ".micro-row", ".micro-label", ".micro-value", ".micro-target", ".micro-unit", ".micro-bar"]);
    await ctx.close();
  }
  // Today: no goal
  {
    const { ctx, page } = await open({ scheme, seedOpts: { theme: T, goal: null } });
    await shot(page, `today-no-goal--${T}`, { screen: "Today without a goal (free-standing total, ghost pill)", theme: T });
    if (T === "light") runtime.components["today-no-goal"] = await measure(page, [".hero-total", ".hero-caption", ".goal-pill.ghost"]);
    await page.click(".goal-pill.ghost"); await page.waitForTimeout(500);
    await shot(page, `sheet-goal--${T}`, { screen: "Goal sheet", theme: T });
    await ctx.close();
  }
  // Today: over goal (amber)
  {
    const { ctx, page } = await open({ scheme, seedOpts: { theme: T, over: true } });
    await shot(page, `today-over-goal--${T}`, { screen: "Today past the goal grace band (warn amber ring)", theme: T });
    if (T === "light") runtime.components["today-over"] = await measure(page, [".ring-progress.over"]);
    await ctx.close();
  }
  // Today: empty day (streak toast on first log)
  {
    const { ctx, page } = await open({ scheme, seedOpts: { theme: T, entriesToday: false } });
    await shot(page, `today-empty--${T}`, { screen: "Today with nothing logged (empty state card)", theme: T });
    if (T === "light") runtime.components["empty"] = await measure(page, [".card.empty", ".empty-icon", ".empty-title", ".empty-sub"]);
    await page.click(".chip:not(.chip-menu):not(.chip-ghost)"); await page.waitForTimeout(820);
    await shot(page, `toast-streak--${T}`, { screen: "Streak toast + particle burst on first log of the day", theme: T });
    if (T === "light") runtime.components["toast-streak"] = await measure(page, [".toast.toast-streak", ".toast-spark", ".burst-p"]);
    await ctx.close();
  }
  // Greeting phase
  {
    const { ctx, page } = await open({ scheme, seedOpts: { theme: T }, wait: 900 });
    await page.locator(".top-bar").screenshot({ path: `${SHOTS}/state-topbar-greeting--${T}.png` }); manifest.push({ file: `screens/state-topbar-greeting--${T}.png`, screen: "Top bar greeting phase (first ~3.8 s)", theme: T, viewport: "element" });
    await page.waitForTimeout(3600);
    await page.locator(".top-bar").screenshot({ path: `${SHOTS}/state-topbar-weekday--${T}.png` }); manifest.push({ file: `screens/state-topbar-weekday--${T}.png`, screen: "Top bar resting weekday", theme: T, viewport: "element" });
    await ctx.close();
  }
  // Menu
  {
    const { ctx, page } = await open({ scheme, seedOpts: { theme: T } });
    await tab(page, "Menu");
    await shot(page, `menu--${T}`, { screen: "Menu tab (list card, pin + log actions)", theme: T });
    if (T === "light") runtime.components["menu"] = await measure(page, COMPONENT_SELECTORS.menu);
    await page.click(".menu-add:not(.quiet)"); await page.waitForTimeout(500);
    await shot(page, `sheet-menu-item-new--${T}`, { screen: "New menu item sheet (category grid)", theme: T });
    if (T === "light") runtime.components["sheet-menu-item"] = await measure(page, [".sheet-fields", ".cat-grid", ".cat-option", ".sheet .field.sheet-name"]);
    await page.keyboard.press("Escape"); await page.waitForTimeout(400);
    await page.locator(".menu-main").nth(1).click(); await page.waitForTimeout(500);
    await shot(page, `sheet-menu-item-edit--${T}`, { screen: "Edit item sheet (selected category, destructive secondary)", theme: T });
    if (T === "light") runtime.components["sheet-menu-item-edit"] = await measure(page, [".cat-option.selected", ".sheet-secondary:not(.quiet)", ".add-micros", ".sheet .add-macros-toggle"]);
    await page.keyboard.press("Escape"); await page.waitForTimeout(400);
    await page.click(".menu-add.quiet"); await page.waitForTimeout(500);
    await page.locator(".meal-option").nth(0).click(); await page.locator(".meal-option").nth(1).click(); await page.waitForTimeout(200);
    await shot(page, `sheet-meal--${T}`, { screen: "New meal sheet (checklist picker, running total)", theme: T });
    if (T === "light") runtime.components["sheet-meal"] = await measure(page, [".meal-picker", ".meal-option", ".meal-option.on", ".meal-check", ".meal-check.on", ".meal-option-name", ".meal-option-cal", ".meal-total"]);
    await ctx.close();
  }
  // Menu empty
  {
    const { ctx, page } = await open({ scheme, seedOpts: { theme: T, menu: false } });
    await tab(page, "Menu");
    await shot(page, `menu-empty--${T}`, { screen: "Menu empty state", theme: T });
    await ctx.close();
  }
  // History
  {
    const { ctx, page } = await open({ scheme, seedOpts: { theme: T } });
    await tab(page, "History");
    await shot(page, `history--${T}`, { screen: "History (Insights card)", theme: T });
    await page.locator(".insights-card .bar-hit").nth(3).click(); await page.waitForTimeout(200);
    await page.locator(".insights-card .trend-chart").screenshot({ path: `${SHOTS}/state-chart-tap--${T}.png` }); manifest.push({ file: `screens/state-chart-tap--${T}.png`, screen: "Bar chart with a tapped day (value label, others dimmed)", theme: T, viewport: "element" });
    if (T === "light") runtime.components["history"] = await measure(page, COMPONENT_SELECTORS.history);
    await shot(page, `history-full--${T}`, { screen: "History (full scroll height)", theme: T, full: true });
    await page.locator(".day-group:not(.day-gap) .day-toggle").nth(1).click(); await page.waitForTimeout(500);
    await page.locator(".day-group.open").scrollIntoViewIfNeeded(); await page.evaluate(() => window.scrollBy(0, -120)); await page.waitForTimeout(300);
    await shot(page, `history-days--${T}`, { screen: "History day list: expanded day, gap row", theme: T });
    if (T === "light") runtime.components["history-day-open"] = await measure(page, [".day-group.open .day-chevron", ".day-entry", ".day-entry-time", ".day-entry-title", ".day-entry-cal", ".backdate-btn"]);
    await page.click(".day-gap .day-toggle"); await page.waitForTimeout(500);
    await shot(page, `sheet-backdate--${T}`, { screen: "Backdate sheet (add to a past day)", theme: T });
    await ctx.close();
  }
  // History empty
  {
    const { ctx, page } = await open({ scheme, seedOpts: { theme: T, history: false, entriesToday: false, trackWeight: false } });
    await tab(page, "History");
    await shot(page, `history-empty--${T}`, { screen: "History empty state", theme: T });
    await ctx.close();
  }
  // Account signed in
  {
    const { ctx, page } = await open({ scheme, seedOpts: { theme: T, session: true } });
    await page.click(".settings-btn"); await page.waitForTimeout(500);
    await page.click(".settings-link"); await page.waitForTimeout(500);
    await shot(page, `sheet-account-signed-in--${T}`, { screen: "Account pane (signed in, demo address)", theme: T });
    if (T === "light") runtime.components["sheet-account"] = await measure(page, [".acct-card", ".acct-avatar", ".acct-email", ".acct-since", ".beta-chip"]);
    await page.locator('.sheet-secondary:has-text("Delete account")').click(); await page.waitForTimeout(200);
    await shot(page, `sheet-account-delete-confirm--${T}`, { screen: "Two-tap destructive confirmation (Delete account)", theme: T });
    await ctx.close();
  }
}

/* ---------- 4. accents ---------- */
for (const accent of ["emerald", "blush"]) for (const scheme of ["light", "dark"]) {
  const { ctx, page } = await open({ scheme, seedOpts: { theme: scheme, accent } });
  await shot(page, `today--${scheme}--${accent}`, { screen: `Today, ${accent} accent`, theme: scheme, accent });
  await page.click(".settings-btn"); await page.waitForTimeout(600);
  await shot(page, `sheet-settings-top--${scheme}--${accent}`, { screen: `Settings, ${accent} accent`, theme: scheme, accent });
  await ctx.close();
}

/* ---------- 5. other viewports (light) ---------- */
for (const [w, h, label] of [[375, 667, "375x667"], [320, 568, "320x568"], [430, 932, "430x932"]]) {
  const v = { w, h };
  { const { ctx, page } = await open({ ...v, fresh: true, wait: 900 }); await shot(page, `welcome--light--${label}`, { screen: "Welcome", theme: "light" }); await ctx.close(); }
  const { ctx, page } = await open({ ...v, seedOpts: {} });
  await shot(page, `today--light--${label}`, { screen: "Today", theme: "light" });
  runtime.components[`today@${label}`] = await measure(page, [".ring", ".ring-total", ".hero-date", ".chip", ".card.add-card", ".add-fields", ".add-submit", ".tabbar", ".tab.active", ".section-label"]);
  await tab(page, "Menu"); await shot(page, `menu--light--${label}`, { screen: "Menu", theme: "light" });
  await tab(page, "History"); await shot(page, `history--light--${label}`, { screen: "History", theme: "light" });
  await page.click(".settings-btn"); await page.waitForTimeout(600);
  await shot(page, `sheet-settings-top--light--${label}`, { screen: "Settings sheet", theme: "light" });
  runtime.components[`sheet@${label}`] = await measure(page, [".sheet", ".sheet-title", ".seg-btn.active", ".switch"]);
  await ctx.close();
}

/* ---------- 6. wide screen: centred sheet ---------- */
{
  const { ctx, page } = await open({ w: 1024, h: 768, dpr: 1, seedOpts: {} });
  await shot(page, `today--light--1024x768`, { screen: "Today on a wide screen (content capped at 32.5rem)", theme: "light" });
  runtime.components["wide"] = await measure(page, [".app", ".tabbar", ".hero"]);
  await page.click(".settings-btn"); await page.waitForTimeout(600);
  await shot(page, `sheet-settings--light--1024x768`, { screen: "Sheet as a centred card at >= 40rem", theme: "light" });
  runtime.components["wide-sheet"] = await measure(page, [".sheet", ".sheet-backdrop", ".sheet-grabber"]);
  await ctx.close();
}

/* ---------- 7. reduced motion ---------- */
{
  const { ctx, page } = await open({ reduce: true, seedOpts: {} });
  runtime.components["reduced-motion"] = await measure(page, [".screen", ".sheet-backdrop", ".ring-progress", ".tab-indicator"]);
  await ctx.close();
}

fs.writeFileSync(`${OUT}/runtime-computed.json`, JSON.stringify(runtime, null, 1));
fs.writeFileSync(`${OUT}/screens-manifest.json`, JSON.stringify({ meta: runtime.meta, screens: manifest }, null, 1));
await browser.close();
log("DONE", manifest.length, "screenshots");
