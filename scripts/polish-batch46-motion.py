"""Polish batches 46-50, driven by the better-motion skill's duration table.

The skill (jakubkrehel/skills → better-motion) is explicit that duration follows
the size of the thing moving:

    tooltips and other small elements   150ms
    dropdowns and menus                 250ms
    modals, drawers and panels          350-450ms

and that an exit runs shorter than its enter. Five loaders were outside those
bands — a tooltip at 200ms, a dropdown at 320, a context menu at 140 (below the
floor where a menu reads as a movement rather than a jump), a modal at 480 and a
bookmark toggle at 320, which is a small control and belongs in the fast band.
Their defaults, their doc comments (which are the option documentation), and the
five demo cards that mirror them all move together.
"""
import io
import re

# (file, old default, new default, comment old, comment new)
LOADERS = [
    ("src/styles/tooltip-loader.js", "200", "150"),
    ("src/styles/dropdown-loader.js", "320", "250"),
    ("src/styles/contextmenu-loader.js", "140", "250"),
    ("src/styles/modal-loader.js", "480", "420"),
    ("src/styles/bookmark-loader.js", "320", "150"),
]

for path, old, new in LOADERS:
    s = io.open(path, encoding="utf-8").read()
    # the doc comment line
    s = re.sub(r"(durationMs\s*\(default )" + old + r"\)", r"\g<1>" + new + ")", s)
    # the code default
    s = s.replace(": " + old + ";", ": " + new + ";")
    s = re.sub(r"(options\.durationMs != null \? options\.durationMs : )" + old + r"\b", r"\g<1>" + new, s)
    io.open(path, "w", encoding="utf-8", newline="\n").write(s)

# the five demo cards that pin the same values
CARDS = {
    "Toggletip": 150,
    "Dropdown Menu": 250,
    "Context Menu": 250,
    "Modal Arrival": 420,
    "Bookmark Toggle": 150,
}
for path in ["animations/components.js", "animations/transitions.js"]:
    s = io.open(path, encoding="utf-8").read()
    for name, duration in CARDS.items():
        pattern = re.compile(r'(name: "' + re.escape(name) + r'",[\s\S]{0,600}?durationMs: )(\d+)')
        s = pattern.sub(lambda m: m.group(1) + str(duration), s, count=1)
    io.open(path, "w", encoding="utf-8", newline="\n").write(s)

print("batches 46-50: five loaders moved into their duration band")
for path, _old, _new in LOADERS:
    s = io.open(path, encoding="utf-8").read()
    m = re.search(r"durationMs\s*\(default (\d+)\)", s)
    print("  %-34s default %s" % (path.split("/")[-1], m.group(1) if m else "?"))
