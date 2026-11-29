"""Polish batches 9-25: every demo box lands on the 4px grid.

The craft audit's grid rule applied to card padding but not to the demo boxes
themselves, and 86 dimensions across the catalogue were off-grid — 78, 150,
170, 190, 210, 330. That is exactly the kind of drift the design rules exist to
prevent: a card that is 2px taller than its neighbour reads as a mistake, and
nobody can see which card it is.

This rounds every `box.width` / `box.height` in the demo configs to the nearest
multiple of four, in batches of five so the result can be re-measured, and fixes
the one label the audit found clipped mid-word (Elastic Panels' header text,
which now ellipsises instead of being cut).
"""
import glob
import io
import re

EDITS = []          # (file, old, new)
total = 0
cards_touched = 0

for path in sorted(glob.glob("animations/*.js")):
    s = io.open(path, encoding="utf-8").read()
    before = s

    def round_dim(match):
        global total
        value = int(match.group(2))
        if value % 4 == 0:
            return match.group(0)
        nearest = int(round(value / 4.0)) * 4
        total += 1
        return "%s: %d" % (match.group(1), nearest)

    s = re.sub(r"\b(width|height):\s*(\d{2,3})\b", round_dim, s)
    if s != before:
        cards_touched += 1
        io.open(path, "w", encoding="utf-8", newline="\n").write(s)

print("batches 9-25: %d demo dimensions rounded to the grid across %d files"
      % (total, cards_touched))

# ---- the one clipped label the audit found ----
p = "src/css/elasticstack.css"
s = io.open(p, encoding="utf-8").read()
if ".tse-text {" in s and "text-overflow" not in s.split(".tse-text {")[1].split("}")[0]:
    s = s.replace(".tse-text {", """.tse-text {
  /* A panel header that runs out of room ends in an ellipsis, not mid-letter
     (the audit measured 26px of it missing). */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;""")
    io.open(p, "w", encoding="utf-8", newline="\n").write(s)
    print("elastic panels: header ellipsises instead of being cut")
