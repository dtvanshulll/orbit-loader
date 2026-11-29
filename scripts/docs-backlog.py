import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

SEC = u"""## CharFlipLoader — `src/styles/char-flip-loader.js`

Each letter turns on its own axis, one after another, so a word arrives like a
split-flap board. `TextRotateLoader` slides a whole word, `ShuffleLoader`
scrambles glyphs, this one turns individual characters in space.

| Option | Default | Meaning |
|---|---|---|
| `text` | the element's text | what to flip |
| `durationMs` | `420` | one glyph's turn |
| `staggerMs` | `45` | delay between glyphs |
| `intervalMs` | `0` | repeat every n ms; `0` plays once |
| `axis` | `'x'` | `'x'` \\| `'y'` |

Controller: `play()`, `stop()`, `setText(t)`, `glyphs`, `isRunning()`,
`destroy()`. Glyphs are `aria-hidden` and the word is announced once on the
container.

## WordMorphLoader — `src/styles/word-morph-loader.js`

One word blurs out while the next blurs in, in the same slot — the third way to
change a word, after sliding and scrambling. Two layers share one grid cell, so
the slot is exactly as wide as the widest word.

| Option | Default | Meaning |
|---|---|---|
| `words` | `['MOTION']` | the cycle |
| `intervalMs` | `2200` | time on each word |
| `durationMs` | `520` | the crossfade |
| `blur` | `8` | px of defocus each way |

Controller: `next()`, `start()`, `stop()`, `index()`, `isRunning()`, `destroy()`.

## LetterStaggerLoader — `src/styles/letter-stagger-loader.js`

A line that assembles glyph by glyph, each rising with a small overshoot.
`RevealLoader` staggers elements; this staggers the letters *inside* one line.

| Option | Default | Meaning |
|---|---|---|
| `text` | the element's text | the line |
| `staggerMs` | `28` | delay per unit |
| `durationMs` | `460` | one unit's rise |
| `rise` | `12` | px |
| `byWord` | `false` | stagger words instead of letters |

Controller: `play()`, `units`, `isRunning()`, `destroy()`.

## CoverflowLoader — `src/styles/cover-flow-loader.js`

A 3D carousel: the centre card faces you and its neighbours turn away into the
depth. Three geometries behind one style — `perspective` (the classic cover
flow), `cylinder` (a ring you spin) and `diagonal` (a staircase that recedes).
`CarouselLoader` is a flat drag shelf; this is the depth version.

| Option | Default | Meaning |
|---|---|---|
| `items` | the children | `[{ label, image, alt }]` |
| `shape` | `'perspective'` | `'perspective'` \\| `'cylinder'` \\| `'diagonal'` |
| `value` | `0` | active index |
| `gap` | `46` | px between item centres |
| `depth` | `120` | px pushed back per step |
| `maxTurn` | `52` | degrees per step |
| `durationMs` | `380` | the travel |

Controller: `set(i)`, `next()`, `prev()`, `value()`, `refresh()`, `items`,
`isRunning()` (false — the travel is a CSS transition), `destroy()`. Drag, arrow
keys, Home and End all move it, and off-centre items are `aria-hidden`.

## KineticTextLoader — `src/styles/kinetic-text-loader.js`

A loader made of type: the letters bob out of step with a slight skew, so the
wait reads as a rhythm rather than a spinner. The other loader family here is
geometric; this one uses words the product already speaks.

| Option | Default | Meaning |
|---|---|---|
| `text` | `'Loading'` | what it says |
| `durationMs` | `900` | one letter's cycle |
| `staggerMs` | `90` | offset between letters |
| `lift` | `6` | px |
| `skew` | `8` | degrees |

Controller: `start()`, `stop()`, `letters`, `isRunning()`, `destroy()`. The
container is `role="status"`, so the label is announced rather than the motion.

## PixelDissolveLoader — `src/styles/pixel-dissolve-loader.js`

Content behind a field of cells that dissolve in rings **from the point you
press**, so the reveal has a cause rather than a timer.

| Option | Default | Meaning |
|---|---|---|
| `cols` / `rows` | `10` / `6` | the cell grid |
| `cellMs` | `520` | one cell's fade |
| `ringMs` | `60` | delay added per ring from the origin |
| `autoReveal` | `false` | reveal from the centre on creation |

Controller: `reveal()`, `revealAt(x, y)`, `reset()`, `revealed()`, `cells`,
`isRunning()`, `destroy()`. The delay is proportional to ring distance, not cell
index — that is what makes the wave radial.

## CursorCardLoader — `src/styles/cursor-card-loader.js`

An inline link that raises a preview card following the cursor. The card is
`position: fixed` and moved by transform, and it flips to the other side of the
pointer near a viewport edge — a preview that runs off-screen is worse than none.

| Option | Default | Meaning |
|---|---|---|
| `html` | `''` | the card's content |
| `offset` | `14` | px from the pointer |
| `clamp` | `8` | px kept inside the viewport |
| `delay` | `120` | ms before it shows |

Controller: `show()`, `hide()`, `isVisible()`, `card`, `isRunning()` (false),
`destroy()`. Focus shows it too, so the preview is not pointer-only.

## HoverPreviewLoader — `src/styles/hover-preview-loader.js`

A row list where pointing at a row reveals that row's image in a panel beside the
list. One measured panel that swaps, not ten that appear.

| Option | Default | Meaning |
|---|---|---|
| `items` | `[]` | `[{ label, image, alt }]` |
| `side` | `'right'` | `'right'` \\| `'left'` |
| `value` | `0` | starting row |

Controller: `set(i)`, `value()`, `rows`, `panel`, `img`, `isRunning()` (false),
`destroy()`. Rows are focusable, so the keyboard reaches every preview.

## SharedTooltipLoader — `src/styles/shared-tooltip-loader.js`

One tooltip that slides between the avatars in a stack as you move across them,
measured to whoever is under the pointer. Ten avatars, one label, one box.

| Option | Default | Meaning |
|---|---|---|
| `items` | `[]` | `[{ label, initials }]` |
| `size` | `24` | px |

Controller: `show(i)`, `hide()`, `avatars`, `tip`, `isRunning()` (false),
`destroy()`. Each avatar carries its own `aria-label`, so the shared tip is
visual only and never the sole source of a name.

## DeckFanLoader — `src/styles/deck-fan-loader.js`

A trigger that fans a deck of cards out above it and takes them back on the next
press. `SpeedDialLoader` and `FabLoader` fan *buttons*; this fans *cards* on a
shared origin, each turned by its own angle.

| Option | Default | Meaning |
|---|---|---|
| `cards` | three samples | `[{ label, image }]` |
| `spread` | `12` | degrees between cards |
| `durationMs` | `320` | the fan |
| `label` | `'Open'` | the trigger |

Controller: `open()`, `close()`, `toggle()`, `isOpen()`, `cards`, `trigger`,
`isRunning()` (false), `destroy()`.

## AuroraLoader — `src/styles/aurora-loader.js`

Two or three soft colour fields drifting behind content — the first of the
**scene** styles: decorative by contract (`aria-hidden`, `pointer-events: none`,
contained), CSS-only, no canvas and no per-frame JavaScript.

| Option | Default | Meaning |
|---|---|---|
| `colors` | warm + cool | one to three colours |
| `durationMs` | `18000` | one drift cycle |
| `blur` | `44` | px |
| `opacity` | `0.5` | overall strength |

Controller: `blobs`, `isStill()`, `isRunning()` (true only while the element is
in the document and motion is allowed), `destroy()`. Reduced motion keeps the
colour and drops the drift.

## RaysLoader — `src/styles/rays-loader.js`

Light rays fanning from a horizon: **one** repeating conic gradient, slowly
rotating, masked with a radial fade. The cheapest scene there is.

| Option | Default | Meaning |
|---|---|---|
| `count` | `14` | rays in the cone |
| `durationMs` | `24000` | one rotation |
| `hue` | `18` | hue of the rake |
| `origin` | `'top'` | `'top'` \\| `'bottom'` |
| `opacity` | `0.34` | strength |

Controller: `isRunning()`, `destroy()`.

## LightLinesLoader — `src/styles/light-lines-loader.js`

Hairlines falling past at uneven speeds and heights. The unevenness is the
design: a periodic field reads as a pattern, an irregular one reads as light.

| Option | Default | Meaning |
|---|---|---|
| `count` | `7` | lines |
| `durationMs` | `7000` | base fall time (each line varies) |
| `color` | accent | line colour |
| `opacity` | `0.4` | strength |

Controller: `lines`, `isRunning()`, `destroy()`.

## WaveGridLoader — `src/styles/wave-grid-loader.js`

A hairline grid with a wave travelling through it: one repeating background for
the grid, one element for the wave.

| Option | Default | Meaning |
|---|---|---|
| `size` | `26` | px cell |
| `durationMs` | `6000` | one crossing |
| `lines` | `true` | draw the grid behind the wave |

Controller: `wave`, `isRunning()`, `destroy()`.

## GridPlaneLoader — `src/styles/grid-plane-loader.js`

The perspective floor: a grid on a plane that recedes to a horizon and creeps
toward the viewer. It gives a hero a *ground* rather than a background.

| Option | Default | Meaning |
|---|---|---|
| `size` | `34` | px cell at the horizon |
| `durationMs` | `3600` | one cell of travel |
| `tilt` | `62` | degrees of recline |
| `fade` | `55` | % where the far edge fades out |

Controller: `plane`, `isRunning()`, `destroy()`. The travel is a
`background-position` animation on one rotated plane.

## GooeyMorphLoader — `src/styles/gooey-morph-loader.js`

A round search button that unwinds into a field and folds back on Escape — the
*shape* changes, not just the width. `SearchLoader` widens a field that already
looks like a field.

| Option | Default | Meaning |
|---|---|---|
| `placeholder` | `'Search…'` | hint |
| `durationMs` | `460` | the morph |
| `width` | `200` | open width, px |
| `onSubmit` | `null` | called with the query |

Controller: `open()`, `close()`, `isOpen()`, `query()`, `input`, `button`,
`isRunning()` (false), `destroy()`. The field is out of the tab order while the
control is collapsed, and Escape returns focus to the button.

## CornerBracketsLoader — `src/styles/corner-brackets-loader.js`

Four corner brackets that grow from a dot when the pointer arrives and retract
when it leaves — the cheapest way to say "this panel is the target" without a
border or a glow.

| Option | Default | Meaning |
|---|---|---|
| `length` | `14` | px arm |
| `thickness` | `1.5` | px |
| `dots` | `true` | a dot at each corner's end |

Controller: `corners`, `isRunning()` (false), `destroy()`. `:focus-within`
shows the same state, so the affordance is not hover-only.

## ScattersettleLoader — `src/styles/scattersettle-loader.js`

Photos arrive scattered, rotated and offset, and settle into a grid as the section
comes into view. The scattered state is the **initial** state, so nothing jumps
before it plays, and the scatter is seeded from the index — the same card is out
of place the same way on every load.

| Option | Default | Meaning |
|---|---|---|
| `rot` | `8` | max degrees |
| `offset` | `26` | max px |
| `durationMs` | `620` | the settle |
| `staggerMs` | `70` | delay per item |
| `threshold` | `0.25` | visibility before it settles |

Controller: `settle()`, `reset()`, `settled()`, `items`, `isRunning()`,
`destroy()`. One `IntersectionObserver`, disconnected once it has fired.

## StackCardsLoader — `src/styles/stack-cards-loader.js`

Cards that pin as you scroll, while the ones behind shrink and dim and the next
slides over them — a deck being dealt.

| Option | Default | Meaning |
|---|---|---|
| `sticky` | `24` | px from the top where a card pins |
| `scaleStep` | `0.04` | shrink per card behind |
| `fadeStep` | `0.12` | dim per card behind |
| `target` | `window` | the scroller |

Controller: `measure()`, `cards`, `isRunning()` (true only while a scroll check
is queued), `destroy()`. One rAF per frame of scrolling writes a single custom
property per card and the CSS does the arithmetic. JS is used rather than
`animation-timeline: scroll()` because that is not in every supported browser,
and this version cannot break a layout — reduced motion makes the cards static.
"""
p = 'docs/STYLES-UI.md'
s = read(p)
write(p, s.rstrip("\n") + "\n" + SEC)
print("backlog docs done")
