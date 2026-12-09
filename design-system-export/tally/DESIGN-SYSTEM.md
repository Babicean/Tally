# Tally Design System

The visual language of **Tally** (a calm, minimal daily calorie tracker by Babicean), extracted from the running app so that other apps can be built as its siblings.

This is an **extraction**, not a redesign. Every value below exists in Tally today. Where Tally is inconsistent, the inconsistency is documented (see `AUDIT.md`), not fixed.

| | |
|---|---|
| Source | `Babicean/Tally`, branch `claude/tally-delighters` |
| Commit | `6125e3a9e941e861d790fec56e9b12f2a5ae6be6` (app v2.20.1, 2026-11-11) |
| Main source files | `src/styles.css` (3,473 lines, hand-written), `src/components/*.tsx`, `src/lib/{fly,burst,theme,format,greeting,goal}.ts` |
| Runtime capture | Production build (`vite preview`) in Chromium 158 via Playwright 1.58.2, 412×915 CSS px reference viewport, DPR 2, `en-AU`, `Australia/Sydney`, clock fixed at 2026-12-09 18:30 |
| Companion files | `tokens.json`, `style.css`, `COMPONENTS.md`, `PAGE-TEMPLATES.md`, `UX-PATTERNS.md`, `AI-INSTRUCTIONS.md`, `SOURCE-MAP.md`, `AUDIT.md`, `preview.html`, `references/` |

## How to read the labels

Every significant value carries one of these tags.

| Tag | Meaning |
|---|---|
| **[S]** | Verified source value, read directly from code. File and line given. |
| **[R]** | Runtime-computed value, measured with `getComputedStyle` / `getBoundingClientRect` in the built app at 412 px wide (root font 16 px) unless stated. Stored in `references/runtime-computed.json`. |
| **[I]** | Inferred: a consistent pattern visible across the code, not written down as a rule anywhere. |
| **[Doc]** | Explicitly documented decision, from code comments or the project's own onboarding notes (`CLAUDE.md`). |
| **[Rec]** | Recommendation for sibling apps. Not part of Tally. |

---

## 1. Character in one paragraph [I]

Porcelain-grey page, white cards with almost invisible shadows, one saturated accent used sparingly, and very large tabular numerals as the heroes of each screen. Type is Inter at four weights; hierarchy comes from weight and ink level (three greys) far more than from size jumps. There are no borders anywhere: separation is done with surface colour, soft shadow, and 1 px hairlines inside cards. Everything is rounded (cards 1.25rem, fields 0.875rem, pills fully round). Motion is springy but short (140 to 400 ms), and every celebration is small, rare and skippable. Nothing is red unless it destroys data; "over the goal" is a calm amber. The whole UI is one proportional design that scales linearly with screen width.

---

## 2. Scaling model (read this first) [S][R]

Tally sizes **everything** in `rem`, and the root font size is fluid:

```css
html { font-size: clamp(13.5px, 3.8835vw, 16.7px); }   /* styles.css:176 */
```

- `3.8835vw` is exactly 16 px at a 412 px-wide viewport (the reference device). [Doc] styles.css:170-175
- Below about 347 px the floor holds at 13.5 px; at about 430 px and wider the ceiling holds at 16.7 px.
- Result: every phone renders the same layout, linearly scaled. Ratios, spacing and typography stay identical.

Measured root size by viewport width [R]:

| Width (px) | 320 | 360 | 375 | 390 | 393 | **412** | 430 | 768 | 1024 |
|---|---|---|---|---|---|---|---|---|---|
| Root font | 13.5 | 13.98 | 14.56 | 15.15 | 15.26 | **16.0** | 16.70 | 16.7 | 16.7 |

Consequences:

- A value written `0.875rem` is 14 px on the reference device, 12.74 px on a 375 px phone, 11.81 px at 320 px. All px figures in these docs are at 412 px unless noted.
- Media queries use `rem` too, but **in media queries `rem` is the browser default (16 px), not the clamp**: `@media (min-width: 40rem)` fires at 640 px. [S] styles.css:1564, 2606 [I]
- A few values intentionally escape the scale: input text is `max(1.0625rem, 16px)` so iOS never zooms on focus [S] styles.css:1680-1681; chart labels are fixed `11px`/`12px` SVG text [S] styles.css:2056, 2068; display numerals use `clamp(…, vw, …)` [S] styles.css:346, 422.
- `px` is otherwise reserved for hairlines (1 px, 0.5 px), outline widths, shadow geometry and tiny motion offsets. [Doc] CLAUDE.md "px only for sub-pixel hairlines" [S]
- Text zoom is locked: Android `WebView.setTextZoom(100)` (MainActivity.java:26) and `-webkit-text-size-adjust: 100%` (styles.css:169). The viewport meta disables pinch zoom (`maximum-scale=1.0, user-scalable=no`, index.html:6). [S] System font-size settings therefore do **not** enlarge Tally's text; the layout instead scales with screen width.

---

## 3. Colour

### 3.1 Semantic tokens (the only colours components may use) [S][R]

Defined as CSS custom properties on `:root` (styles.css:10-43) and overridden for dark (45-96) and accent families (98-159). Values below were read from source **and** confirmed at runtime in all eight modes (171 comparisons, all equal; see `AUDIT.md` §Verification).

| Token | Role | Light (Azure) | Dark "Graphite" (Azure) |
|---|---|---|---|
| `--bg` | Page background; also field and segmented-track fill | `#f5f6f8` porcelain | `#0c0d10` |
| `--card` | Raised surface: cards, sheets, pills, chips, selected segment | `#ffffff` | `#1e2126` |
| `--card-press` | Pressed / hovered row | `#f8f9fb` | `#262a30` |
| `--ink` | Primary text | `#1b1d22` | `#f4f5f7` |
| `--ink-2` | Secondary text, inactive controls | `#6b6e76` | `#a3a7b0` |
| `--ink-3` | Tertiary text: placeholders, units, chevrons, quiet labels | `#a9acb4` | `#757983` |
| `--accent` | Progress, switch on, chart bars, active dot | `#2e6be6` | `#5d8dff` |
| `--accent-strong` | Filled primary buttons | `#2559c9` | `#5d8dff` |
| `--accent-ink` | Text/icon on a filled accent | `#ffffff` | `#0a1226` |
| `--accent-soft` | Tinted fill behind accent text/icons | `rgba(46,107,230,0.09)` | `rgba(93,141,255,0.16)` |
| `--accent-text` | Accent at text size (links, active tab) | `= --accent` | `= --accent` |
| `--fill-quiet` | Quiet raised fill for small secondary buttons on cards | `= --bg` | `rgba(255,255,255,0.07)` |
| `--danger` | Destructive actions, error text | `#c0453e` | `#d8655d` |
| `--warn` | Over goal / over limit (never red) | `#b5822f` | `#d9a54a` |
| `--hairline` | Dividers, progress tracks, switch-off fill, ghost outlines | `rgba(27,29,34,0.07)` | `rgba(255,255,255,0.09)` |
| `--blur-bg` | Frosted tab-bar fill | `rgba(255,255,255,0.72)` | `rgba(20,22,26,0.78)` |
| `--focus-ring` | Keyboard focus outline | `rgba(46,107,230,0.8)` | `rgba(93,141,255,0.8)` |
| `--shadow-card` | Resting elevation | see §6 | see §6 |
| `--shadow-float` | Floating elevation | see §6 | see §6 |

Light-mode `--bg` is also the browser `theme-color` and manifest background (`#f5f6f8`); dark `theme-color` is `#0c0d10` (index.html:9-10). [S]

### 3.2 Accent families [S][R]

Settings offers three accents; only accent-family tokens change, surfaces and inks stay put. Azure is the default (no attribute). Others set `data-accent` on `<html>`.

| Token | Azure light | Azure dark | Emerald light | Emerald dark | Blush light | Blush dark |
|---|---|---|---|---|---|---|
| `--accent` | `#2e6be6` | `#5d8dff` | `#149e60` | `#27a468` | `#f472b6` | `#f472b6` |
| `--accent-strong` | `#2559c9` | `#5d8dff` | `#16a563` | `#27a468` | `#ec4899` | `#f472b6` |
| `--accent-ink` | `#ffffff` | `#0a1226` | `#ffffff` | `#06130c` | `#ffffff` | `#24070f` |
| `--accent-soft` | a 0.09 | a 0.16 | `rgba(20,158,96,0.1)` | `rgba(39,164,104,0.16)` | `rgba(244,114,182,0.12)` | `rgba(244,114,182,0.16)` |
| `--accent-text` | `= accent` | `= accent` | `= accent` | `= accent` | `#db2777` | `#db2777` ⚠ |
| `--focus-ring` | a 0.8 | a 0.8 | `rgba(20,158,96,0.8)` | 0.8 system / **0.45 forced** ⚠ | `rgba(236,72,153,0.8)` | 0.8 system / **0.45 forced** ⚠ |
| `--bg` | `#f5f6f8` | `#0c0d10` | `#f5f6f8` | `#0c0d10` | **`#fdf2f6`** (tinted) | `#0c0d10` |

⚠ = inconsistency confirmed at runtime; see `AUDIT.md` A1 and A2. A yellow "Honey" family was tried and retired because no shade was both yellow and legible [Doc] CLAUDE.md; traces remain in comments (AUDIT A9).

The accent picker shows a coloured dot per family using hard-coded hexes that mirror the tokens (styles.css:1186-1224). [S]

### 3.3 How colour is used [I]

- **One accent, sparingly.** The accent marks progress, the single primary action per view, links and active state. Body text, titles and numerals are never accent-coloured, except small "met target" values and the streak line.
- **Three inks for hierarchy.** `--ink` for content, `--ink-2` for supporting text and inactive controls, `--ink-3` for the quietest information (units, placeholders, empty-day labels). Units after numbers are almost always `--ink-2` or `--ink-3` at a smaller size.
- **Tint, don't fill.** Secondary accent actions use `--accent-soft` fill with `--accent-text` content (chips, round icon buttons, badges, avatar, data primary pill). Solid accent fill is reserved for the main submit/primary button and the switch.
- **Status.** `--warn` amber for over-goal/over-limit (ring, bars, values); `--danger` only for destructive buttons, delete hover, invalid-field halo and error text. There is no green "success" colour; success is the accent. [Doc] "never red" for the goal: CLAUDE.md; lib/goal.ts:1-7.
- **Never hardcode** in components: use tokens. [Doc] CLAUDE.md. (Tally itself breaks this in a handful of places, listed in AUDIT A4.)

### 3.4 Gradients [S]

Exactly one: the bottom scrim that fades content out under the floating tab bar.

```css
.bottom-scrim { height: calc(8.75rem + var(--sab)); background: linear-gradient(to top, var(--bg) 42%, transparent); }  /* styles.css:2428-2437 */
```

No gradients on surfaces, buttons or text. [I]

### 3.5 Measured contrast (WCAG 2.x) [R]

| Pair | Ratio | | Pair | Ratio |
|---|---|---|---|---|
| ink on bg, light | 15.59 | | ink on bg, dark | 17.81 |
| ink-2 on card, light | 5.10 | | ink-2 on card, dark | 6.70 |
| ink-2 on bg, light | 4.72 | | ink-3 on card, dark | 3.70 |
| ink-3 on card, light | **2.27** | | ink-3 on bg, dark | 4.46 |
| ink-3 on bg, light | **2.10** | | azure accent on card, dark | 5.17 |
| azure accent on card, light | 4.81 | | accent-ink on azure, dark | 5.96 |
| white on azure strong, light | 6.27 | | danger on card, dark | 4.57 |
| danger on card, light | 5.05 | | warn on card, dark | 7.25 |
| warn on card, light | **3.39** | | blush #db2777 on dark card | **3.51** |
| emerald accent on card, light | **3.45** | | white on emerald strong, light | **3.18** |
| white on blush strong, light | **3.53** | | blush accent-text on card, light | 4.60 |

Bold = below 4.5:1. `--ink-3` is used deliberately for non-essential text (units, placeholders, empty-day notes), which is a known trade-off, not an accident [I]. See AUDIT A11.

---

## 4. Typography

### 4.1 Family [S]

```css
font-family: "Inter Variable", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;  /* styles.css:189-191 */
```

- Inter variable (weight axis 100 to 900), bundled with `@fontsource-variable/inter@5.2.8`, imported once in `src/main.tsx:7`. Subsets are latin, latin-ext, cyrillic, greek, vietnamese, by unicode range. Normal style only; no italics anywhere.
- Body defaults: `1rem`, `line-height: 1.45`, `-webkit-font-smoothing: antialiased`, `text-rendering: optimizeLegibility` (styles.css:186-196).
- Buttons and inputs inherit font (styles.css:198-209).
- Numbers that change or align use `font-variant-numeric: tabular-nums` (totals, values, counts, chart tips, stats). [S] 23 declarations. [I] Rule: any number that updates live or sits in a column is tabular.

### 4.2 Weights [S]

| Weight | Use | Count in CSS |
|---|---|---|
| 400 | Body, captions, meta, inputs (inherited, never declared) | implicit |
| 500 | List titles, chip labels, units after values, secondary counts | 15 |
| 550 | Once: meal option names (styles.css:2746) | 1 |
| 600 | The workhorse: labels, buttons, values, overlines, tabs | 45 |
| 700 | Numerals, titles, badges, the + glyph | 16 |

### 4.3 Type roles [S][R]

All sizes from `styles.css`; px at 412 px measured at runtime. Line height px values are computed (`font-size × line-height`).

| Role | Size | px@412 | Weight | Line height | Letter spacing | Case | Example selectors |
|---|---|---|---|---|---|---|---|
| Display total | `clamp(4.25rem, 21vw, 5.75rem)` | 86.52 | 700 | 1.05 | -0.045em | | `.hero-total` (344) |
| Ring total | `clamp(2.75rem, 13vw, 3.5rem)` | 53.56 | 700 | 1.05 | -0.04em | | `.ring-total` (421) |
| Ratio value | 2.25rem | 36 | 700 | 1.05 | -0.02em | | `.micro-ratio-v` (3305) |
| Page title | 2.125rem | 34 | 700 | 1.45 | -0.03em | | `.history-title` (1972) |
| Headline | 1.5625rem | 25 | 700 | 1.2 | -0.02em | | `.welcome-title` (2854) |
| Metric | 1.5rem | 24 | 700 | 1.45 | -0.02em | | `.trend-avg` (1999) |
| Sheet title | 1.375rem | 22 | 700 | 1.45 | -0.01em | | `.sheet-title` (925) |
| Avatar initial | 1.25rem | 20 | 700 | | | | `.acct-avatar` (1305) |
| Button large | 1.0625rem | 17 | 600 | 1.45 | | | `.sheet-actions .add-submit` (1542) |
| Stat value | 1.0625rem | 17 | 700 | 1.45 | -0.01em | | `.tstat-v` (2092) |
| Empty title | 1.0625rem | 17 | 600 | | | | `.empty-title` (1959) |
| Input | `max(1.0625rem, 16px)` | 17 | 400 (600 numeric) | 1.45 | | | `.field input` (1674) |
| Body / list title | 1rem | 16 | 400 / 500 | 1.45 | | | `body`, `.entry-title`, `.menu-name`, `.day-label` |
| Row value | 1rem | 16 | 600 | 1.45 | | | `.entry-cal`, `.day-total` |
| Label | 0.9375rem | 15 | 600 | 1.45 | | | `.tab`, `.seg-btn`, `.toast`, `.settings-row-title`, `.sheet-secondary` |
| Secondary | 0.9375rem | 15 | 400 | 1.45 | | | `.sheet-sub`, `.empty-sub`, `.ring-caption` |
| Chip | **0.9075rem** | 14.52 | 500 | 1.45 | | | `.chip` (513) one-off size, AUDIT A6 |
| Small strong | 0.875rem | 14 | 600 | 1.45 | | | `.goal-pill`, `.menu-add`, `.data-btn`, `.hero-protein`, `.meal-total` |
| Small | 0.875rem | 14 | 400 | 1.45 / 1.5 | | | `.add-error`, `.data-sub` |
| Meta | 0.8125rem | 13 | 400 | 1.45 | | | `.entry-time`, `.menu-detail`, `.settings-row-sub`, `.trend-avg-caption` |
| Overline | 0.8125rem | 13 | 600 | 1.45 | 0.08em | UPPER | `.section-label`, `.settings-label`, `.trend-label`, `.insights-sub` |
| Overline date | 0.8125rem | 13 | 600 | 1.45 | 0.1em | UPPER | `.hero-date` (336) |
| Wordmark | 0.8125rem | 13 | 600 | 1.45 | 0.14em | UPPER | `.wordmark`, `.welcome-mark` |
| Text link | 0.8125rem | 13 | 600 | | | | `.add-macros-toggle`, `.insights-more` |
| Caption | 0.75rem | 12 | 400 | 1.45 | | | `.tstat-l`, `.target-label`, `.macro-label`, `.target-note` |
| Badge | 0.6875rem | 11 | 700 | | 0.04em | UPPER | `.beta-chip` (1336) |
| Micro | 0.6875rem | 11 | 400 | | | | `.isplit-hours` (3116) |
| Chart axis | 11px fixed | 11 | 400 / 600 today | | | | `.trend-chart .axis-label` (2055) |
| Chart tip | 12px fixed | 12 | 600 | | | | `.trend-chart .tip-value` (2067) |

22 distinct `font-size` declarations exist [S]; they are listed exhaustively in `tokens.json` → `primitive.fontSize`.

### 4.4 Typographic rules [I]

- Negative tracking grows with size (from -0.01em at 22 px to -0.045em at 86 px); positive tracking only on uppercase overlines.
- Uppercase is always CSS `text-transform`, never typed capitals. Source strings stay sentence case.
- Units follow values in a smaller, lighter, quieter style: `+520` 16 px/600 `--ink` then `cal` 13 px/500 `--ink-2` with `0.1875rem` gap (styles.css:1915-1920).
- Long single-line labels ellipsize (`.entry-title`, `.menu-name`, `.chip-label` max 9.5rem, `.menu-detail`); body copy wraps.
- Derived or approximate numbers are prefixed `≈` and never get a progress bar (carbs).

---

## 5. Spacing, sizing and layout units [S]

**Tally has no spacing scale.** Values were picked per component, mostly in 1/16 rem (1 px at reference) steps. Reproduce them exactly; do not round to a 4/8 grid. [S][I]

Distinct values in use (rem → px@412):

| Kind | Values |
|---|---|
| Padding (27 values) | 0.0625 (1) · 0.125 (2) · 0.1875 (3) · 0.25 (4) · 0.3125 (5) · 0.375 (6) · 0.4375 (7) · 0.5 (8) · 0.5625 (9) · 0.625 (10) · 0.6875 (11) · 0.75 (12) · 0.8125 (13) · 0.875 (14) · 0.9375 (15) · 1 (16) · 1.125 (18) · 1.25 (20) · 1.375 (22) · 1.5 (24) · 1.75 (28) · 2 (32) · 2.25 (36) · 3 (48) · 3.25 (52) · 3.5 (56) · 7.5 (120) |
| Margin (16 values) | 0.0625 · 0.125 · 0.1875 · 0.25 · 0.375 · 0.4375 · 0.5 · 0.625 · 0.75 · 0.875 · 1 · 1.125 · 1.25 · 1.375 · 1.5 · 2 |
| Gap (13 values) | 0.0625 · 0.25 · 0.3125 · 0.375 · 0.4375 · 0.5 (most common, ×11) · 0.5625 · 0.625 · 0.75 · 0.875 · 1 · 1.375 · `0.5rem 0.625rem` |

Most-used rhythm values [I]: **0.5rem** (8 px) between sibling controls; **0.875rem** (14 px) card/form inner padding; **1.25rem** (20 px) between stacked cards and as large card padding; **1.375rem** (22 px) page gutter; **2rem** (32 px) before a section label.

Key structural dimensions [S][R]:

| Thing | Value | px@412 |
|---|---|---|
| Page gutter | 1.375rem | 22 |
| Content max width | 32.5rem | 520 (capped at 542.75 px on wide screens where root = 16.7) |
| Card radius | 1.25rem | 20 |
| Control row height (field) | content + 0.8125rem×2 | 50.64 |
| Primary block button | content + 0.875rem×2 | 52.64 |
| Round submit | 2.875rem | 46 |
| Chip height | | 39.05 |
| Tab bar | 3 × 5.875rem + 0.3125rem×2 | 292 × 51.75 |
| Progress ring | 13.5rem (max 64vw) | 216 |

---

## 6. Elevation, borders, transparency [S][R]

### 6.1 Shadows

| Token / use | Light | Dark |
|---|---|---|
| `--shadow-card`: cards, chips, header pills, info pills, welcome logo | `0 1px 2px rgba(23,26,33,.03), 0 8px 28px rgba(23,26,33,.05)` | `inset 0 1px 0 rgba(255,255,255,.05), 0 10px 30px rgba(0,0,0,.5)` |
| `--shadow-float`: sheets, toasts, tab bar, fly chip | `0 2px 6px rgba(23,26,33,.06), 0 12px 40px rgba(23,26,33,.14)` | `inset 0 1px 0 rgba(255,255,255,.06), 0 14px 44px rgba(0,0,0,.65)` |
| Selected segment / accent button (both themes) | `0 1px 4px rgba(0,0,0,.08)` | same |
| Tab indicator (both) | `0 1px 4px rgba(29,29,31,.1)` | same |
| Switch knob (both) | `0 1px 3px rgba(0,0,0,.2)` | same |

[I] Light elevation is a whisper (3 to 5 % alpha); dark elevation instead adds a 1 px top "light-catch" inset highlight so cards read as lit from above. Shadows never carry the accent colour.

### 6.2 Inset rings (used instead of borders)

| Ring | Where |
|---|---|
| `inset 0 0 0 1px var(--hairline)` | ghost chip, ghost weight pill, quiet header pill |
| `inset 0 0 0 0.5px var(--hairline)` | tab bar edge (added to float shadow) |
| `inset 0 0 0 1.5px var(--accent)` | selected option tile |
| `inset 0 0 0 1.5px color-mix(in srgb, var(--accent) 35%, transparent)` (fallback `var(--focus-ring)`) | field focus-within |
| `inset 0 0 0 1.5px var(--ink-3)` | unchecked round checkbox |
| `inset 0 0 0 1.5px var(--accent-soft)` | celebration toast |
| `0 0 0 3px rgba(192,69,62,.28)` | invalid field halo |

### 6.3 Borders and dividers

There are **no element borders** except: 1 px solid `--hairline` dividers between rows inside list cards (`.entry-shell + .entry-shell .entry-row`, `.menu-row + .menu-row`, `.day-group + .day-group`, `.pick-row + .pick-row`, `.micro-row + .micro-row`, `.trend-stats` top, `.ifood` bottom), and one dashed 1 px `--hairline` on the backdate button. [S]

### 6.4 Corner radii (11 values)

| Radius | px@412 | Used by |
|---|---|---|
| `999px` | pill | chips, toasts, pills, tab bar & indicator, switch, badges, progress bars (×18) |
| `50%` | circle | round buttons, avatar, dots, knob, checkbox (×15) |
| 1.5rem (top only on phones) | 24 | sheet |
| 1.25rem | 20 | `.card` |
| 1.0625rem | 17 | welcome logo tile |
| 1rem | 16 | meal picker well |
| 0.875rem | 14 | fields, segmented track, block buttons |
| 0.75rem | 12 | option tiles, settings link, backdate button, meal option |
| 0.625rem | 10 | segment thumb, menu icon tile |
| 0.5625rem | 9 | tally strokes (brand delighter) |

[I] Nested radii step down by roughly 4 px per level (card 20 → field 14 → segment 10).

### 6.5 Transparency and blur

- Frosted tab bar: `background: var(--blur-bg)` + `backdrop-filter: blur(20px) saturate(1.6)` (styles.css:2457-2459). The only blur in the system.
- Sheet backdrop: `rgba(15,15,17,0.4)` in both themes (styles.css:782).
- Opacity steps: chart bars dimmed to 0.4, inactive page dot 0.45, disabled primary 0.6, chart average line 0.7, sparkles twinkle 0.32 to 0.75.

### 6.6 Layering (z-index) [S]

| z | Layer |
|---|---|
| auto | content |
| 9 | bottom scrim |
| 10 | tab bar |
| 30 | toast |
| 40 | sheet backdrop + sheet (portalled to `<body>`) |
| 55 | burst / ember particles |
| 60 | fly-to-total chip |
| 80 | welcome page |

Sheets and toasts are portalled to `<body>` because each screen's entrance animation creates a stacking context that would otherwise trap them under the tab bar. [Doc] Sheet.tsx:129-130, Toast.tsx:28

---

## 7. Iconography [S]

- **No icon library.** Every icon is hand-drawn inline SVG in the component that uses it (30 inline `<svg>` across 17 files). Colour is always `currentColor`, so icons follow the text colour of their control.
- Line style: round caps and round joins. Stroke widths by optical size: 1.4 (pin star 16 px), 1.5 (category glyphs 20 px, period icons 14 px, password eye), 1.6 (utensils, account icon), 1.7 (settings gear 19 px), 1.8 (tab icons 17 px, close ×, chevrons, delete ×), 2 (plus marks 13 to 16 px, checkmarks, empty-state icons 52 px), 2.2 (submit + 18 px).
- Sizes in use: 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 52 px (fixed `width/height`, not rem).
- Filled shapes are the exception: the streak/celebration 4-point star, the pinned star, the fork head and spoon bowl (UtensilsIcon), and status dots.
- Category glyphs (20×20 viewBox, stroke 1.5) are deliberately not emoji "so they stay calm in both themes". [Doc] CategoryIcon.tsx:1-5. The only emoji in the UI is 🔥 in the protein-target ember burst (burst.ts:74).
- Inventory with paths: `COMPONENTS.md` §Icons; locations: `SOURCE-MAP.md`.

---

## 8. Motion (summary; full catalogue in UX-PATTERNS.md) [S]

- **Durations** in use: 140, 150, 160, 180, 190, 200, 220, 240, 260, 280, 300, 320, 360, 380, 400, 420, 480, 560, 600, 640, 700, 760, 900 ms, plus JS-driven 480 (count-up), 620 to 900 (burst), 720 (fly chip), 800 to 1250 (embers).
- **Bands** [I]: 140 to 160 ms press/colour feedback; 200 to 260 ms toggles, panes, collapses; 300 to 420 ms entrances (sheet 320, screen 320, toast 380, welcome 400); 480 to 900 ms numeric/progress storytelling (count-up 480, ring 700, bars 900).
- **The house curve**: `cubic-bezier(0.3, 0.9, 0.35, 1)` (sheets, panes, tab indicator, drag spring-back). Overshoot curves (`0.34, 1.4, 0.5, 1` and siblings) only on small celebratory elements (toast, sparkles, streak line, flips).
- **Reduced motion** is honoured everywhere: a global clamp sets all CSS animation and transition durations to 0.01 ms (styles.css:2594-2602), and every JS-driven effect checks `prefers-reduced-motion` and skips or jumps.

---

## 9. Themes [S]

- Three appearance settings: System, Light, Dark. `src/lib/theme.ts` stamps `data-theme="light|dark"` on `<html>` (absent for System) and `data-accent="emerald|blush"` (absent for Azure).
- Dark tokens are declared twice: once inside `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }` and once as `:root[data-theme="dark"]`, "keep in sync" (styles.css:72). They are in sync except for the two accent focus-ring alphas (AUDIT A2).
- Native chrome: on Capacitor the status bar style and colour are synced to the live `--bg` (theme.ts:45-62).

---

## 10. Safe areas [S]

```css
--sat: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
--sab: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));   /* styles.css:41-42 */
```

Capacitor injects `--safe-area-inset-*` on Android 15 edge-to-edge; browsers and iOS fall back to `env()` (needs `viewport-fit=cover`). Every fixed or bottom-anchored element adds them: app top/bottom padding, tab bar offset, scrim height, toast offset, sheet bottom padding, welcome page padding. [Doc] CLAUDE.md "Fixed/bottom UI must include them."

---

## 11. Design principles

### 11.1 Explicitly documented [Doc]

From code comments and the project notes, verbatim or near-verbatim:

1. "A calm, warm-neutral system. One accent, used sparingly." (styles.css:3)
2. "Information, never judgement." (GoalSheet copy; WeightSheet.tsx:16; WeightCard.tsx:25-26 "No colors for up or down")
3. Over-goal is calm amber, never red, and only past a 2 % grace band: "three calories over is nothing worth a colour change." (lib/goal.ts:1-7; Hero.tsx:452-454)
4. "Calm beats clever" (lib/greeting.ts:4); "Calm > flashy; nothing shouts." (CLAUDE.md)
5. Delighters are "small and rare" (CLAUDE.md), each skippable under reduced motion.
6. "The 1-tap add stays 1-tap; macros are one reveal away." (styles.css:1728-1729)
7. Opt-in extras: every advanced feature is off by default in Settings ("off, the app is pure calories", settings.ts).
8. One proportional design scaled from a 412 px reference (styles.css:170-175).
9. A sheet "must never trap" (styles.css:822-824).
10. Copy: brief, accurate, "lowercase-calm"; no em dashes and no AI-sounding marketing prose in user-facing copy (CLAUDE.md).
11. Privacy is part of the product: nothing leaves the device without an account (CLAUDE.md; Settings copy).

### 11.2 Inferred from the implementation [I]

1. **Numbers are the heroes.** Each screen leads with one big tabular numeral (today's total, weekly average, weight) and supporting text shrinks and greys around it.
2. **Hierarchy by ink and weight, not size or colour.** Most text is 13 to 16 px; importance is expressed by `--ink`/`--ink-2`/`--ink-3` and 400/500/600/700.
3. **Surfaces over lines.** Grouping is done with a white card on porcelain; dividers exist only inside a card.
4. **Low density, single column.** One column, max 32.5rem, generous vertical rhythm (20 to 32 px between blocks), no side-by-side cards.
5. **Progressive disclosure everywhere.** "+ macros", "+ electrolytes", "and 5 more", expandable days, drill-in account pane, carousel second page: secondary detail is one tap away, never on by default.
6. **Low friction, forgiving.** One-tap logging (chips, ⊕ repeat), undo instead of confirmation for single deletes, two-tap inline confirmation only for irreversible or large deletions, no modal alerts at all.
7. **Feedback is physical.** Every logging action gives a haptic tick, a fly-to-total chip, a count-up number and a short toast.
8. **Accessibility is engineered in**: 44 px invisible hit areas, visible focus outline, labelled controls, live regions, reduced motion, 16 px minimum input text.
9. **Native feel without native widgets**: bottom sheets with drag-to-dismiss, a frosted floating tab bar, iOS-like switch and segmented controls, built from plain HTML/CSS.
