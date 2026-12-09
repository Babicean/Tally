# Tally Page Templates

Screen structures and the reusable layouts behind them. Labels as in `DESIGN-SYSTEM.md` (**[S]** source, **[R]** runtime, **[I]** inferred, **[Doc]** documented, **[Rec]** recommendation). Vertical positions are CSS px measured at **412×915** (root 16 px) with the demo data described in `README.md`; they move with content, so treat them as a worked example of the spacing rules, not fixed coordinates. Screenshots: `references/screens/`.

---

## 1. The app frame (every tab) [S][R]

```
┌──────────────────────── viewport (412) ────────────────────────┐
│ safe-area top (--sat)                                           │
│ ┌──────────── .app  max 32.5rem, gutters 1.375rem ────────────┐ │
│ │ .top-bar      [   centred label (greeting → weekday)   ⚙ ] │ │  0 – 36.8
│ │                                                             │ │
│ │ .screen  (one per tab, fades up 8px on mount, 320 ms)       │ │
│ │   … screen content, cards stacked in one column …           │ │
│ │                                                             │ │
│ │ padding-bottom 7.5rem + --sab  (room under the tab bar)     │ │
│ └─────────────────────────────────────────────────────────────┘ │
│ .bottom-scrim   fixed, 8.75rem + --sab, bg gradient (z 9)       │  775 – 915
│            ╭──── .tabbar  fixed, centred (z 10) ────╮           │  843 – 895
│            │ (◔ Today) | Menu | History              │           │
│            ╰─────────────────────────────────────────╯           │
│ 1.25rem + --sab                                                 │
└─────────────────────────────────────────────────────────────────┘
```

| Region | Behaviour | Spec | Source |
|---|---|---|---|
| Page column `.app` | Scrolls with the document (no inner scroll containers) | `max-width: 32.5rem; margin: 0 auto; padding: var(--sat) 1.375rem calc(7.5rem + var(--sab)); min-height: calc(100dvh + 1px)` | styles.css:221-230 |
| Top bar | Scrolls away with content (not sticky) | `.top-bar` relative; label padding-top 1.125rem; gear absolute top 0.4375rem right -0.625rem (44 px hit area hanging into the gutter) | 232-285 |
| Screen | Remounts on tab change; entrance `screen-in` 320 ms | `.screen` | 314-327 |
| Bottom scrim | Fixed, decorative, no pointer events | height `calc(8.75rem + var(--sab))` | 2428-2437 |
| Tab bar | Fixed, floating, centred | `bottom: calc(1.25rem + var(--sab))` | 2439-2463 |
| Toast | Fixed above the tab bar | `bottom: calc(6.25rem + var(--sab))` | 708-717 |
| Sheets | Fixed overlay portalled to `<body>` | z 40 | 778-834 |

Spatial relationships [R][I]:
- Gutter = **22 px** on both sides; content width 368 px at the reference.
- Tab bar bottom edge sits 20 px above the safe area; its top is ~72 px from the screen bottom. The scrim (140 px) starts ~68 px above the bar so content dissolves before reaching it.
- The toast's bottom edge is 100 px above the safe area, i.e. 28 px above the tab bar's top.
- The last content block can scroll fully clear of the tab bar thanks to the 120 px bottom padding.
- Horizontal centring of the hero and the tab bar is exact; everything else is left-aligned in the column.

---

## 2. Today (dashboard) [S][R]

Screenshot: `screens/today--light.png`, `today--dark.png`, `today-full--light.png`.

| Order | Block | Spec | y@412 |
|---|---|---|---|
| 1 | Top bar | greeting / weekday + gear | 0 – 36.8 |
| 2 | Hero `header.hero.hero-ring` | centred; padding 2rem top, 1.375rem bottom (1.75rem without ring) | 36.8 – 428.5 |
| 2a | Date overline | `.hero-date` | 68.8 |
| 2b | Status line | `.streak-line`, margin-top 0.375rem | 93.7 |
| 2c | Progress ring (216 px) with total + caption centred | margin-top 0.75rem | 126.8 – 342.8 |
| 2d | Three-up stat row | margin-top 0.875rem | 356.8 – 406.5 |
| 2e | (opt.) Page dots when the hero has a second page | margin-top 0.75rem | |
| 3 | Chip row (full-bleed) | padding 0.25rem 1.375rem, margin-bottom 0.75rem | 428.5 – 475.5 |
| 4 | Quick-add card | `.card.add-card` padding 0.875rem | 487.5 – 603 |
| 5 | Section label "Today's entries" + count | margin-top 2rem | 635 |
| 6 | List card (rows) or empty-state card | | 663.9 → |
| – | Tab bar, scrim (fixed) | | |

Variants: no target → free-standing display number with a ghost "Set a … target" pill instead of the ring (`today-no-goal--*.png`); over target → amber ring (`today-over-goal--*.png`); hero carousel with dots and a second page (`today-hero-page1-dots`, `today-hero-page2`); nothing logged → empty card (`today-empty--*.png`).

**Reusable layout [I]:** *Hero dashboard* = overline date + status line + one big number (optionally in a ring) + a small three-up stat row, centred; then a horizontally scrolling chip row of shortcuts; then one inline quick-add card; then a labelled list card of today's items.
**Domain-specific:** calories/macros/electrolytes as the metrics, the 2 AM day boundary, streak semantics, food chips.

---

## 3. Menu (library list) [S][R]

Screenshot: `screens/menu--light.png`, `menu-empty--light.png`.

| Order | Block | Spec | y@412 |
|---|---|---|---|
| 1 | Top bar | | 0 – 36.8 |
| 2 | Page header `.menu-head` | flex, baseline-aligned, space-between, gap 1rem: page title (2.125rem/700, padding-top 2.25rem) left, two header pills right (`+ New meal` quiet, `+ New item`) | 36.8 – 123.1 |
| 3 | List card `.card.menu-list` | margin-top 1.25rem; rows with icon tile, name, detail, pin star, log + | 143.1 → |
| – | Empty: `.card.empty.history-empty` (margin-top 1.25rem) | | |

**Reusable layout [I]:** *Library list* = page title + create actions in the header row + one list card of items, each with a leading icon tile, two-line text, a toggle and a primary inline action. Row tap edits (opens a sheet); the trailing action does the main job directly.
**Domain-specific:** food categories, pinning to Today, meals as bundles.

---

## 4. History (insights + archive) [S][R]

Screenshot: `screens/history--light.png`, `history-full--light.png`, `history-days--light.png`, `history-empty--light.png`.

| Order | Block | Spec | y@412 |
|---|---|---|---|
| 1 | Top bar | | 0 – 36.8 |
| 2 | Page title | `.history-title` | 36.8 – 122.1 |
| 3 | Insights card | margin-top 1.25rem; padding 1.25rem 1.25rem 1.125rem. Inside: card label → segmented Week/Month → metric + caption → bar chart → stat tiles over a hairline → sub-label "Top foods" → ranked list → "and N more" link → sub-label → split bars | 142.1 – 983.7 |
| 4 | Metric card (optional) | `.card.trend-card.weight-card`, margin-top 1.25rem: label + value + pill in one baseline row, caption, line chart | 1003.7 – 1213.9 |
| 5 | Section label "All days" | margin-top 2rem | |
| 6 | Expandable day list card | margin-top 1.25rem; gap rows interleaved | 1284.7 → |
| – | Empty: `.card.empty.history-empty` | | |

**Reusable layout [I]:** *Insights + archive* = page title, one analytics card (range toggle, headline metric, chart, stat tiles, ranked list, distribution bars), an optional secondary metric card, then a labelled archive of expandable groups with tappable gaps.
**Domain-specific:** calories per day, "days under goal", food ranking, meal-time split, weight.

---

## 5. Welcome / onboarding (first launch only) [S][R]

Screenshot: `screens/welcome--light.png`, `welcome--dark.png`, `welcome--light--320x568.png`.

```
.welcome  fixed inset 0, z 80, column flex, bg --bg, scrolls if too tall
 padding: --sat+1.25rem  1.75rem  --sab+1.375rem
 ├─ .welcome-top   flex 1 (centred column, gap 0.875rem, nudged down 0.8125rem)
 │    logo tile 4.5rem (radius 1.0625rem, card shadow) + wordmark overline
 ├─ .welcome-body  flex 3 (centred column, text-align centre)
 │    headline 1.5625rem/700 (text-wrap: balance)
 │    1–2 lines 0.9375rem/1.55 --ink-2, max 34ch, 1rem apart
 └─ .welcome-actions  flex none, margin-top 1.5rem
      primary block button  +  quiet secondary ("Already have an account? Log in")
```

Measured [R]: logo 72 px at y 73.7; title at 426.5 (one line at 412 px, two balanced lines at 320 px); primary button 788.6 – 841.2; secondary 847.3 – 893. Gutters here are **1.75rem (28 px)**, wider than the app's 1.375rem. `.welcome-top` and `.welcome-body` never shrink below content; the page scrolls instead of clipping (tested to 2× text at 320×568). Source styles.css:2765-2879; Welcome.tsx.

On "Start tallying" the content fades (260 ms), the app icon's tally marks draw stroke by stroke with a haptic tick each, then the page fades into Today (total ≈ 2.2 s). This brand moment is Tally-specific (UX-PATTERNS §8).

**Reusable layout [I]:** *Single-screen onboarding* = brand lockup top quarter, headline + one or two short lines centred in the middle, one primary action and one quiet secondary at the bottom. No carousel, no skip, no permissions ask.

---

## 6. Settings (sheet) [S][R]

Screenshot: `screens/sheet-settings-top--light.png`, `-middle`, `-bottom`, and `--light--emerald/--blush`.

Settings is not a tab: it is a bottom sheet opened from the gear. Structure (sheet frame in §8):

```
Settings                                              (×)
APPEARANCE        [ System | Light | Dark ]             segmented (radio)
ACCENT            [ ● Azure | ● Emerald | ● Blush ]     accent picker
UNITS             [ Calories | Kilojoules ]             segmented ×2
DAILY GOAL        Calorie target  (subtitle)   [ 2200 cal ]   compact numeric field
ADVANCED TRACKING Track macros (subtitle)          (switch)
                  protein target | fat target   two-up compact field grid + note
                  Track electrolytes (subtitle)    (switch) → 2×2 grid when on
CAFFEINE          Track caffeine (subtitle)        (switch) → grid when on
WEIGHT            Track weight (subtitle)          (switch)
STEPS             Show steps (subtitle)            (switch) + status note
YOUR DATA         descriptive paragraph
                  [Export backup] [Import]          pill buttons
ACCOUNT           Account / email (subtitle)   (icon) ›    drill-in link row
                  footer: "Tally v2.20.1 · your data stays on this device …"
```

Spacing [S][R]: group label `.settings-label` margin-top 1.25rem; control below it margin-top 0.625rem; settings rows padding-top 0.875rem; footer margin-top 1.5rem, centred 0.8125rem/1.5 `--ink-3`. The first label sits 20 px below the sheet title block (y 134.9 under a title ending at 114.9).

**Account pane** (drill-in, same sheet): back link → either the account card (avatar, email, since, verified) + status row with BETA badge + action stack + destructive stack, or a one-line pitch + Create/Log in stack, or the email/password form, or a "check your email" state. Screenshots: `sheet-account-signed-out`, `sheet-account-login`, `sheet-account-signed-in`, `sheet-account-delete-confirm`.

**Reusable layout [I]:** *Settings sheet* = uppercase group labels, each followed by one control or a list of title/subtitle rows with a trailing control; dependent fields appear inline under their switch only when it is on; data and account at the bottom; version footer last.
**Domain-specific:** units, nutrition targets, health integrations.

---

## 7. Login / account form [S]

There is no separate login screen. Authentication lives inside the Settings sheet's Account pane (or opens straight into it from the welcome page's "Log in"). Form: subtitle → email field (`type=email`, `inputMode=email`, `autoComplete=email`, no autocapitalise, no spellcheck, placeholder "you@example.com") → password field with eye toggle (`autoComplete` new/current-password) → suggestion or error line → action stack (primary, "Forgot password?" quiet, "Cancel" quiet). Source SettingsSheet.tsx:618-777.

---

## 8. Sheet template (all dialogs) [S][R]

Screenshots: every `screens/sheet-*.png`.

```
backdrop rgba(15,15,17,.4)
 ┌─ .sheet  (bottom, 100% wide ≤ 32.5rem, max-height 100dvh − 3rem) ─┐
 │  grabber 36×5                         (centred, 18 px below)      │  0.75rem top pad
 │  Title 22/700                                          (×) 30 px  │
 │  Subtitle 15 --ink-2 (one sentence)                               │  +6 px
 │  ── .sheet-body scrolls ─────────────────────────────────────────  │
 │  form (margin-top 18 px)                                          │
 │    full-width text field                         (margin-bottom 8) │
 │    [ numeric field ][ numeric field ]   2-col grid, gap 8          │
 │    + reveal link                                                   │
 │    option tile grid 4-col / checklist well                         │
 │    inline error                                                    │
 │    ┌ primary block button (52.6 px) ┐  action stack, gap 6, mt 16  │
 │    └ quiet / destructive text button ┘                             │
 │  1.75rem + --sab bottom padding                                    │
 └────────────────────────────────────────────────────────────────────┘
```

Sheets in Tally (all use this template): Settings, Account, Calorie target, Weight, From the Menu (picker list), Edit entry, New/Edit menu item, New/Edit meal, Add to a past day. At ≥ 640 px wide the same content becomes a centred 26rem card (`screens/sheet-settings--light--1024x768.png`).

---

## 9. Reusable patterns vs. nutrition content [I]

| Reusable pattern | Tally's nutrition use |
|---|---|
| Hero number in a progress ring, amber past a grace band | Calories against a daily target |
| Overline date + status line | Date + logging streak + phone steps |
| Three-up stat row with thin bars | Protein / fat / ≈carbs |
| Second hero page with value/target rows + ratio | Electrolytes, caffeine, Na:K ratio |
| Shortcut chip row (door chip, learned chips, to-do chip) | Menu, habitual foods, "log weight" |
| Inline quick-add card (number + label + round submit + reveal) | Calories + description + macros |
| List card rows with repeat / delete, ×N grouping, Undo toast | Today's entries |
| Library list with icon tile, pin toggle, primary + | Saved foods and meals |
| Insights card (range toggle, metric, bars, stats, ranked list, split) | Weekly/monthly calories, top foods, meal times |
| Metric card with line chart | Weight trend |
| Expandable archive with gap rows | Days with entries / days with nothing logged |
| Settings sheet with switches revealing inline field grids | Tracking options and targets |
| Single-screen onboarding with a brand moment | "A simple way to track calories" + tally strokes |

---

## 10. Safe areas [S]

| Element | Top | Bottom |
|---|---|---|
| `.app` | `padding-top: var(--sat)` | `padding-bottom: calc(7.5rem + var(--sab))` |
| `.tabbar-wrap` | | `bottom: calc(1.25rem + var(--sab))` |
| `.bottom-scrim` | | `height: calc(8.75rem + var(--sab))` |
| `.toast-wrap` | | `bottom: calc(6.25rem + var(--sab))` |
| `.sheet` | (max-height leaves 3rem of backdrop) | `padding-bottom: calc(1.75rem + var(--sab))` |
| `.welcome` | `padding-top: calc(var(--sat) + 1.25rem)` | `padding-bottom: calc(var(--sab) + 1.375rem)` |

Left/right insets are not handled (portrait phone app). [S] Runtime capture had zero insets (desktop Chromium), so safe-area rendering is unverified here; see AUDIT §Limitations.

---

## 11. Keyboard interaction [S][Doc]

- **Viewport resize**: iOS uses the Capacitor Keyboard plugin with `resize: "native"` so the WebView shrinks and bottom sheets ride above the keyboard (capacitor.config.ts:13-17); Android resizes the WebView by default. Sheets cap at `100dvh − 3rem` and their body scrolls, so the primary button is always reachable by scrolling.
- **No zoom on focus**: input text is never below 16 px; the viewport also disables user scaling.
- **Keyboard types**: `inputMode="numeric"` for whole numbers, `"decimal"` for weight, `"email"` for email; `enterKeyHint` "done" on single fields and "next" where the action key should move on (macro fields), switching to "done" when the form can submit.
- **Enter behaviour**: Enter submits the quick-add form; in optional macro fields it moves focus instead of submitting a half-filled form (AddEntryForm.tsx:150-181); in Settings target fields Enter blurs, which commits.
- **Focus management**: opening a sheet focuses its first input or button; Escape closes; after a successful quick add, focus returns to the number field for the next entry; after an invalid submit, focus jumps to the offending field.
- **Hardware keyboard**: every control is a native `<button>`/`<input>` with a visible 3 px focus outline.

---

## 12. Responsive behaviour [S][R]

| Width | Root | What changes |
|---|---|---|
| ≤ 347 px | 13.5 px (floor) | Everything scales down to the floor; welcome headline wraps to two balanced lines; ring 182 px at 320 |
| 347 – 430 px | 3.8835vw | Linear scaling; identical layout at every width (ring 197 px at 375, 216 at 412, 225 at 430) |
| ≥ 430 px | 16.7 px (ceiling) | Stops growing; column capped at 32.5rem (542.75 px) and centred |
| ≥ 640 px (`40rem` media query) | 16.7 px | Sheets become centred cards (26rem, all corners rounded, pop animation, no grabber); `.app` gains 0.5rem top padding; hero top padding grows to 3.5rem |

Display numerals use `vw` clamps (`21vw`, `13vw`) so they track width even inside the rem scale; the ring is also capped at `64vw`. Orientation: portrait-first, nothing is landscape-specific. Screenshots at 320×568, 375×667, 412×915, 430×932 and 1024×768 are in `references/screens/`.
