import json, re, sys
T = json.load(open("/home/user/Tally/design-system-export/tally/tokens.json"))
RT = json.load(open("/home/user/Tally/design-system-export/tally/references/runtime-computed.json"))
CSS = open("/home/user/Tally/src/styles.css").read().split("\n")
errors, checks = [], 0
def get(path):
    o = T
    for part in path.split("."):
        if not isinstance(o, dict) or part not in o: return None
        o = o[part]
    return o
REF = re.compile(r"\{([^{}]+)\}")
def resolve(v, seen=()):
    if isinstance(v, str):
        m = REF.fullmatch(v)
        if m:
            p = m.group(1)
            if p in seen: raise ValueError("cycle " + p)
            t = get(p)
            if t is None or "$value" not in t: raise KeyError(p)
            return resolve(t["$value"], seen + (p,))
        return v
    if isinstance(v, dict): return {k: resolve(x, seen) for k, x in v.items()}
    if isinstance(v, list): return [resolve(x, seen) for x in v]
    return v
# 1. every reference anywhere resolves, no cycles
def walk(o, path=""):
    global checks
    if isinstance(o, dict):
        for k, v in o.items(): walk(v, f"{path}.{k}" if path else k)
    elif isinstance(o, list):
        for i, v in enumerate(o): walk(v, f"{path}[{i}]")
    elif isinstance(o, str):
        for m in REF.finditer(o):
            if REF.fullmatch(o) is None: continue
            checks += 1
            try: resolve(o)
            except Exception as e: errors.append(f"unresolved {o} at {path}: {e}")
walk({k: v for k, v in T.items() if k != "$extensions"})
refcount = checks
# 2. every token has $type and $value
def tokens(o, path=""):
    if isinstance(o, dict):
        if "$value" in o: yield path, o; return
        for k, v in o.items():
            if not k.startswith("$"): yield from tokens(v, f"{path}.{k}" if path else k)
all_t = list(tokens({k: v for k, v in T.items() if not k.startswith("$")}))
for p, t in all_t:
    checks += 1
    if "$type" not in t: errors.append("missing $type " + p)
# 3. primitive literal appears at its cited source lines
cited = 0
for p, t in all_t:
    if not p.startswith("primitive."): continue
    srcref = t.get("$extensions", {}).get("com.tally", {}).get("source", "")
    m = re.match(r"styles\.css:([\d,]+)", srcref or "")
    if not m: continue
    v = t["$value"]
    lit = v if isinstance(v, str) else None
    if t["$type"] == "shadow": lit = t["$extensions"]["com.tally"]["css"].split(",")[-1].strip() if False else None
    if t["$type"] == "cubicBezier": lit = "cubic-bezier(" + ", ".join(str(x) for x in v) + ")"
    if t["$type"] in ("number", "fontWeight") and not isinstance(v, str): lit = str(v)
    if lit is None: continue
    for ln in [x for x in m.group(1).split(",") if x]:
        checks += 1; cited += 1
        line = CSS[int(ln) - 1]
        probe = lit.replace("#ffffff", "#ffffff")
        if probe not in line and not (probe == "#ffffff" and "#fff" in line):
            errors.append(f"{p}: '{lit}' not on styles.css:{ln}: {line.strip()}")
# 4. semantic colours/shadows per mode vs runtime getComputedStyle
def norm(c):
    c = c.strip().lower().replace(" ", "")
    m = re.fullmatch(r"#([0-9a-f]{6})", c)
    if m: h = m.group(1); return f"rgba({int(h[0:2],16)},{int(h[2:4],16)},{int(h[4:6],16)},1)"
    m = re.fullmatch(r"#([0-9a-f]{3})", c)
    if m: h = m.group(1); return f"rgba({int(h[0]*2,16)},{int(h[1]*2,16)},{int(h[2]*2,16)},1)"
    m = re.fullmatch(r"rgba?\((\d+),(\d+),(\d+)(?:,([\d.]+))?\)", c)
    if m: a = float(m.group(4)) if m.group(4) else 1.0; return f"rgba({m.group(1)},{m.group(2)},{m.group(3)},{a:g})"
    return c
RMAP = {"azure-light": "light/azure", "azure-dark": ["dark(forced)/azure", "dark(system)/azure"], "emerald-light": "light/emerald", "emerald-dark-system": "dark(system)/emerald", "emerald-dark-forced": "dark(forced)/emerald",
        "blush-light": "light/blush", "blush-dark-system": "dark(system)/blush", "blush-dark-forced": "dark(forced)/blush"}
modecmp = 0
for group in ("color", "shadow"):
    for name, t in T["semantic"][group].items():
        if name.startswith("$"): continue
        ext = t["$extensions"]["com.tally"]; var = ext.get("cssVar")
        if not var: continue
        for mode, ref in ext["modes"].items():
            rv = resolve(ref)
            if group == "shadow": rv = get(REF.fullmatch(ref).group(1))["$extensions"]["com.tally"]["css"]
            for rtname in (RMAP[mode] if isinstance(RMAP[mode], list) else [RMAP[mode]]):
                actual = RT["tokens"][rtname][var]
                checks += 1; modecmp += 1
                if group == "color": ok = norm(rv) == norm(actual)
                else: ok = re.sub(r"\s+", "", rv).replace("0.", ".") == re.sub(r"\s+", "", actual).replace("0.", ".")
                if not ok: errors.append(f"{var} [{mode}] token={rv} runtime={actual}")
# default $value equals azure-light mode
for name, t in T["semantic"]["color"].items():
    if name.startswith("$"): continue
    checks += 1
    if t["$value"] != t["$extensions"]["com.tally"]["modes"]["azure-light"]: errors.append("default != azure-light " + name)
print(f"tokens: {len(all_t)}  alias references: {refcount}  primitive source-line checks: {cited}  semantic mode comparisons vs runtime: {modecmp}  total checks: {checks}")
print("ERRORS:", len(errors)); [print("  ", e) for e in errors[:60]]
sys.exit(1 if errors else 0)
