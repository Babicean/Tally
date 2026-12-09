# Instructions for AI coding agents

You are building an app that must look and feel like a **sibling of Tally**: the same family, a different purpose. These rules are mandatory. Read `DESIGN-SYSTEM.md` once before writing UI, keep `tokens.json` and `style.css` open while you work, and use `COMPONENTS.md` as the parts catalogue.

A sibling app shares Tally's visual language, spacing, motion and tone. It does **not** copy Tally's nutrition features, its tally-mark logo, its welcome-stroke animation, its copy, or its name.

---

## 1. Hard rules (never break)

1. **Use the tokens.** Every colour in a component is a CSS custom property from `style.css` (`--bg`, `--card`, `--card-press`, `--ink`, `--ink-2`, `--ink-3`, `--accent`, `--accent-strong`, `--accent-ink`, `--accent-soft`, `--accent-text`, `--fill-quiet`, `--danger`, `--warn`, `--hairline`, `--blur-bg`, `--focus-ring`, `--shadow-card`, `--shadow-float`). No hex, rgb or named colours in components. No new custom properties for colour without approval.
2. **No new fonts.** Inter Variable with the documented fallback stack, weights 400/500/600/700 only (550 exists once in Tally; do not spread it).
3. **No new radii, shadows, borders or gradients.** Radii: 999px, 50%, 1.5rem (sheet), 1.25rem (card), 1rem, 0.875rem, 0.75rem, 0.625rem. Shadows: `--shadow-card`, `--shadow-float`, and the four control shadows in `tokens.json` → `primitive.shadow`. Borders: none, except 1 px `--hairline` dividers inside cards. Gradient: only the bottom scrim.
4. **Size in rem.** All lengths in `rem` on the fluid root `clamp(13.5px, 3.8835vw, 16.7px)`. `px` only for hairlines (1px / 0.5px), outlines, shadow geometry, SVG icon sizes and input text floors. Never set a fixed `html` font size.
5. **Reuse Tally's exact spacing values.** Pick from the values in `tokens.json` → `primitive.space`. Do not round to a 4/8 grid and do not invent in-between values. Gutter 1.375rem; 0.5rem between sibling controls; 0.875rem form padding; 1.25rem between cards; 2rem above a section label.
6. **One accent, sparingly.** Solid accent fill only for the primary button and the switch; otherwise tint (`--accent-soft` + `--accent-text`). Body text, titles and big numbers are never accent-coloured.
7. **No red for bad numbers.** `--danger` is only for destructive actions and input errors. Over a target or limit uses `--warn`, and only past a small grace band.
8. **Themes are mandatory.** Every screen must work in light and Graphite dark and in all three accent families, purely by token. Test with `data-theme="dark"` and `data-accent="emerald|blush"` on `<html>`.
9. **Accessibility floor.** Native `<button>`/`<input>` elements; visible `:focus-visible` outline (inherit Tally's); 44 px effective hit areas (use the `::after` hit-area technique); `aria-label` on icon-only buttons with the object named; `aria-pressed`/`aria-checked`/`aria-expanded`/`aria-current`/`aria-selected` where they apply; `role="alert"` for inline errors; live regions for toasts; input text never below 16 px; honour `prefers-reduced-motion` in CSS and JS.
10. **Safe areas.** Anything fixed or bottom-anchored adds `var(--sat)` / `var(--sab)`. Keep `viewport-fit=cover` in the viewport meta.
11. **No new dependencies for UI.** No UI framework, CSS framework, component library or icon library. Icons are inline SVG with `currentColor`, round caps and joins, stroke 1.5 to 2.2 by size.
12. **No tracking.** No analytics, telemetry or third-party UI services.

## 2. Reuse before you build

- Look up the need in `COMPONENTS.md` §15 (class → generic role). If a Tally component fits, use its markup and classes from `style.css` unchanged.
- Renaming classes for your domain is fine (`.hero-protein` → `.hero-stat`), but **copy the declarations exactly** and keep rule order, because Tally relies on later rules overriding earlier ones.
- Every dialog is a bottom sheet built on the `Sheet` pattern (COMPONENTS §9): title, one-sentence subtitle, fields, action stack. No centred alert dialogs, no full-screen modals.
- Lists live in a padding-less `.card` with hairline dividers; rows press to `--card-press`.
- Containers are `.card`s on the `--bg` page. Never nest a card in a card; use a `--bg` well inside.
- If you need something in COMPONENTS §13 ("not in Tally"), build it from the listed nearest pattern and **ask for approval** before shipping it.

## 3. Preserve hierarchy and spatial relationships

- One dominant tabular number per screen, near the top, centred. Supporting text 13 to 16 px.
- Rank text by `--ink` → `--ink-2` → `--ink-3` and weight 400 → 500 → 600 → 700, not by inventing new sizes. Use the type roles in `DESIGN-SYSTEM.md` §4.3 only.
- Units after values are smaller and quieter than the value. Derived numbers get "≈".
- Single column, max width 32.5rem, centred. Top bar (centred label + gear) at the top; floating three-item tab bar at the bottom with the scrim; 7.5rem + safe area of bottom padding.
- Section label (uppercase overline) above each list card; 1.25rem between cards.
- Do not add sidebars, headers with backgrounds, sticky toolbars, FABs that float over content, or multi-column dashboards.

## 4. Interaction patterns to prefer

- One tap for the frequent action; Undo toast instead of a confirmation for single deletes; two-tap inline confirmation for destructive bulk or account actions.
- Progressive disclosure: "+ more fields" reveals, "and N more" links, expandable rows, drill-in panes inside a sheet.
- Feedback for every action: haptic (map from UX-PATTERNS §4), motion (count-up, press scale), and a short toast (1.6 s confirm, 5 s undo, 2.6 s celebration). One toast at a time, positioned above the tab bar.
- Motion uses Tally's durations and curves only (UX-PATTERNS §1). The house curve is `cubic-bezier(0.3, 0.9, 0.35, 1)`. Overshoot curves only for small celebratory elements. Nothing over 900 ms except rare, skippable delighters.
- Celebrations: small, rare, tied to a real milestone, skipped under reduced motion. Design your own sibling-app delighter; do **not** reuse the tally-strokes animation or 🔥 embers verbatim.
- Gestures: native scrolling, drag-down to dismiss sheets, scroll-snap carousels with dots. No custom swipe-to-delete, long-press menus or pull-to-refresh without approval.

## 5. Copy and tone

- Brief, factual, calm. Sentence case; lowercase for quiet in-UI labels; uppercase only via CSS overlines.
- No em dashes in user-facing copy. No marketing superlatives, exclamation marks or emoji in UI text.
- Buttons are verb phrases naming the result. Errors say exactly what to enter. Empty states say what will appear and how to begin. Numbers are described neutrally ("3 over goal", not "you exceeded").
- If the product owner supplies wording, use it verbatim.

## 6. Separate business logic from visual design

- Keep data, storage and domain rules in plain TypeScript modules (`lib/`-style), tested as pure functions; components only render and wire events. This is how Tally is structured.
- Do not encode domain meaning in tokens (no `--calorie-color`). Map domain states onto the existing semantic roles: progress → `--accent`, over a limit → `--warn`, destructive → `--danger`, neutral → inks.
- Feature flags for optional features default to **off**, and turning one on adds UI inline, never a new tab.

## 7. Approval required before

- Any new colour, font, weight, size, radius, shadow, gradient, blur or duration/easing value.
- Any new component type, navigation structure, modal type, or a fourth tab.
- Any deviation from light/dark/accent parity.
- Any pattern from COMPONENTS §13.
- Reusing anything Tally-branded (logo, strokes animation, name, copy).

When you ask, state what Tally does today (with the file/selector), what you propose, and why the existing pattern does not fit.

## 8. Self-check before you finish

- [ ] `grep` your components for `#`, `rgb(`, `hsl(`: only `style.css` token blocks may contain colours.
- [ ] Every length is rem (or an allowed px case).
- [ ] Screens checked at 320, 375, 412 and 430 px wide, light and dark, azure/emerald/blush.
- [ ] Reduced motion on: nothing moves more than an instant, nothing is lost.
- [ ] Keyboard only: every control reachable, outline visible, Escape closes sheets.
- [ ] Each screen has one dominant number or title, one primary action, and at most one accent-filled control.
- [ ] Compared side by side with `preview.html` and `references/screens/` for spacing and weight.
