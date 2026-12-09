import re
def rules(text):
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    return re.sub(r"\s+", " ", text).strip()
src = open("/home/user/Tally/src/styles.css").read()
exp = open("/home/user/Tally/design-system-export/tally/style.css").read()
lines = src.split("\n")
for a, b in [(2787, 2789), (2391, 2393)]:
    del lines[a - 1:b]
A, B = rules("\n".join(lines)), rules(exp)
print("identical to source (minus 2 dead rules) after comment/whitespace normalisation:", A == B)
decl = lambda t: len(re.findall(r"[a-z-]+\s*:[^;{}]+;", re.sub(r"/\*.*?\*/", "", t, flags=re.S)))
print("declarations: source", decl(src), "| export", decl(exp))
