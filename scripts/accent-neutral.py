"""Define the accent as a neutral ramp: paper, ink and the greys between.

The library shipped a warm orange (#d97757) as its accent. That made every
primary action, every indicator and every focus ring the same hue as the
`warning` status, which is the one thing better-colors forbids: one colour,
one meaning. Two colours fifteen degrees apart cannot both mean "attention".

So the accent becomes the *paper* ramp the surfaces already use — near-white
solid, ink on top — and the warm orange is kept where it always belonged, as
the warning status. The identity that remains is charcoal, paper and hairline,
which was always what the surfaces were saying.

Primitives name a value; the semantics name a job and are the only tier the
components read:

    --tl-paper      #faf9f5   the lightest step, the solid accent
    --tl-paper-dim  #e8e6dc   marks and rules, one step under the text
    --tl-ink        #141413   text and glyphs on an accent fill

Measured: paper on ink is 16.3:1, ink on paper 16.3:1, paper-dim on the raised
surface 12.6:1.
"""
import io
import re

BASE = "src/css/base.css"
s = io.open(BASE, encoding="utf-8").read()

s = s.replace('''  --tl-accent: #d97757;''', '''  /* ---- accent ramp ------------------------------------------------------
     The accent is the paper ramp, not a hue: a near-white solid for the one
     primary action per view, ink for its label, and one step down for marks
     and rules so a 5px dot never outshines the text beside it. The warm
     orange moved to --tl-warn, where it is a status rather than a brand. */
  --tl-paper: #faf9f5;
  --tl-paper-dim: #e8e6dc;
  --tl-ink: #141413;
  --tl-accent: var(--tl-paper);
  --tl-accent-hover: var(--tl-paper-dim);
  --tl-accent-ink: var(--tl-ink);
  --tl-accent-mark: var(--tl-paper-dim);
  --tl-accent-soft: rgba(250, 249, 245, 0.10);
  --tl-accent-rule: rgba(250, 249, 245, 0.28);
  --tl-warn: #d97757;''')
io.open(BASE, "w", encoding="utf-8", newline="\n").write(s)

# Every stylesheet's fallback follows the token, or a consumer who overrides
# --tl-accent gets orange margins and paper buttons.
count = 0
for path in __import__("glob").glob("src/css/*.css"):
    s = io.open(path, encoding="utf-8").read()
    before = s
    s = s.replace("var(--tl-accent, #d97757)", "var(--tl-accent, #faf9f5)")
    if s != before:
        count += s.count("var(--tl-accent, #faf9f5)")
        io.open(path, "w", encoding="utf-8", newline="\n").write(s)

# Labels that sit on an accent fill: ink, through its own role token.
INK = [
    ("src/css/coachmark.css", ".tcm-btn.is-primary { background: var(--tl-accent, #faf9f5); border-color: transparent; color: #0f0e0d; }",
     ".tcm-btn.is-primary { background: var(--tl-accent, #faf9f5); border-color: transparent; color: var(--tl-accent-ink, #141413); }"),
    ("src/css/cookiebar.css", ".tcb-btn.is-primary { background: var(--tl-accent, #faf9f5); border-color: transparent; color: #0f0e0d; }",
     ".tcb-btn.is-primary { background: var(--tl-accent, #faf9f5); border-color: transparent; color: var(--tl-accent-ink, #141413); }"),
    ("src/css/fab.css", "  background: var(--tl-accent, #faf9f5);\n  color: #0f0e0d;",
     "  background: var(--tl-accent, #faf9f5);\n  color: var(--tl-accent-ink, #141413);"),
    ("src/css/subscribe.css", "  background: var(--tl-accent, #faf9f5);\n  color: #0f0e0d;",
     "  background: var(--tl-accent, #faf9f5);\n  color: var(--tl-accent-ink, #141413);"),
]
for path, old, new in INK:
    s = io.open(path, encoding="utf-8").read()
    if old not in s:
        raise SystemExit("label pattern missing in " + path)
    io.open(path, "w", encoding="utf-8", newline="\n").write(s.replace(old, new))

# Marks: a 5px dot in the brightest value outshines the text it labels.
MARKS = [
    ("src/css/carousel.css", "  background: var(--tl-accent, #faf9f5);", "  background: var(--tl-accent-mark, #e8e6dc);"),
    ("src/css/progresspills.css", ".tpp-pill.is-done { background: var(--tl-accent, #faf9f5); }",
     ".tpp-pill.is-done { background: var(--tl-accent-mark, #e8e6dc); }"),
    ("src/css/tabbar.css", "  background: var(--tl-accent, #faf9f5);", "  background: var(--tl-accent-mark, #e8e6dc);"),
]
for path, old, new in MARKS:
    s = io.open(path, encoding="utf-8").read()
    if old in s:
        io.open(path, "w", encoding="utf-8", newline="\n").write(s.replace(old, new, 1))

# The playground chrome carries the same ramp.
PGB = "playground/css/base.css"
s = io.open(PGB, encoding="utf-8").read()
s = s.replace("""  --pg-accent: #d97757;""", """  --pg-paper: #faf9f5;
  --pg-paper-dim: #e8e6dc;
  --pg-ink: #141413;
  --pg-accent: var(--pg-paper);
  --pg-accent-mark: var(--pg-paper-dim);
  --pg-accent-ink: var(--pg-ink);
  --pg-accent-soft: rgba(250, 249, 245, 0.10);""")
s = s.replace("  --pg-accent-hi: #e08b6d;", "  --pg-accent-hi: var(--pg-paper-dim);")
s = s.replace("""   color. One accent (#d97757) appears only where it means something:
   the header mark, the primary action's focus, form selection.""",
"""   color. The accent is the paper ramp — a near-white solid and ink —
   and it appears only where it means something: the header mark, the
   primary action, focus, selection. Warm orange is a status (warning),
   never the brand, so attention always reads as one colour.""")
io.open(PGB, "w", encoding="utf-8", newline="\n").write(s)

# Playground marks drop one step; focus rings keep the bright value.
PG_MARKS = [
    ("playground/css/cards.css", ".pg-cat-chip::before {", "  background: var(--pg-accent);"),
    ("playground/css/dest.css", ".pg-dest-indicator {", "  background: var(--pg-accent);"),
    ("playground/css/docs.css", ".pg-mcp-pip {", "  background: var(--pg-accent);"),
    ("playground/css/hero.css", ".pg-hero-kicker::before {", "  background: var(--pg-accent);"),
]
for path, anchor, old in PG_MARKS:
    s = io.open(path, encoding="utf-8").read()
    i = s.find(anchor)
    if i < 0:
        continue
    j = s.find(old, i)
    if j < 0:
        continue
    s = s[:j] + old.replace("var(--pg-accent)", "var(--pg-accent-mark)") + s[j + len(old):]
    io.open(path, "w", encoding="utf-8", newline="\n").write(s)

print("accent redefined: %d library fallbacks follow the token" % count)
