# cards-docs-wave5.py — the pointer-physics wave: cards, rows, types, docs.
import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

CARDS = r'''
  {
    name: "Liquid Button",
    style: "liquidhover",
    motion: "micro",
    note: "An ink body inside the button leans toward the pointer and springs back on leave — the control tracking the cursor before it is pressed",
    tags: ['liquid','hover','pointer','button','ink','blob','spring'],
    box: {
      width: 240, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='tl-lh' style='display:inline-flex;align-items:center;justify-content:center;padding:9px 18px;border-radius:9px;" +
            "background:#d97757;color:#141413;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;" +
            "font-weight:600;cursor:pointer'>Get started</span>"
    },
    options: { strength: 0.34, size: 1.5, spring: 320, follow: 120 },
    mount: ".tl-lh"
  },

  {
    name: "Glow Follow",
    style: "glowfollow",
    motion: "micro",
    note: "A radial light that lives under the pointer and fades when it leaves — two custom properties and one gradient, so nothing runs per frame",
    tags: ['glow','spotlight','pointer','light','card','radial'],
    box: {
      width: 250, height: 120, borderRadius: 9, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;padding:0",
      html: "<span style='position:relative;z-index:1;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);" +
            "font-size:11.5px;color:#b0aea5'>Move the pointer across</span>"
    },
    options: { color: "rgba(217,119,87,.22)", size: 170, fade: 220 }
  },

  {
    name: "Cursor Trail",
    style: "cursortrail",
    motion: "functional",
    note: "A short trail of tiles that lags behind the pointer and dims from head to tail — one rAF per frame of movement, transforms only",
    tags: ['trail','cursor','pointer','tiles','follow','decoration'],
    box: {
      width: 250, height: 130, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#b0aea5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span style='font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11px'>Drag around this box</span>"
    },
    options: { count: 8, spread: 26, size: 10, followMs: 260 }
  },

  {
    name: "Elastic Panels",
    style: "elasticstack",
    motion: "state",
    note: "The panel under the pointer grows and its neighbours yield, so the row keeps its width while the focus moves — arrows walk it too",
    tags: ['elastic','panels','expand','row','flex','hover','stack'],
    box: { width: 270, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:10px" },
    options: {
      grow: 2.4,
      value: 0,
      items: [
        { title: "Design", text: "Tokens and motion." },
        { title: "Build", text: "Zero dependencies." },
        { title: "Ship", text: "One import." }
      ]
    }
  },

  {
    name: "Cell Glide",
    style: "cellglide",
    motion: "state",
    note: "One highlight glides behind whichever grid cell you point at — measured from the cell's own box, because a grid needs both axes",
    tags: ['grid','highlight','glide','cells','hover','indicator'],
    box: { width: 250, height: 136, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:8px" },
    options: {
      columns: 3,
      value: 0,
      cells: [{ title: "Orbit" }, { title: "Dot" }, { title: "Pulse" },
              { title: "Chase" }, { title: "Ripple" }, { title: "Typing" }]
    }
  },
'''

p = "animations/components.js"
s = read(p)
i = s.rindex("\n);")
s = s[:i] + "\n" + CARDS.strip("\n").rstrip() + s[i:]
write(p, s)

ROWS = u"""| `src/styles/liquidhover-loader.js` | `LiquidHoverLoader` | an ink body inside a button that leans toward the pointer |
| `src/styles/glowfollow-loader.js` | `GlowFollowLoader` | a radial light that lives where the pointer is |
| `src/styles/cursortrail-loader.js` | `CursorTrailLoader` | a tile trail lagging behind the pointer |
| `src/styles/elasticstack-loader.js` | `ElasticStackLoader` | panels that trade width with the one under the pointer |
| `src/styles/cellglide-loader.js` | `CellGlideLoader` | one highlight gliding behind the hovered grid cell |
"""
p = 'README.md'
s = read(p)
anchor = "| `src/styles/emptystate-loader.js` | `EmptyStateLoader` |"
i = s.index(anchor)
j = s.index("\n", i) + 1
write(p, s[:j] + ROWS + s[j:])

TYPES = u"""
export const LiquidHoverLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    blob: HTMLElement; isTracking(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    blob: HTMLElement; isTracking(): boolean;
  };
};
export const GlowFollowLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { lit(): boolean };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { lit(): boolean };
};
export const CursorTrailLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    nodes: HTMLElement[]; start(): void; stop(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    nodes: HTMLElement[]; start(): void; stop(): void;
  };
};
export const ElasticStackLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    panels: HTMLElement[]; set(i: number): void; value(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    panels: HTMLElement[]; set(i: number): void; value(): number;
  };
};
export const CellGlideLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    cells: HTMLElement[]; set(i: number): void; refresh(): void; value(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    cells: HTMLElement[]; set(i: number): void; refresh(): void; value(): number;
  };
};
"""
p = 'src/index.d.ts'
s = read(p)
write(p, s.rstrip("\n") + "\n" + TYPES.lstrip("\n"))

SEC = u"""## LiquidHoverLoader — `src/styles/liquid-hover-loader.js`

An ink body inside the button that leans toward the pointer and springs back when
it leaves. `RippleButtonLoader` answers a *press*; this is the control tracking
the cursor *before* it is pressed.

| Option | Default | Meaning |
|---|---|---|
| `strength` | `0.34` | how far the blob follows, as a fraction of the distance from the centre |
| `size` | `1.5` | blob diameter as a multiple of the button's height |
| `spring` | `320` | ms for the return |
| `follow` | `120` | ms smoothing while tracking |
| `color` | `null` | the ink colour |

Controller: `isTracking()`, `blob`, `isRunning()` (false \u2014 it is CSS
transitions driven by pointer events), `destroy()`. Reduced motion removes the
blob entirely rather than freezing it mid-button.

## GlowFollowLoader — `src/styles/glow-follow-loader.js`

A radial light that lives where the pointer is. Two custom properties and one
`radial-gradient`, so tracking costs no per-frame work at all \u2014 this is the
cheapest way to make a card feel lit.

| Option | Default | Meaning |
|---|---|---|
| `color` | warm at 20% | the light's colour |
| `size` | `180` | px diameter |
| `fade` | `220` | ms to appear and leave |

Controller: `lit()`, `isRunning()` (false), `destroy()`. Content is lifted above
the light with a z-index rule, so the gradient never covers text.

## CursorTrailLoader — `src/styles/cursor-trail-loader.js`

A short trail of tiles behind the pointer, dimming from head to tail. Decoration
by nature, so it is written as decoration: capped node count, one rAF per frame of
movement, transforms only, and it stops the moment the pointer leaves.

| Option | Default | Meaning |
|---|---|---|
| `count` | `8` | tiles (1\u201320) |
| `spread` | `26` | px gap between tiles |
| `size` | `10` | px, head tile |
| `followMs` | `260` | how lazily the tail catches up |
| `color` | accent | tile colour |

Controller: `start()`, `stop()`, `nodes`, `isRunning()` (true only while a frame
is queued), `destroy()`. Reduced motion builds no nodes.

## ElasticStackLoader — `src/styles/elastic-stack-loader.js`

A row of panels where the one under the pointer grows and its neighbours yield,
so the row keeps its width while the focus moves. `DockLoader` magnifies icons;
this trades *width* between panels.

| Option | Default | Meaning |
|---|---|---|
| `items` | the children | `[{ title, text }]` to build |
| `grow` | `2.4` | how many times wider the active panel is |
| `value` | `0` | resting active index |
| `durationMs` | `420` | the trade |

Controller: `set(i)`, `value()`, `panels`, `isRunning()` (false), `destroy()`.
Hover, focus and click all set the active panel, and Left/Right arrows walk it,
so the pattern is not pointer-only.

## CellGlideLoader — `src/styles/cell-glide-loader.js`

One highlight that glides behind whichever cell you point at, in two dimensions.
`SegmentLoader` and `TabBarLoader` do this along one axis; a grid needs both,
which is why it is a sibling style rather than an option on either.

| Option | Default | Meaning |
|---|---|---|
| `columns` | `3` | grid columns |
| `cells` | `[]` | `[{ title }]`, or adopt existing children |
| `value` | `0` | resting cell index |
| `durationMs` | `260` | the glide |

Controller: `set(i)`, `value()`, `refresh()` (after a resize), `cells`,
`isRunning()` (false), `destroy()`. The highlight's width **and** height are
measured from the target cell \u2014 an index alone cannot know the gaps \u2014 and
arrow keys move by one cell or one row.
"""
p = 'docs/STYLES-UI.md'
s = read(p)
write(p, s.rstrip("\n") + "\n" + SEC)
print("wave 5 cards + rows + types + docs done")
