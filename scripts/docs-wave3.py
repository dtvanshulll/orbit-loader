import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

SEC = u"""## TabBarLoader — `src/styles/tab-bar-loader.js`

The mobile bottom bar: a few destinations as icons over labels, one ink bar
measured from the active button. It is a navigation, so it is a `tablist` to a
screen reader and plain buttons to a thumb.

| Option | Default | Meaning |
|---|---|---|
| `items` | sample three | `[{ label, icon }]` or strings |
| `value` | `0` | active index |
| `label` | `'Sections'` | accessible name |
| `onChange` | `null` | called with `(index, label)` |
| `durationMs` | `280` | the ink bar's travel |

Controller: `select(i)`, `value()`, `label()`, `refresh()` (after a resize),
`buttons`, `isRunning()` (false), `destroy()`. Arrow, Home and End keys move the
selection.

## MenuBarLoader — `src/styles/menu-bar-loader.js`

A desktop app menubar. One menu open at a time, arrows walk the bar, Down opens,
Escape closes, and a pointer-down anywhere else dismisses. Each popup hangs under
its own button with no guessed coordinates.

| Option | Default | Meaning |
|---|---|---|
| `menus` | one menu | `[{ label, items: [{ label, shortcut, onSelect }] }]` |
| `label` | `'Menu bar'` | accessible name |

Controller: `open(i)`, `close()`, `isOpen()`, `openIndex()`, `buttons`,
`isRunning()` (false), `destroy()`. `role="menubar"` with `menuitem` buttons and
`aria-expanded` on the owner.

## ActionListLoader — `src/styles/action-list-loader.js`

A list of selectable rows with a mark on the left. Click selects one;
Cmd/Ctrl-click or Space adds to the set when `multiple: true`; arrows walk the
rows. This is the primitive under "recent files" and "notifications" screens.

| Option | Default | Meaning |
|---|---|---|
| `items` | `[]` | strings or `{ label, meta }` |
| `multiple` | `false` | allow several |
| `selected` | `[]` | starting indices |
| `onChange` | `null` | called with the selected indices |

Controller: `toggle(i, additive)`, `selected()`, `clear()`, `rows`,
`isRunning()` (false), `destroy()`. `role="listbox"` with `option` rows and
`aria-selected`.

## ActionBarLoader — `src/styles/action-bar-loader.js`

The bulk-action bar: `hidden` while nothing is selected, it rises into place with
the count when something is. The other half of any selectable list.

| Option | Default | Meaning |
|---|---|---|
| `items` | `[]` | `[{ label, tone, onSelect }]` |
| `countLabel` | `'{n} selected'` | the count line |

Controller: `show(n)`, `hide()`, `isVisible()`, `isRunning()` (false),
`destroy()`. The count is in an `aria-live="polite"` span, so the change is
announced once.

## ScrollTopLoader — `src/styles/scroll-top-loader.js`

A back-to-top control that does not exist until you have scrolled past
`after`. One passive listener, one rAF per burst of scroll events, and a clean
unlisten on destroy.

| Option | Default | Meaning |
|---|---|---|
| `target` | `window` | the scroller |
| `after` | `480` | px before it appears |
| `label` | `'Back to top'` | accessible name |
| `smooth` | `true` | ease the return |

Controller: `goUp()`, `visible()`, `isRunning()` (true only while a scroll check
is queued), `destroy()`. Hidden it is `tabindex="-1"` and `aria-hidden="true"`,
so it is not a mystery stop in the tab order.

## CoachmarkLoader — `src/styles/coach-mark-loader.js`

A tour step: a dimmed overlay with a **measured** hole over one element, plus a
bubble with title, text, count and Next/Back/Done. Escape ends the tour, ← and →
step through it.

| Option | Default | Meaning |
|---|---|---|
| `steps` | `[]` | `[{ target, title, text }]` |
| `padding` | `6` | px of light around the target |
| `nextLabel` / `backLabel` / `doneLabel` | `Next` / `Back` / `Done` | the buttons |
| `onDone` | `null` | called when the tour ends |

Controller: `show(i)`, `next()`, `back()`, `finish()`, `index()`, `isOpen()`,
`isRunning()` (false), `destroy()`. The hole is a `clip-path` polygon from the
target's rect — recomputed on resize, never guessed.

## BreadcrumbLoader — `src/styles/breadcrumb-loader.js`

The path to where you are. The separators are drawn rather than typed, and they
appear in order so the trail reads the way it is spoken. The last item carries
`aria-current="page"`.

| Option | Default | Meaning |
|---|---|---|
| `items` | `[]` | labels, last is the current page |
| `durationMs` | `320` | the arrival |
| `autoStart` | `true` | play on creation |

Controller: `items()`, `set(items)`, `play()`, `isRunning()`, `destroy()`.

## SortHeaderLoader — `src/styles/sort-header-loader.js`

A table header that cycles none → ascending → descending, with an arrow that
draws itself in the direction chosen. `aria-sort` carries the state.

| Option | Default | Meaning |
|---|---|---|
| `direction` | `'none'` | `'none'` \\| `'asc'` \\| `'desc'` |
| `label` | the text | column name |
| `onChange` | `null` | called with `(direction, label)` |

Controller: `direction()`, `set(d)`, `isRunning()`, `destroy()`.

## SortableLoader — `src/styles/sortable-loader.js`

A list you can reorder two ways: drag a row, or focus it and press
**Alt+Arrow**. Both write the same order, and every row announces its position,
so the keyboard path is not a second-class route.

| Option | Default | Meaning |
|---|---|---|
| `items` | `[]` | strings or `{ label }` |
| `label` | `'Order'` | accessible name |
| `onChange` | `null` | called with the ordered labels |

Controller: `move(from, to)`, `order()`, `rows`, `isDragging()`, `isRunning()`
(false), `destroy()`. Rows are `role="listitem"` with `aria-label` including the
position.

## SwipeLoader — `src/styles/swipe-loader.js`

A row dragged to reveal its action; past `threshold` of the row's width it
commits. The action is a real `<button>` under the content, so it is reachable
without the gesture — the swipe only shortens the route.

| Option | Default | Meaning |
|---|---|---|
| `actionLabel` | `'Delete'` | the revealed action |
| `threshold` | `0.45` | fraction that commits |
| `direction` | `'left'` | `'left'` \\| `'right'` |
| `onAction` | `null` | called when it commits |

Controller: `open()`, `close()`, `offset()`, `isOpen()`, `isRunning()` (false),
`destroy()`. Content has `touch-action: pan-y`, so vertical scrolling still works.

## TreeViewLoader — `src/styles/tree-view-loader.js`

A disclosure tree built from data: real `role="group"` containers, `aria-expanded`
on every parent, Right opens, Left closes, Up/Down walk the visible rows.

| Option | Default | Meaning |
|---|---|---|
| `nodes` | `[]` | `[{ label, children, open }]` |
| `label` | `'Tree'` | accessible name |
| `onSelect` | `null` | called with the chosen leaf's label |

Controller: `expandAll()`, `collapseAll()`, `items`, `isRunning()` (false),
`destroy()`. Arrow navigation walks only rows that are actually visible.

## ToastStackLoader — `src/styles/toast-stack-loader.js`

A bounded queue of toasts: newest last, and past `max` the **oldest** leaves
first. Every toast owns its timer and its timer bar, so dismissing one never
renumbers the rest.

| Option | Default | Meaning |
|---|---|---|
| `max` | `3` | visible at once |
| `durationMs` | `1000` | each toast's lifetime |

Controller: `push({ text, tone, sticky })` (returns an id), `dismiss(id)`,
`clear()`, `count()`, `ids()`, `isRunning()` (true while any timer is live),
`destroy()`. The container is `role="status" aria-live="polite"
aria-relevant="add remove"`, so additions and removals are both announced.
"""
p = 'docs/STYLES-UI.md'
s = read(p)
write(p, s.rstrip("\n") + "\n" + SEC)
print("wave 3 docs done")
