import io
def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

CARD = r'''
  {
    name: "List Flip",
    style: "flipmove",
    motion: "functional",
    note: "Insert, remove or reorder and every survivor travels from where it was to where it is — the FLIP technique, measured twice and animated once",
    tags: ['flip','list','insert','remove','reorder','layout','transition'],
    box: {
      width: 250, height: 140, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:10px;display:flex;flex-direction:column;gap:5px",
      html: "<span class='tl-fm-row' style='padding:6px 9px;border-radius:6px;background:#2c2a25;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Draft the outline</span>" +
            "<span class='tl-fm-row' style='padding:6px 9px;border-radius:6px;background:#2c2a25;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Collect feedback</span>" +
            "<span class='tl-fm-row' style='padding:6px 9px;border-radius:6px;background:#2c2a25;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Ship it</span>"
    },
    options: { durationMs: 280, enterMs: 200, staggerMs: 0 }
  },
'''
p = "animations/components.js"
s = read(p)
i = s.rindex("\n);")
write(p, s[:i] + "\n" + CARD.strip("\n").rstrip() + s[i:])

ROWS = u"""| `src/styles/flipmove-loader.js` | `FlipMoveLoader` | FLIP animation for any list: insert, remove and reorder |
"""
p = 'README.md'
s = read(p)
anchor = "| `src/styles/cellglide-loader.js` | `CellGlideLoader` |"
i = s.index(anchor)
j = s.index("\n", i) + 1
write(p, s[:j] + ROWS + s[j:])

TYPES = u"""
export const FlipMoveLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    takeSnapshot(): void; play(): void; mutate(fn: () => void): void; observe(on?: boolean): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    takeSnapshot(): void; play(): void; mutate(fn: () => void): void; observe(on?: boolean): void;
  };
};
"""
p = 'src/index.d.ts'
s = read(p)
write(p, s.rstrip("\n") + "\n" + TYPES.lstrip("\n"))

SEC = u"""## FlipMoveLoader — `src/styles/flip-move-loader.js`

Any list, animated on **insert, remove and reorder**, using FLIP: record every
child's box, let the DOM change, measure again, then run each survivor from where
it was to where it is. It knows nothing about what the list contains.

`SortableLoader` animates *dragging* a row; `RevealLoader` animates a list
*arriving*. Neither animates the list *changing* \u2014 which is the transition a
todo list, a filter result or a toast queue actually needs.

| Option | Default | Meaning |
|---|---|---|
| `durationMs` | `280` | the move |
| `enterMs` | `200` | a new child's fade-in |
| `staggerMs` | `0` | delay per child, in document order |
| `easing` | a springy cubic-bezier | the travel |
| `observe` | `true` | watch the child list with a `MutationObserver` |

Controller: `takeSnapshot()`, `play()`, `mutate(fn)` (snapshot, run your change,
play on the next frame \u2014 the one call most callers want), `observe(on)`,
`isRunning()` (true only while a move is in flight), `destroy()`.

Two measurements, then transforms only: after the first frame the list costs a
layout per animation but no reflow per child. Reduced motion skips the move
entirely rather than narrowing it.
"""
p = 'docs/STYLES-UI.md'
s = read(p)
write(p, s.rstrip("\n") + "\n" + SEC)
print("flipmove card + row + types + docs done")
