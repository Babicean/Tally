# Tally UX Patterns

How Tally behaves: motion, states, gestures, haptics, feedback, scrolling, modals, copy, and the principles behind them. Labels as in `DESIGN-SYSTEM.md` (**[S]** source, **[R]** runtime, **[I]** inferred, **[Doc]** documented decision, **[Rec]** recommendation).

---

## 1. Motion catalogue [S]

Every CSS animation and transition in `src/styles.css`, plus JS-driven motion. Named easings refer to `tokens.json` → `primitive.easing`.

### 1.1 Feedback (press, hover, colour) 140 – 200 ms

| What | Property | Duration | Easing | Source |
|---|---|---|---|---|
| Press scale on buttons, chips, pills | `transform` | 140 ms | ease | e.g. 524, 1767, 2414 |
| Hover/colour on text buttons, rows | `color` / `background-color` | 140 ms | ease | 1557, 1823, 2130 |
| Field focus ring | `box-shadow` | 160 ms | ease | 1658 |
| Segmented / accent selection | bg, colour, shadow | 160 ms | ease | 1040-1043 |
| Menu pin | colour, transform | 160 ms | ease | 2303-2305 |
| Page dots | opacity, bg, transform | 160 ms | ease | 3272-3275 |
| Switch track | `background-color` | 200 ms | ease | 1101 |
| Switch knob | `transform` | 200 ms | press-spring `(0.3,0.9,0.4,1)` | 1118 |
| Tab label colour | `color` | 200 ms | ease | 2488 |

Press scales [S]: 0.98 primary/round submit · 0.96 header pill, info pill, data pill · 0.95 option tile, weight pill · 0.94 chip · 0.92 settings gear · 0.9 sheet close, delete · 0.88 log + · 0.85 repeat +, pin.

### 1.2 Structure (navigation, panes, rows) 200 – 320 ms

| What | Duration | Easing | Source |
|---|---|---|---|
| Tab indicator slide | 260 ms | standard-spring `(0.3,0.9,0.35,1)` | 2474 |
| Screen entrance on tab change (opacity 0→1, translateY 8 px→0) | 320 ms | gentle-out `(0.25,0.8,0.35,1)` | 315-327 |
| Drill-in pane in (±1.5rem + fade) | 260 ms | standard-spring | 1251-1257 |
| Day group expand (`grid-template-rows 0fr→1fr`) | 260 ms | material `(0.4,0,0.2,1)` | 2169 |
| Chevron rotate 90° | 220 ms | material | 2159 |
| List row leave (collapse + fade) | 240 / 200 ms | material / ease | 1789-1791 |
| List row enter (fade, translateY -6 px) | 300 ms | gentle-out | 1799-1812 |
| Flip out / in (hero number, stat tile) | 150 ms ease-in / 190 ms `(0.2,1.1,0.4,1)` | | 3163-3202 |

### 1.3 Overlays 180 – 420 ms

| What | Duration | Easing | Source |
|---|---|---|---|
| Sheet backdrop in / out | 220 / 200 ms | ease | 786, 797 |
| Sheet up | 320 ms | standard-spring | 833 |
| Sheet down | 200 ms | ease-in | 880 |
| Drag release spring-back | 300 ms | standard-spring | 872 |
| Wide sheet pop / fade | 280 / 180 ms | `(0.3,1.1,0.4,1)` / ease-in | 1574, 1578 |
| Toast in (translateY 10 px, scale 0.92) | 380 ms | overshoot-pop `(0.34,1.4,0.5,1)` | 730 |
| Toast spark spin in | 600 ms | press-spring | 756 |
| Welcome page in | 400 ms | gentle-out | 2779 |

### 1.4 Data storytelling 400 – 900 ms

| What | Duration | Easing | Source |
|---|---|---|---|
| Number count-up (`AnimatedNumber`) | 480 ms | ease-out cubic (JS) | AnimatedNumber.tsx:4, 31 |
| Total pulse (scale 1 → 1.025 → 1) | 480 ms | press-spring | 354-368 |
| Ring fill / colour | 700 ms / 400 ms | progress `(0.3,0.8,0.3,1)` / ease | 403-405 |
| Thin bar fill | 900 ms | bar-fill `(0.25,0.8,0.3,1)` | 464 |
| Split bar fill | 300 ms | gentle-out | 3133 |
| Streak line in (translateY -4, scale 0.9) | 400 ms | overshoot-soft `(0.34,1.3,0.5,1)` | 614 |
| Sparkle in / twinkle | 420 ms / 2.6 – 4.7 s loop | overshoot-pop / ease-in-out | 660-687 |
| Top-bar label in / period icon rise | 420 / 640 ms | rise `(0.2,0.9,0.3,1)` | 3437-3442 |

Rings and bars animate **from zero on first paint** (a `mounted` flag after one animation frame), so opening a screen tells the story of the day once. [S] Hero.tsx:130-135

### 1.5 Delighters (JS, rare)

| What | Trigger | Timing | Source |
|---|---|---|---|
| Fly-to-total chip | Any log action | 720 ms quadratic arc, scale 0.5→1.08→0.96→0.44, fades | fly.ts |
| Particle burst (20) | First log of the day extending a streak ≥ 2; crossing the daily target | 620 – 900 ms, delayed 350 ms after the tap | burst.ts:5-58; TodayScreen.tsx:138-154 |
| Ember burst (7 🔥) | Crossing the protein target | 800 – 1250 ms, staggered | burst.ts:65-109 |
| Gear quarter-spin 180° | Opening Settings | 560 ms `(0.32,0.72,0.25,1)` | 262-273 |
| Wordmark 3D spin | Tapping the top-bar label | 760 ms `(0.34,0.72,0.28,1)` | 295-306 |
| Unit teach-flip | Once, 1.4 s after first open: flips to the other unit, holds 1 s, flips back | flip timings above | Hero.tsx:148-199 |
| Greeting → weekday | App open, and after ≥ 5 min hidden | greeting for 3.8 s | TopBar.tsx:8-10 |
| Tally strokes (brand) | "Start tallying" on the welcome page | strokes at 240/360/480/600 ms (300 ms each, `(0.2,1.4,0.4,1)`), slash 810 ms, pop 1170 ms, page fade 1780 + 420 ms | 2881-3009; Welcome.tsx:12-13 |

[Doc] "delighters small and rare … Calm > flashy; nothing shouts." (CLAUDE.md)

### 1.6 Reduced motion [S]

- Global clamp: all CSS animations and transitions get `0.01ms` duration and one iteration (2594-2602).
- Specific `animation: none` overrides for the wordmark spin, welcome, flips, top-bar label, tab ring.
- JS checks `matchMedia("(prefers-reduced-motion: reduce)")`: fly chip, bursts and embers are skipped; count-up jumps; carousel scrolls instantly; the unit teach-flip is skipped entirely ("No motion means no teach; the Settings row still exists"); the welcome page skips straight to Today.
- Runtime under `reducedMotion: "reduce"`: screen, ring and indicator animations resolved to 0.01 ms. [R]

---

## 2. Interaction states [S]

| Control | Hover (pointer) | Focus (keyboard) | Pressed | Selected / on | Disabled |
|---|---|---|---|---|---|
| Primary / round submit | brightness 1.05 | 3 px focus-ring outline, 2 px offset | scale 0.98 | n/a | opacity 0.6 |
| Secondary destructive | light red tint bg | outline | – | "Tap again…" label | look unchanged |
| Secondary quiet | `--card-press` bg | outline | – | – | look unchanged |
| Chip | – | outline | scale 0.94 | – | – |
| Header / data / info pills | – (ghost info pill: ink-3 → ink-2) | outline | scale 0.96 (0.95 weight) | `.data-btn.primary` tinted | – |
| Icon buttons | delete: danger + tint; log: brightness | outline | 0.85 – 0.92 | pin: accent + filled star (`aria-pressed`) | – |
| Segment / accent | – | outline | – | `--card` fill, `--ink`, small shadow | – |
| Tab | – | outline | – | `--accent-text` + sliding pill (`aria-current`) | – |
| Switch | – | outline | – | `--accent` track, knob right (`aria-checked`) | – |
| Option tile | – | outline | scale 0.95 | accent text, soft fill, 1.5 px accent ring | – |
| Checkbox row | – | outline | – | white row, filled accent check (`aria-pressed`) | – |
| Field | – | inset 1.5 px accent-35 % ring | – | – | – |
| Field invalid | – | – | – | shake + 3 px red halo, `aria-invalid` | – |
| List row | `--card-press` (hover-capable devices only) | outline on the inner button | `--card-press` | expanded: chevron 90° (`aria-expanded`) | – |
| Page dot | – | outline | – | accent, scale 1.25 (`aria-selected`) | – |

Hover styles are guarded with `@media (hover: hover)` for rows so touch devices don't get sticky hover (1826-1830, 2284-2288). [S]

---

## 3. Gestures [S]

| Gesture | Where | Behaviour |
|---|---|---|
| Tap | everywhere | Native buttons; tap highlight disabled; press scale instead |
| Drag down | Sheet handle zone (grabber + title, full width) | Sheet follows the finger; release past 96 px or a flick > 0.55 px/ms (after > 20 px, no pause > 120 ms) dismisses; otherwise springs back (300 ms). Pointer capture keeps the drag while the finger leaves the handle |
| Drag up | Sheet handle zone | Rubber band: `44 × (1 − 1/(dy/60 + 1))` px, max ~44 px |
| Horizontal swipe | Hero carousel (scroll-snap, mandatory), chip row (free scroll) | Native scrolling; dots follow |
| Vertical scroll + overscroll bounce | Page (always 1 px taller than the viewport), sheet body, picker list | `overscroll-behavior: contain` on inner scrollers so the page behind doesn't scroll |
| Tap to flip | Hero number (unit), flippable stat tile (cycle faces) | 3D flip; haptic 6 |
| Tap to reveal value | Bar chart columns (full-height hit areas) | Highlights one bar, shows value; tap again to clear |
| Long press / swipe-to-delete / pull-to-refresh | none | Not used; deletion is an explicit ✕ with Undo |

---

## 4. Haptics [S]

`haptic(ms)` (lib/fly.ts:85-102): Android and web call `navigator.vibrate(ms)`; iOS maps the duration to a Taptic impact (≤ 7 ms Light, ≤ 15 ms Medium, else Heavy) via `@capacitor/haptics`.

| Event | ms | iOS |
|---|---|---|
| Page dot tap | 4 | Light |
| Unit flip, stat flip, pin toggle, each welcome stroke | 6 | Light |
| Delete, top-bar label tap | 8 | Light |
| Log anything, undo restore, save weight | 10 | Medium |
| Welcome slash | 14 | Medium |
| Protein target ember burst | 20 | Heavy |
| Streak / target celebration burst | 24 (plus 10 on the tap) | Heavy |

[I] Haptic weight scales with the significance of the moment; navigation and settings changes are silent.

---

## 5. Feedback after actions [S]

| Action | Immediate | Then |
|---|---|---|
| Log (chip, form, ⊕, menu +, picker row) | haptic 10, fly chip from the control into the total, total counts up and pulses, ring/bars advance | toast "Logged" / "Counted" / "On the tally" / "Noted" (1.6 s) |
| First log of a new day continuing a streak | as above | +350 ms: particle burst on the total, haptic 24, toast "✦ N day streak" (2.6 s) |
| Crossing the daily target | as above | +350 ms: burst, haptic 24, toast "✦ Target reached" |
| Crossing the protein target | as above | +350 ms: embers from the protein value, haptic 20, toast "✦ Protein target hit" |
| Delete one row | row collapses (240 ms) then data deletes, haptic 8 | toast "Entry deleted · Undo" (5 s, pauses while touched/focused) |
| Remove one of ×N | count decreases, row stays | toast "Removed one · Undo" |
| Undo | entry restored (animates in), haptic 10 | toast dismissed |
| Save in a sheet | sheet closes (200 ms) | change visible on screen; backdate shows toast "Added" |
| Invalid submit | field shakes + red halo, focus moves to it | one-line error under the form until the user types |
| Settings switch | instant | dependent fields appear inline |
| Network action (account) | buttons disable | status sentence under the stack (`role="status"`) |

There is no success screen, no confetti on routine actions, and no blocking alert anywhere. [I]

---

## 6. Friction and confirmation [S][I]

- **One tap to do the common thing**: chips, ⊕ repeat, menu +, picker rows all log immediately.
- **Undo over confirm** for single, recoverable deletes (5 s, pausable).
- **Two-tap inline confirm** for destructive, bigger actions: delete meal ("Tap again to delete"), delete account ("Tap again to delete your account" + an explanatory note). The first tap only changes the label.
- **Escape hatches** always visible in multi-step flows ("Wrong address? Start over", "Cancel").
- **Optional means optional**: optional fields say "(optional)" in their accessible label, are blank by default, and a blank never errors.

---

## 7. Scrolling behaviour [S]

- One document scroll per tab; no nested vertical scroll areas except inside sheets and the picker list.
- Scrollbars hidden everywhere (`scrollbar-width: none` + `::-webkit-scrollbar { display: none }`; native WebView scrollbar disabled in MainActivity). "The overscroll stretch is the scroll signal." [Doc] 177-178
- Every tab is at least 1 px taller than the viewport so overscroll bounce always works.
- Content passes under the fixed tab bar and fades out through the scrim.
- Chip rows and the hero carousel bleed to the screen edges; their scroll padding keeps the first item aligned with the page gutter.
- Day groups and reveals expand in place; the page does not auto-scroll to them.

---

## 8. Modal behaviour [S]

- Every modal is a bottom sheet (see COMPONENTS §9). One sheet at a time.
- Opens: backdrop fades (220 ms), panel slides up (320 ms), focus moves to the first input or button.
- Closes on: backdrop tap, Escape, close button, drag down, or completing the action. Panel slides down (200 ms) from wherever the drag left it; pointer events are disabled while closing.
- Inside a sheet, deeper navigation is a drill-in pane with a back link, never a second sheet.
- Sheets never trap: capped at screen height minus 3rem, body scrolls, a slice of backdrop stays tappable. [Doc] 822-824
- Wide screens: centred card with pop/fade instead of slide.

---

## 9. Navigation [S][I]

- Three top-level destinations in a floating tab bar, labels always visible. Switching tabs swaps the screen with a 320 ms fade-up; the indicator pill slides (260 ms). No back stack, no routes, no URLs.
- Secondary destinations (Settings, Account) are sheets opened from the top bar, not tabs.
- The current tab's icon can carry live state (the Today ring fills with progress).
- Day rollover happens live at 2 AM local (domain-specific).

---

## 10. Loading behaviour [S]

Local-first: all data is read synchronously from storage at boot (after a native-mirror restore), so screens render complete on first paint and there are no loading states, spinners or skeletons. Network work (account backup/restore/auth) disables the relevant buttons and reports results in a status line. Auto-backup is invisible (60 s debounce, flush on backgrounding).

---

## 11. Microcopy [S][Doc]

Documented rules (CLAUDE.md): brief, accurate, "lowercase-calm"; no em dashes in user-facing copy; no AI-sounding marketing prose; use the owner's exact wording when he supplies it.

Observed conventions [I]:

| Pattern | Examples |
|---|---|
| Sentence case for titles and buttons; uppercase only through CSS overlines | "Calorie target", "Save changes", "TODAY'S ENTRIES" (typed "Today's entries") |
| Lowercase for quiet in-UI labels | "log weight", "protein target", "days logged", "nothing logged", "steps a day", "+ macros" |
| Buttons are verb phrases naming the result | "Add to menu", "Update target", "Remove from menu", "Back up now", "Restore from backup" |
| Subtitles: one sentence, what and why | "One tap logs it to today.", "Today's weigh-in. One number, once a day." |
| Errors say exactly what to enter | "Enter a weight in kilograms, like 72.5.", "Enter a target between 1 and 20,000 calories." |
| Empty states: what appears here + how to begin | "Nothing logged yet" / "Add your first entry to start today's tally." |
| Values: number, then unit in a quieter style; "·" (with a no-break space) between facts; "×N" for counts; "≈" for derived numbers | "+520 cal", "12:50 pm · 38 g protein · 18 g fat", "×2", "≈ 147 g" |
| Neutral framing of numbers | "3 over goal" (never "You exceeded"); weight change without up/down colours |
| Toast copy rotates among short synonyms | "Logged", "Counted", "On the tally", "Noted" |
| Destructive confirmations restate the consequence | "Tap again to delete your account" + "Deletes your account and your server backup, permanently and immediately. Your entries, menu, and settings stay on this phone." |
| Privacy stated plainly where data is involved | "Everything stays on this device unless you sign in below and back up." |
| Accessible labels are full sentences with values | "Log Flat white again (120 calories)", "Showing calories. Tap to switch to kilojoules." |

---

## 12. UX philosophy

### 12.1 Explicitly documented decisions [Doc]
1. Information, never judgement: over-target is amber and only past a 2 % grace band; weight trends have no good/bad colours; copy states facts.
2. Calm over clever: deterministic greetings ("a randomised pool reads as a slot machine"); delighters small, rare, skippable.
3. One-tap logging stays one tap; extra detail sits behind a reveal.
4. Every extra feature is opt-in and off by default.
5. Sheets must never trap; every control reaches 44 px; reduced motion is honoured everywhere.
6. Privacy: local by default; the account is optional and explained in place.
7. One proportional design for all phone sizes.

### 12.2 Inferred from consistent implementation [I]
1. **Visual hierarchy**: one dominant number per screen, then 13 to 16 px text ranked by ink level and weight.
2. **Information density**: low; single column; one card per idea; generous spacing; secondary data collapsed.
3. **Progressive disclosure**: reveals, "and N more", expandable groups, carousel page two, drill-in account.
4. **Interaction friction**: minimal for frequent actions, deliberate (two taps) only for destruction.
5. **Navigation**: flat (three tabs + sheets), no deep stacks, no routing.
6. **Feedback**: every action answers through touch (haptic), motion (fly, count-up) and words (toast), in that order of speed.
7. **Aesthetics vs function**: decoration is limited to motion and tiny sparkles that encode progress; nothing purely ornamental is static on screen.
