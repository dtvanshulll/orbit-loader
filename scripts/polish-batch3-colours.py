"""Polish batch 3 of 5: five stray colours become design tokens.

DESIGN.md is explicit that surfaces use the tokens, never an ad-hoc hex. The
demo configs had drifted into 37 values of their own; five of them account for
most of the traffic and are near-duplicates of a token one palette step away:

  #141413 (57 uses) -> #0f0e0d  --pg-stage
  #3f3d34 (35)      -> #45423a  --pg-border-hi
  #4a483f (12)      -> #45423a  --pg-border-hi
  #6a655c (9)       -> #8f8d84  --pg-muted
  #e8e6dc (5)       -> #faf9f5  --pg-text

The mapping is applied to the config data (and any demo CSS that carries the
same values) so the catalogue stops shipping a second, unofficial palette.
"""
import glob
import io
import re

MAP = {
    "#141413": "#0f0e0d",
    "#3F3D34": "#45423a",
    "#4A483F": "#45423a",
    "#6A655C": "#8f8d84",
    "#E8E6DC": "#faf9f5",
}

files = sorted(glob.glob("animations/*.js")) + sorted(glob.glob("src/css/*.css"))
changed = 0
total = 0
for path in files:
    s = io.open(path, encoding="utf-8").read()
    before = s
    for old, new in MAP.items():
        low = old.lower()
        n = len(re.findall(re.escape(old), s)) + len(re.findall(re.escape(low), s))
        if n:
            total += n
            s = s.replace(old, new).replace(low, new)
    if s != before:
        io.open(path, "w", encoding="utf-8", newline="\n").write(s)
        changed += 1

print("batch 3: %d colour uses mapped to tokens across %d files" % (total, changed))
