"""Polish batches 26-35: one radius per surface.

Every style card's demo box is a surface at the same depth, so it takes the same
corner: 8px. Nine cards had drifted to 9/10/12 — differences nobody can name but
everybody reads as sloppiness when cards sit side by side.

`Logo Box` keeps 24 on purpose: it is an app-icon tile, not a surface, and the
squircle is the point of that demo.
"""
import glob
import io
import re

TARGET = {
    "Modal Arrival": 8,
    "Command Palette": 8,
    "Photo Compare": 8,
    "Flip Card": 8,
    "Tilt Card": 8,
    "Card Lift": 8,
    "Glow Follow": 8,
    "Toast Countdown": 8,
}

changed = 0
for path in sorted(glob.glob("animations/*.js")):
    s = io.open(path, encoding="utf-8").read()
    before = s
    for name, radius in TARGET.items():
        # scope the edit to the card block that owns this name
        pattern = re.compile(r'(name: "' + re.escape(name) + r'",[\s\S]{0,400}?borderRadius: )(\d+)')
        def repl(m):
            return m.group(1) + str(radius)
        s = pattern.sub(repl, s, count=1)
    if s != before:
        changed += 1
        io.open(path, "w", encoding="utf-8", newline="\n").write(s)
print("batches 26-35: %d files carry the corrected radii" % changed)
