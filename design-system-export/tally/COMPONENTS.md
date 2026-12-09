# Tally Components

Every reusable interface component in Tally, with anatomy, dimensions, typography, colour, states, variants, behaviour and accessibility. Labels as in `DESIGN-SYSTEM.md`: **[S]** source, **[R]** runtime at 412×915 (root 16 px, so rem×16 = px), **[I]** inferred, **[Doc]** documented decision, **[Rec]** recommendation.

Class names are Tally's own. The **Generic role** column says what each is in a non-nutrition app. Line numbers refer to `src/styles.css` unless another file is named.

Contents: [Buttons](#1-buttons) · [Containers](#2-cards-and-containers) · [Chips, pills, badges](#3-chips-pills-badges) · [Navigation](#4-navigation) · [Headings](#5-headers-and-section-headings) · [Inputs](#6-inputs) · [Selection](#7-selection-controls) · [Lists](#8-list-items-and-dividers) · [Sheets](#9-bottom-sheets-and-modals) · [Toasts](#10-toasts-and-transient-feedback) · [Data display](#11-progress-charts-and-statistics) · [Empty and error states](#12-empty-states-error-states-busy-states) · [Not in Tally](#13-components-tally-does-not-have) · [Icons](#14-icons) · [Name map](#15-class-name-to-generic-role-map)

---

## 1. Buttons

Global button reset (198-204): `font: inherit; color: inherit; background: none; border: none; cursor: pointer`. Focus for all controls: `outline: 3px solid var(--focus-ring); outline-offset: 2px` on `:focus-visible` (214-217) [S][R: `rgba(46,107,230,.8) solid 3px`, offset 2px]. Most tappables set `-webkit-tap-highlight-color: transparent` and give their own press feedback.

### 1.1 Primary button (block): `.sheet-actions .add-submit`, `.welcome-actions .add-submit`
Generic role: the one primary action at the bottom of a sheet or onboarding page.

| Property | Value | px@412 |
|---|---|---|
| Width | 100% of the column | 368 in sheets, 356 on welcome [R] |
| Height | auto: padding 0.875rem + 17 px text | **52.64** [R] |
| Radius | 0.875rem | 14 |
| Fill / text | `--accent-strong` / `--accent-ink` | `#2559c9` / `#fff` light |
| Type | 1.0625rem / 600 | 17 px, line 24.65 |
| Hover | `filter: brightness(1.05)` | |
| Pressed | `transform: scale(0.98)`, 140 ms ease | |
| Disabled | `opacity: 0.6` (1434-1436); text unchanged | |

Source 1542-1549 (plus base `.add-submit` 1759-1778). Labels are short verb phrases: "Add to menu", "Save changes", "Update target", "Log weight", "Back up now", "Create account", "Start tallying". [S]
Sheet action stack `.sheet-actions` (1535-1540): flex column, gap 0.375rem (6 px), margin-top 1rem (16 px). [S][R]

### 1.2 Round submit: `.add-submit` (alone)
Generic role: inline submit at the end of a single-row form.
2.875rem circle (46 px [R]), `--accent-strong` fill, `--accent-ink` icon: an 18 px "+" (stroke 2.2, round caps). Same hover/press as 1.1. `aria-label="Add entry"`. Source 1759-1778; AddEntryForm.tsx:114-128.

### 1.3 Secondary buttons in a sheet stack
| Variant | Selector | Colour | Hover | Source |
|---|---|---|---|---|
| Destructive | `.sheet-secondary` | `--danger` text, no fill | `rgba(192,69,62,0.08)` background (hard-coded light red, also in dark: AUDIT A4) | 1551-1562 |
| Quiet | `.sheet-secondary.quiet` | `--ink-2` text | `--card-press` background | 1426-1432 |

Both: padding 0.75rem (12 px), radius 0.875rem, 0.9375rem/600 (15 px), height 45.75 px [R], full width inside `.sheet-actions`, transition `background-color 140ms ease`. Destructive labels state the consequence: "Remove from menu", "Remove target", "Delete account" → "Tap again to delete your account" (two-tap, see UX-PATTERNS §6).

### 1.4 Pill buttons: `.data-btn` / `.data-btn.primary`
Generic role: small actions inside a card or settings section (Export, Import).
Padding 0.5625rem 1.125rem (9×18 px), radius 999px, 0.875rem/600, height 38.3 px [R]. Default fill `--fill-quiet` with `--ink` text; `.primary` uses `--accent-soft` fill with `--accent-text`. Pressed `scale(0.96)` 140 ms. Row `.data-actions`: flex, gap 0.5rem, margin-top 0.875rem. Source 2401-2424.

### 1.5 Header pill buttons: `.menu-add` / `.menu-add.quiet`
Generic role: "create" actions next to a page title.
Padding 0.5rem 1rem (8×16), radius 999px, 0.875rem/600, height 36.3 px [R]. Default: `--card` fill + `--shadow-card`, `--accent-text` text. `.quiet`: no fill, `inset 0 0 0 1px var(--hairline)`, `--ink-2` text. Pressed `scale(0.96)`. Labels start with "+ ": "+ New item", "+ New meal". Container `.menu-head-actions`: flex, gap 0.375rem. Source 2256-2270, 2687-2697.

### 1.6 Text links
| Selector | Generic role | Type | Colour | Hit area | Source |
|---|---|---|---|---|---|
| `.add-macros-toggle` | Progressive-disclosure reveal ("+ macros", "+ electrolytes") | 0.8125rem/600, padding 0.25rem 0.125rem | `--accent-text` | `::after inset -0.375rem 0` | 1730-1744 |
| `.insights-more` | "and 6 more this week" / "show less" | 0.8125rem/600, padding 0.25rem 0, block | `--accent-text` | `::after inset -0.375rem 0` | 3216-3225, 2583-2586 |
| `.settings-inline-btn` | Inline action inside a note | inherits size, 600 | `--accent-text` | none | 1086-1092 |
| `.suggest-use` / `.suggest-keep` | Pair of choices under a suggestion | 0.875rem, 600 / 400 | `--accent-text` / `--ink-2` | none | 1409-1424 |
| `.backdate-btn` | Tertiary "add" inside an expanded group | 0.875rem/600, padding 0.5625rem, radius 0.75rem, **1 px dashed hairline border**, width `calc(100% - 2.25rem)` | `--ink-2` → hover `--accent-text` on `--accent-soft` | `::after` | 1463-1481 |

Rule [I]: interactive text is always `--accent-text` at 600; grey text is never tappable, with the deliberate exception of the quiet secondary button. "Accent, matching every other tappable text: grey read as a footnote." [Doc] 3222.

### 1.7 Back link: `.drill-back`
"‹ Settings" breadcrumb at the top of a drill-in pane. inline-flex, gap 0.3125rem, margin `-0.25rem 0 0.375rem -0.125rem`, padding `0.25rem 0.5rem 0.25rem 0`, 0.9375rem/600 `--accent-text`; chevron glyph 1.375rem, line-height 1, nudged up 1 px. Measured 82×30 px [R]. Source 1280-1296.

### 1.8 Icon buttons
| Variant | Selector | Size | Fill / icon colour | Press | Hover | Source |
|---|---|---|---|---|---|---|
| Tinted small | `.entry-repeat` (log again) | 1.875rem (30) | `--accent-soft` / `--accent-text`, 13 px "+" stroke 2 | scale 0.85 | | 1887-1906 |
| Tinted medium | `.menu-log` (log from list) | 2.125rem (34) | `--accent-soft` / `--accent-text`, 16 px "+" | scale 0.88 | brightness 1.05 | 2366-2387 |
| Ghost delete | `.entry-delete` | 1.75rem (28) | none / `--ink-3`, 14 px × (or − when it removes one of many) | scale 0.9 | `--danger` on `rgba(192,69,62,0.1)` | 1922-1943 |
| Ghost toggle | `.menu-pin` (star) | 2.125rem (34) | none / `--ink-3`; `.pinned` → `--accent-text` + filled star | scale 0.85 | | 2294-2315 |
| Ghost eye | `.pw-toggle` | 2.25rem (36) | none / `--ink-3`; pressed/hover `--ink-2` | | | 1381-1397 |
| Header gear | `.settings-btn` | 2.75rem (44), absolute top 0.4375rem right -0.625rem | none / `--ink-2`, 19 px gear stroke 1.7 | scale 0.92; tap spins the icon 180° (560 ms) | `--ink` | 238-273 |
| Sheet close | `.sheet-close` | 1.875rem (30), absolute top/right 1.125rem | `--fill-quiet` / `--ink-2`, 12 px × stroke 1.8 | scale 0.9 | | 933-950 |

All are circles (`border-radius: 50%`), `display: grid; place-items: center`. Every icon button has an `aria-label` that names the object ("Log Flat white again (120 calories)", "Delete …", "Pin … to Today"); toggles also set `aria-pressed`. [S]

Adjacent ⊕ and ✕ sit 6 px apart; their invisible hit areas extend outward only so they never overlap (2573-2581). [Doc]

### 1.9 Invisible hit areas (applies to all small controls) [S][Doc]
"Controls whose visuals sit under the 44px guideline get a transparent pseudo-element extending the tappable box. Nothing changes on screen." (2519-2523)

| Control | `::after` inset |
|---|---|
| default (`.seg-btn`, `.tab`, `.drill-back`, `.backdate-btn`, …) | `-0.3125rem 0` |
| `.chip` | `-0.25rem 0` (matches row padding; more would add a scrollbar) |
| `.switch` | `-0.5625rem -0.375rem` |
| `.toast-action` | `-0.625rem -0.375rem` |
| `.weight-pill` | `-0.4375rem 0` |
| `.sheet-close` | `-0.4375rem` |
| `.hero-dot` | `-0.75rem` (3289) |
| `.add-macros-toggle`, `.insights-more`, `.drill-back` | `-0.375rem 0` |

---

## 2. Cards and containers

### 2.1 Card: `.card`
The only container style. `background: var(--card); border-radius: 1.25rem; box-shadow: var(--shadow-card)` (1614-1618). No border, no padding of its own: padding is set per use. [S]

| Use | Selector | Padding | Notes |
|---|---|---|---|
| Form card | `.card.add-card` | 0.875rem (14) | 368×115.48 px with reveal link [R] |
| List card | `.card.entry-list`, `.card.menu-list`, `.card.history-days` | 0 | `overflow: hidden` so rows clip to the radius; rows carry padding |
| Insights card | `.card.insights-card` | 1.25rem 1.25rem 1.125rem | margin-top 1.25rem |
| Metric card | `.card.trend-card` (+ `.weight-card`) | 1.25rem 1.25rem 1rem | margin-top 1.25rem |
| Empty card | `.card.empty` | 3rem 1.5rem 3.25rem | centred text |

Cards stack with **1.25rem** (20 px) between them, or a section label with 2rem above it. [S][I]

### 2.2 Nested cards
Tally never nests a `.card` inside a `.card`. Inside a card (or a sheet), grouping uses a **well**: the page colour `--bg` as fill. [I]
- Field (§6), segmented track (§7.1), option tile (§7.4), icon tile (§8.3) all use `--bg`.
- `.meal-picker` (2700-2707): `--bg` well, radius 1rem, padding 0.25rem, max-height 14rem, scrolls. Selected rows inside become `--card` white (`.meal-option.on`), i.e. the card colour returns as "raised inside the well".
- In dark mode the well is darker than the card (`#0c0d10` in `#1e2126`), which reads as recessed; `--fill-quiet` exists precisely because small buttons on cards must look raised, not recessed, in dark. [Doc] styles.css:24-26

### 2.3 Page column: `.app`
`max-width: 32.5rem; margin: 0 auto; padding: var(--sat) 1.375rem calc(7.5rem + var(--sab)); min-height: calc(100dvh + 1px)` (221-230). The extra pixel keeps every tab scrollable so the native overscroll bounce works. [Doc]

---

## 3. Chips, pills, badges

### 3.1 Chip row: `.chips`
Horizontal scroller that bleeds to the screen edges: `display: flex; gap: 0.5rem; overflow-x: auto; margin: 0 -1.375rem 0.75rem; padding: 0.25rem 1.375rem` with scrollbar hidden (500-511). Measured 412×47.05 px [R]. Order: leading door chip, pinned/learned chips, trailing ghost to-do chip.

### 3.2 Chip: `.chip`
| Part | Value |
|---|---|
| Box | inline-flex, gap 0.375rem, padding 0.5625rem 0.9375rem (9×15), radius 999px, `--card` + `--shadow-card`; height 39.05 px [R] |
| Type | **0.9075rem** (14.52 px)/500 (one-off size, AUDIT A6) |
| Anatomy | `.chip-plus` "+" (`--accent-text`, 700) · `.chip-label` (block, max-width 9.5rem, ellipsis) · `.chip-cal` value (`--ink-2`, 600, tabular) |
| Press | `scale(0.94)` 140 ms ease |
| Hit area | `::after inset -0.25rem 0` |

Variants: `.chip-menu` door chip (`--accent-soft` fill, `--accent-text`, 600, 14 px utensils icon + "Menu"; 555-559). `.chip-ghost` to-do chip (no fill, `inset 0 0 0 1px var(--hairline)`, `--ink-2`, 600, lowercase "log weight"; 563-568). Source 513-568; QuickAddChips.tsx.
Accessibility: plain `<button>`s, deliberately no list roles ("role=listitem on a button would replace its button semantics"). [Doc] QuickAddChips.tsx:32-34

### 3.3 Info pills
| Selector | Use | Padding | Type | Fill | Source |
|---|---|---|---|---|---|
| `.goal-pill` | Status / edit pill under a hero | 0.4375rem 0.9375rem | 0.875rem/600 `--ink-2` | `--card` + card shadow; press 0.96 | 467-486 |
| `.goal-pill.ghost` | Invitation ("Set a calorie target") | same, 157×34.3 px [R] | `--ink-3`, hover `--ink-2` | none | 488-496 |
| `.weight-pill` | Value pill in a card header ("76.7 kg") | 0.3125rem 0.875rem | 0.8125rem/600 tabular `--ink-2` | `--card` + card shadow; press 0.95 | 2629-2647 |
| `.weight-pill.ghost` | Invitation ("Log weight") | same, 97×28.84 px [R] | `--ink-3` | `inset 0 0 0 1px var(--hairline)` | 2649-2653 |

### 3.4 Badges
| Selector | Use | Spec | Source |
|---|---|---|---|
| `.entry-count` | ×N inside a row title | inline-block, margin-left 0.4375rem, padding 0.0625rem 0.4375rem, radius 999px, `--accent-soft`/`--accent-text`, 0.75rem/700 tabular, `vertical-align: 0.0625rem`; 29.5×19.4 px [R] | 1874-1885 |
| `.beta-chip` | Status tag ("BETA") | padding 0.1875rem 0.5rem, radius 999px, `--accent-soft`/`--accent-text`, 0.6875rem/700, letter-spacing 0.04em, uppercase; 46.3×21.9 px [R] | 1336-1347 |

---

## 4. Navigation

### 4.1 Floating tab bar: `.tabbar-wrap > .tabbar`
| Part | Spec | px@412 [R] |
|---|---|---|
| Wrapper | fixed, left/right 0, `bottom: calc(1.25rem + var(--sab))`, flex centred, `pointer-events: none`, z 10 | bottom 20 |
| Bar | grid `repeat(3, 5.875rem)`, padding 0.3125rem, radius 999px, `--blur-bg` + `backdrop-filter: blur(20px) saturate(1.6)`, shadow `var(--shadow-float), inset 0 0 0 0.5px var(--hairline)` | 292 × 51.75 |
| Indicator | absolute pill behind the active tab, width 5.875rem, top/bottom/left 0.3125rem, `--card`, shadow `0 1px 4px rgba(29,29,31,.1)`; moves with `transform: translateX(index × 100%)` over 260 ms `cubic-bezier(0.3,0.9,0.35,1)` | 94 × 41.75 |
| Tab | flex centre, gap 0.4375rem, padding 0.625rem 0, 0.9375rem/600, `--ink-2`; transition `color 200ms ease` | 94 × 41.75 |
| Active tab | `--accent-text` (text and icon); `aria-current="page"` | |
| Icons | 17×17 SVG, stroke 1.8 (Today = live mini progress ring, Menu = utensils, History = three bars) | |

Source 2426-2517; App.tsx:282-304. Three tabs, label always visible (icon + word). The pill behind the active tab stays quiet; only the content takes the accent. [Doc] 2492.

### 4.2 Bottom scrim: `.bottom-scrim`
Fixed, full width, `height: calc(8.75rem + var(--sab))` (140 px), `linear-gradient(to top, var(--bg) 42%, transparent)`, z 9, no pointer events (2428-2437). Content fades under the bar instead of colliding with it.

### 4.3 Top bar: `.top-bar` + `.wordmark` + `.settings-btn`
`.top-bar` is `position: relative` (36.84 px tall [R]). The centred label (`.wordmark`, padding-top 1.125rem, 0.8125rem/600/0.14em uppercase `--ink-3`) shows a time-of-day greeting with a 14 px accent icon for 3.8 s, then the weekday (TopBar.tsx). The label is a button (`.wordmark-btn`) that spins 360° in 3D on tap (760 ms). Settings gear sits absolutely at the right edge (§1.8). Label wrapper has `aria-live="polite"`. Source 232-312, 3430-3472.

### 4.4 Drill-in panes (inside a sheet)
Two views in one sheet (Settings ↔ Account). Forward: `.pane-enter` slides in from the right 1.5rem with fade, 260 ms `cubic-bezier(0.3,0.9,0.35,1)`. Back: `.pane-enter-back` from the left. Entry point is a `.settings-link` row with trailing icon and chevron; exit is `.drill-back`. The sheet title changes with the view. Source 1229-1296; SettingsSheet.tsx:409-428, 1100-1144.

### 4.5 Page dots: `.hero-dots` / `.hero-dot`
Pager for a horizontal scroll-snap carousel. Dots 0.375rem (6 px) circles, gap 0.5rem, margin-top 0.75rem, `--ink-3` at opacity 0.45; active `--accent`, opacity 1, `scale(1.25)` (7.5 px [R]); 160 ms transitions; hit area `inset -0.75rem`. `role="tablist"` with `role="tab"` + `aria-selected` + `aria-label` per page; tapping scrolls smoothly (instant under reduced motion) with a 4 ms haptic. Source 3258-3289; Hero.tsx:290-307.

---

## 5. Headers and section headings

| Component | Selector | Spec | px@412 [R] | Source |
|---|---|---|---|---|
| Page title | `.history-title` (used on Menu and History) | 2.125rem/700, letter-spacing -0.03em, padding 2.25rem 0.25rem 0 | 34 px text, block 85.3 tall | 1972-1977 |
| Page header with actions | `.menu-head` | flex, `align-items: baseline`, space-between, gap 1rem | 86.3 tall | 2249-2254 |
| Section label | `.section-label` (+ `.count`) | margin 2rem 0.25rem 0.625rem; 0.8125rem/600/0.08em uppercase `--ink-2`; flex baseline space-between; `.count` 500, no tracking, no transform, `--ink-3` | 13 px; 32 px above | 1620-1637 |
| Settings group label | `.settings-label` | margin-top 1.25rem; same type as section label | | 1015-1022 |
| Card label | `.trend-label` | 0.8125rem/600/0.08em uppercase `--ink-2` | | 1991-1997 |
| Card sub-label | `.insights-sub` | margin 1.25rem 0 0; same type but `--ink-3` | | 3032-3039 |
| Hero date | `.hero-date` | 0.8125rem/600/0.1em uppercase `--ink-2` | "9 DECEMBER" | 336-342 |
| Status line | `.streak-line` | inline-flex, gap 0.3125rem, margin-top 0.375rem, 0.8125rem/600 `--accent-text`, 11 px filled star; quiet secondary part `.steps-note` 500 `--ink-3` after a "·"; springs in (400 ms overshoot) | "✦ 4 day streak" | 606-640 |
| Sheet title | `.sheet-title` | 1.375rem/700/-0.01em | 22 px | 925-929 |
| Sheet subtitle | `.sheet-sub` | margin-top 0.375rem, 0.9375rem `--ink-2` | 15 px | 952-956 |

Headings in markup: `h1` for page titles and the hero total, `h2` for sheet titles and section labels, `h3` for card sub-labels. [S]

---

## 6. Inputs

### 6.1 Field container: `.field`
`position: relative; display: flex; align-items: center; background: var(--bg); border-radius: 0.875rem; transition: box-shadow 160ms ease` (1652-1659). Inside sheets also `--bg` (976-978).

| State | Rendering | Source |
|---|---|---|
| Rest | `--bg` fill, no border | 1652 |
| Focus-within | `box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--accent) 35%, transparent)`; fallback `inset 0 0 0 1.5px var(--focus-ring)`. The input's own outline is removed so it doesn't double-ring. [R] `color(srgb 0.18 0.42 0.90 / 0.35)` | 1661-1672 |
| Invalid | `.invalid`: 360 ms shake (`cubic-bezier(0.36,0.07,0.19,0.97)`, ±1/3 px) + halo `0 0 0 3px rgba(192,69,62,0.28)`; input gets `aria-invalid` | 1709-1726 |
| Placeholder | `--ink-3` | 1684-1686 |

### 6.2 Text input: `.field input`
`width: 100%; padding: 0.8125rem 1rem; background: none; border: none; outline: none; font-size: max(1.0625rem, 16px)` (1674-1682). 17 px text, field height **50.64 px** [R]. Weight 400 inherited. Placeholders are concrete examples, not instructions: "Chicken wrap", "Usual breakfast", "Mini Cali Burrito", "Note (optional)", "you@example.com". [S]

### 6.3 Numeric field with unit: `.field.field-cal`
Input: `flex: 1 1 auto; min-width: 0; font-weight: 600; tabular-nums; padding-right: 0.5rem; text-align: right`. Unit: `.unit` sibling after the input, `flex: none; padding-right: 1rem; font-size: 0.9375rem; color: var(--ink-3); white-space: nowrap; pointer-events: none`. Long units push the number left instead of overlapping (v2.19.2 fix). Units are lowercase words: "cal", "kJ", "g protein", "mg potassium", "kg". `inputMode="numeric"` (or `"decimal"` for weight). Source 1688-1707.
Width variants: `.sheet-field` max-width 12rem (192 px [R]); `.settings-target` 6.25rem; `.settings-goal` 7.5rem; add-form calorie field 6.75rem (grid column).

### 6.4 Date-time field: `.sheet-when` + `.when-display` + `.when-input`
A `.field` showing app-formatted text ("Today · 5:49 pm") in `.when-display` (padding 0.8125rem 1rem, input-size text), with the real `datetime-local` input absolutely covering it at `opacity: 0` so a tap opens the system picker but its styling never shows. Source 1442-1461; EditEntrySheet.tsx:281-298.

### 6.5 Password field with toggle
A `.field` containing the password input and a trailing `.pw-toggle` (§1.8) eye button with `aria-pressed` and "Show password"/"Hide password" labels. Source SettingsSheet.tsx:643-693.

### 6.6 Compact field grid: `.target-grid` / `.target-cell` / `.target-label`
Two-up grid (gap 0.5rem 0.625rem, margin 0.625rem 0.125rem 0). Each cell: tiny label above (0.75rem `--ink-2`, padding-left 0.125rem) and a numeric field with tighter padding `0.6875rem 0.5rem 0.6875rem 0.875rem`, text `max(1rem, 16px)`, unit inset 0.875rem; a full-width note under the grid (0.75rem `--ink-3`, "Blank for none."). Commits on blur and Enter. Source 3390-3428; SettingsSheet.tsx:883-1010.

### 6.7 Inline form layout: `.add-fields`
Grid `6.75rem 1fr auto`, gap 0.5rem, centred: number field, text field, round submit, all in a `.card.add-card` (§2.1). Optional extra fields appear under a reveal link in a 2-column grid (`.add-macros` / `.add-micros`, gap 0.5rem, margin-top 0.5rem). Sheet forms use `.sheet-fields` (2 columns, gap 0.5rem) with a full-width `.sheet-name` field above (margin-bottom 0.5rem). Source 1645-1650, 1746-1751, 962-970, 3379-3388.

### 6.8 Search fields and text areas
None in Tally. [S] See §13.

### 6.9 Email suggestion: `.acct-suggest`
Inline "Did you mean name@gmail.com?" with two text actions (§1.6), shown in place of an error. 0.875rem `--ink`, strong in 600. `role="alert"`. Source 1399-1424.

---

## 7. Selection controls

### 7.1 Segmented control: `.seg` / `.seg-btn`
| Part | Spec | px@412 [R] |
|---|---|---|
| Track | grid `repeat(3, 1fr)` (`.seg.two`: 2), gap 0.25rem, padding 0.25rem, radius 0.875rem, `--bg` fill, margin-top 0.625rem | 368 × 47.75 |
| Segment | padding 0.5625rem 0, radius 0.625rem, 0.9375rem/600 `--ink-2`; transitions bg/colour/shadow 160 ms ease | 117.33 × 39.75 (thirds) |
| Selected | `--card` fill, `--ink` text, shadow `0 1px 4px rgba(0,0,0,0.08)` | |

No sliding thumb: the selected segment simply changes fill (unlike the tab bar). Semantics: `role="radiogroup"` + `role="radio"` + `aria-checked` for settings (Appearance, Units); `role="tablist"` + `role="tab"` + `aria-selected` when it switches content (Insights Week/Month). Source 1024-1051, 3018-3020.

### 7.2 Accent picker: `.accent-row` / `.accent-btn` / `.accent-dot`
A segmented control whose segments carry a leading 0.875rem colour dot (gap 0.5rem). Same track and selected styles as 7.1. Dots are hard-coded per family and per theme (1179-1224). `role="radiogroup"` "Accent color".

### 7.3 Switch: `.switch` / `.switch-knob`
| Part | Spec | px@412 [R] |
|---|---|---|
| Track | 2.875rem × 1.75rem, radius 999px; off `--hairline`, on `--accent`; `background-color 200ms ease` | 46 × 28 |
| Knob | 1.375rem circle at 0.1875rem inset, `#fff` (both themes), shadow `0 1px 3px rgba(0,0,0,0.2)`; on: `translateX(1.125rem)` over 200 ms `cubic-bezier(0.3,0.9,0.4,1)` | 22 × 22 |
| Hit area | `::after inset -0.5625rem -0.375rem` | ~58 × 46 |

`<button role="switch" aria-checked aria-label="Track macros">`. Always sits at the trailing edge of a `.settings-row` (§8.6). Source 1094-1123.

### 7.4 Option tile grid (radio): `.cat-grid` / `.cat-option`
Grid `repeat(4, 1fr)`, gap 0.5rem, margin-top 0.5rem. Tile: flex column centred, gap 0.25rem, padding 0.625rem 0.25rem 0.5rem, radius 0.75rem, `--bg` fill, `--ink-2`, 0.75rem/600 label under a 20 px stroke icon; 86×59.39 px [R]. Pressed `scale(0.95)`. Selected: `--accent-text`, `--accent-soft` fill, `inset 0 0 0 1.5px var(--accent)`. Tapping the selected tile deselects it (optional choice). `role="radiogroup"` + `role="radio"` + `aria-checked`. Source 980-1013; MenuItemSheet.tsx:234-254.

### 7.5 Round checkbox list: `.meal-picker` / `.meal-option` / `.meal-check`
Rows in a `--bg` well: flex, gap 0.625rem, padding 0.625rem 0.75rem, radius 0.75rem; selected row `--card`. Check: 1.25rem circle, `inset 0 0 0 1.5px var(--ink-3)` empty; on: `--accent` fill with an 11 px `--accent-ink` tick. Name 1rem/**550** ellipsis; trailing value 0.8125rem `--ink-2` tabular. Running total under the list (`.meal-total`, right-aligned 0.875rem/600 `--ink-2`). `<button aria-pressed>`. Source 2699-2763; MealSheet.tsx.

### 7.6 Dropdowns
None. The only picker is the platform date-time picker, opened by an invisible `<input type="datetime-local">` layered over a styled field (§6.4). [S]

---

## 8. List items and dividers

All lists live in a padding-less `.card` with `overflow: hidden`. Rows are separated by a 1 px `--hairline` top border on every row after the first. Rows are full-width buttons (or contain one) and press to `--card-press`. [S][I]

### 8.1 Entry row: `.entry-shell > .entry-clip > .entry-row`
| Part | Spec | px@412 [R] |
|---|---|---|
| Row | flex centre, padding-right 0.75rem, `background-color 140ms`; hover (pointer devices) and active → `--card-press` | 368 wide |
| Main button `.entry-main` | flex 1, gap 0.875rem, padding 0.9375rem 0.375rem 0.9375rem 1.125rem, left-aligned | 292 wide, 91.88 tall with 2-line meta |
| Title `.entry-title` | 1rem/500, one line, ellipsis; optional `.entry-count` badge | 16 px |
| Meta `.entry-time` | 0.8125rem `--ink-2`, margin-top 0.0625rem; parts joined by " ·&nbsp;" | 13 px |
| Value `.entry-cal` | 1rem/600 tabular, nowrap; unit 0.8125rem/500 `--ink-2` margin-left 0.1875rem | "+150 cal" |
| Actions | `.entry-repeat` then `.entry-delete` (§1.8) | 30 px, 28 px |

Motion: new rows `entry-in` (opacity 0 → 1, translateY -6 px → 0, 300 ms `cubic-bezier(0.25,0.8,0.35,1)`); removed rows collapse with `grid-template-rows: 1fr → 0fr` + fade (240 ms `cubic-bezier(0.4,0,0.2,1)` / 200 ms), then the data delete happens. Identical items group into one row with ×N; ✕ removes the newest one at a time (icon turns into "−"). Source 1780-1943; EntryList.tsx.

### 8.2 Expandable group: `.day-group` / `.day-toggle` / `.day-detail`
Header button: flex, gap 0.75rem, padding 1rem 1.125rem (55.19 px tall [R]); label 1rem/500 flex 1; value 1rem/600 tabular with unit; 12 px chevron `--ink-3` rotating 90° over 220 ms when open (`aria-expanded`). Body expands with `grid-template-rows: 0fr → 1fr` over 260 ms `cubic-bezier(0.4,0,0.2,1)`; detail rows `.day-entry` (baseline flex, gap 0.75rem, padding 0.5625rem 1.125rem; first row padding-top 0.125rem; last padding-bottom 1rem): time 4.25rem wide 0.8125rem `--ink-2` tabular · title 0.9375rem ellipsis · value 0.9375rem/600. Optional trailing `.backdate-btn`. Source 2119-2224.
**Gap row** `.day-gap`: same header, label and note in `--ink-3` ("nothing logged"), trailing accent "+" (1.0625rem/700). Tapping opens a sheet to fill the gap. Source 2226-2245.

### 8.3 Item row with icon tile: `.menu-row`
Row: flex centre, padding `0 0.75rem 0 0`; main button flex 1, gap 0.75rem, padding 0.8125rem 0.375rem 0.8125rem 0.75rem (69 px tall [R]). Leading `.menu-tile`: 2.25rem rounded square (radius 0.625rem), `--bg` fill, `--ink-2` 20 px stroke icon. Text: name 1rem/500 ellipsis; detail 0.8125rem `--ink-2` tabular, single line ellipsis ("fat trails, so it's what gets clipped first"). Trailing pin (ghost star) and log (tinted +). Source 2277-2387.

### 8.4 Picker row: `.pick-row`
Same anatomy as 8.3 but the entire row is one button that performs the action (log); padding 0.6875rem 0.375rem 0.6875rem 0.25rem (65 px [R]); list `.pick-list` scrolls within `max-height: 55dvh` with `overscroll-behavior: contain`. Source 572-602.

### 8.5 Ranked list: `.insights-foods` / `.ifood`
Grid `1fr auto auto` (name · ×count · value), baseline, gap 0.75rem, padding 0.5rem 0, 0.9375rem, 1 px hairline **bottom** border except last. Count 600 `--ink-2`; value 600 `--ink` min-width 4.5rem right-aligned, unit `--ink-3`. Source 3041-3086.

### 8.6 Settings row: `.settings-row` (+ `.settings-link`)
Flex centre, gap 0.75rem, padding 0.875rem 0.125rem 0. Text block flex 1: title 0.9375rem/600, subtitle 0.8125rem `--ink-2` (margin-top 0.0625rem). Trailing control: switch, compact numeric field, badge, or (link variant) a 1.875rem `.settings-icon` circle (`--bg`/`--ink-2`, or `.avatar` tinted initial) plus a 1.5rem "›" chevron `--ink-3`. Link variant is a full-width button, radius 0.75rem, presses to `--card-press`. Source 1053-1092, 1259-1278, 1361-1379.
Under-row status `.settings-note`: 0.8125rem `--ink-2`, padding 0 0.25rem, margin-top 0.375rem.

### 8.7 Value/target rows: `.micro-row`
Grid `1fr auto`, baseline, column-gap 0.75rem, padding 0.4375rem 0, hairline between rows. Label 0.9375rem/500 left; value 0.9375rem/600 tabular right with " / target" and " mg" in 500 `--ink-2` (unit 0.8125rem); `.over` → `--warn`, `.met` → `--accent-text`; a full-width progress bar under each (§11.4). Optional big ratio header (`.micro-ratio`: 2.25rem/700 value + 0.8125rem caption, margin-bottom 0.875rem). Panel max-width 19rem. Source 3291-3367.

### 8.8 Split bars: `.isplit`
Grid `auto 1fr 2.5rem`, gap 0.625rem, 0.875rem: label (+ tiny 0.6875rem `--ink-3` hours) · 0.5rem bar (`--accent-soft` track, `--accent` fill, width transition 300 ms) · right-aligned percentage 600 `--ink-2`. Source 3094-3141.

---

## 9. Bottom sheets and modals

### 9.1 Sheet: `Sheet.tsx` + `.sheet-backdrop` / `.sheet`
The single modal primitive. Every dialog in Tally is a sheet.

| Part | Spec | px@412 [R] |
|---|---|---|
| Backdrop | fixed inset 0, z 40, `rgba(15,15,17,0.4)`, flex end/centre; in 220 ms ease, out 200 ms ease | full screen |
| Panel | width 100%, max-width 32.5rem, `max-height: calc(100dvh - 3rem)`, flex column, `--card`, radius `1.5rem 1.5rem 0 0`, padding `0.75rem 1.375rem calc(1.75rem + var(--sab))`, `--shadow-float` | 412 × ≤867 |
| Handle zone `.sheet-handle` | full-bleed drag target: margin `-0.75rem -1.375rem 0`, padding `0.75rem 1.375rem 0`, `touch-action: none`, grab cursor | 66.89 tall incl. title |
| Grabber | 2.25rem × 0.3125rem pill, `--hairline`, margin `0 auto 1.125rem` | 36 × 5 |
| Title | `<h2 class="sheet-title">` (§5) | 22 px |
| Close | `.sheet-close` top-right (§1.8); last in DOM so focus lands on content first | 30 px |
| Body `.sheet-body` | flex 1, `overflow-y: auto`, `overscroll-behavior: contain`, hidden scrollbar; bleeds to the edges (`margin: 0 -1.375rem; padding: 0 1.375rem`) so focus rings are not clipped | |
| Bottom bleed | `.sheet::after` 3.5rem `--card` block below the panel, so pulling up looks like a stretch | |
| Form | `.sheet form { margin-top: 1.125rem }` | |

Motion: in `sheet-up` 320 ms `cubic-bezier(0.3,0.9,0.35,1)` from `translateY(100%)`; out `sheet-down` 200 ms ease-in, continuing from wherever a drag left it (`--drag-y`). While closing, pointer events are off so a second tap cannot double-submit.
Behaviour (Sheet.tsx): backdrop tap, Escape, the close button, or dragging the handle down more than 96 px (or a flick faster than 0.55 px/ms after 20 px, without a pause over 120 ms) closes. Upward drag stretches with rubber-band resistance `44 × (1 − 1/(dy/60 + 1))` px. On open, focus moves to the first input or button. Portalled to `<body>`. `role="dialog" aria-modal="true" aria-label={title}`.
Wide screens (`min-width: 40rem`): centred card, max-width 26rem, all corners 1.5rem, padding-bottom 1.75rem, no grabber, no bleed; in `sheet-pop` 280 ms `cubic-bezier(0.3,1.1,0.4,1)` (translateY 14 px, scale 0.96 → 1); out `sheet-fade` 180 ms ease-in. Measured 434×718 px at 1024×768 [R]. Source 776-1013, 1535-1610.

Sheet content structure, always [I]: title → one-sentence subtitle (`.sheet-sub`) → fields → optional reveal link → optional option grid → inline error → action stack (primary, then quiet or destructive secondaries).

### 9.2 Dialogs and confirmations
There are no alert dialogs. Confirmation is **inline and two-tap**: the destructive button's label changes to "Tap again to delete …" and, for account deletion, an explanatory note (`.acct-note`, `role="alert"`) appears under it. Single, recoverable deletes are not confirmed at all; they show an Undo toast. [S] MealSheet.tsx:162-177; SettingsSheet.tsx:503-539.

---

## 10. Toasts and transient feedback

### 10.1 Toast: `Toast.tsx` + `.toast-wrap` / `.toast`
| Part | Spec | px@412 [R] |
|---|---|---|
| Wrapper | fixed, left/right 0, `bottom: calc(6.25rem + var(--sab))`, flex centre, `pointer-events: none`, z 30; always mounted with `role="status" aria-live="polite"` | bottom edge 100 px |
| Pill | inline-flex, gap 0.5rem, padding 0.625rem 1.125rem, radius 999px, `--card`, `--shadow-float`, 0.9375rem/600; in `toast-in` 380 ms `cubic-bezier(0.34,1.4,0.5,1)` (translateY 10 px, scale 0.92) | 41.75 tall |
| Confirm | leading 14 px check (`.toast-check`, `--accent-text`) + message | "✓ Logged" |
| Undo | message + `.toast-action` button (0.9375rem/700 `--accent-text`, padding 0.125rem 0.25rem, margin-left 0.25rem, big hit area) | "Entry deleted  Undo" |
| Celebration | `.toast-streak`: accent text, extra `inset 0 0 0 1.5px var(--accent-soft)` ring, leading 15 px star that spins in (600 ms) | "✦ 4 day streak" |

One toast at a time per screen; a new one replaces the old (keyed). Durations: confirm 1600 ms, undo 5000 ms, celebration 2600 ms. Pointer down/enter or focus **holds** the timer; release restarts the full duration ("nobody races a 5-second Undo"). There is no exit animation: the pill unmounts (AUDIT A12). Confirmation copy rotates: "Logged", "Counted", "On the tally", "Noted". Source 706-774; Toast.tsx; useToast.ts.

### 10.2 Fly-to-total chip: `.fly-cal` (fly.ts)
A small pill (`--card`, float shadow, padding 0.25rem 0.6875rem, 0.9375rem/700 `--accent-text`, tabular, z 60) showing "+120" launches from the tapped control and lobs along a quadratic Bézier into the hero total: 720 ms, eased in-out cubic, scale 0.5 → 1.08 → 0.96 → 0.44, slight rotation -5° → +3°, fade in/out. Skipped under reduced motion. Source 689-704; lib/fly.ts.

### 10.3 Celebration particles (burst.ts)
- `celebrate()`: 20 dots/squares (4 to 8 px) in accent, warn and ink-3 radiate 55 to 120 px from the hero total, then fall; 620 to 900 ms `cubic-bezier(0.2,0.7,0.35,1)`. Used for first log of the day extending a streak, and for reaching the goal.
- `emberBurst()`: 7 🔥 emoji rise 44 to 86 px from the protein line, staggered 45 ms, 800 to 1250 ms. Used once per day when the protein target is crossed.
Both z 55, skipped under reduced motion. Source 642-656; lib/burst.ts.

---

## 11. Progress, charts and statistics

### 11.1 Progress ring (hero): `.ring`
SVG viewBox 240, stroke 8 (radius 116), rendered at 13.5rem (216 px [R]), `max-width: 64vw`, margin `0.75rem auto 0`. Track `--hairline`; progress `--accent`, round caps, starts at 12 o'clock (`rotate(-90)`), `stroke-dashoffset` animates 700 ms `cubic-bezier(0.3,0.8,0.3,1)` from empty on first paint; colour switches to `--warn` (400 ms) once the value passes the target by more than 2 %. Centre overlay `.ring-inner`: total (`.ring-total`, §DESIGN 4.3) over a caption "of 2,200 cal" (`.ring-caption` 0.9375rem `--ink-2`). The centre is a button that flips the unit (§UX). Ambient sparkles (up to 16, golden-angle scatter, 4-point stars every third) appear proportionally to progress and twinkle (opacity 0.32 ↔ 0.75, 2.6 to 4.7 s). `role="img"` with an aria-label "1,290 of 2,200 calories". Source 376-438, 658-687; Hero.tsx:451-536.

### 11.2 Display number without a ring: `.hero-total` + `.hero-caption`
Free-standing total (86.5 px at 412 [R]) with a 1rem `--ink-2` caption ("calories today"), used when no target exists; a ghost pill invites setting one. Pulses (scale 1 → 1.025 → 1, 480 ms) whenever the value changes; the digits count up over 480 ms ease-out cubic (`AnimatedNumber.tsx`). Source 344-374.

### 11.3 Mini ring (tab icon): `TabRing.tsx`
17 px version of 11.1 (r 6.5, stroke 1.8): track at 0.28 opacity of `currentColor`, arc fills with the day's progress, `--warn` past the grace band, rests at 64 % when there is no target, hidden at 0 so the round cap doesn't paint a dot. Source 2501-2517.

### 11.4 Thin progress bar: `.protein-bar` / `.protein-bar-fill`
0.1875rem (3 px) tall capsule, `--hairline` track, width 7.5rem (or 100% / max 5.25rem in a stat cell; full width in value rows). Fill variants: default `--accent`; `.fat` and `.limit` neutral `--ink-3`; `.over` `--warn`. Width animates 900 ms `cubic-bezier(0.25,0.8,0.3,1)` from 0 on mount. Capped at 100 %: exceeding a goal is "a win, not a warning". [Doc] 448-450. `role="img"` + aria-label. Source 451-465, 2617-2620, 3369-3376.

### 11.5 Three-up stat row under the hero: `.macro-row` / `.macro-cell`
Flex centre, gap 1.375rem, margin-top 0.875rem; each cell min-width 5.25rem, column centred: value (`.hero-protein` 0.875rem/600 `--ink-2` tabular; `.met` → `--accent-text`) · label (`.macro-label` 0.75rem `--ink-3`) · optional thin bar. Derived values prefixed "≈" without a bar. Source 1487-1525.

### 11.6 Stat tiles: `.trend-stats` / `.tstat`
Row of equal flex tiles above a hairline (`margin-top 0.875rem; padding-top 0.875rem; border-top 1px`), gap 0.5rem. Tile: column centred, gap 0.0625rem; value `.tstat-v` 1.0625rem/700 tabular -0.01em with a smaller unit `.u` (0.8125rem/500 `--ink-3`); label `.tstat-l` 0.75rem `--ink-2`. **Flippable tile** (`.tstat-flippable`, a button): label gets a dotted underline (`--ink-3`, offset 0.1875rem) as a quiet cue; tap flips through faces with a 3D X-axis flip (out 150 ms ease-in to 88°, swap, in 190 ms overshoot). Source 2076-2108, 3143-3209; MacroStat.tsx.

### 11.7 Metric header: `.trend-head` / `.trend-avg` / `.trend-avg-caption`
Flex baseline space-between (label left, pill right). Metric 1.5rem/700 -0.02em tabular with unit 0.875rem/500 `--ink-2` (letter-spacing 0, margin-left 0.25rem); caption 0.8125rem `--ink-2` margin-top -0.125rem ("daily average", "-1.7 kg since 21 Nov"). Source 1984-2018.

### 11.8 Bar chart: `TrendChart.tsx` + `.trend-chart`
SVG 320×148 units (rendered full card width, 328×151.69 px [R]): headroom 26, axis row 22, bars 26 wide with 4-unit rounded **top** corners, centred in equal slots. Today's bar full `--accent`, past bars opacity 0.4; tapping/hovering a column (full-height invisible hit rect) highlights that bar, dims the rest, and shows its value above it (12 px/600 `--ink`). Zero days get a 3-unit `--hairline` stub. Dashed average line (`--ink-3`, 1 px, dash 3 4, opacity 0.7). Baseline 1 px `--hairline`. Axis: narrow weekday initials, 11 px `--ink-2`, today `--ink` 600. aria-label lists all values. Source 2020-2074.

### 11.9 Line chart: `WeightCard.tsx` + `.exline`
SVG 320×100 units: 2-unit `--accent` polyline (round joins/caps), 3-unit dots filled `--card` with accent stroke, last dot 4 units filled accent; value labels (11 px, 600) only on first/last/high/low when crowded; date labels at both ends. No up/down colouring. [Doc] Source 2655-2680.

### 11.10 Carousel pages: `.hero-track` / `.hero-page`
Native horizontal scroll with `scroll-snap-type: x mandatory`, hidden scrollbar, `overscroll-behavior-x: contain`; each page `flex: 0 0 100%`; dots mirror the scroll position (§4.5). Source 3232-3256.

### 11.11 Loading indicators and skeletons
None. Tally is local-first: data is synchronous from `localStorage`, so screens render complete on first paint. Network actions (account) disable their buttons (`disabled={busy}`, opacity 0.6 on the primary) and report the outcome in a status line; there are no spinners. [S] See §13.

---

## 12. Empty states, error states, busy states

### 12.1 Empty state: `.card.empty`
Centred, padding 3rem 1.5rem 3.25rem. 3.25rem (52 px) line icon in `--ink-3` (two-tone: an outer shape at 0.5 opacity plus a full-opacity inner shape, stroke 2), margin-bottom 1rem; title 1.0625rem/600; one sentence 0.9375rem `--ink-2` (margin-top 0.25rem). Copy pattern: what will appear here + how to start. Examples: "Nothing logged yet" / "Add your first entry to start today's tally."; "Your regulars live here" / "Save the things you eat all the time, then log them in one tap. …"; "No history yet" / "Every day you log is saved here automatically. A new day starts at 2:00 AM." Source 1945-1968; EntryList.tsx:86-108; MenuScreen.tsx:105-132; HistoryScreen.tsx:152-195.
In-card empty text (no icon): `.insights-empty` 0.9375rem `--ink-2`; `.insights-note` 0.8125rem `--ink-3`.

### 12.2 Error states
- Inline error `.add-error` under the form: 0.875rem `--danger`, margin 0.625rem 0.25rem 0, `role="alert"`, one sentence that says what to type ("Enter a weight in kilograms, like 72.5.", "Calories must be a positive number up to 20,000."). The matching field gets `.invalid` (shake + halo) and focus returns to it. Typing clears the error. Source 1753-1757.
- Account/network problems appear in `.acct-note` (0.8125rem/1.5 `--ink-2`, `role="status"`) as human sentences mapped from server codes ("Wrong email or password."). Source 1349-1359; lib/sync.ts `friendlyAuthProblem`.
- Settings capability notes `.settings-note` (§8.6).
- There is no global error banner, no error page, no red card.

### 12.3 Disabled and busy
`disabled` on buttons during network work; only the primary button visibly changes (opacity 0.6). Other disabled buttons keep their look (AUDIT A13).

---

## 13. Components Tally does not have

The brief asks for these categories; Tally has none of them. Nothing here is invented as if it were Tally's. If a sibling app needs one, build it from existing tokens and parts and **get approval** (see AI-INSTRUCTIONS.md).

| Category | In Tally | Nearest existing pattern to build from [Rec] |
|---|---|---|
| Search field | No | `.field` + leading 16 px `--ink-3` icon, placeholder example text |
| Text area | No | `.field` with `textarea` at the same padding/size, `resize: none` |
| Dropdown / select | No | A sheet with `.pick-row` rows, or a `.seg` for ≤ 3 options |
| Standard checkbox | No (only round `.meal-check`) | `.meal-check` |
| Radio buttons | No (segmented and option tiles act as radios) | `.seg` / `.cat-option` |
| Alert / confirm dialog | No | Two-tap inline confirmation; Undo toast |
| Loading spinner / skeleton | No | Disabled primary + status line |
| Tooltip / popover | No (chart value label only) | Chart tip text |
| Banner / inline notice card | No | `.acct-note` / `.settings-note` text |
| Avatar image | No (initial only) | `.acct-avatar` |
| Pagination, tables, breadcrumbs (multi-level) | No | — |
| Desktop navigation | No (phone tab bar centred on desktop) | `.tabbar` |

---

## 14. Icons

All inline SVG, `currentColor`, round caps/joins. Files and lines: SOURCE-MAP.md §Icons.

| Icon | Size / viewBox | Stroke | Where |
|---|---|---|---|
| Plus (submit) | 18 / 18 | 2.2 | add form |
| Plus (row actions) | 13 / 14, 16 / 16 | 2 | log again, log from menu |
| Close × | 12 / 12 | 1.8 | sheet close |
| Delete × / remove − | 14 / 14 | 1.8 | entry delete |
| Check | 14 / 14 (toast), 11 / 12 (checkbox) | 2 | toast, meal checkbox |
| Chevron › | 12 / 12 | 1.8 | day toggle; text glyph "›" 1.5rem in settings link; "‹" 1.375rem in back link |
| Star outline / filled | 16 / 16 | 1.4 | pin toggle |
| 4-point sparkle (filled) | 11 / 15, 15 / 15 | fill | streak line, celebration toast, ring sparkles |
| Settings gear | 19 / 24 | 1.7 | top bar |
| Tab: progress ring | 17 / 17 | 1.8 | Today tab (live) |
| Tab: utensils (filled fork head + spoon) | 17 / 17 (14 in chip) | 1.6 | Menu tab, Menu chip |
| Tab: three bars | 17 / 17 | 1.8 | History tab |
| Period icons: sunrise, sun, crescent, moon+star | 14 / 16 | 1.5 | greeting |
| Eye / closed eye | 18 / 20 | 1.5 | password toggle |
| Person | 15 / 20 | 1.6 | account row |
| Category glyphs ×8 (bowl, drumstick, cup+straw, mug, cookie, ice cream, fries, shaker) + "none" dot | 20 / 20 | 1.5 | menu tiles, option grid |
| Empty-state illustrations (target, utensils, bar chart) | 52 / 52 | 2 (outer at 0.5 opacity) | empty cards |

The app icon (tally marks: four bars and a slash, white on azure) is Tally's brand mark, in `public/icons/`. It is not part of the reusable system. [I]

---

## 15. Class name to generic role map

| Tally class | Generic role |
|---|---|
| `.hero`, `.hero-date`, `.hero-total`, `.hero-caption` | Screen hero: overline date, display number, caption |
| `.ring`, `.ring-total`, `.ring-caption`, `.ring-progress` | Hero progress ring |
| `.macro-row`, `.macro-cell`, `.hero-protein`, `.macro-label` | Three-up stat row under the hero (value, label, bar) |
| `.protein-bar`, `.protein-bar-fill` (`.fat`, `.limit`, `.over`) | Thin progress bar (accent, neutral, limit, over) |
| `.streak-line`, `.steps-note` | Status line under the hero date |
| `.chips`, `.chip`, `.chip-menu`, `.chip-ghost` | Quick-action chip row, door chip, to-do chip |
| `.add-card`, `.add-fields`, `.add-submit`, `.add-macros-toggle`, `.add-macros`, `.add-error` | Inline quick-add form, round submit, reveal link, extra-field grid, inline error |
| `.field`, `.field-cal`, `.unit` | Filled input, numeric input with unit |
| `.entry-*` | List row with inline actions |
| `.menu-head`, `.menu-add` | Page header with action pills |
| `.menu-row`, `.menu-tile`, `.menu-pin`, `.menu-log` | List row with icon tile, toggle, primary action |
| `.pick-list`, `.pick-row` | Picker list in a sheet |
| `.history-title` | Page title (also used on Menu) |
| `.day-group`, `.day-toggle`, `.day-detail`, `.day-gap` | Expandable group row, gap (missing-data) row |
| `.insights-card`, `.trend-*`, `.tstat*`, `.ifood*`, `.isplit*` | Insights card: metric header, chart, stat tiles, ranked list, split bars |
| `.weight-card`, `.weight-pill`, `.exline`, `.exdot` | Metric card with value pill and line chart |
| `.meal-picker`, `.meal-option`, `.meal-check`, `.meal-total` | Checklist picker with running total |
| `.cat-grid`, `.cat-option` | Option tile grid (radio) |
| `.micro-*` | Value/target list with optional ratio header |
| `.hero-track`, `.hero-page`, `.hero-dots` | Carousel pages and pager dots |
| `.target-grid`, `.target-cell` | Compact labelled field grid |
| `.settings-*`, `.seg`, `.switch`, `.accent-*` | Settings rows and controls |
| `.acct-*`, `.beta-chip`, `.pw-toggle` | Account card, status badge, password visibility toggle |
| `.data-*` | Descriptive copy and pill buttons |
| `.sheet-*`, `.pane-*`, `.drill-back` | Bottom sheet, drill-in panes, back link |
| `.toast*`, `.fly-cal`, `.burst-p`, `.ember-p` | Toast, fly-to-total chip, particles |
| `.tabbar*`, `.tab*`, `.bottom-scrim` | Floating tab bar |
| `.wordmark*`, `.topbar-label`, `.period-icon`, `.settings-btn` | Top bar label, greeting icon, settings button |
| `.welcome*`, `.stroke*` | First-launch page; brand stroke animation (Tally-only) |
| `.empty*` | Empty state |
