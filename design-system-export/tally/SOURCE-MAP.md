# Source map

Where every design decision lives in the Tally source. Repository `Babicean/Tally`, branch `claude/tally-delighters`, commit `6125e3a9e941e861d790fec56e9b12f2a5ae6be6` (v2.20.1). All paths are relative to the repository root. Line numbers are exact for that commit.

## 1. Files that define the design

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

## 3. Icons (inline SVG locations)

| Icon | File:line |
|---|---|
| Settings gear 19 px | `src/App.tsx:137` |
| History tab bars | `src/App.tsx:35` |
| Today tab ring | `src/components/TabRing.tsx:25` |
| Utensils (Menu tab, chip) | `src/components/UtensilsIcon.tsx:9` |
| Period icons ×4 | `src/components/TopBar.tsx:29,36,43,49` |
| Sheet close × | `src/components/Sheet.tsx:166` |
| Toast star / check | `src/components/Toast.tsx:44,56` |
| Submit + | `src/components/AddEntryForm.tsx:120` |
| Row repeat + / delete × − | `src/components/EntryList.tsx:172,190` |
| Empty: target | `src/components/EntryList.tsx:89` |
| Empty: utensils; pin star; log + | `src/components/MenuScreen.tsx:107,177,192` |
| Picker log + | `src/components/MenuPickSheet.tsx:63` |
| Empty: bar chart; day chevron | `src/components/HistoryScreen.tsx:154,234` |
| Status-line star; ring SVG | `src/components/Hero.tsx:399,464` |
| Checkbox tick | `src/components/MealSheet.tsx:126` |
| Password eye / closed; person | `src/components/SettingsSheet.tsx:667,683,1124` |
| Category glyphs | `src/components/CategoryIcon.tsx:24-91,124` |
| Bar chart | `src/components/TrendChart.tsx:63` |
| Line chart | `src/components/WeightCard.tsx:98` |

## 4. Token declarations

| Block | Lines |
|---|---|
| `:root` light tokens + safe areas | 10-43 |
| Dark tokens (system preference) | 45-70 |
| Dark tokens (forced `data-theme="dark"`) | 73-96 |
| Emerald light / system-dark / forced-dark | 103-108 / 110-118 / 120-126 |
| Blush light / system-dark / forced-dark | 132-139 / 141-150 / 152-159 |
| Accent picker dots (hard-coded) | 1179-1224 |
| Root scaling `html { font-size: clamp(…) }` | 168-180 |
| Body font stack | 186-196 |
| Focus outline | 214-217 |
| Reduced-motion clamp | 2594-2602 |
| Wide-screen media queries | 1564-1610, 2606-2615 |

## 5. Every CSS rule, by section

Generated from `src/styles.css`. Each entry is the line where the rule (or `@media` / `@keyframes`) starts. `style.css` in this export contains every one of these except the two marked *removed*.


### Design tokens (lines 1-97)

- `10` `:root`
- `45` `@media (prefers-color-scheme: dark)`
- `46` `:root:not([data-theme="light"])`
- `73` `:root[data-theme="dark"]`

### Emerald accent (Settings → Accent) (lines 98-218)

- `103` `:root[data-accent="emerald"]`
- `110` `@media (prefers-color-scheme: dark)`
- `111` `:root[data-accent="emerald"]:not([data-theme="light"])`
- `120` `:root[data-theme="dark"][data-accent="emerald"]`
- `132` `:root[data-accent="blush"]`
- `141` `@media (prefers-color-scheme: dark)`
- `142` `:root[data-accent="blush"]:not([data-theme="light"])`
- `152` `:root[data-theme="dark"][data-accent="blush"]`
- `162` `*`
- `168` `html`
- `182` `html::-webkit-scrollbar`
- `186` `body`
- `198` `button`
- `206` `input`
- `214` `:focus-visible`

### App shell (lines 219-328)

- `221` `.app`
- `232` `.top-bar`
- `238` `.settings-btn`
- `254` `.settings-btn:hover`
- `258` `.settings-btn:active`
- `262` `.settings-btn.spinning svg`
- `266` `@keyframes gear-spin`
- `275` `.wordmark`
- `288` `.wordmark-btn`
- `295` `.wordmark-btn.spinning`
- `299` `@keyframes wordmark-spin`
- `308` `@media (prefers-reduced-motion: reduce)`
- `309` `.wordmark-btn.spinning`
- `314` `.screen`
- `318` `@keyframes screen-in`

### Today: hero (lines 329-375)

- `331` `.hero`
- `336` `.hero-date`
- `344` `.hero-total`
- `354` `.hero-total.pulse`
- `358` `@keyframes total-pulse`
- `370` `.hero-caption`

### Goal ring (lines 376-497)

- `378` `.hero-ring`
- `382` `.ring`
- `389` `.ring svg`
- `394` `.ring-track`
- `399` `.ring-progress`
- `408` `.ring-progress.over`
- `412` `.ring-inner`
- `421` `.ring-total`
- `430` `.ring-total.pulse`
- `434` `.ring-caption`
- `440` `.hero-protein`
- `451` `.protein-bar`
- `460` `.protein-bar-fill`
- `467` `.goal-pill`
- `484` `.goal-pill:active`
- `488` `.goal-pill.ghost`
- `494` `.goal-pill.ghost:hover`

### Quick-add chips (lines 498-569)

- `500` `.chips`
- `509` `.chips::-webkit-scrollbar`
- `513` `.chip`
- `528` `.chip:active`
- `534` `.chip-label`
- `542` `.chip-plus`
- `547` `.chip-cal`
- `555` `.chip-menu`
- `563` `.chip-ghost`

### From-the-Menu picker (Today) (lines 570-603)

- `572` `.pick-list`
- `581` `.pick-list::-webkit-scrollbar`
- `585` `.pick-row`
- `596` `.pick-row:active`
- `600` `.pick-row + .pick-row`

### Streak (lines 604-657)

- `606` `.streak-line`
- `619` `.streak-line .steps-note`
- `627` `.streak-line .steps-dot`
- `631` `@keyframes streak-in`
- `642` `.burst-p`
- `650` `.ember-p`

### Ambient ring sparkles (lines 658-688)

- `660` `.sparkle`
- `668` `@keyframes sparkle-in`
- `679` `@keyframes sparkle-twinkle`

### Flying calorie chip (lines 689-705)

- `691` `.fly-cal`

### Toast (lines 706-775)

- `708` `.toast-wrap`
- `719` `.toast`
- `733` `@keyframes toast-in`
- `744` `.toast-check`
- `748` `.toast-streak`
- `755` `.toast-spark`
- `759` `@keyframes spark-spin`
- `768` `.toast-action`

### Sheets (lines 776-1226)

- `778` `.sheet-backdrop`
- `789` `.sheet-backdrop.closing, .sheet.closing`
- `796` `.sheet-backdrop.closing`
- `800` `@keyframes backdrop-in`
- `809` `@keyframes backdrop-out`
- `818` `.sheet`
- `836` `.sheet-handle`
- `840` `.sheet-body`
- `852` `.sheet-body::-webkit-scrollbar`
- `858` `.sheet::after`
- `870` `.sheet.dragged`
- `875` `.sheet.dragging`
- `879` `.sheet.closing`
- `883` `@keyframes sheet-up`
- `892` `@keyframes sheet-down`
- `903` `.sheet-handle`
- `913` `.sheet-handle:active`
- `917` `.sheet-grabber`
- `925` `.sheet-title`
- `933` `.sheet-close`
- `948` `.sheet-close:active`
- `952` `.sheet-sub`
- `958` `.sheet form`
- `962` `.sheet-fields`
- `968` `.sheet-name`
- `972` `.sheet-field`
- `976` `.sheet .field`
- `980` `.cat-grid`
- `987` `.cat-option`
- `1005` `.cat-option:active`
- `1009` `.cat-option.selected`
- `1015` `.settings-label`
- `1024` `.seg`
- `1034` `.seg-btn`
- `1047` `.seg-btn.active`
- `1053` `.settings-row`
- `1060` `.settings-row-text`
- `1065` `.settings-row-title`
- `1071` `.settings-row-sub`
- `1079` `.settings-note`
- `1086` `.settings-inline-btn`
- `1094` `.switch`
- `1105` `.switch.on`
- `1109` `.switch-knob`
- `1121` `.switch.on .switch-knob`
- `1125` `.settings-target`
- `1131` `.settings-goal`
- `1136` `.pane .data-sub`
- `1140` `.data-note`
- `1146` `.accent-row`
- `1156` `.accent-btn`
- `1173` `.accent-btn.active`
- `1179` `.accent-dot`
- `1186` `.accent-dot.azure`
- `1190` `.accent-dot.emerald`
- `1194` `.accent-dot.blush`
- `1199` `@media (prefers-color-scheme: dark)`
- `1200` `:root:not([data-theme="light"]) .accent-dot.azure`
- `1204` `:root:not([data-theme="light"]) .accent-dot.emerald`
- `1208` `:root:not([data-theme="light"]) .accent-dot.blush`
- `1214` `:root[data-theme="dark"] .accent-dot.azure`
- `1218` `:root[data-theme="dark"] .accent-dot.emerald`
- `1222` `:root[data-theme="dark"] .accent-dot.blush`

### Settings drill-in (Account) (lines 1227-1486)

- `1229` `@keyframes pane-in-right`
- `1240` `@keyframes pane-in-left`
- `1251` `.pane-enter`
- `1255` `.pane-enter-back`
- `1259` `.settings-link`
- `1268` `.settings-link:active`
- `1272` `.chevron`
- `1280` `.drill-back`
- `1292` `.drill-back span`
- `1298` `.acct-card`
- `1305` `.acct-avatar`
- `1318` `.acct-id`
- `1322` `.acct-email`
- `1329` `.acct-since`
- `1336` `.beta-chip`
- `1349` `.acct-note`
- `1356` `.acct-note .beta-chip`
- `1362` `.settings-icon`
- `1374` `.settings-icon.avatar`
- `1381` `.pw-toggle`
- `1394` `.pw-toggle:hover, .pw-toggle[aria-pressed="true"]`
- `1399` `.acct-suggest`
- `1405` `.acct-suggest strong`
- `1409` `.suggest-actions`
- `1415` `.suggest-use`
- `1421` `.suggest-keep`
- `1426` `.sheet-secondary.quiet`
- `1430` `.sheet-secondary.quiet:hover`
- `1434` `.sheet-actions .add-submit:disabled`
- `1438` `.settings-target input`
- `1442` `.sheet-when`
- `1449` `.when-display`
- `1454` `.sheet-when .when-input`
- `1463` `.backdate-btn`
- `1478` `.backdate-btn:hover`
- `1483` `.hero-protein.met`

### v2.16: macro row (lines 1487-1611)

- `1491` `.macro-row`
- `1499` `.macro-cell`
- `1506` `.macro-cell .hero-protein, .macro-cell .hero-protein.fat`
- `1511` `.macro-label`
- `1517` `.macro-cell .protein-bar`
- `1523` `.hero-protein.carbs`
- `1527` `.settings-foot`
- `1535` `.sheet-actions`
- `1542` `.sheet-actions .add-submit`
- `1551` `.sheet-secondary`
- `1560` `.sheet-secondary:hover`
- `1564` `@media (min-width: 40rem)`
- `1565` `.sheet-backdrop`
- `1570` `.sheet`
- `1577` `.sheet.closing`
- `1581` `.sheet-grabber`
- `1586` `.sheet::after`
- `1590` `@keyframes sheet-pop`
- `1601` `@keyframes sheet-fade`

### Cards (lines 1612-1638)

- `1614` `.card`
- `1620` `.section-label`
- `1632` `.section-label .count`

### Add form (lines 1639-1779)

- `1641` `.add-card`
- `1645` `.add-fields`
- `1652` `.field`
- `1661` `.field:focus-within`
- `1669` `.field input:focus-visible`
- `1674` `.field input`
- `1684` `.field input::placeholder`
- `1688` `.field-cal input`
- `1700` `.field-cal .unit`
- `1709` `.field.invalid`
- `1714` `@keyframes shake`
- `1730` `.add-macros-toggle`
- `1740` `.add-macros-toggle::after`
- `1746` `.add-macros`
- `1753` `.add-error`
- `1759` `.add-submit`
- `1772` `.add-submit:hover`
- `1776` `.add-submit:active`

### Entry list (lines 1780-1944)

- `1782` `.entry-list`
- `1786` `.entry-shell`
- `1794` `.entry-shell.leaving`
- `1799` `.entry-shell.entering`
- `1803` `@keyframes entry-in`
- `1814` `.entry-clip`
- `1819` `.entry-row`
- `1826` `@media (hover: hover)`
- `1827` `.entry-row:hover`
- `1832` `.entry-row:active, .menu-row:active, .day-group:active`
- `1838` `.entry-shell + .entry-shell .entry-row`
- `1842` `.entry-main`
- `1853` `.entry-text`
- `1858` `.entry-title`
- `1867` `.entry-time`
- `1874` `.entry-count`
- `1887` `.entry-repeat`
- `1904` `.entry-repeat:active`
- `1908` `.entry-cal`
- `1915` `.entry-cal .unit`
- `1922` `.entry-delete`
- `1936` `.entry-delete:hover`
- `1941` `.entry-delete:active`

### Empty states (lines 1945-1969)

- `1947` `.empty`
- `1952` `.empty-icon`
- `1959` `.empty-title`
- `1964` `.empty-sub`

### History (lines 1970-2246)

- `1972` `.history-title`
- `1979` `.trend-card`
- `1984` `.trend-head`
- `1991` `.trend-label`
- `1999` `.trend-avg`
- `2006` `.trend-avg .unit`
- `2014` `.trend-avg-caption`
- `2020` `.trend-chart`
- `2026` `.trend-chart .bar`
- `2031` `.trend-chart .bar.dim`
- `2035` `.trend-chart .bar-hit`
- `2039` `.trend-chart .stub`
- `2043` `.trend-chart .baseline`
- `2048` `.trend-chart .avg-line`
- `2055` `.trend-chart .axis-label`
- `2062` `.trend-chart .axis-label.today`
- `2067` `.trend-chart .tip-value`
- `2076` `.trend-stats`
- `2084` `.tstat`
- `2092` `.tstat-v`
- `2099` `.tstat-v .u`
- `2105` `.tstat-l`
- `2110` `.history-days`
- `2115` `.history-empty`
- `2119` `.day-group + .day-group`
- `2123` `.day-toggle`
- `2133` `.day-toggle:active`
- `2137` `.day-label`
- `2143` `.day-total`
- `2149` `.day-total .unit`
- `2156` `.day-chevron`
- `2162` `.day-group.open .day-chevron`
- `2166` `.day-detail`
- `2172` `.day-group.open .day-detail`
- `2176` `.day-detail-clip`
- `2181` `.day-entry`
- `2188` `.day-entry:first-child`
- `2192` `.day-entry:last-child`
- `2196` `.day-entry-time`
- `2204` `.day-entry-title`
- `2213` `.day-entry-cal`
- `2219` `.day-entry-cal .unit`
- `2227` `.day-gap .day-label`
- `2232` `.day-gap-note`
- `2237` `.day-gap-add`

### Menu screen (lines 2247-2388)

- `2249` `.menu-head`
- `2256` `.menu-add`
- `2268` `.menu-add:active`
- `2272` `.menu-list`
- `2277` `.menu-row`
- `2284` `@media (hover: hover)`
- `2285` `.menu-row:hover`
- `2290` `.menu-row + .menu-row`
- `2294` `.menu-pin`
- `2309` `.menu-pin.pinned`
- `2313` `.menu-pin:active`
- `2317` `.menu-main`
- `2328` `.menu-tile`
- `2339` `.menu-text`
- `2344` `.menu-name`
- `2353` `.menu-detail`
- `2366` `.menu-log`
- `2381` `.menu-log:hover`
- `2385` `.menu-log:active`

### Data / backup card (lines 2389-2425)

- `2391` `.data-card` *(removed: unused)*
- `2395` `.data-sub`
- `2401` `.data-actions`
- `2407` `.data-btn`
- `2417` `.data-btn:active`
- `2421` `.data-btn.primary`

### Tab bar (lines 2426-2518)

- `2428` `.bottom-scrim`
- `2439` `.tabbar-wrap`
- `2450` `.tabbar`
- `2465` `.tab-indicator`
- `2477` `.tab`
- `2493` `.tab.active`
- `2497` `.tab svg`
- `2502` `.tab-ring-arc`
- `2509` `.tab-ring.over .tab-ring-arc`
- `2513` `@media (prefers-reduced-motion: reduce)`
- `2514` `.tab-ring-arc`

### Invisible hit-area padding (lines 2519-2591)

- `2526` `.chip, .seg-btn, .toast-action, .weight-pill, .entry-repeat, .entry-delete, .insights-more, .drill-back, .backdate-btn`
- `2538` `.chip::after, .seg-btn::after, .tab::after, .switch::after, .toast-action::after, .weight-pill::after, .entry-repeat::after, .entry-delete::after, .insights-more::after, .drill-back::after, .backdate-btn::after, .sheet-close::after`
- `2555` `.chip::after`
- `2561` `.switch::after`
- `2565` `.toast-action::after`
- `2569` `.weight-pill::after`
- `2575` `.entry-repeat::after`
- `2579` `.entry-delete::after`
- `2583` `.insights-more::after, .drill-back::after`
- `2588` `.sheet-close::after`

### Motion preferences (lines 2592-2603)

- `2594` `@media (prefers-reduced-motion: reduce)`
- `2595` `*, *::before, *::after`

### Wider screens (lines 2604-2625)

- `2606` `@media (min-width: 40rem)`
- `2607` `.app`
- `2611` `.hero`
- `2618` `.protein-bar-fill.fat`
- `2622` `.hero-protein.fat`

### v2.7: weight tracking + meals (lines 2626-2764)

- `2629` `.weight-pill`
- `2645` `.weight-pill:active`
- `2649` `.weight-pill.ghost`
- `2656` `.exline-chart`
- `2660` `.exline`
- `2668` `.exdot`
- `2674` `.exdot.now`
- `2678` `.exval`
- `2682` `.weight-card`
- `2687` `.menu-head-actions`
- `2693` `.menu-add.quiet`
- `2700` `.meal-picker`
- `2709` `.meal-option`
- `2720` `.meal-option.on`
- `2724` `.meal-check`
- `2735` `.meal-check.on`
- `2740` `.meal-option-name`
- `2749` `.meal-option-cal`
- `2756` `.meal-total`

### Welcome (one-time landing page for fresh installs) (lines 2765-2880)

- `2767` `.welcome`
- `2782` `.welcome-top, .welcome-body`
- `2787` `.welcome-leaving` *(removed: unused)*
- `2791` `@keyframes welcome-in`
- `2800` `@keyframes welcome-out`
- `2809` `@media (prefers-reduced-motion: reduce)`
- `2810` `.welcome, .welcome-leaving`
- `2816` `.welcome-top`
- `2828` `.welcome-logo`
- `2837` `.welcome-body`
- `2845` `.welcome-mark`
- `2854` `.welcome-title`
- `2868` `.welcome-line`
- `2876` `.welcome-actions`

### Welcome delighter: the tally draws itself (lines 2881-3010)

- `2886` `.welcome.striking .welcome-top, .welcome.striking .welcome-body, .welcome.striking .welcome-actions`
- `2892` `@keyframes fade-away`
- `2901` `.welcome.striking`
- `2906` `.welcome-strokes`
- `2914` `.stroke-group`
- `2924` `.welcome.striking .stroke-group`
- `2929` `.stroke`
- `2940` `.welcome.striking .stroke`
- `2944` `.stroke.s1`
- `2949` `.stroke.s2`
- `2954` `.stroke.s3`
- `2959` `.stroke.s4`
- `2964` `.stroke-slash`
- `2976` `.welcome.striking .stroke-slash`
- `2981` `@keyframes stroke-in`
- `2990` `@keyframes slash-in`
- `2999` `@keyframes strokes-pop`

### Insights card (History) (lines 3011-3142)

- `3013` `.insights-card`
- `3018` `.seg.two`
- `3022` `.insights-empty`
- `3028` `.insights-stats`
- `3032` `.insights-sub`
- `3041` `.insights-foods`
- `3046` `.ifood`
- `3056` `.ifood:last-child`
- `3060` `.ifood-name`
- `3068` `.ifood-count`
- `3074` `.ifood-cal`
- `3082` `.ifood-cal .u, .tstat-v .u`
- `3088` `.insights-note`
- `3094` `.insights-split`
- `3101` `.isplit`
- `3109` `.isplit-label`
- `3116` `.isplit-hours`
- `3121` `.isplit-bar`
- `3128` `.isplit-fill`
- `3136` `.isplit-cal`

### Macro stat flip (protein <-> fat) (lines 3143-3226)

- `3145` `.tstat-flippable`
- `3150` `.tstat-flippable .tstat-l`
- `3156` `.hero-flip`
- `3163` `.hero-flip.eflip-out`
- `3167` `.hero-flip.eflip-in`
- `3171` `@media (prefers-reduced-motion: reduce)`
- `3172` `.hero-flip.eflip-out, .hero-flip.eflip-in`
- `3178` `.tstat.flip-out`
- `3182` `.tstat.flip-in`
- `3186` `@keyframes stat-flip-out`
- `3195` `@keyframes stat-flip-in`
- `3204` `@media (prefers-reduced-motion: reduce)`
- `3205` `.tstat.flip-out, .tstat.flip-in`
- `3212` `.insights-card .trend-avg`
- `3216` `.insights-more`

### v2.17: electrolytes (lines 3227-3389)

- `3232` `.hero-track`
- `3241` `.hero-track::-webkit-scrollbar`
- `3245` `.hero-page`
- `3253` `.hero-page-micros`
- `3258` `.hero-dots`
- `3265` `.hero-dot`
- `3279` `.hero-dot.active`
- `3285` `.hero-dot::after`
- `3293` `.micro-panel`
- `3298` `.micro-ratio`
- `3305` `.micro-ratio-v`
- `3313` `.micro-ratio-l`
- `3319` `.micro-row`
- `3327` `.micro-row + .micro-row`
- `3331` `.micro-label`
- `3337` `.micro-value`
- `3345` `.micro-value.over`
- `3349` `.micro-value.met`
- `3353` `.micro-target, .micro-unit`
- `3359` `.micro-unit`
- `3363` `.micro-bar`
- `3370` `.protein-bar-fill.limit`
- `3374` `.protein-bar-fill.over`
- `3379` `.add-micros`
- `3386` `.add-micros .unit`

### v2.17.1: compact target grids in Settings (lines 3390-3429)

- `3394` `.target-grid`
- `3401` `.target-cell`
- `3408` `.target-label`
- `3414` `.target-cell .field input`
- `3419` `.target-cell .field .unit`
- `3423` `.target-note`

### v2.18: top bar greeting (lines 3430-3473)

- `3433` `.topbar-label`
- `3440` `.period-icon`
- `3445` `@keyframes topbar-in`
- `3456` `@keyframes period-rise`
- `3467` `@media (prefers-reduced-motion: reduce)`
- `3468` `.topbar-label, .period-icon`
