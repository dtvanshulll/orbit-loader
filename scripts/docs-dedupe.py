"""The Docs page was telling the same thing three times.

1. `docs/STYLES.md` opened with a "Shared conventions" list that repeated the
   guide's "Configuration & API Reference" table item for item — the same four
   facts, worded twice, in two sections of one page. One copy now, in the guide,
   with a pointer from the reference.
2. The "Loaders & Motion" section's subtitle already said what the guide's
   opening paragraph then said again ("the map, the lifecycle and the rules").
3. The docs sidebar had a group named "Overview" and, inside the guide, a
   section also named "Overview".

Also corrected a stale claim in STYLES.md: it advertised "63 categories, 170
demos" for the blocks library; the catalog has 56 categories and 108 blocks.
"""
import io
import re

# ---- 1 + stale counts: the reference points at the one conventions section ----
p = "docs/STYLES.md"
s = io.open(p, encoding="utf-8").read()
s = s.replace('''Shared conventions:

- `color: null` means "inherit `currentColor`" — the loader keeps
  whatever color its container's CSS gives it.
- `autoStart: true` begins animating at creation; pass `false` and
  call the controller's `start()` when you're ready.
- `prefers-reduced-motion: reduce` is checked once at creation in
  every style; when set, nothing moves and nothing blinks.
- Controllers always expose `start()`, `stop()`, `destroy()`,
  `isRunning()`, plus the style-specific members listed below.''',
'''The conventions every style shares — `color: null`, `autoStart`, reduced
motion, the controller surface — are written down once, in the guide's
[Configuration & API Reference](STYLES-MOTION.md#configuration--api-reference).
This file does not repeat them; each section below lists only what is specific
to that style.''')

s = s.replace('''The playground's **Components library** shows these same styles doing
real jobs inside finished blocks — navbar, hero, login, stats, FAQ,
pricing, footer, data table and more (63 categories, 170 demos). Each
card's usage panel copies a one-call-per-element recipe; see
`animations/scenes.js` and `animations/scenes-2.js` for the scene
configs and `playground/js/pg-render.js` (`buildScene`) for how parts
bind loaders to elements inside a mockup.''',
'''The playground's **Blocks** destination shows these same styles doing real
jobs inside finished UI — navbar, hero, login, stats, FAQ, pricing, footer, data
table and more. Each card's usage panel copies a one-call-per-element recipe;
the scene configs live in `animations/scenes*.js` and
`playground/js/pg-render.js` (`buildScene`) binds loaders to elements inside a
mockup.''')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)

# ---- 2: the guide stops restating its own section subtitle ----
p = "docs/STYLES-MOTION.md"
s = io.open(p, encoding="utf-8").read()
s = s.replace('''# TraceLoop — loaders and motion

The map, the lifecycle and the rules. This page deliberately does **not**
repeat the per-style option tables — those live in their own reference
pages ([STYLES.md](STYLES.md) for the looping loaders, [STYLES-UI.md](STYLES-UI.md)
for transitions and component styles), and one copy of a default is the
only copy that can stay true.''',
'''# TraceLoop — loaders and motion

This page deliberately does **not** repeat the per-style option tables — those
live in their own reference pages ([STYLES.md](STYLES.md) for the looping
loaders, [STYLES-UI.md](STYLES-UI.md) for transitions and component styles), and
one copy of a default is the only copy that can stay true.''')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)

# ---- 3: the sidebar's first group is not called "Overview" ----
p = "playground/js/docs-page.js"
s = io.open(p, encoding="utf-8").read()
s = s.replace('buildNav(navHost, [{ label: "Overview", links: baseLinks }]);',
              'buildNav(navHost, [{ label: "Getting started", links: baseLinks }]);')
s = s.replace('var groups = [{ label: "Overview", links: baseLinks }];',
              'var groups = [{ label: "Getting started", links: baseLinks }];')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)

# ---- bump the docs-page stamp ----
p = "playground/index.html"
s = io.open(p, encoding="utf-8").read()
s = re.sub(r"js/docs-page\.js\?v=\d+", "js/docs-page.js?v=20261216", s)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("docs: one copy of the shared conventions, no restated subtitle, no duplicate Overview")
