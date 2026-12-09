import json, re, collections
CSS = open("/home/user/Tally/src/styles.css").read().split("\n")
COMMIT = json.load(open("/home/user/Tally/design-system-export/tally/references/runtime-computed.json"))["meta"]["sourceCommit"]

def lines_with(literal, limit=None):
    out = [i + 1 for i, l in enumerate(CSS) if literal in l and not l.strip().startswith(("/*", "*"))]
    return out[:limit] if limit else out

def src(literal, limit=12):
    ls = lines_with(literal)
    return "styles.css:" + ",".join(map(str, ls[:limit])) + (",…" if len(ls) > limit else "") if ls else None

def tok(ttype, value, desc=None, srcref=None, **ext):
    t = {"$type": ttype, "$value": value}
    if desc: t["$description"] = desc
    e = {}
    if srcref: e["source"] = srcref
    e.update(ext)
    if e: t["$extensions"] = {"com.tally": e}
    return t

# ------------------------------------------------------------------ primitives
P = collections.OrderedDict()
C = collections.OrderedDict()
def col(name, value, desc, literal=None):
    C[name] = tok("color", value, desc, src(literal or value))
# neutrals, light
col("white", "#ffffff", "Light card surface; light accent ink.", "#ffffff")
col("porcelain", "#f5f6f8", "Light page background. Also index.html theme-color and manifest background.")
col("mist", "#f8f9fb", "Light pressed card surface.")
col("graphite-ink", "#1b1d22", "Light primary text.")
col("slate", "#6b6e76", "Light secondary text.")
col("silver", "#a9acb4", "Light tertiary text and placeholders.")
# neutrals, dark
col("graphite-950", "#0c0d10", "Dark page background (Graphite).")
col("graphite-850", "#1e2126", "Dark card surface.")
col("graphite-800", "#262a30", "Dark pressed card surface.")
col("snow", "#f4f5f7", "Dark primary text.")
col("fog", "#a3a7b0", "Dark secondary text.")
col("pewter", "#757983", "Dark tertiary text.")
# accents
col("azure-500", "#2e6be6", "Azure accent, light. Also the azure accent dot.")
col("azure-600", "#2559c9", "Azure strong accent (filled buttons), light.")
col("azure-300", "#5d8dff", "Azure accent and strong accent, dark.")
col("azure-ink-dark", "#0a1226", "Text on azure filled buttons, dark.")
col("emerald-500", "#149e60", "Emerald accent, light.")
col("emerald-500-strong", "#16a563", "Emerald strong accent, light (lighter than the accent, unlike azure).")
col("emerald-400", "#27a468", "Emerald accent and strong accent, dark.")
col("emerald-ink-dark", "#06130c", "Text on emerald filled buttons, dark.")
col("blush-50", "#fdf2f6", "Blush tinted page background, light only.")
col("blush-400", "#f472b6", "Blush accent (light and dark); blush strong accent in dark.")
col("blush-500", "#ec4899", "Blush strong accent, light.")
col("blush-600", "#db2777", "Blush text-sized accent (light; also leaks into dark, see AUDIT).")
col("blush-ink-dark", "#24070f", "Text on blush filled buttons, dark.")
# status
col("red-light", "#c0453e", "Danger, light.")
col("red-dark", "#d8655d", "Danger, dark.")
col("amber-light", "#b5822f", "Warn (over goal), light.")
col("amber-dark", "#d9a54a", "Warn (over goal), dark.")
# alpha colours
A = [
 ("azure-500-a09", "rgba(46, 107, 230, 0.09)", "Azure soft fill, light."),
 ("azure-500-a80", "rgba(46, 107, 230, 0.8)", "Azure focus ring, light."),
 ("azure-300-a16", "rgba(93, 141, 255, 0.16)", "Azure soft fill, dark."),
 ("azure-300-a80", "rgba(93, 141, 255, 0.8)", "Azure focus ring, dark."),
 ("emerald-500-a10", "rgba(20, 158, 96, 0.1)", "Emerald soft fill, light."),
 ("emerald-500-a80", "rgba(20, 158, 96, 0.8)", "Emerald focus ring, light."),
 ("emerald-400-a16", "rgba(39, 164, 104, 0.16)", "Emerald soft fill, dark."),
 ("emerald-400-a80", "rgba(39, 164, 104, 0.8)", "Emerald focus ring, dark via system scheme."),
 ("emerald-400-a45", "rgba(39, 164, 104, 0.45)", "Emerald focus ring, dark forced from Settings (inconsistent with a80, see AUDIT)."),
 ("blush-400-a12", "rgba(244, 114, 182, 0.12)", "Blush soft fill, light."),
 ("blush-500-a80", "rgba(236, 72, 153, 0.8)", "Blush focus ring, light."),
 ("blush-400-a16", "rgba(244, 114, 182, 0.16)", "Blush soft fill, dark."),
 ("blush-400-a80", "rgba(244, 114, 182, 0.8)", "Blush focus ring, dark via system scheme."),
 ("blush-400-a45", "rgba(244, 114, 182, 0.45)", "Blush focus ring, dark forced from Settings (inconsistent, see AUDIT)."),
 ("ink-a07", "rgba(27, 29, 34, 0.07)", "Hairline, light."),
 ("white-a09", "rgba(255, 255, 255, 0.09)", "Hairline, dark."),
 ("white-a07", "rgba(255, 255, 255, 0.07)", "Quiet raised fill, dark."),
 ("white-a72", "rgba(255, 255, 255, 0.72)", "Frosted tab-bar fill, light."),
 ("graphite-a78", "rgba(20, 22, 26, 0.78)", "Frosted tab-bar fill, dark."),
 ("scrim-a40", "rgba(15, 15, 17, 0.4)", "Sheet backdrop, both themes (hard-coded)."),
 ("red-light-a08", "rgba(192, 69, 62, 0.08)", "Destructive button hover tint (hard-coded, light value used in dark too)."),
 ("red-light-a10", "rgba(192, 69, 62, 0.1)", "Delete icon hover tint (hard-coded)."),
 ("red-light-a28", "rgba(192, 69, 62, 0.28)", "Invalid field ring (hard-coded)."),
 ("black-a08", "rgba(0, 0, 0, 0.08)", "Selected segment shadow."),
 ("black-a20", "rgba(0, 0, 0, 0.2)", "Switch knob shadow."),
 ("near-black-a10", "rgba(29, 29, 31, 0.1)", "Tab indicator shadow."),
]
for n, v, d in A:
    col(n, v, d)
P["color"] = C

P["fontFamily"] = {"sans": tok("fontFamily", ["Inter Variable", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
  "Inter variable font (weight axis 100-900) bundled via @fontsource-variable/inter 5.2.8, then the platform system stack.", "styles.css:189-191; src/main.tsx:7")}
fw = collections.OrderedDict()
for w, d in [(400, "Regular: body copy, captions, meta, inputs (inherited from body; never declared, so no source line)."), (500, "Medium: list titles, chip labels, units."), (550, "Used once: meal option names (variable-font in-between)."), (600, "Semibold: labels, buttons, values. The workhorse."), (700, "Bold: totals, titles, badges.")]:
    fw[str(w)] = tok("fontWeight", w, d, src(f"font-weight: {w}") or "implicit: browser default weight, never declared (body rule at styles.css lines 186-196)")
P["fontWeight"] = fw
fs = collections.OrderedDict()
for v in ["0.6875rem", "0.75rem", "0.8125rem", "0.875rem", "0.9075rem", "0.9375rem", "1rem", "1.0625rem", "1.25rem", "1.375rem", "1.5rem", "1.5625rem", "2.125rem", "2.25rem"]:
    fs["rem-" + v.replace("rem", "").replace(".", "-")] = tok("dimension", v, None, src(f"font-size: {v}"))
fs["px-11"] = tok("dimension", "11px", "Chart axis labels (SVG text). Not rem: does not scale with the root.", src("font-size: 11px"))
fs["px-12"] = tok("dimension", "12px", "Chart tooltip value (SVG text).", src("font-size: 12px"))
fs["field"] = tok("dimension", "max(1.0625rem, 16px)", "Input text. Never below 16px so iOS does not zoom on focus.", src("max(1.0625rem, 16px)"))
fs["field-compact"] = tok("dimension", "max(1rem, 16px)", "Compact input text (Settings target grid).", src("max(1rem, 16px)"))
fs["display"] = tok("dimension", "clamp(4.25rem, 21vw, 5.75rem)", "Free-standing hero total (no goal).", src("clamp(4.25rem, 21vw, 5.75rem)"))
fs["ring"] = tok("dimension", "clamp(2.75rem, 13vw, 3.5rem)", "Total inside the progress ring.", src("clamp(2.75rem, 13vw, 3.5rem)"))
P["fontSize"] = fs
P["lineHeight"] = {k: tok("number", v, d, src(f"line-height: {v}")) for k, v, d in [
  ("1", 1, "Single glyph rows (chevrons, emoji)."), ("1-05", 1.05, "Big numerals."), ("1-2", 1.2, "Welcome headline."), ("1-45", 1.45, "Body default (set on body)."), ("1-5", 1.5, "Notes and descriptive paragraphs."), ("1-55", 1.55, "Welcome body lines.")]}
P["letterSpacing"] = {k: tok("dimension", v, d, src(f"letter-spacing: {v}")) for k, v, d in [
  ("tightest", "-0.045em", "Hero display total."), ("tighter", "-0.04em", "Ring total."), ("tight", "-0.03em", "Page titles."), ("snug", "-0.02em", "Headline, averages, ratio."), ("slight", "-0.01em", "Sheet title, stat values."),
  ("zero", "0", "Reset inside uppercase labels."), ("badge", "0.04em", "Uppercase badge."), ("overline", "0.08em", "Uppercase section labels."), ("date", "0.1em", "Uppercase hero date."), ("wordmark", "0.14em", "Uppercase wordmark / top bar.")]}

def remset(values, prop_patterns):
    out = collections.OrderedDict()
    for v in values:
        lits = [f"{p}: {v}" for p in prop_patterns]
        ls = sorted({i + 1 for i, l in enumerate(CSS) if re.search(r"(?<![\d.])" + re.escape(v) + r"(?![\d])", l) and not l.strip().startswith(("/*", "*"))})
        out["rem-" + v.replace("rem", "").replace(".", "-")] = tok("dimension", v, None, "styles.css:" + ",".join(map(str, ls[:12])) + (",…" if len(ls) > 12 else ""))
    return out
SPACE = ["0.0625rem", "0.125rem", "0.1875rem", "0.25rem", "0.3125rem", "0.375rem", "0.4375rem", "0.5rem", "0.5625rem", "0.625rem", "0.6875rem", "0.75rem", "0.8125rem", "0.875rem", "0.9375rem", "1rem", "1.125rem", "1.25rem", "1.375rem", "1.5rem", "1.75rem", "2rem", "2.25rem", "3rem", "3.25rem", "3.5rem", "6.25rem", "7.5rem", "8.75rem"]
P["space"] = remset(SPACE, ["padding", "margin", "gap"])
P["space"]["$description"] = "Every padding/margin/gap/offset value in use. Tally has NO spacing scale: values were chosen per component. Do not round them to a grid."
SIZE = ["1.25rem", "1.375rem", "1.75rem", "1.875rem", "2.125rem", "2.25rem", "2.75rem", "2.875rem", "3.25rem", "4.5rem", "5.25rem", "5.875rem", "6.25rem", "6.75rem", "7.5rem", "9.5rem", "12rem", "13.5rem", "19rem", "26rem", "32.5rem"]
P["size"] = remset(SIZE, ["width", "height"])
P["radius"] = {k: tok("dimension", v, d, src(f"border-radius: {v}")) for k, v, d in [
  ("rem-0-5625", "0.5625rem", "Welcome tally strokes."), ("rem-0-625", "0.625rem", "Segment thumb, menu tile."), ("rem-0-75", "0.75rem", "Category option, settings link, backdate button, meal option."),
  ("rem-0-875", "0.875rem", "Fields, segmented track, block buttons."), ("rem-1", "1rem", "Meal picker well."), ("rem-1-0625", "1.0625rem", "Welcome logo tile."), ("rem-1-25", "1.25rem", "Cards."),
  ("rem-1-5", "1.5rem", "Sheet (top corners on phones, all corners on wide screens)."), ("pill", "999px", "Pills, chips, toasts, tab bar, progress bars."), ("circle", "50%", "Round icon buttons, avatars, dots, switch knob.")]}
P["borderWidth"] = {"hairline": tok("dimension", "1px", "All dividers and ghost outlines.", src("1px solid var(--hairline)")),
  "tabbar-edge": tok("dimension", "0.5px", "Inset edge of the frosted tab bar.", src("0.5px var(--hairline)")),
  "selected": tok("dimension", "1.5px", "Inset ring: focus-within, selected category, meal checkbox, streak toast.", src("1.5px")),
  "focus-outline": tok("dimension", "3px", "Keyboard focus outline (offset 2px).", src("outline: 3px"))}
dur = collections.OrderedDict()
for ms in [140, 150, 160, 180, 190, 200, 220, 240, 260, 280, 300, 320, 360, 380, 400, 420, 480, 560, 600, 640, 700, 720, 760, 900]:
    dur[f"ms-{ms}"] = tok("duration", f"{ms}ms", None, src(f"{ms}ms") or "src/lib/fly.ts:65 (Web Animations API)")
P["duration"] = dur
EAS = [
 ("standard-spring", [0.3, 0.9, 0.35, 1], "Sheets, panes, tab indicator, drag spring-back. The house curve."),
 ("press-spring", [0.3, 0.9, 0.4, 1], "Switch knob, total pulse, settings gear, toast spark."),
 ("gentle-out", [0.25, 0.8, 0.35, 1], "Screen entrance, entry rows in, welcome in, split bars."),
 ("progress", [0.3, 0.8, 0.3, 1], "Progress ring and tab ring fill."),
 ("bar-fill", [0.25, 0.8, 0.3, 1], "Thin progress bars."),
 ("overshoot-pop", [0.34, 1.4, 0.5, 1], "Toast in, sparkles in."),
 ("overshoot-soft", [0.34, 1.3, 0.5, 1], "Streak line in."),
 ("overshoot-flip", [0.2, 1.1, 0.4, 1], "Flip-in of the hero number and stat."),
 ("overshoot-card", [0.3, 1.1, 0.4, 1], "Wide-screen sheet pop."),
 ("stroke-in", [0.2, 1.4, 0.4, 1], "Welcome tally strokes."),
 ("slash-in", [0.2, 1.2, 0.4, 1], "Welcome tally slash."),
 ("material", [0.4, 0, 0.2, 1], "Row collapse, day expand, chevron rotate."),
 ("rise", [0.2, 0.9, 0.3, 1], "Top-bar greeting and period icon."),
 ("gear-spin", [0.32, 0.72, 0.25, 1], "Settings gear quarter-turn."),
 ("wordmark-spin", [0.34, 0.72, 0.28, 1], "Top-bar wordmark easter egg spin."),
 ("shake", [0.36, 0.07, 0.19, 0.97], "Invalid field shake."),
]
P["easing"] = {n: tok("cubicBezier", v, d, src("cubic-bezier(" + ", ".join(str(x) for x in v) + ")")) for n, v, d in EAS}
P["easing"]["ease"] = tok("cubicBezier", [0.25, 0.1, 0.25, 1], "CSS keyword `ease`: colour/opacity/transform micro-transitions (140-200ms).", "styles.css (keyword ease)", css="ease")
P["easing"]["ease-in"] = tok("cubicBezier", [0.42, 0, 1, 1], "CSS keyword `ease-in`: sheet close, flip out.", "styles.css (keyword ease-in)", css="ease-in")
def shadow_css(css):  # css string kept verbatim; structured value for DTCG
    parts = []
    for p in re.split(r",\s*(?![^()]*\))", css):
        p = p.strip(); inset = p.startswith("inset"); p = p.replace("inset", "").strip()
        m = re.match(r"(-?[\d.]+(?:px)?) (-?[\d.]+(?:px)?) ([\d.]+(?:px)?)(?: ([\d.]+px))? (rgba?\([^)]*\))", p)
        x, y, b, s, c = m.groups()
        def px(v): return v if v.endswith("px") or v == "0" else v + "px"
        parts.append({"color": c, "offsetX": px(x), "offsetY": px(y), "blur": px(b), "spread": px(s or "0"), **({"inset": True} if inset else {})})
    return parts
SH = [
 ("card-light", "0 1px 2px rgba(23, 26, 33, 0.03), 0 8px 28px rgba(23, 26, 33, 0.05)", "Resting card / pill elevation, light.", "0 8px 28px rgba(23, 26, 33, 0.05)"),
 ("card-dark", "inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 10px 30px rgba(0, 0, 0, 0.5)", "Resting elevation, dark: a 1px top light-catch plus a deep shadow.", "0 10px 30px rgba(0, 0, 0, 0.5)"),
 ("float-light", "0 2px 6px rgba(23, 26, 33, 0.06), 0 12px 40px rgba(23, 26, 33, 0.14)", "Floating layer (sheet, toast, tab bar, fly chip), light.", "0 12px 40px rgba(23, 26, 33, 0.14)"),
 ("float-dark", "inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 14px 44px rgba(0, 0, 0, 0.65)", "Floating layer, dark.", "0 14px 44px rgba(0, 0, 0, 0.65)"),
 ("segment", "0 1px 4px rgba(0, 0, 0, 0.08)", "Selected segment and accent button (both themes).", "0 1px 4px rgba(0, 0, 0, 0.08)"),
 ("tab-indicator", "0 1px 4px rgba(29, 29, 31, 0.1)", "Tab bar active pill (both themes).", "0 1px 4px rgba(29, 29, 31, 0.1)"),
 ("knob", "0 1px 3px rgba(0, 0, 0, 0.2)", "Switch knob (both themes).", "0 1px 3px rgba(0, 0, 0, 0.2)"),
 ("invalid-ring", "0 0 0 3px rgba(192, 69, 62, 0.28)", "Invalid field halo (both themes).", "0 0 0 3px rgba(192, 69, 62, 0.28)"),
]
P["shadow"] = {n: tok("shadow", shadow_css(c), d, src(lit), css=c) for n, c, d, lit in SH}
P["zIndex"] = {k: tok("number", v, d, src(f"z-index: {v}")) for k, v, d in [
  ("scrim", 9, "Bottom gradient scrim under the tab bar."), ("tabbar", 10, "Floating tab bar."), ("toast", 30, "Toast pill."), ("sheet", 40, "Sheet backdrop + panel (portalled to body)."),
  ("particles", 55, "Burst and ember particles."), ("fly-chip", 60, "Fly-to-total chip."), ("welcome", 80, "First-launch page, above everything.")]}
P["opacity"] = {k: tok("number", v, d, s) for k, v, d, s in [
  ("dim", 0.4, "Unfocused chart bars.", src("opacity: 0.4")), ("dot", 0.45, "Inactive page dot.", src("opacity: 0.45")), ("disabled", 0.6, "Disabled primary button.", src("opacity: 0.6")), ("avg-line", 0.7, "Chart average line.", src("opacity: 0.7"))]}
P["blur"] = {"tabbar": tok("string", "blur(20px) saturate(1.6)", "Backdrop filter of the frosted tab bar.", src("blur(20px) saturate(1.6)"))}
P["rootFontSize"] = tok("dimension", "clamp(13.5px, 3.8835vw, 16.7px)", "THE scaling rule: 16px at the 412px reference width, linear with viewport width, floor 13.5px (<= 347px), ceiling 16.7px (>= 430px). Every rem in the system rides on it.", src("clamp(13.5px, 3.8835vw, 16.7px)"))

# ------------------------------------------------------------------ semantic
MODES = ["azure-light", "azure-dark", "emerald-light", "emerald-dark-system", "emerald-dark-forced", "blush-light", "blush-dark-system", "blush-dark-forced"]
def r(name): return "{primitive.color." + name + "}"
def sem(var, desc, values, srcref):
    # values: dict mode->primitive name (all 8 modes)
    assert set(values) == set(MODES), var
    t = tok("color", r(values["azure-light"]), desc, srcref, cssVar=var, modes={m: r(values[m]) for m in MODES})
    return t
def m8(light, dark, el=None, eds=None, edf=None, bl=None, bds=None, bdf=None):
    return {"azure-light": light, "azure-dark": dark, "emerald-light": el or light, "emerald-dark-system": eds or dark, "emerald-dark-forced": edf or eds or dark,
            "blush-light": bl or light, "blush-dark-system": bds or dark, "blush-dark-forced": bdf or bds or dark}
S = collections.OrderedDict()
S["bg"] = sem("--bg", "Page background. Blush tints it in light only.", m8("porcelain", "graphite-950", bl="blush-50"), "styles.css:11,47,74,133,143,153")
S["card"] = sem("--card", "Raised surface: cards, sheets, pills, chips, active segment.", m8("white", "graphite-850"), "styles.css:12,48,75")
S["card-press"] = sem("--card-press", "Pressed/hover row surface.", m8("mist", "graphite-800"), "styles.css:13,49,76")
S["ink"] = sem("--ink", "Primary text.", m8("graphite-ink", "snow"), "styles.css:14,50,77")
S["ink-2"] = sem("--ink-2", "Secondary text: captions, meta, inactive controls.", m8("slate", "fog"), "styles.css:15,51,78")
S["ink-3"] = sem("--ink-3", "Tertiary text: placeholders, units, chevrons, quiet labels.", m8("silver", "pewter"), "styles.css:16,52,79")
S["accent"] = sem("--accent", "The one accent: progress, switches on, chart bars, active dot.", m8("azure-500", "azure-300", el="emerald-500", eds="emerald-400", bl="blush-400", bds="blush-400"), "styles.css:17,53,80,104,112,121,134,144,154")
S["accent-strong"] = sem("--accent-strong", "Filled primary buttons.", m8("azure-600", "azure-300", el="emerald-500-strong", eds="emerald-400", bl="blush-500", bds="blush-400"), "styles.css:18,54,81,105,113,122,135,145,155")
S["accent-ink"] = sem("--accent-ink", "Text/icons on filled accent.", m8("white", "azure-ink-dark", eds="emerald-ink-dark", bds="blush-ink-dark"), "styles.css:19,55,82,114,123,146,156")
S["accent-soft"] = sem("--accent-soft", "Tinted fill: menu chip, round icon buttons, badges, avatar.", m8("azure-500-a09", "azure-300-a16", el="emerald-500-a10", eds="emerald-400-a16", bl="blush-400-a12", bds="blush-400-a16"), "styles.css:20,56,83,106,115,124,137,147,157")
S["accent-text"] = sem("--accent-text", "Accent at text size: links, active tab, small accent labels. Equals --accent except Blush (darker pink for legibility).", m8("azure-500", "azure-300", el="emerald-500", eds="emerald-400", bl="blush-600", bds="blush-600"), "styles.css:23,136 (no dark override; see AUDIT)")
S["fill-quiet"] = sem("--fill-quiet", "Quiet raised fill for secondary buttons on cards (sheet close, data buttons). Light = the page bg.", m8("porcelain", "white-a07", bl="blush-50"), "styles.css:27,68,95")
S["danger"] = sem("--danger", "Destructive text and errors.", m8("red-light", "red-dark"), "styles.css:28,57,84")
S["warn"] = sem("--warn", "Over-goal / over-limit amber. Never red.", m8("amber-light", "amber-dark"), "styles.css:29,58,85")
S["hairline"] = sem("--hairline", "Dividers, tracks, switch-off fill, ghost outlines.", m8("ink-a07", "white-a09"), "styles.css:30,59,86")
S["blur-bg"] = sem("--blur-bg", "Frosted tab-bar fill.", m8("white-a72", "graphite-a78"), "styles.css:37,66,93")
S["focus-ring"] = sem("--focus-ring", "Keyboard focus outline and focus-within fallback.", m8("azure-500-a80", "azure-300-a80", el="emerald-500-a80", eds="emerald-400-a80", edf="emerald-400-a45", bl="blush-500-a80", bds="blush-400-a80", bdf="blush-400-a45"), "styles.css:38,67,94,107,116,125,138,148,158")
for k in ["overlay"]:
    pass
SEM = {"color": S}
SEM["color"]["overlay"] = tok("color", r("scrim-a40"), "Sheet backdrop (hard-coded, not a custom property).", src("rgba(15, 15, 17, 0.4)"), cssVar=None, modes={m: r("scrim-a40") for m in MODES})
SEM["color"]["on-accent-knob"] = tok("color", r("white"), "Switch knob (hard-coded #fff in both themes).", src("background: #fff"), cssVar=None, modes={m: r("white") for m in MODES})
SEM["shadow"] = {
  "card": tok("shadow", "{primitive.shadow.card-light}", "Resting elevation.", "styles.css:31-33,60-62,87-89", cssVar="--shadow-card", modes={m: "{primitive.shadow.card-" + ("light" if m.endswith("light") else "dark") + "}" for m in MODES}),
  "float": tok("shadow", "{primitive.shadow.float-light}", "Floating elevation.", "styles.css:34-36,63-65,90-92", cssVar="--shadow-float", modes={m: "{primitive.shadow.float-" + ("light" if m.endswith("light") else "dark") + "}" for m in MODES}),
}
SEM["safeArea"] = {
  "top": tok("string", "var(--safe-area-inset-top, env(safe-area-inset-top, 0px))", "Status-bar inset. Capacitor injects --safe-area-inset-* on Android 15 edge-to-edge; browsers and iOS fall back to env().", src("--sat:"), cssVar="--sat"),
  "bottom": tok("string", "var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))", "Home-indicator inset.", src("--sab:"), cssVar="--sab"),
}
TYPE = lambda size, weight, lh="{primitive.lineHeight.1-45}", ls="{primitive.letterSpacing.zero}", **x: {"fontFamily": "{primitive.fontFamily.sans}", "fontSize": size, "fontWeight": weight, "lineHeight": lh, "letterSpacing": ls, **x}
def typ(name, value, desc, srcref, transform=None, numeric=None):
    ext = {}
    if transform: ext["textTransform"] = transform
    if numeric: ext["fontVariantNumeric"] = numeric
    return tok("typography", value, desc, srcref, **ext)
fsr = lambda k: "{primitive.fontSize." + k + "}"
fwr = lambda k: "{primitive.fontWeight." + str(k) + "}"
lsr = lambda k: "{primitive.letterSpacing." + k + "}"
lhr = lambda k: "{primitive.lineHeight." + k + "}"
SEM["typography"] = collections.OrderedDict([
  ("display-total", typ("display-total", TYPE(fsr("display"), fwr(700), lhr("1-05"), lsr("tightest")), "Hero total without a goal.", "styles.css:344-352", numeric="tabular-nums")),
  ("ring-total", typ("ring-total", TYPE(fsr("ring"), fwr(700), lhr("1-05"), lsr("tighter")), "Total inside a progress ring.", "styles.css:421-428", numeric="tabular-nums")),
  ("page-title", typ("page-title", TYPE(fsr("rem-2-125"), fwr(700), lhr("1-45"), lsr("tight")), "Large screen title (History, Menu).", "styles.css:1972-1977")),
  ("ratio-value", typ("ratio-value", TYPE(fsr("rem-2-25"), fwr(700), lhr("1-05"), lsr("snug")), "Big secondary numeral (Na:K ratio).", "styles.css:3305-3311", numeric="tabular-nums")),
  ("headline", typ("headline", TYPE(fsr("rem-1-5625"), fwr(700), lhr("1-2"), lsr("snug")), "Welcome headline (text-wrap: balance).", "styles.css:2854-2866")),
  ("metric", typ("metric", TYPE(fsr("rem-1-5"), fwr(700), lhr("1-45"), lsr("snug")), "Card hero metric (weekly average, weight).", "styles.css:1999-2004", numeric="tabular-nums")),
  ("sheet-title", typ("sheet-title", TYPE(fsr("rem-1-375"), fwr(700), lhr("1-45"), lsr("slight")), "Sheet title.", "styles.css:925-929")),
  ("button-large", typ("button-large", TYPE(fsr("rem-1-0625"), fwr(600)), "Full-width primary button label.", "styles.css:1542-1549")),
  ("stat-value", typ("stat-value", TYPE(fsr("rem-1-0625"), fwr(700), lhr("1-45"), lsr("slight")), "Stat tile value.", "styles.css:2092-2097", numeric="tabular-nums")),
  ("empty-title", typ("empty-title", TYPE(fsr("rem-1-0625"), fwr(600)), "Empty-state title.", "styles.css:1959-1962")),
  ("field", typ("field", TYPE(fsr("field"), fwr(400)), "Input text (inherits body weight 400; numeric fields use 600).", "styles.css:1674-1682")),
  ("body", typ("body", TYPE("1rem", fwr(400)), "Body default on <body>; list titles use weight 500.", "styles.css:186-196")),
  ("list-title", typ("list-title", TYPE("1rem", fwr(500)), "Row title (entry, menu item, day).", "styles.css:1858-1865")),
  ("value", typ("value", TYPE("1rem", fwr(600)), "Row value (+520 cal, day total).", "styles.css:1908-1913", numeric="tabular-nums")),
  ("label", typ("label", TYPE(fsr("rem-0-9375"), fwr(600)), "Control labels: tabs, segments, toasts, settings row titles, secondary buttons.", "styles.css:1034-1039,2477-2487,719-729")),
  ("secondary", typ("secondary", TYPE(fsr("rem-0-9375"), fwr(400)), "Sheet subtitles, empty-state lines, ring caption.", "styles.css:952-956,1964-1968,434-438")),
  ("chip", typ("chip", TYPE(fsr("rem-0-9075"), fwr(500)), "Chip label (odd one-off size 0.9075rem, see AUDIT).", "styles.css:513-526")),
  ("small-strong", typ("small-strong", TYPE(fsr("rem-0-875"), fwr(600)), "Pill buttons, macro values, error-adjacent strong text.", "styles.css:467-482,2256-2266,2407-2415")),
  ("small", typ("small", TYPE(fsr("rem-0-875"), fwr(400)), "Errors, notes, data copy.", "styles.css:1753-1757,2395-2399")),
  ("meta", typ("meta", TYPE(fsr("rem-0-8125"), fwr(400)), "Row meta (time, macros), row subtitles, captions.", "styles.css:1867-1872,1071-1076")),
  ("overline", typ("overline", TYPE(fsr("rem-0-8125"), fwr(600), lhr("1-45"), lsr("overline")), "Section / settings / card labels.", "styles.css:1620-1630,1015-1022,1991-1997", transform="uppercase")),
  ("overline-date", typ("overline-date", TYPE(fsr("rem-0-8125"), fwr(600), lhr("1-45"), lsr("date")), "Hero date.", "styles.css:336-342", transform="uppercase")),
  ("wordmark", typ("wordmark", TYPE(fsr("rem-0-8125"), fwr(600), lhr("1-45"), lsr("wordmark")), "Top bar / welcome mark.", "styles.css:275-285,2845-2852", transform="uppercase")),
  ("text-link", typ("text-link", TYPE(fsr("rem-0-8125"), fwr(600)), "Inline reveal / more links in accent-text.", "styles.css:1730-1738,3216-3225")),
  ("caption", typ("caption", TYPE(fsr("rem-0-75"), fwr(400)), "Stat labels, target labels, macro labels.", "styles.css:2105-2108,3408-3412,1511-1515")),
  ("badge", typ("badge", TYPE(fsr("rem-0-6875"), fwr(700), lhr("1-45"), lsr("badge")), "Uppercase badge (BETA).", "styles.css:1336-1347", transform="uppercase")),
])
SEM["motion"] = {
  "press": tok("transition", {"duration": "{primitive.duration.ms-140}", "delay": "0ms", "timingFunction": "{primitive.easing.ease}"}, "Press scale / colour feedback on any tappable.", src("140ms ease")),
  "toggle": tok("transition", {"duration": "{primitive.duration.ms-200}", "delay": "0ms", "timingFunction": "{primitive.easing.press-spring}"}, "Switch knob travel.", "styles.css:1118"),
  "segment": tok("transition", {"duration": "{primitive.duration.ms-160}", "delay": "0ms", "timingFunction": "{primitive.easing.ease}"}, "Segment selection.", "styles.css:1040-1043"),
  "sheet-in": tok("transition", {"duration": "{primitive.duration.ms-320}", "delay": "0ms", "timingFunction": "{primitive.easing.standard-spring}"}, "Sheet slides up.", "styles.css:833"),
  "sheet-out": tok("transition", {"duration": "{primitive.duration.ms-200}", "delay": "0ms", "timingFunction": "{primitive.easing.ease-in}"}, "Sheet slides down.", "styles.css:880"),
  "screen-in": tok("transition", {"duration": "{primitive.duration.ms-320}", "delay": "0ms", "timingFunction": "{primitive.easing.gentle-out}"}, "Tab content fades up 8px.", "styles.css:315"),
  "tab-indicator": tok("transition", {"duration": "{primitive.duration.ms-260}", "delay": "0ms", "timingFunction": "{primitive.easing.standard-spring}"}, "Tab pill slides.", "styles.css:2474"),
  "progress": tok("transition", {"duration": "{primitive.duration.ms-700}", "delay": "0ms", "timingFunction": "{primitive.easing.progress}"}, "Ring fill.", "styles.css:404"),
  "toast-in": tok("transition", {"duration": "{primitive.duration.ms-380}", "delay": "0ms", "timingFunction": "{primitive.easing.overshoot-pop}"}, "Toast springs in.", "styles.css:730"),
}
SEM["elevation"] = {"$description": "Layer order (z-index). See primitive.zIndex for values.",
  "content": tok("number", 0, "In-flow content (auto).", "n/a"), "chrome": tok("number", "{primitive.zIndex.tabbar}", "Tab bar (scrim one below).", src("z-index: 10")),
  "overlay": tok("number", "{primitive.zIndex.sheet}", "Sheets.", src("z-index: 40")), "takeover": tok("number", "{primitive.zIndex.welcome}", "Full-screen first-launch page.", src("z-index: 80"))}

# ------------------------------------------------------------------ components
sc = lambda k: "{semantic.color." + k + "}"
sp = lambda v: "{primitive.space.rem-" + v.replace("rem", "").replace(".", "-") + "}"
sz = lambda v: "{primitive.size.rem-" + v.replace("rem", "").replace(".", "-") + "}"
rd = lambda k: "{primitive.radius." + k + "}"
ty = lambda k: "{semantic.typography." + k + "}"
def comp(desc, srcref, **props):
    out = {"$description": desc, "$extensions": {"com.tally": {"source": srcref}}}
    for k, v in props.items():
        k = k.replace("__", "-")
        if isinstance(v, dict) and "$value" in v: out[k] = v; continue
        if isinstance(v, str) and v.startswith("{semantic.color") or (isinstance(v, str) and v.startswith("{primitive.color")): t = "color"
        elif isinstance(v, str) and v.startswith("{semantic.typography"): t = "typography"
        elif isinstance(v, str) and v.startswith("{semantic.shadow") or (isinstance(v, str) and v.startswith("{primitive.shadow")): t = "shadow"
        elif isinstance(v, str) and v.startswith("{semantic.motion"): t = "transition"
        elif isinstance(v, (int, float)) or (isinstance(v, str) and v.startswith("{primitive.opacity")): t = "number"
        else: t = "dimension"
        out[k] = {"$type": t, "$value": v}
    return out
raw = lambda t, v, d=None: ({"$type": t, "$value": v, **({"$description": d} if d else {})})
K = collections.OrderedDict()
K["app-shell"] = comp("Centred single column; content scrolls under a floating tab bar.", "styles.css:221-230",
  maxWidth=sz("32.5rem"), paddingInline="{primitive.space.rem-1-375}", paddingTop=raw("dimension", "var(--sat)"), paddingBottom=raw("dimension", "calc(7.5rem + var(--sab))"), minHeight=raw("dimension", "calc(100dvh + 1px)", "1px overflow keeps native overscroll on short screens."))
K["card"] = comp("The only container: white/graphite surface, 1.25rem radius, soft shadow, no border.", "styles.css:1614-1618",
  background=sc("card"), radius=rd("rem-1-25"), shadow="{semantic.shadow.card}")
K["card-padding"] = comp("Padding is set per card, not by the card class.", "styles.css:1641-1643,3013-3016,1979-1982,1947-1950",
  form=sp("0.875rem"), insights=raw("dimension", "1.25rem 1.25rem 1.125rem"), trend=raw("dimension", "1.25rem 1.25rem 1rem"), empty=raw("dimension", "3rem 1.5rem 3.25rem"), list=raw("dimension", "0", "List cards have no padding; rows carry it."))
K["button-fab"] = comp("Round filled submit (the + in the add form).", "styles.css:1759-1778",
  size=sz("2.875rem"), radius=rd("circle"), background=sc("accent-strong"), color=sc("accent-ink"), hoverFilter=raw("string", "brightness(1.05)"), pressedScale=0.98, transition="{semantic.motion.press}")
K["button-primary"] = comp("Full-width filled button at the bottom of sheets and the welcome page.", "styles.css:1542-1549,1434-1436",
  background=sc("accent-strong"), color=sc("accent-ink"), radius=rd("rem-0-875"), padding=sp("0.875rem"), typography=ty("button-large"), disabledOpacity="{primitive.opacity.disabled}")
K["button-secondary-destructive"] = comp("Text button in a sheet's action stack; red by default.", "styles.css:1551-1562",
  color=sc("danger"), radius=rd("rem-0-875"), padding=sp("0.75rem"), typography=ty("label"), hoverBackground=raw("color", "{primitive.color.red-light-a08}"))
K["button-secondary-quiet"] = comp("Neutral text button in a sheet's action stack (Cancel, Log in, Restore).", "styles.css:1426-1432",
  color=sc("ink-2"), radius=rd("rem-0-875"), padding=sp("0.75rem"), typography=ty("label"), hoverBackground=sc("card-press"))
K["button-pill"] = comp("Small rounded action on a card (Import).", "styles.css:2407-2419",
  background=sc("fill-quiet"), color=sc("ink"), radius=rd("pill"), padding=raw("dimension", "0.5625rem 1.125rem"), typography=ty("small-strong"), pressedScale=0.96)
K["button-pill-tinted"] = comp("Primary variant of the pill (Export backup).", "styles.css:2421-2424", background=sc("accent-soft"), color=sc("accent-text"))
K["button-header"] = comp("Elevated pill in a screen header (+ New item).", "styles.css:2256-2270",
  background=sc("card"), shadow="{semantic.shadow.card}", color=sc("accent-text"), radius=rd("pill"), padding=raw("dimension", "0.5rem 1rem"), typography=ty("small-strong"), pressedScale=0.96)
K["button-header-quiet"] = comp("Ghost variant (+ New meal): no fill, hairline ring, secondary ink.", "styles.css:2693-2697", background=raw("color", "transparent"), color=sc("ink-2"), ring=raw("string", "inset 0 0 0 1px var(--hairline)"))
K["button-text"] = comp("Accent text link (+ macros, and N more, Open Health Connect).", "styles.css:1730-1744,3216-3225,1086-1092",
  color=sc("accent-text"), typography=ty("text-link"), padding=raw("dimension", "0.25rem 0.125rem"), hitArea=raw("string", "::after inset -0.375rem 0"))
K["button-back"] = comp("Drill-in breadcrumb (‹ Settings).", "styles.css:1280-1296", color=sc("accent-text"), typography=ty("label"), chevronSize=fsr("rem-1-375"))
K["icon-button-tinted"] = comp("Circular accent-soft action (log again, log from menu).", "styles.css:1887-1906,2366-2387",
  sizeSmall=sz("1.875rem"), sizeMedium=sz("2.125rem"), radius=rd("circle"), background=sc("accent-soft"), color=sc("accent-text"), pressedScale=raw("number", 0.85, "0.85 small, 0.88 medium"))
K["icon-button-ghost"] = comp("Circular bare icon (delete, pin, settings gear).", "styles.css:1922-1943,2294-2315,238-260",
  color=sc("ink-3"), hoverColorDelete=sc("danger"), hoverBackgroundDelete=raw("color", "{primitive.color.red-light-a10}"), activeColorPin=sc("accent-text"), sizeDelete=sz("1.75rem"), sizePin=sz("2.125rem"), sizeGear=sz("2.75rem"), gearColor=sc("ink-2"))
K["icon-button-close"] = comp("Sheet close (top-right).", "styles.css:933-950", size=sz("1.875rem"), radius=rd("circle"), background=sc("fill-quiet"), color=sc("ink-2"), inset=sp("1.125rem"), iconSize=raw("dimension", "12px"), pressedScale=0.9)
K["chip"] = comp("One-tap pill in the horizontal chip row.", "styles.css:500-568",
  background=sc("card"), shadow="{semantic.shadow.card}", radius=rd("pill"), padding=raw("dimension", "0.5625rem 0.9375rem"), gap=sp("0.375rem"), typography=ty("chip"), labelMaxWidth=sz("9.5rem"), pressedScale=0.94,
  plusColor=sc("accent-text"), valueColor=sc("ink-2"), rowGap=sp("0.5rem"))
K["chip-tinted"] = comp("Leading 'door' chip (Menu).", "styles.css:555-559", background=sc("accent-soft"), color=sc("accent-text"), fontWeight=raw("fontWeight", "{primitive.fontWeight.600}"))
K["chip-ghost"] = comp("To-do chip (log weight): hollow.", "styles.css:563-568", background=raw("color", "transparent"), ring=raw("string", "inset 0 0 0 1px var(--hairline)"), color=sc("ink-2"))
K["badge-count"] = comp("×N count badge inside a row title.", "styles.css:1874-1885", background=sc("accent-soft"), color=sc("accent-text"), radius=rd("pill"), padding=raw("dimension", "0.0625rem 0.4375rem"), fontSize=fsr("rem-0-75"), fontWeight=raw("fontWeight", "{primitive.fontWeight.700}"))
K["badge-label"] = comp("Uppercase status badge (BETA).", "styles.css:1336-1347", background=sc("accent-soft"), color=sc("accent-text"), radius=rd("pill"), padding=raw("dimension", "0.1875rem 0.5rem"), typography=ty("badge"))
K["pill-info"] = comp("Elevated info pill (goal pill, weight pill); ghost variant for invitations.", "styles.css:467-496,2629-2653",
  background=sc("card"), shadow="{semantic.shadow.card}", color=sc("ink-2"), radius=rd("pill"), padding=raw("dimension", "0.4375rem 0.9375rem"), typography=ty("small-strong"), ghostColor=sc("ink-3"))
K["segmented"] = comp("Grid segmented control (2 or 3 equal segments).", "styles.css:1024-1051,3018-3020,1146-1177",
  trackBackground=sc("bg"), trackRadius=rd("rem-0-875"), trackPadding=sp("0.25rem"), gap=sp("0.25rem"), segmentRadius=rd("rem-0-625"), segmentPadding=raw("dimension", "0.5625rem 0"), typography=ty("label"),
  color=sc("ink-2"), selectedBackground=sc("card"), selectedColor=sc("ink"), selectedShadow="{primitive.shadow.segment}", transition="{semantic.motion.segment}")
K["switch"] = comp("iOS-style switch.", "styles.css:1094-1123,2561-2563",
  width=raw("dimension", "2.875rem"), height=raw("dimension", "1.75rem"), radius=rd("pill"), offBackground=sc("hairline"), onBackground=sc("accent"), knobSize=sz("1.375rem"), knobInset=sp("0.1875rem"), knobTravel=sp("1.125rem"),
  knobColor=sc("on-accent-knob"), knobShadow="{primitive.shadow.knob}", transition="{semantic.motion.toggle}")
K["field"] = comp("Borderless filled input; the container shows focus.", "styles.css:1652-1726",
  background=sc("bg"), radius=rd("rem-0-875"), padding=raw("dimension", "0.8125rem 1rem"), fontSize=fsr("field"), placeholder=sc("ink-3"),
  focusRing=raw("string", "inset 0 0 0 1.5px color-mix(in srgb, var(--accent) 35%, transparent)", "Fallback: inset 0 0 0 1.5px var(--focus-ring)"), invalidRing="{primitive.shadow.invalid-ring}")
K["field-numeric"] = comp("Right-aligned semibold number with a trailing unit.", "styles.css:1688-1707",
  fontWeight=raw("fontWeight", "{primitive.fontWeight.600}"), align=raw("string", "right"), unitSize=fsr("rem-0-9375"), unitColor=sc("ink-3"), unitPaddingRight=sp("1rem"), inputPaddingRight=sp("0.5rem"))
K["field-compact"] = comp("Smaller field in two-up target grids.", "styles.css:3394-3428", padding=raw("dimension", "0.6875rem 0.5rem 0.6875rem 0.875rem"), fontSize=fsr("field-compact"), labelSize=fsr("rem-0-75"), labelColor=sc("ink-2"), gridGap=raw("dimension", "0.5rem 0.625rem"))
K["list-row"] = comp("Row inside a list card; hairline between rows; whole row tappable.", "styles.css:1819-1885,2277-2364",
  paddingEntry=raw("dimension", "0.9375rem 0.375rem 0.9375rem 1.125rem"), paddingMenu=raw("dimension", "0.8125rem 0.375rem 0.8125rem 0.75rem"), paddingDay=raw("dimension", "1rem 1.125rem"), divider=sc("hairline"), pressed=sc("card-press"),
  title=ty("list-title"), meta=ty("meta"), value=ty("value"), unitSize=fsr("rem-0-8125"), unitColor=sc("ink-2"))
K["tile-icon"] = comp("Rounded-square icon well leading a row.", "styles.css:2328-2337", size=sz("2.25rem"), radius=rd("rem-0-625"), background=sc("bg"), color=sc("ink-2"), iconSize=raw("dimension", "20px"))
K["section-label"] = comp("Uppercase label above a card, with an optional count.", "styles.css:1620-1637", typography=ty("overline"), color=sc("ink-2"), margin=raw("dimension", "2rem 0.25rem 0.625rem"), countColor=sc("ink-3"))
K["page-title"] = comp("Large title at the top of a tab.", "styles.css:1972-1977", typography=ty("page-title"), padding=raw("dimension", "2.25rem 0.25rem 0"))
K["tabbar"] = comp("Floating frosted pill tab bar.", "styles.css:2428-2517",
  columns=raw("string", "repeat(3, 5.875rem)"), padding=sp("0.3125rem"), radius=rd("pill"), background=sc("blur-bg"), backdropFilter="{primitive.blur.tabbar}", shadow=raw("string", "var(--shadow-float), inset 0 0 0 0.5px var(--hairline)"),
  bottomOffset=raw("dimension", "calc(1.25rem + var(--sab))"), indicatorBackground=sc("card"), indicatorShadow="{primitive.shadow.tab-indicator}", tabTypography=ty("label"), tabColor=sc("ink-2"), tabActiveColor=sc("accent-text"), tabPadding=raw("dimension", "0.625rem 0"), iconGap=sp("0.4375rem"), iconSize=raw("dimension", "17px"),
  scrimHeight=raw("dimension", "calc(8.75rem + var(--sab))"), scrim=raw("string", "linear-gradient(to top, var(--bg) 42%, transparent)"), transition="{semantic.motion.tab-indicator}")
K["sheet"] = comp("Bottom sheet; centred card at >= 40rem.", "styles.css:778-1013,1535-1610",
  backdrop=sc("overlay"), background=sc("card"), radius=raw("dimension", "1.5rem 1.5rem 0 0"), padding=raw("dimension", "0.75rem 1.375rem calc(1.75rem + var(--sab))"), shadow="{semantic.shadow.float}", maxWidth=sz("32.5rem"), maxWidthWide=sz("26rem"), maxHeight=raw("dimension", "calc(100dvh - 3rem)"),
  grabberWidth=raw("dimension", "2.25rem"), grabberHeight=raw("dimension", "0.3125rem"), grabberColor=sc("hairline"), title=ty("sheet-title"), subtitle=ty("secondary"), subtitleColor=sc("ink-2"), actionsGap=sp("0.375rem"), enter="{semantic.motion.sheet-in}", exit="{semantic.motion.sheet-out}")
K["toast"] = comp("Single floating pill above the tab bar.", "styles.css:706-774",
  background=sc("card"), shadow="{semantic.shadow.float}", radius=rd("pill"), padding=raw("dimension", "0.625rem 1.125rem"), typography=ty("label"), bottomOffset=raw("dimension", "calc(6.25rem + var(--sab))"), iconColor=sc("accent-text"), actionColor=sc("accent-text"),
  celebrationRing=raw("string", "inset 0 0 0 1.5px var(--accent-soft)"), enter="{semantic.motion.toast-in}")
K["progress-ring"] = comp("Circular progress (SVG 240 units, stroke 8, round caps).", "styles.css:382-438; Hero.tsx:55-58",
  size=sz("13.5rem"), maxSize=raw("dimension", "64vw"), track=sc("hairline"), fill=sc("accent"), fillOver=sc("warn"), strokeUnits=raw("number", 8), total=ty("ring-total"), caption=ty("secondary"), captionColor=sc("ink-2"), transition="{semantic.motion.progress}")
K["progress-bar"] = comp("Thin capsule bar.", "styles.css:451-465,2617-2620,3369-3376",
  height=raw("dimension", "0.1875rem"), width=sz("7.5rem"), radius=rd("pill"), track=sc("hairline"), fill=sc("accent"), fillNeutral=sc("ink-3"), fillOver=sc("warn"), duration="{primitive.duration.ms-900}", easing="{primitive.easing.bar-fill}")
K["stat"] = comp("Row of equal stat tiles under a hairline.", "styles.css:2076-2108", value=ty("stat-value"), unitColor=sc("ink-3"), label=ty("caption"), labelColor=sc("ink-2"), divider=sc("hairline"), gap=sp("0.5rem"))
K["bar-chart"] = comp("7-bar SVG chart (320x148 units).", "styles.css:2020-2074; TrendChart.tsx:24-30",
  bar=sc("accent"), barDimOpacity="{primitive.opacity.dim}", barWidthUnits=raw("number", 26), barRadiusUnits=raw("number", 4), stub=sc("hairline"), baseline=sc("hairline"), average=sc("ink-3"), averageDash=raw("string", "3 4"), axis=fsr("px-11"), axisColor=sc("ink-2"), axisToday=sc("ink"), tooltip=fsr("px-12"))
K["page-dots"] = comp("Pager dots under a scroll-snap carousel.", "styles.css:3258-3289", size=sz("0.375rem") if False else raw("dimension", "0.375rem"), gap=sp("0.5rem"), color=sc("ink-3"), opacity="{primitive.opacity.dot}", activeColor=sc("accent"), activeScale=1.25)
K["empty-state"] = comp("Card with a line icon, title and one sentence.", "styles.css:1947-1968", padding=raw("dimension", "3rem 1.5rem 3.25rem"), iconSize=sz("3.25rem"), iconColor=sc("ink-3"), title=ty("empty-title"), body=ty("secondary"), bodyColor=sc("ink-2"))
K["error-text"] = comp("Inline error under a form.", "styles.css:1753-1757", typography=ty("small"), color=sc("danger"), margin=raw("dimension", "0.625rem 0.25rem 0"))
K["settings-row"] = comp("Title + subtitle on the left, control on the right.", "styles.css:1053-1076", padding=raw("dimension", "0.875rem 0.125rem 0"), gap=sp("0.75rem"), title=ty("label"), subtitle=ty("meta"), subtitleColor=sc("ink-2"))
K["avatar"] = comp("Initial in a tinted circle.", "styles.css:1305-1316,1374-1379", size=sz("2.875rem"), sizeSmall=sz("1.875rem"), background=sc("accent-soft"), color=sc("accent-text"), fontSize=fsr("rem-1-25"))
K["option-tile"] = comp("Icon-over-label selectable tile in a 4-column grid.", "styles.css:980-1013",
  background=sc("bg"), color=sc("ink-2"), radius=rd("rem-0-75"), padding=raw("dimension", "0.625rem 0.25rem 0.5rem"), fontSize=fsr("rem-0-75"), selectedColor=sc("accent-text"), selectedBackground=sc("accent-soft"), selectedRing=raw("string", "inset 0 0 0 1.5px var(--accent)"))
K["checkbox-round"] = comp("Round checkbox in a picker list.", "styles.css:2724-2738", size=sz("1.25rem"), ring=raw("string", "inset 0 0 0 1.5px var(--ink-3)"), onBackground=sc("accent"), checkColor=sc("accent-ink"))
K["focus"] = comp("Keyboard focus for every control.", "styles.css:214-217,1661-1672", outline=raw("string", "3px solid var(--focus-ring)"), offset=raw("dimension", "2px"))
K["hit-area"] = comp("Invisible ::after extending small controls toward 44px.", "styles.css:2519-2590", default=raw("string", "inset: -0.3125rem 0"), chip=raw("string", "inset: -0.25rem 0"), switch=raw("string", "inset: -0.5625rem -0.375rem"), close=raw("string", "inset: -0.4375rem"))

DOC = {
  "$description": "Tally design tokens, extracted (not redesigned) from the Tally app. Three layers: primitive (raw values), semantic (roles, with a value per theme/accent mode), component (per-component rules referencing semantic/primitive). Format: W3C Design Tokens Community Group draft ($type/$value, {alias} references). Dimensions are CSS strings ('0.875rem'). Mode values live in $extensions['com.tally'].modes; $value is the default mode 'azure-light'.",
  "$extensions": {"com.tally": {
    "sourceRepo": "Babicean/Tally", "sourceBranch": "claude/tally-delighters", "sourceCommit": COMMIT, "appVersion": "2.20.1",
    "modes": {"azure-light": "Default. No data-theme/data-accent, or data-theme=light.", "azure-dark": "data-theme=dark, or prefers-color-scheme: dark with no light override.",
              "emerald-light": "data-accent=emerald", "emerald-dark-system": "data-accent=emerald + prefers-color-scheme: dark (theme 'System')", "emerald-dark-forced": "data-accent=emerald + data-theme=dark (theme 'Dark')",
              "blush-light": "data-accent=blush", "blush-dark-system": "data-accent=blush + prefers-color-scheme: dark", "blush-dark-forced": "data-accent=blush + data-theme=dark"},
    "units": "rem values scale with the root font-size clamp(13.5px, 3.8835vw, 16.7px): 1rem = 16px at a 412px-wide viewport.",
    "verification": "Semantic colour tokens validated against runtime getComputedStyle of the built app in all 8 modes; see AUDIT.md."}},
  "primitive": P, "semantic": SEM, "component": K,
}
json.dump(DOC, open("/home/user/Tally/design-system-export/tally/tokens.json", "w"), indent=2, ensure_ascii=False)
def count(o):
    n = 0
    if isinstance(o, dict):
        if "$value" in o: return 1
        for k, v in o.items():
            if not k.startswith("$"): n += count(v)
    return n
print("tokens:", {k: count(v) for k, v in DOC.items() if not k.startswith("$")})
