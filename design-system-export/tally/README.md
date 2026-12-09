# Tally design system export

A portable, documented copy of the visual language of **Tally**, a calm daily calorie tracker, extracted from the source and the running app so that other apps can be built as its siblings: same look, spacing, motion and tone, different purpose.

This is an extraction, not a redesign. Nothing in Tally was changed to produce it.

| | |
|---|---|
| Source | `Babicean/Tally`, branch `claude/tally-delighters` |
| Commit | `6125e3a9e941e861d790fec56e9b12f2a5ae6be6` (app v2.20.1, 2026-11-11) |
| Extracted | 2026-12-09 |
| Runtime capture | Production build served by `vite preview`, Chromium 158 via Playwright 1.58.2; reference viewport 412×915 CSS px at DPR 2; also 320×568, 375×667, 430×932, 1024×768; light and dark; Azure, Emerald, Blush |

## What's in here

| File | Purpose |
|---|---|
| `DESIGN-SYSTEM.md` | The specification: scaling model, colour, typography, spacing, elevation, radii, iconography, motion summary, themes, safe areas, principles |
| `tokens.json` | Machine-readable tokens in three layers (primitive → semantic → component), W3C DTCG format with per-mode values |
| `style.css` | Tally's stylesheet, declaration-for-declaration, ready to use: tokens, themes, accents and every component class |
| `COMPONENTS.md` | Every component: anatomy, dimensions (rem + measured px), type, colour, states, variants, accessibility, source lines; plus a class → generic-role map |
| `PAGE-TEMPLATES.md` | Screen structures with measured positions, fixed vs scrolling regions, safe areas, keyboard and responsive behaviour; reusable layouts separated from nutrition content |
| `UX-PATTERNS.md` | Motion catalogue, interaction-state matrix, gestures, haptics, feedback, scrolling, modal behaviour, microcopy, UX philosophy |
| `AI-INSTRUCTIONS.md` | Strict rules for coding agents building sibling apps |
| `SOURCE-MAP.md` | Where every decision lives in Tally's source: files, components, icons, and every CSS rule with its line number |
| `AUDIT.md` | Inconsistencies found, dead code, documentation drift, accessibility notes, limitations, and the verification record |
| `preview.html` | Self-contained, interactive component catalogue (embedded Inter, inline CSS and JS). Open it in any browser |
| `references/screens/` | 103 screenshots of the running app (every tab, every sheet, key states; both themes; all accents; five viewports) |
| `references/screens-manifest.json` | What each screenshot shows, its theme, accent and viewport, plus capture metadata |
| `references/runtime-computed.json` | Computed styles and boxes for 284 measured selectors in 34 component groups, root size by width, and all 21 tokens in 9 theme/accent modes |
| `references/preview-vs-app-diff.json`, `preview-vs-app-side-by-side.png` | Evidence that the catalogue renders identically to the app |
| `tools/` | The scripts that produced and verified everything here (see "Regenerating") |

## Quick start

### 1. CSS

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
<link rel="stylesheet" href="style.css">
```

```js
import "@fontsource-variable/inter";   // v5.2.8, the exact font package Tally uses
```

Then use the classes exactly as Tally's markup does (COMPONENTS.md shows the anatomy of each). For example a list card:

```html
<h2 class="section-label">Today’s entries <span class="count">3</span></h2>
<div class="card entry-list">
  <div class="entry-shell"><div class="entry-clip"><div class="entry-row">
    <button class="entry-main"><span class="entry-text"><span class="entry-title">Greek yoghurt</span>
      <span class="entry-time">6:05 pm · 15 g protein · 4 g fat · ≈ 14 g carbs</span></span>
      <span class="entry-cal">+150<span class="unit">cal</span></span></button>
    <button class="entry-repeat" aria-label="Log Greek yoghurt again">…</button>
    <button class="entry-delete" aria-label="Delete Greek yoghurt">…</button>
  </div></div></div>
</div>
```

`style.css` keeps Tally's rule order on purpose (some selectors are declared twice and the later one wins). Rename classes if you like; keep the declarations and the order.

### 2. Themes and accents

```js
// theme: "system" | "light" | "dark"
if (theme === "system") delete document.documentElement.dataset.theme;
else document.documentElement.dataset.theme = theme;
// accent: "azure" | "emerald" | "blush"  (azure = no attribute)
if (accent === "azure") delete document.documentElement.dataset.accent;
else document.documentElement.dataset.accent = accent;
```

This is exactly what Tally's `src/lib/theme.ts` does.

### 3. React

Tally is React 18 with plain `className` strings and no UI library. Components are small function components that take data and callbacks and render the documented markup. The `Sheet` primitive (behaviour in COMPONENTS §9, logic in `src/components/Sheet.tsx`) and the toast hook (`useToast`) are the two pieces of logic worth porting first. Keep business logic in pure modules and components presentational (AI-INSTRUCTIONS §6).

### 4. Tokens

`tokens.json` follows the W3C Design Tokens Community Group draft: every token has `$type` and `$value`, aliases are `{primitive.color.porcelain}`. Dimensions are CSS strings (`"0.875rem"`). Extra data lives in `$extensions["com.tally"]`:

- `source`: the file and lines the value came from.
- `cssVar`: the CSS custom property a semantic token maps to (`--bg`, `--accent`, …).
- `modes`: the value in each of 8 theme/accent modes (`azure-light` is the default `$value`; `azure-dark`, `emerald-light`, `emerald-dark-system`, `emerald-dark-forced`, `blush-light`, `blush-dark-system`, `blush-dark-forced`). Emerald and Blush need separate system/forced dark modes because Tally's focus ring differs between them (AUDIT A2).

Style Dictionary 4 reads the DTCG format directly. To generate per-mode CSS, resolve each semantic token's `modes[mode]` alias. In practice `style.css` already contains the resolved CSS for every mode, so most consumers only need the JSON for documentation, design tools, or non-web platforms.

### 5. View the catalogue

Open `preview.html`. Use the Appearance and Accent controls at the top to switch every token mode, and "Show hit areas" to outline the invisible 44 px tap extensions. Sheets drag to dismiss, toasts hold while touched, the ring has a slider, rows delete with Undo. The reference-screen gallery at the bottom loads images from `references/screens/` next to the file. The catalogue allows pinch zoom; the app does not.

## Verification summary

Full record: `AUDIT.md` §G.

| Check | Result |
|---|---|
| `style.css` vs `src/styles.css` | Identical after stripping comments and whitespace, except the two unused rules removed (1,636 of 1,638 declarations) |
| `tokens.json` JSON validity, `$type` on every token | Pass (590 tokens) |
| Alias references resolve, no cycles | 565 of 565 |
| Primitive values present on their cited source lines | 773 of 773 |
| Semantic colours and shadows vs the running app, all 8 modes | 171 of 171 equal |
| `preview.html` renders, interactions work, no console errors | 20 of 20 checks |
| Catalogue computed styles vs the running app at 412 px | 1,063 of 1,063 values equal across 162 selectors (2 catalogue layout overrides excluded and listed) |
| Tally source unchanged | `git status` shows only the new `design-system-export/` directory |

Not verified on a real device: Android WebView, iOS WKWebView, safe-area insets, haptics, native keyboard resizing. See AUDIT §E.

## Reference capture details

Screens were captured with generic demo data: a day of five entries (porridge, two flat whites, a wrap, yoghurt) against a 2,200 cal target, nine days of history with one empty day, eight saved foods including one meal, eighteen weigh-ins, protein target 140 g and fat 70 g. The clock was fixed at Wednesday 2026-12-09 18:30 in `Australia/Sydney` with locale `en-AU` so dates, greetings and number formats are reproducible. The signed-in account view uses the placeholder address `you@example.com` with the server stubbed out. No real user data, credentials or keys appear anywhere in this export.

## Tally-specific (do not reuse in a sibling app)

- The name, the tally-mark app icon (`public/icons/` in Tally), and the welcome "tally strokes" animation (styles.css 2881-3010, included in `style.css` for completeness).
- The 🔥 ember burst and the exact streak/target celebration copy.
- Tally's copy. Sibling apps write their own in the same tone (UX-PATTERNS §11).
- The nutrition features themselves.

## Regenerating

The scripts in `tools/` reproduce every artefact. They were written for the extraction machine, so absolute paths (`/home/user/Tally`, the scratch directory, `/opt/pw-browsers/chromium`) need adjusting.

1. In a Tally checkout: `npm ci && npm run build && npx vite preview --port 4173 --strictPort`.
2. `node tools/capture-runtime.mjs` → `references/` (screenshots, computed values, manifest).
3. `node tools/audit-css.mjs` → unused selectors, hard-coded colours, px values, duplicate rules, scales.
4. `python3 tools/gen-tokens.py && python3 tools/validate-tokens.py`.
5. `python3 tools/build-style-css.py && python3 tools/compare-style-css.py`.
6. `python3 tools/gen-source-map.py`.
7. `python3 tools/build-preview.py` (sources in `tools/preview-src/`), then `node tools/check-preview.mjs` and `node tools/diff-preview-vs-app.mjs`.

## Licences and ownership

The Tally design, code and icon belong to Tally's owner. Inter is licensed under the SIL Open Font License 1.1; `preview.html` embeds its Latin and Latin-Extended subsets from `@fontsource-variable/inter` 5.2.8, as permitted by the OFL.
