# Audit: inconsistencies, unknowns, limitations, verification

Everything here was found during extraction and is **documented, not fixed**: Tally's source was not modified. IDs (A1…) are referenced from the other documents. Labels: **[S]** source, **[R]** confirmed at runtime, **[I]** inferred.

Source: `Babicean/Tally` @ `6125e3a9e941e861d790fec56e9b12f2a5ae6be6` (v2.20.1).

---

## A. Inconsistencies in the design

**A1. Blush dark keeps the light text accent.** `:root[data-accent="blush"]` sets `--accent-text: #db2777` (styles.css:136), and neither Blush dark block overrides it (141-159). In dark mode, small accent text (links, active tab, chip "+", badges) is `#db2777` on `#0c0d10`/`#1e2126`: contrast 4.23:1 on the page and **3.51:1 on cards**, while every other dark accent uses its brighter dark accent. [S][R: `--accent-text` = `#db2777` in both Blush dark modes]. Visible in `references/screens/today--dark--blush.png`. If it were overridden to `#f472b6` it would reach 6.10:1. Tokens record the actual value.

**A2. Focus-ring alpha differs between "System dark" and "Dark".** Emerald and Blush use `0.8` alpha under `prefers-color-scheme: dark` (116, 148) but `0.45` when dark is forced from Settings (125, 158). Azure uses 0.8 in both. The comment at line 72 says the dark blocks must be kept in sync. [S][R: confirmed per mode]. Tokens carry separate `*-dark-system` and `*-dark-forced` modes because of this.

**A3. Selectors declared in more than one rule block** [S]. The later block wins; `style.css` keeps the original order so the outcome is identical.

| Selector | Lines | Effect |
|---|---|---|
| `.sheet.closing` | 790, 879 | pointer-events / animation split (harmless) |
| `.sheet-handle` | 836, 903 | `flex: none`, then drag-zone styles |
| `.backdate-btn` | 1463, 2534 | second adds `position: relative` for the hit area |
| `.tstat-v .u` | 2099, 3083 | colour `--ink-2` then **`--ink-3` wins** [R: `rgb(169,172,180)`] |
| `.sheet-close::after` | 2549, 2588 | inset `-0.3125rem 0` then `-0.4375rem` wins |
| `.welcome-body` | 2783, 2837 | shrink rule, then layout |
| `.micro-unit` | 3354, 3359 | shared colour block, then size |
| `.hero-protein.fat` vs `.macro-cell .hero-protein.fat` | 2622, 1506 | `margin-top: 0.5rem` is cancelled to 0 by the more specific rule |

**A4. Hard-coded colours outside the token blocks** [S]

| Line | Value | Note |
|---|---|---|
| 782 | `rgba(15,15,17,0.4)` | sheet backdrop, same in both themes |
| 1050, 1176 | `0 1px 4px rgba(0,0,0,0.08)` | selected segment / accent button shadow |
| 1116-1117 | `#fff`, `0 1px 3px rgba(0,0,0,0.2)` | switch knob, same in dark |
| 1187-1223 | six accent hexes ×2 themes | accent-picker dots duplicate the token values |
| 1561 | `rgba(192,69,62,0.08)` | destructive hover tint uses the **light** danger red in dark too |
| 1711 | `rgba(192,69,62,0.28)` | invalid halo, light red in dark too |
| 1938 | `rgba(192,69,62,0.1)` | delete hover tint, light red in dark too |
| 2473 | `rgba(29,29,31,0.1)` | tab indicator shadow |
| Hero.tsx:64 | `var(--accent)`, `var(--warn)`, `var(--ink-3)` | sparkle colours (tokens, fine) |

**A5. `px` inside the rem system** [S]. Chart text is `11px`/`12px` (2056, 2068), so it does not scale with the root like everything else. Motion offsets use px (`translateY(8px)` 321, `10px` 736, `-6px` 1806, `14px` 1593, shake ±1/3 px 1717-1724). Shadows and hairlines are px by design.

**A6. One-off values** [S]. `.chip` font-size **0.9075rem** (522), the only use and between the 0.875/0.9375 sizes in use everywhere else (probably a typo for 0.9375rem [I]). Font-weight **550** once (2746). Border radius 1.0625rem only on the welcome logo, 1rem only on the meal well.

**A8. Emerald "strong" is lighter than its accent.** Azure and Blush darken for `--accent-strong` (`#2559c9` vs `#2e6be6`; `#ec4899` vs `#f472b6`), Emerald goes lighter (`#16a563` vs `#149e60`). White text on Emerald primary buttons is 3.18:1. [S][R]

**A9. Retired "Honey" accent still mentioned** in comments: styles.css:21-22 ("like Honey's butter"), theme.ts:15 and 57. No Honey styles remain. [S]

**A10. Stale copy and comments after v2.18.2 removed the goal pill** [S]:
- Settings → Daily goal subtitle still says "Blank for no target. The pill under the ring works too." (SettingsSheet.tsx:844). With a target set there is no pill under the ring any more; the only pill is the ghost "Set a … target" when there is no target.
- Hero.tsx:39 prop comment "First run: the default goal appeared unasked, so the pill says so." and TodayScreen.tsx:36 "drives the pill hint" describe removed behaviour.
- `.goal-pill` base styles (467-486) now serve only the ghost variant.

**A11. Contrast below 4.5:1** [R] (full table in DESIGN-SYSTEM §3.5): `--ink-3` on light card 2.27 and on light page 2.10 (used for placeholders, units, empty-day labels, tertiary labels, settings footer); `--warn` on light card 3.39; Emerald accent text 3.45; white on Emerald strong 3.18; white on Blush strong 3.53; Blush text in dark 3.51 (A1). Light-mode `--ink-3` text is the most widespread.

**A12. Toasts have no exit animation.** The component comment says "Springs in, fades out via key" (Toast.tsx:21) but there is no exit keyframe: the pill unmounts instantly when its timer ends. [S]

**A13. Disabled state is only styled on the primary button** (`.sheet-actions .add-submit:disabled { opacity: 0.6 }`, 1434). Disabled quiet/destructive buttons and suggestion links look enabled. [S]

**A14. Three different tints for "small control shadow"**: `rgba(0,0,0,.08)` (segments), `rgba(29,29,31,.1)` (tab indicator), `rgba(0,0,0,.2)` (knob), versus the `rgba(23,26,33,…)` family in the token shadows. [S]

**A15. Naming drift** [S]: `.history-title` is the page title on Menu too; `.wordmark` now holds the greeting/weekday; `.hero-protein` styles fat and carbs values; `.protein-bar` draws every thin bar (fat, electrolytes, caffeine); `.add-macros-toggle` is the generic reveal link in sheets; `.trend-card` is the weight card. COMPONENTS §15 maps them to generic roles.

**A16. Markup nits** [S]: `.settings-link` is a `<button>` containing `<div>`s (block content inside a button, SettingsSheet.tsx:1101-1144); the hero total is an `<h1>` inside a `<button>` (Hero.tsx:426-440, 514-534).

**A17. Dead declaration**: `.settings-target input { padding-right: 2rem; }` (1438-1440) is overridden by `.field-cal input { padding-right: 0.5rem }` (1693), same specificity, later. [R: computed `padding: 13px 8px 13px 16px`]

**A18. Media queries in `rem` ignore the fluid root.** `@media (min-width: 40rem)` evaluates against the browser default 16 px, so it fires at 640 px regardless of the clamp. [S][I] Works as intended, but `40rem` reads as if it scaled.

**A19. Dark tokens are duplicated** (system-preference block and forced block, 45-96, plus accent pairs). A2 is the drift this duplication already produced. [S]

## B. Dead or vestigial code

| Item | Evidence | In this export |
|---|---|---|
| `.data-card` (2391-2393) | no reference in any `.ts`/`.tsx` | removed from `style.css` |
| `.welcome-leaving` (2787-2789, and in the reduced-motion list 2810-2811) | no reference | rule removed; the reduced-motion selector list kept verbatim |
| `field-protein` class | used in 10 places in TSX, no CSS rule since v2.19.2 removed it | documented only |
| `toast-confirm`, `toast-undo`, `topbar-label greeting/day`, `tstat-steps`, `sparkles`, `pane` | classes in markup with no (own) rule; hooks for state or tests | documented only |
| `.goal-pill` non-ghost styles | only the ghost variant is rendered since v2.18.2 | kept |

Method: a script extracted all 293 class names from `styles.css` and searched for each in `src/**/*.ts(x)` including template-string fragments (`toast-${kind}`, `accent-dot ${id}`). Only the two above have zero references. [S]

## C. Documentation drift in the project's own notes [S]

- `CLAUDE.md` describes the hero ring as "green under, calm amber" past the goal. The ring is the **accent** colour (azure blue by default) until the grace band is passed. [R: `.ring-progress` stroke = `--accent`]
- `CLAUDE.md` says `styles.css` is "~2,600 lines"; it is 3,473.
- `CLAUDE.md` lists the accent families correctly; theme.ts comments still mention Honey (A9).

## D. Accessibility observations [S][R][I]

Strong: native controls throughout; 3 px focus outline on everything; field focus shown on the container; invisible 44 px hit areas; `aria-label` with object names and values on icon buttons; `aria-pressed`/`aria-checked`/`aria-expanded`/`aria-current`/`aria-selected` used correctly; `role="alert"` for errors; persistent live region for toasts; sheets move focus in, close on Escape, have a visible close button; reduced motion respected in CSS and JS; 16 px input floor.
Weak: low-contrast tertiary text (A11); Blush dark accent text (A1); weaker forced-dark focus ring for Emerald/Blush (A2); system text-size preferences are deliberately ignored (WebView text zoom locked at 100 %, pinch zoom disabled), so users who need larger text rely on OS display zoom; sheets set `aria-modal="true"` but do not trap focus, so Tab can reach controls behind an open sheet [S: no trap in Sheet.tsx; not tested with a screen reader]; heading inside a button (A16).

## E. Unknowns and limitations of this extraction

1. **Browser, not device.** Runtime values and screenshots come from Chromium 158 (desktop build) emulating a 412×915 phone, serving the production web bundle. The Android WebView, iOS WKWebView, native status bar styling, real safe-area insets (all 0 here), haptics and the Capacitor keyboard behaviour were **not** observed. Font rasterisation differs on device.
2. **Safe areas unverified at runtime.** The `--sat`/`--sab` arithmetic is from source; no screenshot shows a non-zero inset.
3. **Demo data.** Screens use generic demo content (no personal data) with a fixed clock (2026-12-09 18:30, Australia/Sydney, `en-AU`). Positions of content-dependent elements will differ with real data. Date and number formats are locale-dependent (`Intl`, `toLocale*String`).
4. **Account signed-in pane** was rendered with a fake local session and the server stubbed out. The verified/unverified and error copy come from source.
5. **Steps line and Health Connect states** were not captured (requires a native health store); documented from source (`Hero.tsx:391-417`, `SettingsSheet.tsx:1031-1071`).
6. **Animations** were verified by source reading and selected captures; in-flight motion (sheet drag, flips, fly chip arc, bursts, welcome strokes) was not recorded frame by frame for this export.
7. **Hover states** apply only on pointer devices and were not exhaustively captured.
8. **Not every state of every screen** has a screenshot: e.g. account "check your email" state, email suggestion, Insights "Month" view, expanded "and N more", kilojoule unit, caffeine-only page two, wide-screen variants of every sheet. All are described from source.
9. The `preview.html` catalogue reproduces markup from the TSX by hand. Its fidelity is measured (section G), not assumed.

## F. Missing components (requested categories Tally does not have)

Search field, text area, dropdown/select, standard checkbox, radio buttons, alert/confirm dialog, loading spinner, skeleton, tooltip/popover, banner card, avatar image, pagination, table, multi-level breadcrumbs, desktop navigation. None were invented; COMPONENTS §13 lists the nearest existing pattern for each, marked as recommendations requiring approval.

## G. Verification status

Final validation run: 2026-12-09, against commit `6125e3a` (v2.20.1). Every check below was re-run after the last edit to any exported file; the scripts are in `tools/`.

### G1. Results

| # | Check | Method | Result |
|---|---|---|---|
| 1 | Tally source untouched | `git status --porcelain` and `git diff --stat HEAD` | Only `?? design-system-export/` (untracked). No tracked file modified |
| 2 | `style.css` matches `src/styles.css` | `compare-style-css.py`: strip comments and whitespace, compare rule text in order | Identical except the two removed unused rules (`.data-card`, `.welcome-leaving`; §B). Declarations: source 1,638, export 1,636 |
| 3 | `tokens.json` is valid JSON with `$type`/`$value` everywhere | `validate-tokens.py` | 590 tokens (224 primitive, 62 semantic, 304 component), 0 errors |
| 4 | Every `{alias}` resolves; no cycles | same | 565 of 565 references resolve |
| 5 | Every primitive value is literally present on its cited source line(s) | same; reads `src/styles.css` and the cited TSX | 773 of 773 |
| 6 | Semantic colours and shadows equal the running app in every mode | same; compares against `references/runtime-computed.json` (`getComputedStyle` on `<html>`) | 171 of 171 equal across 8 modes |
| 7 | `preview.html` renders with no errors | `check-preview.mjs` (Chromium, `file://`) | 0 console or page errors |
| 8 | Catalogue interactions work | same, 20 scripted assertions: embedded font loads, 17 swatches paint, 8 category tiles, ring draws, count-up to 1,290, amber past the 2% grace band, 101% stays calm, undo toast, sheet opens centred on wide screens, Escape closes, chart tap label, day group expands, delete collapses with Undo, Undo restores, empty submit marks the field invalid, tab indicator moves, accent switch repaints `--bg`, dark theme, 16px root at 412, drag over 96px dismisses | 20 of 20 pass |
| 9 | Catalogue looks like the app | `diff-preview-vs-app.mjs`: the same selectors in 13 captured app states (seeded, 412×915, light, Azure) and in the catalogue; 11 properties each (font family, size, weight, line height, letter spacing, colour, background colour, border radius, box shadow, padding, gap), plus width and height for 31 fixed-size controls | 1,063 of 1,063 values equal across 162 selectors. Two catalogue layout overrides are excluded and listed in the JSON: `.hero` padding (app 32px 0 22px, catalogue 0) and `.chips` padding (app 4px 22px, catalogue 4px 0) |
| 10 | Side-by-side visual comparison | `side-by-side.mjs` → `references/preview-vs-app-side-by-side.png`, inspected by eye | Same components, same rendering. Differences are content (the catalogue entry omits the carbs line, a shorter settings note, a different selected segment) and container width only |
| 11 | Reference gallery images load | `check-preview` gallery pass with lazy loading disabled | 60 of 60 load, 0 missing; 103 screenshots on disk |
| 12 | Proportional scaling | `getComputedStyle(html).fontSize` per width | 320→13.5, 360→13.98, 375→14.56, 390→15.15, 393→15.26, 412→16, 430→16.70, 768→16.7, 1024→16.7 px: matches `clamp(13.5px, 3.8835vw, 16.7px)` |
| 13 | No credentials or personal data in the export | `grep -rI` over the export for the Supabase host and key prefix from `syncConfig.ts`, `service_role`, JWT headers, Play/App Store key names, and the owner's address | No matches. The email addresses that do appear are generic placeholders: `you@example.com` (signed-in view) and `you@gmail.com` / `name@gmail.com` (illustrating the email-typo suggestion, COMPONENTS §6.9 and the catalogue) |

### G2. What each label means after validation

- **[S] Source, verified.** Values in `tokens.json` primitives and `style.css` are proven present in the cited source by checks 2 and 5. Prose in the Markdown files that quotes a value carries a source reference; those quotations were checked by reading, not by script.
- **[R] Runtime, verified.** Values in `references/runtime-computed.json` and the px figures in COMPONENTS and PAGE-TEMPLATES are measurements from the production build in Chromium (checks 6 and 12, plus the capture itself). They hold for that browser at the stated viewport.
- **[I] Inferred.** Intent, principles and "why" statements (DESIGN-SYSTEM §Principles, UX-PATTERNS §12) are interpretations of the source and the owner's documented decisions. Not verifiable by script.
- **[Rec] Recommendation.** Anything marked so, chiefly COMPONENTS §13 and the AI-INSTRUCTIONS approval list, is new guidance and does not exist in Tally.

### G3. Fidelity: what is and is not claimed

Verified:
- The exported CSS is Tally's CSS (check 2).
- The tokens match both the source and the running app in all 8 theme/accent modes (checks 5 and 6).
- At 412 px in light Azure, every compared component property in the catalogue equals the app (check 9).

**Not claimed:**
- **Per-element parity in dark mode or in Emerald and Blush.** These follow from checks 2 and 6, because the catalogue uses the same stylesheet and the same token values, but they were not diffed element by element.
- **Pixel identity.** The catalogue reproduces markup by hand from the TSX, with different content and page layout.
- **Motion timing.** Durations and easings are from source. Only end states and the scripted checks in 8 were observed; no frame-by-frame recording was made for this export.
- **Device rendering.** Everything was measured in desktop Chromium emulating a phone (§E1).

### G4. Needs manual or on-device inspection

1. Android WebView and iOS WKWebView rendering: font rasterisation, `backdrop-filter` blur on the tab bar and sheet scrim, the status bar colour sync (`src/lib/theme.ts`).
2. Safe-area padding with real insets (`--sat`/`--sab`): notch, Dynamic Island, Android 15 edge-to-edge, gesture bar.
3. Haptic strengths per event (UX-PATTERNS haptics map) on Android and iOS.
4. Keyboard behaviour: Capacitor `resize: native`, sheets riding above the keyboard, and the known iOS first-type jump (CLAUDE.md open thread).
5. Motion feel at full frame rate: sheet drag and flick, chip fly arc, streak and protein bursts, welcome tally strokes, hero carousel snap, toast hold.
6. States with no screenshot (§E8) and the steps line (§E5).
7. Accessibility with real assistive tech: TalkBack and VoiceOver reading order, focus handling in sheets (§D), large system text on device (Android locks `textZoom`; the web build was checked at 1.5x and 2x in the 2.20.1 work, not in this export).
8. The findings in §A that are judgement calls (A1, A8, A11 contrast; A2 focus ring alpha). They are documented, not fixed, as the brief requires. Fixing any of them is a change to Tally and needs the owner's approval.
