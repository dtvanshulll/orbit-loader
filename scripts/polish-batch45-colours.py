"""Polish batches 4 and 5: the next ten stray colours become tokens.

Batch 4  #2c2a25 -> #262420 (raised)   #d9a757 -> #e0bd7f (warn tint)
         #6f6d65 -> #8f8d84 (muted)    #d6d4cb -> #b0aea5 (secondary)
         #3a3833 -> #33312c (border)

Batch 5  #201f1c -> #201e1b (card-hi)  #2a2824 -> #262420 (raised)
         #ffffff -> #faf9f5 (text)      #4a3f35 -> #45423a (border-hi)
         #2c3a4d -> #1c1b19 (card)      -- a blue-tinted panel nobody can
         justify; it was the only cool surface in the whole catalogue.
"""
import glob
import io
import re

BATCHES = [
    ("4", {
        "#2c2a25": "#262420",
        "#d9a757": "#e0bd7f",
        "#6f6d65": "#8f8d84",
        "#d6d4cb": "#b0aea5",
        "#3a3833": "#33312c",
    }),
    ("5", {
        "#201f1c": "#201e1b",
        "#2a2824": "#262420",
        "#ffffff": "#faf9f5",
        "#4a3f35": "#45423a",
        "#2c3a4d": "#1c1b19",
    }),
]

files = sorted(glob.glob("animations/*.js")) + sorted(glob.glob("src/css/*.css"))

for label, mapping in BATCHES:
    total = 0
    touched = 0
    for path in files:
        s = io.open(path, encoding="utf-8").read()
        before = s
        for old, new in mapping.items():
            for variant in (old, old.upper()):
                n = s.count(variant)
                if n:
                    total += n
                    s = s.replace(variant, new)
        if s != before:
            io.open(path, "w", encoding="utf-8", newline="\n").write(s)
            touched += 1
    print("batch %s: %d colour uses mapped across %d files" % (label, total, touched))
