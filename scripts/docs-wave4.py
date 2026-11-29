import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

# the card name, not the style, has to be unique
p = 'animations/components.js'
s = read(p)
s = s.replace('    name: "Empty State",\n    style: "emptystate",',
              '    name: "Nothing Yet",\n    style: "emptystate",', 1)
write(p, s)

SEC = u"""## DropzoneLoader — `src/styles/drop-zone-loader.js`

A file drop target: dragging over it lights the edge, dropping hands over the
files, pressing it opens the picker, and Enter opens it too — a `div` is not a
button until you give it a role and a keyboard route.

| Option | Default | Meaning |
|---|---|---|
| `accept` | `''` | the input's filter |
| `multiple` | `true` | more than one file |
| `hint` | `'Drop files here or click to browse'` | the visible line |
| `onFiles` | `null` | called with the `FileList` |

Controller: `isOver()`, `reset()`, `input`, `isRunning()` (false), `destroy()`.
Drag depth is counted, so dragging over a child does not flicker the highlight.

## AttachmentLoader — `src/styles/attachment-loader.js`

The file chip: icon, name, size, a progress track while it uploads, a dismiss.
The moment a file is chosen is the moment a user needs to see it going somewhere.

| Option | Default | Meaning |
|---|---|---|
| `name` | `'file'` | the file name |
| `size` | `''` | a human size |
| `progress` | `-1` | 0–100, or −1 for no track |
| `onRemove` | `null` | called after dismissal |

Controller: `progress(next?)` (sets and returns), `name()`, `isRunning()`
(false), `destroy()`. The track is a scaled bar, so no layout shifts.

## PopoverLoader — `src/styles/popover-loader.js`

An anchored panel with an arrow that **takes** focus when it opens, and gives it
back on Escape. `ToggletipLoader` is for a glance; this is for a form or a small
menu.

| Option | Default | Meaning |
|---|---|---|
| `content` | `''` | the panel's HTML |
| `label` | `null` | accessible name for the panel |
| `placement` | `'bottom'` | `'bottom'` \\| `'top'` |
| `onOpen` | `null` | called when it opens |

Controller: `open()`, `close()`, `toggle()`, `isOpen()`, `panel`, `isRunning()`
(false), `destroy()`. A pointer-down outside closes it; `aria-expanded` tracks it.

## CreditCardLoader — `src/styles/credit-card-loader.js`

A payment card that turns over when the security code has focus and turns back
when it does not. It is a visual aid over a normal form — the form stays the
source of truth.

| Option | Default | Meaning |
|---|---|---|
| `number` / `name` / `expiry` / `brand` | masked defaults | the printed faces |
| `durationMs` | `520` | the turn |

Controller: `flip()`, `set(flipped)`, `flipped()`, `isRunning()`, `destroy()`.
Reduced motion swaps the faces instantly.

## CookieBarLoader — `src/styles/cookie-bar-loader.js`

The consent bar: it rises once and reports the decision. Accept and decline are
the same size and weight, because a bar that makes "no" harder than "yes" is not
a choice.

| Option | Default | Meaning |
|---|---|---|
| `text` | a short notice | the copy |
| `acceptLabel` / `declineLabel` | `Accept` / `Decline` | the buttons |
| `onChoose` | `null` | called with `'accept'` \\| `'decline'` |
| `autoShow` | `true` | rise on creation |

Controller: `show()`, `hide()`, `isVisible()`, `isRunning()` (false), `destroy()`.
The bar is a `role="region"` labelled "Cookie consent".

## ShareBarLoader — `src/styles/share-bar-loader.js`

A share button that fans its destinations out beside it. The targets are out of
the tab order while closed and real links while open, so sharing is not a
pointer-only gesture.

| Option | Default | Meaning |
|---|---|---|
| `targets` | `[]` | `[{ label, icon, href }]` |
| `label` | `'Share'` | the trigger |
| `open` | `false` | start expanded |

Controller: `open()`, `close()`, `toggle()`, `isOpen()`, `items`, `isRunning()`
(false), `destroy()`. The fan is staggered 45 ms per target.

## BlurUpLoader — `src/styles/blur-up-loader.js`

An image that arrives softly: the box is reserved at the right ratio first, so
nothing below it moves when the real source lands.

| Option | Default | Meaning |
|---|---|---|
| `src` | required | the real image |
| `width` / `height` | `280` / `140` | the reserved ratio |
| `alt` | `''` | alternative text (also the accessible name) |
| `durationMs` | `700` | the fade |

Controller: `setSrc(src, alt)`, `loaded()`, `img`, `isRunning()` (false),
`destroy()`. The placeholder's sweep stops the moment the image arrives.

## RippleButtonLoader — `src/styles/ripple-button-loader.js`

The material press: a wave that leaves the exact point you pressed, once. It
rides on a real button, so the click, the focus ring and the keyboard keep
working.

| Option | Default | Meaning |
|---|---|---|
| `color` | `null` | the ripple colour |
| `durationMs` | `520` | one wave |
| `keyboard` | `true` | ripple from the centre on Enter/Space |

Controller: `ripple(x, y)`, `isRunning()` (true while a wave is playing),
`destroy()`. The wave is clipped to the button's own radius.

## TextMaskLoader — `src/styles/text-mask-loader.js`

A heading uncovered by a mask travelling across it: the words are already
there, the wipe reveals them once. `TypewriterLoader` is text being written;
`RevealLoader` is items arriving.

| Option | Default | Meaning |
|---|---|---|
| `durationMs` | `620` | the wipe |
| `delayMs` | `0` | before it starts |
| `direction` | `'left'` | `'left'` \\| `'right'` \\| `'up'` |
| `autoStart` | `true` | play on creation |

Controller: `play()`, `reset()`, `isRunning()`, `destroy()`.

## MaskInputLoader — `src/styles/mask-input-loader.js`

A field that formats as you type and **puts the caret back where it belongs**,
which is the part naive masks get wrong. The raw digits are the value that gets
submitted.

| Option | Default | Meaning |
|---|---|---|
| `pattern` | `'(###) ###-####'` | `#` is a digit slot |
| `label` | `'Phone'` | accessible name |
| `onChange` | `null` | called with the raw value |

Controller: `value()` (raw), `formatted()`, `set(raw)`, `input`, `isRunning()`
(false), `destroy()`. Works on an `<input>` or a container.

## SwatchLoader — `src/styles/swatch-loader.js`

Colour chips as a radiogroup: one selected, a ring drawn around it, names for a
screen reader, arrows to move.

| Option | Default | Meaning |
|---|---|---|
| `colors` | five samples | hex strings or `{ value, name }` |
| `value` | `0` | selected index |
| `size` | `22` | px |
| `onChange` | `null` | called with `(value, index)` |

Controller: `select(i)`, `value()`, `index()`, `buttons`, `isRunning()` (false),
`destroy()`.

## ProgressPillsLoader — `src/styles/progress-pills-loader.js`

"3 of 5 done" as segments with the connectors implied between them — a wizard's
status rather than a bar, because the sequence is the point.

| Option | Default | Meaning |
|---|---|---|
| `steps` | `4` | 1–12 |
| `done` | `0` | how many are complete |
| `label` | `'Progress'` | accessible name |
| `durationMs` | `320` | the fill of each new segment |

Controller: `set(done)`, `done()`, `total()`, `pills`, `isRunning()` (false),
`destroy()`. `role="progressbar"` with `aria-valuetext` reading "3 of 5
complete".

## ScrollShadowLoader — `src/styles/scroll-shadow-loader.js`

The two soft edges that tell you a list continues both ways — and are **absent**
when it does not, which is the difference between a signal and a lie.

| Option | Default | Meaning |
|---|---|---|
| `target` | the element | the scroller |
| `size` | `14` | px of fade |

Controller: `refresh()`, `isRunning()` (true only while a scroll check is
queued), `destroy()`. Measured from `scrollTop`, `clientHeight` and
`scrollHeight`, not from an assumption.

## StickyHeaderLoader — `src/styles/sticky-header-loader.js`

A header that compacts once you scroll: shorter, with a shadow and a smaller
title. The threshold is crossed once per direction, so it never flutters.

| Option | Default | Meaning |
|---|---|---|
| `after` | `40` | px before it compacts |
| `target` | `window` | the scroller |

Controller: `refresh()`, `compact()`, `isRunning()` (true only while a scroll
check is queued), `destroy()`. One passive listener and one rAF per burst.

## EmptyStateLoader — `src/styles/empty-state-loader.js`

The screen before there is anything on it: a **drawn** outline of the thing that
will be here, one line about it, and one action.

| Option | Default | Meaning |
|---|---|---|
| `icon` | a folder path | an SVG `d` |
| `title` | `'Nothing here yet'` | the headline |
| `text` | `''` | one supporting line |
| `action` | `'Create one'` | the button |
| `onAction` | `null` | called on press |

Controller: `play()`, `isRunning()`, `destroy()`. The icon draws itself once,
which is the only motion an empty screen needs.
"""
p = 'docs/STYLES-UI.md'
s = read(p)
write(p, s.rstrip("\n") + "\n" + SEC)
print("wave 4 docs done")
