"""Polish batch 1 of 5: hit areas for five small demo controls.

The craft audit (tests/polish-audit-test.html) measured every live card's
controls and found five that sit under 24px: the chip's remove button (14px),
the tag field's per-tag remove (12px), the attachment's remove (16px), the
carousel's dots (6px) and the toggletip trigger (16px). Each is a real control
with an aria-label and keyboard handling — they were just too small to hit.

The visual mark stays exactly as it was: the button grows to 24x24 and a
negative margin of the difference keeps the layout, so the demo does not move.
"""
import io

EDITS = [
    # (file, old, new)
    ("src/css/chip.css", """.tchip-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  margin-right: -2px;""", """.tchip-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* A 24px hit area around a 12px glyph: the mark keeps its size, the target
     is a thumb. The negative margins give the extra box back to the layout. */
  width: 24px;
  height: 24px;
  margin: -5px -5px -5px 0;"""),

    ("src/css/taginput.css", """.tti-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
  padding: 0;
  border: 0;
  border-radius: 3px;""", """.tti-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* 24px target, 10px glyph, no layout shift (see chip.css). */
  width: 24px;
  height: 24px;
  margin: -6px -6px -6px 0;
  padding: 0;
  border: 0;
  border-radius: 4px;"""),

    ("src/css/attachment.css", """.tat-remove {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: 0;
  border-radius: 4px;""", """.tat-remove {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* 24px target around a 12px glyph; the negative margin keeps the row. */
  width: 24px;
  height: 24px;
  margin: -4px -4px -4px 0;
  padding: 0;
  border: 0;
  border-radius: 6px;"""),

    ("src/css/carousel.css", """.tc-dot {
  width: 6px;
  height: 6px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--tl-border, #33312c);
  cursor: pointer;
  transition: width 160ms ease, background-color 160ms ease;
}

.tc-dot.is-on {
  width: 16px;
  border-radius: 3px;
  background: var(--tl-accent, #d97757);
}""", """.tc-dot {
  /* The dot is 6px; the target is 24px. The pill is drawn by ::before so the
     button can be thumb-sized without the dots suddenly marching apart — the
     negative margins hand the extra box back to the layout. */
  position: relative;
  width: 24px;
  height: 24px;
  margin: -9px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.tc-dot::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--tl-border, #33312c);
  transform: translate(-50%, -50%);
  transition: width 160ms ease, background-color 160ms ease;
}

.tc-dot.is-on::before {
  width: 16px;
  border-radius: 3px;
  background: var(--tl-accent, #d97757);
}"""),

    ("src/css/toggletip.css", None, None),   # handled below (different shape)
]

for path, old, new in EDITS:
    if old is None:
        continue
    s = io.open(path, encoding="utf-8").read()
    if old not in s:
        raise SystemExit("pattern not found in " + path)
    io.open(path, "w", encoding="utf-8", newline="\n").write(s.replace(old, new))

# ---- toggletip: the trigger is the host element itself ----
p = "src/css/toggletip.css"
s = io.open(p, encoding="utf-8").read()
marker = ".orbit-loader-toggletip {"
i = s.index(marker)
j = s.index("}", i) + 1
block = s[i:j]
if "min-width" not in block:
    block = block.rstrip("}").rstrip() + """
  /* The trigger is the element itself, so its own box is the target: 24px
     minimum in both directions keeps it hittable without changing its look. */
  min-width: 24px;
  min-height: 24px;
}"""
s = s[:i] + block + s[j:]
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("batch 1: five controls are 24px targets")
