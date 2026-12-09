import re, json
SRC = open("/home/user/Tally/src/styles.css").read().split("\n")
COMMIT = json.load(open("/home/user/Tally/design-system-export/tally/references/runtime-computed.json"))["meta"]["sourceCommit"]
# Dead rules (no references anywhere in src): removed, documented in AUDIT.md
DROP = [(2391, 2393, ".data-card"), (2787, 2789, ".welcome-leaving")]
drop_lines = set()
for a, b, _ in DROP:
    assert SRC[a - 1].startswith(_ + " {") or SRC[a - 1].startswith(_), SRC[a - 1]
    drop_lines.update(range(a, b + 2))  # include trailing blank line
# Section starts: lines like "/* ---- Title ---"
starts = [i + 1 for i, l in enumerate(SRC) if l.startswith("/* ----") or l.startswith("/* ---------")]
ROLE = {
 "Tally — design tokens": "Foundations: tokens (light, Graphite dark, accent families). Keep every block and its order.",
 "Emerald accent (Settings → Accent)": "Foundations: accent families (Emerald, Blush) and the accent-picker dots.",
 "App shell": "Layout: app column, top bar, settings button, wordmark, screen entrance.",
 "Today: hero": "Hero numerals (date, display total, caption). Domain-neutral despite the name.",
 "Goal ring": "Progress ring + thin progress bars + info pill.",
 "Quick-add chips": "Chip row and chip variants.",
 "From-the-Menu picker (Today)": "Picker list rows inside a sheet.",
 "Streak": "Status line under the hero date (accent text + quiet secondary).",
 "Ambient ring sparkles": "Delighter support: sparkles inside the ring.",
 "Flying calorie chip": "Delighter support: the fly-to-total chip (driven by fly.ts).",
 "Toast": "Toast pill and variants.",
 "Sheets": "Bottom sheet primitive, sheet forms, settings controls (segmented, switch, accent picker).",
 "Settings drill-in (Account)": "Drill-in panes, account card, badges, password toggle, quiet buttons.",
 "v2.16: macro row": "Three-up stat row under the hero; settings footer; sheet actions; wide-screen sheet.",
 "Cards": "Card surface and section label.",
 "Add form": "Inline add form: fields, numeric field + unit, invalid shake, reveal link, round submit.",
 "Entry list": "List rows with enter/leave animation, inline actions, count badge.",
 "Empty states": "Empty state card.",
 "History": "Page title, metric card, bar chart, stat tiles, expandable day list, gap rows.",
 "Menu screen": "Header pill buttons, list rows with icon tile, pin and log actions.",
 "Data / backup card": "Pill buttons and descriptive copy (the .data-card wrapper itself is unused and removed).",
 "Tab bar": "Floating frosted tab bar, bottom scrim, live ring icon.",
 "Invisible hit-area padding": "Accessibility: invisible ::after hit areas toward 44px.",
 "Motion preferences": "Accessibility: global reduced-motion clamp.",
 "Wider screens": "Responsive: >= 40rem adjustments; then the neutral progress-bar fill (.fat) and its spacing.",
 "v2.7: weight tracking + meals": "Info pill, line chart, header pill quiet variant, checklist picker.",
 "Welcome (one-time landing page for fresh installs)": "First-launch page layout (.welcome-leaving removed: unused).",
 "Welcome delighter: the tally draws itself": "TALLY-SPECIFIC brand delighter. Reference only: sibling apps design their own.",
 "Insights card (History)": "Insights card: segmented range, top list, split bars, flip-to-cycle stat, hero tap-flip.",
 "Macro stat flip (protein <-> fat)": "Flip animation for stats and the hero number.",
 "v2.17: electrolytes": "Two-page hero carousel (scroll-snap + dots) and a ruled value/target list.",
 "v2.17.1: compact target grids in Settings": "Two-up compact field grid with small labels.",
 "v2.18: top bar greeting": "Top-bar label entrance and accent period icon.",
}
def section_title(line):
    m = re.match(r"/\*\s*-+\s*(.*?)\s*-*\s*(\*/)?$", line)
    t = m.group(1).strip() if m else line
    if t == "" and line.startswith("/* ---------"): return "Tally — design tokens"
    return t
out = []
out.append(f"""/* ===========================================================================
   Tally design system: style.css
   ---------------------------------------------------------------------------
   Extracted verbatim from Babicean/Tally src/styles.css at commit
   {COMMIT} (app v2.20.1). Every declaration below is byte-for-byte the
   source declaration; the only changes are (1) these comments, and
   (2) two rules removed because nothing in the app uses them:
       .data-card        (source lines 2391-2393)
       .welcome-leaving  (source lines 2787-2789)
   Rules keep their ORIGINAL ORDER. Several selectors are declared twice
   (see AUDIT.md) and the later declaration wins, so do not re-sort.

   Class names are Tally's own, including some with nutrition-flavoured
   names (.hero-protein, .macro-row, .micro-*). COMPONENTS.md maps each to
   its generic role. Rename in your app if you like; keep the declarations.

   Required alongside this file:
     - Font: "Inter Variable" (weight axis 100-900). Tally loads it with
       `import "@fontsource-variable/inter"` (v5.2.8). Without it the stack
       falls back to the system UI font and metrics will differ.
     - Viewport: <meta name="viewport" content="width=device-width,
       initial-scale=1.0, maximum-scale=1.0, user-scalable=no,
       viewport-fit=cover"> (viewport-fit=cover is what makes env() safe
       areas non-zero on iOS).
     - Theme switching: set data-theme="light|dark" on <html> to force a
       theme (omit for system), data-accent="emerald|blush" for an accent
       family (omit for azure). See tokens.json modes.
   =========================================================================== */
""")
for i, line in enumerate(SRC, start=1):
    if i in drop_lines:
        continue
    if i in starts:
        # find section end
        nxt = [s for s in starts if s > i]
        end = (nxt[0] - 1) if nxt else len(SRC)
        title = section_title(line)
        role = ROLE.get(title)
        if role is None: raise SystemExit("no role for section: " + repr(title))
        out.append(f"/* [source: src/styles.css lines {i}-{end}] {role} */")
    out.append(line)
open("/home/user/Tally/design-system-export/tally/style.css", "w").write("\n".join(out).rstrip("\n") + "\n")
print("sections annotated:", len(starts), "lines out:", len(out))
