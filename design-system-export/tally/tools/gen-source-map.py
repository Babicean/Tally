import re, json, os, subprocess
ROOT = "/home/user/Tally"
CSS = open(f"{ROOT}/src/styles.css").read().split("\n")
COMMIT = json.load(open(f"{ROOT}/design-system-export/tally/references/runtime-computed.json"))["meta"]["sourceCommit"]
# sections
starts = [i + 1 for i, l in enumerate(CSS) if l.startswith("/* ----") or l.startswith("/* ---------")]
def title(l):
    m = re.match(r"/\*\s*-+\s*(.*?)\s*-*\s*(\*/)?$", l); t = m.group(1).strip() if m else l
    return t or "Design tokens"
# rule selectors: strip comments (keep newlines), then scan braces
raw = "\n".join(CSS)
stripped = re.sub(r"/\*.*?\*/", lambda m: re.sub(r"[^\n]", " ", m.group(0)), raw, flags=re.S)
rules = []; depth = 0; seg_start = 0; stack = []
for idx, ch in enumerate(stripped):
    if ch == "{":
        seg = stripped[seg_start:idx]
        sel = " ".join(seg.split())
        lead = len(seg) - len(seg.lstrip())
        ln = stripped.count("\n", 0, seg_start + lead) + 1
        kind = "media" if sel.startswith("@media") else "keyframes" if sel.startswith("@keyframes") else ("frame" if (stack and stack[-1] == "keyframes") else "rule")
        if kind != "frame": rules.append((ln, sel, kind))
        stack.append(kind); seg_start = idx + 1
    elif ch == "}":
        if stack: stack.pop()
        seg_start = idx + 1
    elif ch == ";":
        seg_start = idx + 1
sec_of = lambda ln: max([s for s in starts if s <= ln], default=1)
out = [f"# Source map\n\nWhere every design decision lives in the Tally source. Repository `Babicean/Tally`, branch `claude/tally-delighters`, commit `{COMMIT}` (v2.20.1). All paths are relative to the repository root. Line numbers are exact for that commit.\n"]
out.append("""## 1. Files that define the design

| File | What it holds |
|---|---|
| `src/styles.css` (3,473 lines) | All styling: tokens, themes, accents, every component, motion, responsive and reduced-motion rules |
| `index.html` | Viewport meta (no zoom, `viewport-fit=cover`), `theme-color` per scheme, manifest and icons |
| `src/main.tsx:7-8` | Loads Inter Variable (`@fontsource-variable/inter`) and `styles.css`; applies theme and accent before first render |
| `src/lib/theme.ts` | Stamps `data-theme` / `data-accent` on `<html>`; syncs native status bar to `--bg` |
| `src/lib/fly.ts` | Fly-to-total chip animation; `haptic()` with the iOS impact mapping |
| `src/lib/burst.ts` | Particle burst and ember burst |
| `src/lib/goal.ts` | 2 % grace band (`GOAL_GRACE`), ring progress |
| `src/lib/greeting.ts` | Top-bar greeting periods and copy |
| `src/lib/format.ts` | Number, time and date formatting (locale-aware) |
| `src/hooks/useToast.ts` | Toast timing, hold/release, rotating confirmation copy |
| `src/components/Sheet.tsx` | Bottom-sheet behaviour: drag, flick, rubber band, focus, Escape, portal |
| `src/components/*.tsx` | Markup and per-component behaviour (table below) |
| `capacitor.config.ts` | iOS keyboard `resize: native`; Android background colour |
| `android/app/src/main/java/com/babicean/tally/MainActivity.java` | `setTextZoom(100)` (locks system font scaling), WebView scrollbar off |
| `public/manifest.webmanifest`, `public/icons/*` | PWA colours (`#f5f6f8`) and the brand icon (Tally-only) |
| `package.json` | Dependencies: React 18, Capacitor 8, `@fontsource-variable/inter` 5.2.8; no UI libraries |

## 2. Components → files → classes

| Component | File | Key classes / notes |
|---|---|---|
| App shell, tab bar, settings button | `src/App.tsx` (TABS 19-45; shell 124-147; tab bar 282-304) | `.app .top-bar .settings-btn .bottom-scrim .tabbar-wrap .tabbar .tab-indicator .tab` |
| Top bar label | `src/components/TopBar.tsx` (8-10 timings, 12-55 period icons, 96-114 markup) | `.wordmark .wordmark-btn .topbar-label .period-icon` |
| Live tab ring | `src/components/TabRing.tsx` | `.tab-ring .tab-ring-arc` |
| Menu icon | `src/components/UtensilsIcon.tsx` | fork + spoon SVG |
| Hero (date, status line, ring, display number, stat row, carousel, value list) | `src/components/Hero.tsx` (ring geometry 54-58, sparkles 60-83, flip 137-206, carousel 208-311, stat row 313-389, status line 391-417, no-goal 419-449, ring 451-541) | `.hero .hero-date .streak-line .ring .ring-* .hero-total .hero-caption .macro-* .hero-protein .protein-bar* .hero-track .hero-page .hero-dots .micro-* .goal-pill.ghost .hero-flip` |
| Count-up number | `src/components/AnimatedNumber.tsx` | 480 ms ease-out cubic |
| Chip row | `src/components/QuickAddChips.tsx` | `.chips .chip .chip-menu .chip-ghost .chip-plus .chip-label .chip-cal` |
| Quick-add form | `src/components/AddEntryForm.tsx` | `.card.add-card .add-fields .field .field-cal .unit .add-submit .add-macros-toggle .add-macros .add-error` |
| List rows with actions | `src/components/EntryList.tsx` | `.entry-*`, empty state `.card.empty` |
| Toast | `src/components/Toast.tsx`, `src/hooks/useToast.ts` | `.toast-wrap .toast .toast-check .toast-spark .toast-action .toast-streak` |
| Sheet primitive | `src/components/Sheet.tsx` | `.sheet-backdrop .sheet .sheet-handle .sheet-grabber .sheet-title .sheet-body .sheet-close` |
| Settings + account | `src/components/SettingsSheet.tsx` (account pane 409-779, settings pane 781-1151) | `.pane .settings-* .seg .seg-btn .accent-* .switch .target-* .data-* .acct-* .beta-chip .pw-toggle .acct-suggest .drill-back .settings-link .chevron .settings-foot` |
| Picker sheet | `src/components/MenuPickSheet.tsx` | `.pick-list .pick-row .menu-tile .menu-log` |
| Item sheet (fields, reveal, option grid) | `src/components/MenuItemSheet.tsx` | `.sheet-fields .sheet-name .add-micros .cat-grid .cat-option .sheet-actions .sheet-secondary` |
| Edit sheet (date-time field) | `src/components/EditEntrySheet.tsx` | `.sheet-when .when-display .when-input` |
| Checklist sheet | `src/components/MealSheet.tsx` | `.meal-picker .meal-option .meal-check .meal-total` |
| Single-field sheets | `src/components/GoalSheet.tsx`, `src/components/WeightSheet.tsx` | `.field.field-cal.sheet-field` |
| Backdate sheet | `src/components/BackdateSheet.tsx` | |
| Library list screen | `src/components/MenuScreen.tsx` | `.menu-head .menu-head-actions .menu-add .menu-list .menu-row .menu-main .menu-tile .menu-pin .menu-log` |
| Category glyphs | `src/components/CategoryIcon.tsx` | 8 stroke glyphs + "none" dot |
| Archive + insights screen | `src/components/HistoryScreen.tsx` | `.history-title .history-days .day-*` |
| Insights card | `src/components/InsightsCard.tsx` | `.insights-* .trend-* .tstat* .ifood* .isplit*` |
| Bar chart | `src/components/TrendChart.tsx` (geometry 24-30) | `.trend-chart .bar .stub .avg-line .baseline .axis-label .tip-value .bar-hit` |
| Flippable stat | `src/components/MacroStat.tsx` | `.tstat-flippable .flip-out .flip-in` |
| Metric card + line chart | `src/components/WeightCard.tsx` | `.trend-card .weight-card .weight-pill .exline .exdot .exval` |
| Onboarding | `src/components/Welcome.tsx` (timings 12-13) | `.welcome* .stroke*` |
""")
out.append("## 3. Icons (inline SVG locations)\n\n| Icon | File:line |\n|---|---|")
icons = [("Settings gear 19 px", "src/App.tsx:137"), ("History tab bars", "src/App.tsx:35"), ("Today tab ring", "src/components/TabRing.tsx:25"), ("Utensils (Menu tab, chip)", "src/components/UtensilsIcon.tsx:9"),
 ("Period icons ×4", "src/components/TopBar.tsx:29,36,43,49"), ("Sheet close ×", "src/components/Sheet.tsx:166"), ("Toast star / check", "src/components/Toast.tsx:44,56"), ("Submit +", "src/components/AddEntryForm.tsx:120"),
 ("Row repeat + / delete × −", "src/components/EntryList.tsx:172,190"), ("Empty: target", "src/components/EntryList.tsx:89"), ("Empty: utensils; pin star; log +", "src/components/MenuScreen.tsx:107,177,192"), ("Picker log +", "src/components/MenuPickSheet.tsx:63"),
 ("Empty: bar chart; day chevron", "src/components/HistoryScreen.tsx:154,234"), ("Status-line star; ring SVG", "src/components/Hero.tsx:399,464"), ("Checkbox tick", "src/components/MealSheet.tsx:126"), ("Password eye / closed; person", "src/components/SettingsSheet.tsx:667,683,1124"),
 ("Category glyphs", "src/components/CategoryIcon.tsx:24-91,124"), ("Bar chart", "src/components/TrendChart.tsx:63"), ("Line chart", "src/components/WeightCard.tsx:98")]
for n, l in icons: out.append(f"| {n} | `{l}` |")
out.append("\n## 4. Token declarations\n\n| Block | Lines |\n|---|---|\n| `:root` light tokens + safe areas | 10-43 |\n| Dark tokens (system preference) | 45-70 |\n| Dark tokens (forced `data-theme=\"dark\"`) | 73-96 |\n| Emerald light / system-dark / forced-dark | 103-108 / 110-118 / 120-126 |\n| Blush light / system-dark / forced-dark | 132-139 / 141-150 / 152-159 |\n| Accent picker dots (hard-coded) | 1179-1224 |\n| Root scaling `html { font-size: clamp(…) }` | 168-180 |\n| Body font stack | 186-196 |\n| Focus outline | 214-217 |\n| Reduced-motion clamp | 2594-2602 |\n| Wide-screen media queries | 1564-1610, 2606-2615 |\n")
out.append("## 5. Every CSS rule, by section\n\nGenerated from `src/styles.css`. Each entry is the line where the rule (or `@media` / `@keyframes`) starts. `style.css` in this export contains every one of these except the two marked *removed*.\n")
cur = None
for ln, sel, kind in rules:
    s = sec_of(ln)
    if s != cur:
        cur = s
        nxt = [x for x in starts if x > s]
        out.append(f"\n### {title(CSS[s-1])} (lines {s}-{(nxt[0]-1) if nxt else len(CSS)})\n")
    note = ""
    if sel == ".data-card": note = " *(removed: unused)*"
    if sel == ".welcome-leaving": note = " *(removed: unused)*"
    label = sel if kind != "keyframes" else sel
    out.append(f"- `{ln}` `{label}`{note}")
open(f"{ROOT}/design-system-export/tally/SOURCE-MAP.md", "w").write("\n".join(out) + "\n")
print("rules indexed:", sum(1 for r in rules if r[2] == "rule"), "keyframes:", sum(1 for r in rules if r[2] == "keyframes"), "media:", sum(1 for r in rules if r[2] == "media"))
