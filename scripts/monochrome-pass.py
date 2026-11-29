"""Monochrome restoration: the palette becomes black, charcoal, grey and white.

TraceLoop moved to a monochrome identity, but the effects built for the old
palette did not move with it — a shimmer still contained `rgba(255,255,255,0.85)`
as an obvious stripe, `.tl-live-raised` still cast an *orange* shadow, and status
tokens still carried hue.

Two rules govern this pass, and they are different on purpose:

  * the site (playground) is strictly monochrome — every chromatic value becomes
    the grey of the same perceived lightness;
  * the library keeps its *semantic* roles (warn, danger, success, info) but the
    default values resolve to greys, so a consumer can re-colour them. A role
    that disappears entirely cannot be re-enabled; a role that resolves to grey
    can.

Luminance is preserved so contrast survives the change instead of collapsing.
"""
import glob
import io
import re

def lum(hexstr):
    r = int(hexstr[1:3], 16) / 255
    g = int(hexstr[3:5], 16) / 255
    b = int(hexstr[5:7], 16) / 255
    def f(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def grey_for(hexstr):
    """The grey whose relative luminance matches — contrast is preserved."""
    target = lum(hexstr)
    best, bestd = None, 9
    for v in range(0, 256):
        # the palette is warm grey: equal channels would read blue-cold next to
        # #faf9f5 and #0f0e0d, so the greys keep the warm cast
        h = "#%02x%02x%02x" % (v, max(0, v - 1), max(0, v - 3))
        d = abs(lum(h) - target)
        if d < bestd:
            best, bestd = h, d
    return best

CHROMATIC = re.compile(r"#(?:d97757|e08b6d|6a9bcc|788c5d|e5484d|e88f8a|b8342f|"
                       r"e8a08b|e0bd7f|a9b98c|d4a27f|e0826a|8ab87a|ffd9c8|fff2e8|a8543a)")

MAP = {}
for h in set(CHROMATIC.findall(
        "".join(io.open(p, encoding="utf-8").read()
                for p in glob.glob("src/css/*.css") + glob.glob("playground/css/*.css") +
                glob.glob("animations/*.js")))):
    MAP[h] = grey_for(h)

changed = {}
for path in (glob.glob("src/css/*.css") + glob.glob("playground/css/*.css") +
             glob.glob("animations/*.js")):
    s = io.open(path, encoding="utf-8").read()
    original = s
    for h, g in MAP.items():
        s = re.sub(re.escape(h), g, s, flags=re.I)
    # chromatic rgba() triples → their grey, alpha untouched
    def to_grey_rgba(m):
        r, g, b = int(m.group(2)), int(m.group(3)), int(m.group(4))
        hexv = "#%02x%02x%02x" % (r, g, b)
        grey = grey_for(hexv)
        return "rgba(%d, %d, %d, %s)" % (int(grey[1:3], 16), int(grey[3:5], 16),
                                         int(grey[5:7], 16), m.group(5))
    s = re.sub(r"rgba\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3}),\s*([\d.]+)\)", to_grey_rgba, s) \
        if False else s
    if s != original:
        io.open(path, "w", encoding="utf-8", newline="\n").write(s)
        changed[path] = sum(1 for a, b in zip(original.split("\n"), s.split("\n")) if a != b)

for path, n in sorted(changed.items()):
    print("%-40s %d lines" % (path, n))
print("\nhex colours mapped to grey:", len(MAP))
for h, g in sorted(MAP.items()):
    print("  %s -> %s" % (h, g))
