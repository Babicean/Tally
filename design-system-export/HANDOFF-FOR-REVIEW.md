# Handoff for review: Tally design system extraction

This document is for an independent reviewer (human or AI). It explains what was asked, what was delivered, where each requirement is addressed, how it was validated, and where the work is partial or rests on judgement. The original brief is reproduced verbatim in the Appendix; treat it as the specification and this document as the claim to check.

Please verify claims against the files rather than taking this summary on trust. Section 6 lists concrete checks.

---

## 1. Where the work is

| What | Location |
|---|---|
| Export directory | `design-system-export/tally/` in the Tally repository |
| Git | Branch `claude/tally-delighters`. Export added in `fb57c62`; one-line AUDIT correction in `4c51f9d` (current state, see §5.10). `6125e3a9e941e861d790fec56e9b12f2a5ae6be6` is the app version the extraction describes (v2.20.1) |
| Package | `Tally-Design-System-Extraction.zip` (12.8 MB, 132 files, paths `design-system-export/tally/…`). Delivered to the owner; deliberately **not** committed (`design-system-export/.gitignore` ignores `*.zip`). Rebuilt after the AUDIT correction; its contents are byte-identical to the directory at `4c51f9d` (checked by SHA-256 per file) |
| This handoff | `design-system-export/HANDOFF-FOR-REVIEW.md` (committed after `4c51f9d`; not in the zip) |

Extraction environment: a Linux cloud container, Node, Playwright 1.58.2 with Chromium 158, Python 3. The app was built with `npm run build` and served by `vite preview` on port 4173. Screens were captured in desktop Chromium emulating a phone (`isMobile`, `hasTouch`), **not** on an Android or iOS device.

---

## 2. Deliverables inventory

| File | Size | What it contains |
|---|---|---|
| `README.md` | 137 lines | Purpose, file guide, quick start (CSS, font, viewport meta, theme/accent attributes, React note, consuming DTCG tokens), verification summary, capture details, Tally-only assets, regeneration steps, licences |
| `DESIGN-SYSTEM.md` | 387 lines | Label legend; character; scaling model; colour (semantic tokens, accent families, usage, gradients, WCAG contrast); typography (family, fallback stack, font source, weights, roles, rules); spacing/sizing; shadows, inset rings, borders, 11 radii, transparency/blur, z-index; iconography; motion summary; themes; safe areas; principles split into documented vs inferred |
| `tokens.json` | 143 KB | W3C DTCG format. 590 tokens: 224 primitive, 62 semantic, 304 component. Semantic tokens carry `cssVar` and a value for each of 8 theme/accent modes. Every primitive and semantic token cites its source lines; component tokens inherit a source range from their group |
| `style.css` | 3,526 lines | Tally's `src/styles.css` verbatim, in original rule order, with section headers giving source line ranges. Two unused rules removed (see §5.1) |
| `COMPONENTS.md` | 504 lines | 15 sections: buttons (9 kinds incl. icon buttons and hit areas), cards, chips/pills/badges, navigation, headings, inputs, selection controls, list rows, sheets/dialogs, toasts/feedback, progress/charts/stats, empty/error/busy states, components Tally does not have, icons, class → generic role map |
| `PAGE-TEMPLATES.md` | 253 lines | App frame; Today; Menu; History; Welcome/onboarding; Settings; Login/account; sheet template; reusable layouts vs nutrition content; safe areas; keyboard; responsive table |
| `UX-PATTERNS.md` | 257 lines | Motion catalogue (by duration band, reduced motion), interaction-state matrix, gestures, haptics, feedback after actions, friction, scrolling, modals, navigation, loading, microcopy, UX philosophy (documented vs inferred) |
| `AI-INSTRUCTIONS.md` | 82 lines | 12 hard rules, reuse, hierarchy, preferred interactions, copy/tone, logic separation, approval-required list, self-check list |
| `SOURCE-MAP.md` | 674 lines | Design-defining files, components → files → classes, icon locations, token declaration lines, and every CSS rule (431 rules, 29 keyframes, 15 media blocks) with line numbers for commit `6125e3a` |
| `AUDIT.md` | 163 lines | A: 19 inconsistencies; B: dead code; C: drift in the project's own notes; D: accessibility; E: limitations; F: missing components; G: verification results, label meanings, fidelity claims, manual-inspection list |
| `preview.html` | 340 KB | Self-contained catalogue: Inter embedded as base64, `style.css` inline, vanilla JS. Theme, accent and hit-area toggles; working sheet (drag, flick, Escape, backdrop), toasts with hold, ring with slider and grace band, count-up, unit flip, chart tap, expandable day, delete + Undo, invalid field, tab indicator, fly and burst. The gallery at the bottom references `references/screens/*.png` by relative path |
| `references/screens/` | 103 PNG, ~13 MB | See §3, row 4.x |
| `references/runtime-computed.json` | | Capture metadata (commit, branch, version, tooling, clock, timezone, locale, viewport); root font size at 9 widths; 21 custom properties × 9 modes; computed styles + boxes for 284 selectors in 34 component/state groups |
| `references/screens-manifest.json` | | Per screenshot: file, screen description, theme, accent, viewport; plus the same metadata |
| `references/preview-vs-app-diff.json`, `preview-vs-app-side-by-side.png` | | Evidence for the catalogue-vs-app comparison |
| `tools/` | 11 scripts + `preview-src/` | Capture, audit, token generation and validation, CSS build and compare, source-map generation, preview build, preview checks, diff, side-by-side |

Labels used throughout the Markdown: **[S]** verified in source, **[R]** measured at runtime, **[I]** inferred, **[Doc]** explicitly documented by the project (CLAUDE.md, changelog, code comments), **[Rec]** recommendation that does not exist in Tally.

---

## 3. Requirement traceability

Status: **Met**, **Partial** (addressed with a stated gap), **N/A** (the thing does not exist in Tally and that is documented).

### Brief §1: Non-negotiable requirements

| Requirement | Status | Where / evidence |
|---|---|---|
| Do not modify existing source files | Met | `git diff --stat 6125e3a 4c51f9d` = 133 added files, all under `design-system-export/`; nothing else touched. AUDIT G1 #1 |
| Do not redesign or reinterpret | Met | `style.css` is the source CSS; tokens hold source values; inconsistencies documented, not fixed (AUDIT A) |
| Do not substitute fonts, colours, dimensions, components | Met | Same font package (`@fontsource-variable/inter@5.2.8`) embedded in preview; colours and dimensions verified against source and runtime (G1 #2, #5, #6) |
| Extract exact values | Met | Primitives quote source literally (773 line checks); runtime px measurements in `runtime-computed.json` |
| Resolve inherited styles, CSS variables, framework defaults, dynamic classes | Met, see note | CSS variables resolved per mode (171 runtime comparisons). Browser defaults recorded where relied on (e.g. implicit weight 400). Dynamic classes (`.active`, `.over`, `.entering`, `.leaving`, `[data-theme]`, `[data-accent]`, invalid states) documented per component and measured in captured states. No UI framework exists, so there are no framework defaults to resolve |
| Document inconsistencies, do not standardise | Met | AUDIT A1-A19, B, C. Values such as `0.9075rem` and weight `550` kept as-is in tokens |
| Distinguish source / runtime / inferred / recommendation | Met | Label legend in DESIGN-SYSTEM and README; applied in every Markdown file; AUDIT G2 explains what each label means after validation |
| Record source file/selector/component for significant decisions | Met, see note | Line references inline in all docs; SOURCE-MAP for every rule; tokens carry `source`. Component-token source ranges and prose citations were checked by reading, not by script |
| Exclude credentials, keys, env vars, personal data, unrelated business logic | Met, see note | Grep for the Supabase host and key, `service_role`, JWT headers, Play/App Store key names and the owner's address: no matches. Demo data only; signed-in screen uses `you@example.com`; the email-typo suggestion is illustrated with the placeholders `you@gmail.com` / `name@gmail.com`. Note: the repository identifier `Babicean/Tally` (the owner's GitHub handle) appears in provenance lines in README, AUDIT, DESIGN-SYSTEM and SOURCE-MAP |

### Brief §2: Design audit

| Requirement | Status | Where |
|---|---|---|
| Colour palette with exact values and opacity | Met | DESIGN-SYSTEM §3.1-3.2; `tokens.json` primitive.color (incl. alpha colours) |
| Semantic colour roles | Met | DESIGN-SYSTEM §3.1, §3.3; tokens semantic.color |
| Light and dark themes | Met | DESIGN-SYSTEM §9; 8 modes in tokens; AUDIT A2, A19 on the duplicated dark blocks |
| Font families, fallbacks, weights, sources | Met | DESIGN-SYSTEM §4.1-4.2 (stack at styles.css:189-191; package imported at `src/main.tsx:7`) |
| Sizes, line heights, letter spacing; hierarchy | Met | DESIGN-SYSTEM §4.3 type-roles table, §4.4; tokens semantic.typography |
| Spacing, margins, padding, gaps | Met | DESIGN-SYSTEM §5; tokens primitive.space (29 values, explicitly not a scale) |
| Borders, radii | Met | DESIGN-SYSTEM §6.2-6.4 |
| Shadows, elevation, transparency, blur | Met | DESIGN-SYSTEM §6.1, §6.5 |
| Gradients | Met | DESIGN-SYSTEM §3.4 |
| Iconography, libraries, sizes, strokes | Met | DESIGN-SYSTEM §7; COMPONENTS §14; SOURCE-MAP §3 (no icon library; 30 inline SVGs in 17 files) |
| Z-index and layering | Met | DESIGN-SYSTEM §6.6 |
| Buttons: primary, secondary, tertiary, destructive; icon buttons | Met | COMPONENTS §1.1-1.9 |
| Cards and nested cards | Met | COMPONENTS §2 |
| Pills, badges, chips | Met | COMPONENTS §3 |
| Tabs and segmented controls; floating nav | Met | COMPONENTS §4.1, §7.1 |
| Headers and section headings | Met | COMPONENTS §5 |
| Inputs; search fields; text areas | Met / N/A | COMPONENTS §6; §6.8 states Tally has no search field or text area |
| Dropdowns and selection controls | Met / N/A | COMPONENTS §7; §7.6 states there are no dropdowns |
| Toggles and checkboxes | Met | COMPONENTS §7.3 (switch), §7.5 (round checkbox list) |
| List items and dividers | Met | COMPONENTS §8 |
| Modals and bottom sheets | Met | COMPONENTS §9.1 |
| Dialogs and confirmations | Met | COMPONENTS §9.2 (in-sheet two-step confirmations; no alert dialog exists) |
| Toasts and notifications | Met | COMPONENTS §10 |
| Progress rings, charts, statistics | Met | COMPONENTS §11.1-11.10 |
| Loading indicators and skeletons | N/A | COMPONENTS §11.11, §12.3 (none exist; busy states documented) |
| Empty and error states | Met | COMPONENTS §12 |
| Per component: anatomy, dimensions, spacing, type, colour, borders, variants, alignment, states, responsive, a11y | Met, see note | COMPONENTS per section. Depth varies: core components (buttons, card, chip, field, switch, sheet, toast, ring) are fully specified; some secondary rows reference the shared pattern rather than repeating every property |
| Page templates: login, onboarding, dashboard, history, menu, settings, others | Met | PAGE-TEMPLATES §2-8 (Today = dashboard; Welcome = onboarding; login is a pane inside the Settings sheet, §7) |
| Hierarchy, widths, padding, section spacing, card placement, nav position, fixed/scroll regions, alignment, safe areas, keyboard, responsive, relative positions | Met | PAGE-TEMPLATES §1 (frame), per-screen sections with y-positions at 412 px, §10-12 |
| Separate reusable layouts from nutrition content | Met | PAGE-TEMPLATES §9 and "Reusable layout [I]" paragraphs per screen; COMPONENTS §15 generic-role map |
| Durations, easing | Met | UX-PATTERNS §1; tokens primitive.duration / easing (cubicBezier) |
| Hover, focus, pressed, active, selected, disabled | Met, see note | UX-PATTERNS §2 state matrix. Hover was not exhaustively captured at runtime (AUDIT E7); only the primary button has a disabled style (AUDIT A13) |
| Gestures, haptics | Met | UX-PATTERNS §3, §4 (durations per event, iOS impact mapping) |
| Navigation transitions, loading, feedback, scrolling, modal open/close | Met | UX-PATTERNS §1.2-1.3, §5, §7-10 |
| UX philosophy (hierarchy, density, progressive disclosure, friction, microcopy, navigation, aesthetics vs function), inferred labelled separately | Met | UX-PATTERNS §6, §11, §12.1 [Doc] vs §12.2 [I]; DESIGN-SYSTEM §11.1 vs §11.2 |

### Brief §3: Design tokens

| Requirement | Status | Where |
|---|---|---|
| Three layers: primitive, semantic, component | Met | `tokens.json` top-level groups |
| Preserve exact values; no forced scale | Met | Values literal from source; spacing stored as 29 discrete values |
| Framework-independent, easy to consume in CSS and React | Met, see note | DTCG JSON (Style Dictionary 4 reads it); README §Quick start for CSS and React. There is no generated tokens → CSS or tokens → JS build output; `style.css` already contains the resolved CSS for every mode (§5.3) |

### Brief §4: Output files and references

| Requirement | Status | Where |
|---|---|---|
| All 11 named files in `design-system-export/tally/` | Met | §2 above |
| `references/` screenshots if the app can be run safely | Met | 103 PNGs, DPR 2 |
| Original viewport in each supported theme | Partial | Every screen, sheet and captured state at 412×915 exists in **both light and dark** (43 pairs). The 17 extra-viewport shots (320×568, 375×667, 430×932, 1024×768) are **light only**. Emerald and Blush accents are captured on **Today and Settings only** (light and dark each). The owner's actual devices (a Samsung, an iPhone 13 Pro Max at 428 wide) were not matched exactly |
| Record git commit and viewport | Met | README header, AUDIT header, SOURCE-MAP header, `runtime-computed.json` and `screens-manifest.json` `meta` |
| Document limitations instead of fabricating | Met | AUDIT E1-E9, G3, G4 |

### Brief §5: AI agent instructions

| Required instruction | Where in AI-INSTRUCTIONS.md |
|---|---|
| Reuse tokens and documented components | §1 rules 1, 5; §2 |
| Preserve hierarchy and spatial relationships | §3 |
| No undocumented fonts, colours, shadows, radii, component styles | §1 rules 1-3, 11 |
| Prefer established interaction patterns | §4 |
| Preserve responsiveness and accessibility | §1 rules 4, 8, 9, 10; §8 checklist |
| Separate business functionality from visual design | §6 |
| Request approval before significant deviations | §7 |
| Sibling app, not a generic UI or a nutrition clone | Preamble (lines 3-5); §4 delighter rule; README "Tally-specific (do not reuse)" |

### Brief §6: Validation

| Requirement | Status | Result (re-run after the last edit) |
|---|---|---|
| Compare exported CSS to source | Met | Identical after comment/whitespace normalisation, minus the 2 removed rules; declarations 1,638 → 1,636 |
| Compare tokens to source | Met | 773/773 primitive values present on cited lines; 171/171 semantic values equal the running app across 8 modes |
| Identify missing components, states, screens | Met | AUDIT F (missing component types), E5 and E8 (uncaptured states/screens), COMPONENTS §13 |
| Validate token JSON and references | Met | Parses; `$type`/`$value` on all 590; 565/565 aliases resolve; no cycles; 0 errors |
| Confirm preview renders | Met | 0 console/page errors; 20/20 scripted interaction checks; also opened from a fresh unzip: font loads, 60/60 gallery images, 0 network requests |
| Compare preview visually with the app | Met for light Azure at 412 px | 1,063/1,063 computed values equal across 162 selectors in 13 app states (11 properties each, plus width/height for 31 fixed-size controls); 2 catalogue layout overrides excluded and listed; side-by-side PNG inspected |
| Verify no original files modified | Met | §3 row 1 |
| Summarise verified / inferred / manual | Met | AUDIT G2-G4; README verification table |
| Do not claim complete fidelity unless verified | Met | AUDIT G3 lists what is not claimed |
| Package as zip | Met | §1 |

---

## 4. Process summary (what was actually done)

1. Read the whole stylesheet (`src/styles.css`, 3,473 lines) and every UI component and relevant lib file (App, Sheet, TopBar, Hero, TodayScreen, chips, entry list, toast, number animation, tab ring, icons, add form, all sheets, Menu, History, Insights, charts, Settings incl. account pane, Welcome; `fly.ts`, `burst.ts`, `format.ts`, `greeting.ts`, `goal.ts`, `theme.ts`, `useToast.ts`; `index.html`, `main.tsx`, `capacitor.config.ts`, manifest, Android `MainActivity`).
2. Scripted CSS audit (`tools/audit-css.mjs`): unused selectors (cross-checked against TSX including template-literal class names), hard-coded colours, px usage, duplicate selectors, value inventories for spacing/radius/size/duration.
3. Runtime capture (`tools/capture-runtime.mjs`): production build, seeded demo data, fixed clock (2026-12-09 18:30 Australia/Sydney, en-AU), Supabase endpoints stubbed. Measured computed styles and boxes per component state, all custom properties in 9 modes, root font size at 9 widths; took 103 screenshots.
4. Generated `tokens.json` from source with per-token citations, then validated it against source lines and runtime values.
5. Built `style.css` from source with section annotations; compared it back to source.
6. Generated `SOURCE-MAP.md` with a brace-tracking CSS scanner.
7. Wrote the Markdown documents by hand from source reading plus runtime data.
8. Built `preview.html` by hand-porting component markup from the TSX and porting the sheet, toast, fly, burst and count-up behaviour to vanilla JS; ran scripted interaction checks and a computed-style diff against the app.
9. Final validation pass, privacy sweep, zip build and integrity check, commit and push (release branch; the push rebuilt the rolling APK with unchanged v2.20.1 app code).

Errors found and fixed during the work are worth knowing because they show where the method was fragile: an unused-class regex that missed template-literal classes (22 false positives, fixed); a token validator crash on a trailing comma; a source-map generator rewrite; two wrong counts in DESIGN-SYSTEM (corrected); preview elements invisible on the page background (moved onto card specimens); `[hidden]` overridden by Tally's `display: grid` in the preview; an initial 10-mismatch diff caused by selecting the wrong element in the catalogue (fixed with explicit aliases, not by changing styles).

---

## 5. Judgement calls a reviewer should scrutinise

1. **Two rules removed from `style.css`.** `.data-card` (styles.css 2391-2393) and `.welcome-leaving` (2787-2789) are referenced nowhere in the TSX. They were dropped from the export and recorded in AUDIT B and SOURCE-MAP. A strict reading of "do not standardise / preserve exactly" could argue they should have stayed.
2. **`style.css` is Tally's full stylesheet, not a generic subset.** It keeps nutrition-specific classes (ring, macros, electrolytes, welcome strokes) and Tally's class names. Separation from nutrition content is done in documentation (PAGE-TEMPLATES §9, COMPONENTS §15), not by splitting the CSS. Splitting would have meant rewriting selectors, which the brief forbids; a reviewer may still judge this less reusable than intended.
3. **Tokens and CSS are parallel, not generated from each other.** `tokens.json` and `style.css` are both verified against the source, but `style.css` uses Tally's own custom properties rather than being emitted from the JSON.
4. **Preview markup is hand-ported.** Fidelity is measured (light Azure, 412 px), not structural. Dark and the other accents are covered at the token level and by the shared stylesheet, but were not diffed element by element.
5. **"Self-contained" preview.** Font, CSS and JS are embedded. The reference-screenshot gallery is the one exception: it needs `references/` beside the file and hides missing images gracefully.
6. **Screenshot coverage** (§3, references row): full light/dark parity at 412, but extra viewports in light only and accents on two screens.
7. **Provenance includes the owner's GitHub handle** (`Babicean/Tally`). Kept because the brief asks for the source commit; it could be redacted if "personal data" is read strictly.
8. **Committed to the repository.** The brief did not ask for a commit. It was pushed to the project's release branch per the project's working conventions; this triggered the CI that republishes the APK (app code unchanged). No existing file was modified; one new `.gitignore` was added inside `design-system-export/`.
9. **Tools are not portable as-is.** Scripts hard-code `/home/user/Tally`, a scratch directory and `/opt/pw-browsers/chromium`; README says so.
10. **Correction made while preparing this handoff.** AUDIT G1 #13 originally said `you@example.com` was the only email address in the export. Testing the reviewer checks below showed the two `@gmail.com` placeholders, so the line was corrected in `4c51f9d` and the zip rebuilt. No other file changed after `fb57c62`.

## 6. Suggested independent checks

Run from the repository root at `4c51f9d`. All three snippets were tested before this handoff was written.

```bash
# 1. Nothing outside the export changed between the described version and the export
git diff --stat 6125e3a 4c51f9d -- . ':(exclude)design-system-export'   # expect no output
git diff --stat 6125e3a 4c51f9d | tail -1                                 # expect: 133 files changed, insertions only
```

```python
# 2. CSS fidelity: same rules, same order, only the two documented removals
import re
def rules(p):
    s = re.sub(r"/\*.*?\*/", "", open(p).read(), flags=re.S)
    s = re.sub(r"\s+", " ", s)
    return [r.strip() + "}" for r in s.split("}") if r.strip()]
a = rules("src/styles.css"); b = rules("design-system-export/tally/style.css")
print(len(a), len(b))                                   # expect 492 490
print([r for r in a if r not in b])                     # expect .data-card and .welcome-leaving only
print([r for r in b if r not in a])                     # expect []
print([r for r in a if r in b] == b)                    # expect True (order preserved)
```

```python
# 3. Token references resolve, and primitives cite real source lines
import json, re, random
t = json.load(open("design-system-export/tally/tokens.json"))
toks = {}
def walk(n, p):
    if isinstance(n, dict) and "$value" in n: toks[".".join(p)] = n; return
    if isinstance(n, dict):
        for k, v in n.items():
            if not k.startswith("$"): walk(v, p + [k])
walk(t, [])
def strings(v):
    if isinstance(v, str): yield v
    elif isinstance(v, dict):
        for x in v.values(): yield from strings(x)
    elif isinstance(v, list):
        for x in v: yield from strings(x)
ref = re.compile(r"\{([A-Za-z0-9_.-]+)\}")   # parse strings; a regex over json.dumps() misreads composite values
vals  = [r for v in toks.values() for s in strings(v["$value"]) for r in ref.findall(s)]
modes = [r for v in toks.values() for s in strings(v.get("$extensions", {}).get("com.tally", {}).get("modes", {})) for r in ref.findall(s)]
print(len(toks), len(vals), sum(r in toks for r in vals), len(modes), sum(r in toks for r in modes))  # expect 590 397 397 168 168
css = open("src/styles.css").read().splitlines()
for k in random.sample([k for k in toks if k.startswith("primitive.color")], 5):
    src = toks[k]["$extensions"]["com.tally"]["source"]          # e.g. "styles.css:17,1187"
    lines = [int(x) for x in src.split(":")[1].split(",") if x.strip().isdigit()]
    print(k, toks[k]["$value"], src, [css[n - 1].strip() for n in lines])
```

4. Open `design-system-export/tally/preview.html` in a browser; toggle theme/accent; drag the sheet; delete a row and Undo; compare against `references/screens/today--light.png` and `today--dark.png`.
5. Spot-check five px values in COMPONENTS.md against `references/runtime-computed.json`, and five line citations in DESIGN-SYSTEM.md against `src/styles.css` at commit `6125e3a`.
6. Read AUDIT A1, A2, A8 and recompute the contrast ratios from the token values.
7. Grep the export for secrets/personal data: `grep -rIn -e service_role -e eyJhbGci -e supabase.co -e "@gmail" design-system-export/tally` (expect only the two placeholder addresses `you@gmail.com` and `name@gmail.com` in COMPONENTS §6.9, `preview.html` and `tools/preview-src`, plus AUDIT G1 #13, which names the search terms, including the bare word `service_role`, and the placeholders. No key values).

## 7. Findings recorded in AUDIT (not fixed, by design)

- A1 Blush dark keeps `--accent-text: #db2777` (3.51:1 on the dark card).
- A2 Emerald/Blush focus-ring alpha is 0.8 under system dark but 0.45 under forced dark.
- A3 duplicate rule blocks where the later declaration silently wins.
- A4 hard-coded colours outside the token blocks, incl. light danger tints reused in dark.
- A5 px units inside the rem system.
- A6 one-off values (chip size 0.9075rem, weight 550).
- A8 Emerald's "strong" accent is lighter than its accent.
- A9 comments still reference the retired Honey accent.
- A10 stale help copy mentioning the removed goal pill.
- A11 low-contrast pairs (`--ink-3` at 2.27 and 2.10; warn at 3.39).
- A12 toasts have no exit animation.
- A13 only the primary button has a disabled style.
- A14 three shadow tints for small controls.
- A15 naming drift.
- A16 block elements inside buttons; an `h1` inside a button.
- A17 dead padding on `.settings-target input`.
- A18 the `40rem` media query fires at 640 px, not at the fluid rem.
- A19 duplicated dark token blocks.
- C: the project's own CLAUDE.md says the ring is "green under" (it uses the accent) and gives the stylesheet as ~2,600 lines (it is 3,473).
- Not in AUDIT (noticed while writing this handoff): CLAUDE.md's token list never mentions `--fill-quiet` (declared at styles.css:27, 68, 95). The export documents it (DESIGN-SYSTEM §3.1, AI-INSTRUCTIONS rule 1).

## 8. Known limitations (from AUDIT E and G4)

Not observed on a device: Android WebView, iOS WKWebView, real safe-area insets, haptics, native keyboard resizing, status-bar sync, `backdrop-filter` rendering. Motion was not recorded frame by frame. Hover was not exhaustively captured. Some states have no screenshot (account "check your email", email suggestion, Insights Month view, expanded "and N more", kilojoule unit, caffeine-only page two, steps line, wide-screen variants of most sheets). Screen-reader behaviour was assessed from markup only.

---

## Appendix: original brief (verbatim)

Tally — Comprehensive Design System Extraction

Objective

Reverse-engineer the complete UI/UX design system of my existing Tally application into a portable, reusable, documented design system.

The purpose is to allow future applications with completely different functionality to reproduce Tally's visual language, component styling, spatial relationships and interaction patterns with a high degree of fidelity.

Treat the existing application as the authoritative source of truth.

This is an extraction and documentation task, NOT a redesign or refactoring task.

1. Non-negotiable requirements

- Do not modify any existing application source files.
- Do not redesign, improve, modernise or reinterpret the existing interface.
- Do not substitute fonts, colours, dimensions or components.
- Extract exact values wherever possible.
- Resolve inherited styles, CSS variables, framework defaults and dynamically applied classes.
- Where inconsistencies exist, document them instead of silently standardising them.
- Clearly distinguish verified source values, runtime-computed values, inferred values and recommendations.
- Record the original source file, selector or component for every significant design decision.
- Exclude credentials, API keys, environment variables, personal data and unrelated business logic.

2. Comprehensive design audit

Inspect the entire frontend codebase, including global stylesheets, components, configuration files, assets, dependencies, routes, conditional styling and platform-specific implementations.

Extract the following:

Visual foundations

- Complete colour palette with exact values and opacity.
- Semantic colour roles.
- Light and dark themes, where implemented.
- Font families, fallback stacks, weights and font sources.
- Font sizes, line heights and letter spacing.
- Typography hierarchy.
- Spacing scale, margins, padding and gaps.
- Border widths, colours and corner radii.
- Shadows, elevation, transparency and blur.
- Gradients.
- Iconography, icon libraries, sizes and stroke weights.
- Z-index and layering conventions.

Component library

Document every existing reusable interface component, including:

- Primary, secondary, tertiary and destructive buttons.
- Icon buttons.
- Cards and nested cards.
- Pills, badges and chips.
- Tabs and segmented controls.
- Floating navigation bars.
- Headers and section headings.
- Inputs, search fields and text areas.
- Dropdowns and selection controls.
- Toggles and checkboxes.
- List items and dividers.
- Modals and bottom sheets.
- Dialogs and confirmations.
- Toasts and notifications.
- Progress rings, charts and statistical displays.
- Loading indicators and skeletons.
- Empty states and error states.

For every component, capture its anatomy, dimensions, spacing, typography, colours, borders, variants, alignment, interaction states, responsive behaviour and relevant accessibility characteristics.

Page templates

Extract the structure of all implemented screens, including login, onboarding, dashboard, history, menu, settings and any other existing screens.

Document:

- Page hierarchy.
- Content widths.
- Horizontal and vertical padding.
- Section spacing.
- Card placement.
- Navigation positioning.
- Fixed and scrollable regions.
- Alignment rules.
- Safe-area handling.
- Keyboard interaction.
- Responsive behaviour.
- Relative spatial relationships between elements.

Separate reusable layout patterns from nutrition-specific content and functionality.

Interaction and motion

Extract:

- Transition durations.
- Animation curves and easing functions.
- Hover, focus, pressed, active, selected and disabled states.
- Gesture behaviour.
- Haptic feedback, if implemented.
- Navigation transitions.
- Loading behaviour.
- Feedback following successful or unsuccessful actions.
- Scrolling behaviour.
- Modal opening and closing behaviour.

UX philosophy

Infer and document the design principles demonstrated consistently throughout the existing implementation.

Include visual hierarchy, information density, progressive disclosure, interaction friction, microcopy, navigation philosophy and the balance between aesthetics and functionality.

Label inferred principles separately from explicitly documented decisions.

3. Design tokens

Create a structured, machine-readable design token system with three layers:

1. Primitive tokens — raw colours, dimensions, font sizes and other foundational values.
2. Semantic tokens — contextual roles such as primary action, muted text and elevated surface.
3. Component tokens — component-specific styling rules.

Preserve the exact existing values. Do not force them into an arbitrary spacing or typography scale.

Design tokens should be framework-independent, while remaining straightforward to consume in CSS and React.

4. Required output files

Create a separate directory named "design-system-export/tally/" containing:

- "DESIGN-SYSTEM.md" — comprehensive design specification.
- "tokens.json" — machine-readable design tokens.
- "style.css" — reusable CSS variables and component styles.
- "COMPONENTS.md" — detailed component specifications.
- "PAGE-TEMPLATES.md" — screen layouts and reusable page structures.
- "UX-PATTERNS.md" — interaction and behavioural conventions.
- "AI-INSTRUCTIONS.md" — strict instructions for future AI coding agents.
- "SOURCE-MAP.md" — original file paths, selectors, component names and line references where available.
- "AUDIT.md" — inconsistencies, unknowns, limitations and verification status.
- "preview.html" — a self-contained visual component catalogue with working representative interaction states.
- "README.md" — instructions for using the exported design system.

Also create a "references/" directory for representative screenshots if the application can be safely run locally.

Where practical, capture existing screens at their original viewport dimensions in each supported theme.

Record the source Git commit and viewport information used during extraction.

If runtime inspection or screenshot capture is unavailable, explicitly document that limitation rather than fabricating results.

5. Instructions for future AI agents

The exported system must instruct future coding agents to:

- Reuse existing design tokens and documented components.
- Preserve established visual hierarchy and spatial relationships.
- Avoid introducing undocumented fonts, colours, shadows, radii or component styles.
- Prefer established interaction patterns.
- Preserve responsive behaviour and accessibility.
- Separate new business functionality from visual design.
- Request approval before introducing significant stylistic deviations.

A new application built using this system should feel like a sibling application of Tally, not a generic AI-generated interface or a clone of its nutrition-tracking functionality.

6. Validation

Before finishing:

- Compare the exported CSS and tokens against the original source.
- Identify missing components, states and screens.
- Validate the token JSON and internal token references.
- Confirm that the HTML preview renders.
- Where possible, compare preview components visually against the running original application.
- Verify that no original application files were modified.
- Summarise what was successfully verified, what remains inferred, and what needs manual inspection.

Do not claim complete visual fidelity unless it has been verified.

Package the completed export into "Tally-Design-System-Extraction.zip".

The priority is accuracy, completeness and future reusability — not brevity.
