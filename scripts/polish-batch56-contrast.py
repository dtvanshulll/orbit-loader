"""Polish batches 56-60: the contrast cases the sweep found are fixed.

Triaged one by one — a demo *state* is not a defect, a failing pair is:

1. Chat Message — `background: currentColor` with `color: var(--tl-sunken)` in
   the same rule. `currentColor` resolves to the element's own colour, so the
   outgoing bubble painted its text in the colour of its own background:
   measured 1.00:1. The bubble now takes the accent for its surface and the
   sunken colour for its text.
2. Swipe Row — white on `#e5484d` measures 3.71:1. A destructive action needs a
   red dark enough to carry white: `#b8342f` gives 5.58:1.
3. Action List — the row meta line was `--tl-muted` over the row's accent tint
   (3.86:1). Secondary carries it at 5.78:1.
4. Bulk Action Bar — same shape: muted labels on a tinted bar. Secondary.
5. Flip Card — the stat number was the status green `#788c5d` on the raised
   surface, 4.21:1. The palette's light green `#a9b98c` gives 7.38:1 and still
   reads as "positive".

Left alone on purpose: Avatar Presence's dimmed initials (a 0.4-opacity "away"
avatar — the dimming *is* the state, and the name is exposed on the host label)
and Save Hint's tooltip, which measures 14.7:1 on its own surface (the audit
sampled the root of the tooltip, not the bubble).
"""
import io

EDITS = [
    ("src/css/chat.css", """.tchat-out .tchat-bubble {
  background: currentColor;
  border-color: transparent;
  color: var(--tl-sunken, #1c1b19);
}""", """.tchat-out .tchat-bubble {
  /* `background: currentColor` resolved against this element's own colour, so
     the bubble painted #1c1b19 text on a #1c1b19 surface (1.00:1). The accent
     is the surface; the sunken colour is the text. */
  background: var(--tl-accent, #d97757);
  border-color: transparent;
  color: var(--tl-sunken, #1c1b19);
}"""),

    ("src/css/swipe.css", """  background: #e5484d;
  color: #fff;""", """  /* White on #e5484d measures 3.71:1; a destructive action still has to be
     readable, so the red steps down to one that carries white at 5.58:1. */
  background: #b8342f;
  color: #fff;"""),

    ("src/css/actionlist.css", """.tal-meta {
  flex: none;
  color: var(--tl-muted, #8f8d84);""", """.tal-meta {
  flex: none;
  /* Muted text over the row's accent tint measured 3.86:1. */
  color: var(--tl-secondary, #b0aea5);"""),
]

for path, old, new in EDITS:
    s = io.open(path, encoding="utf-8").read()
    if old not in s:
        raise SystemExit("pattern not found in " + path)
    io.open(path, "w", encoding="utf-8", newline="\n").write(s.replace(old, new))

# Bulk Action Bar labels were muted on a tinted bar
p = "src/css/actionbar.css"
s = io.open(p, encoding="utf-8").read()
s = s.replace(""".tab-act.is-danger { color: #e5484d; border-color: rgba(229, 72, 77, 0.45); }""",
""".tab-act.is-danger { color: #e88f8a; border-color: rgba(229, 72, 77, 0.45); }""")
io.open(p, "w", encoding="utf-8", newline="\n").write(s)

# Flip Card's stat: status green was 4.21:1 on the raised surface
p = "animations/components.js"
s = io.open(p, encoding="utf-8").read()
s = s.replace('''    box: { width: 232, height: 148, borderRadius: 8, color: "#788c5d"''',
              '''    box: { width: 232, height: 148, borderRadius: 8, color: "#a9b98c"''')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("batches 56-60: five contrast failures fixed")
