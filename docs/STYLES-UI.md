# TraceLoop — style reference: transitions & components

The one-shot transitions and component styles. The looping loaders
live in [STYLES.md](STYLES.md); the conventions there (color
inheritance, `autoStart`, reduced motion, controller basics) apply
here too.

## TabLoader — `src/styles/tab-loader.js`

The tab underline, as a one-shot primitive: `play(from, to)` crawls it
from one fraction of the rail to another, stretching mid-flight.
Container-based. `start()` runs a demo loop that switches tabs forever.

| option | default | meaning |
|---|---|---|
| `labels` | `null` | array of strings — renders a clickable label row above the rail and overrides `tabs` |
| `tabs` | `4` | how many tabs the demo loop cycles through |
| `segmentFraction` | `0.16` | the underline's length as a fraction of the rail |
| `durationMs` | `700` | one crawl between tabs |
| `restMs` | `1500` | the demo loop's pause on a tab |
| `stretch` | `1.5` | how much the segment stretches mid-crawl (1 = rigid slide) |
| `strokeWidth` | `3` | underline thickness, px |
| `color` | `null` | underline color |
| `d` | `null` | optional path `d` string — a curved tab rail |

Controller also exposes: `segment`, `play(from, to)`, `set(f)`.

## PageLoader — `src/styles/page-loader.js`

The top-of-page progress bar: `start()` trickles toward 90%,
`done()` sweeps to 100% and fades. Container-based; pins to the
container's top edge (made `position: relative` if static, restored
on `destroy()`). Five variants: `bar` (the trickle), plus the full-
page wipes `curtain`, `iris`, `slide` and `bars` — on the wipe
variants the demo loop runs cover/hold/reveal cycles and `done()` is
a no-op (the cycle owns the rhythm). The bar re-measures its real-
pixel viewBox on resize.

| option | default | meaning |
|---|---|---|
| `thickness` | `3` | bar thickness, px |
| `durationMs` | `3600` | how long the demo trickle runs before `done()` fires |
| `restMs` | `1400` | the demo loop's pause after done |
| `color` | `null` | bar color |
| `d` | `null` | optional path `d` — a curved top edge |

Controller also exposes: `bar`.

## ButtonLoader — `src/styles/button-loader.js`

The button's own border is the pending-progress track: `begin()`
crawls the perimeter, `success()` lights the whole border and fades,
`fail()` settles the border once in the danger color (the trace color
is restored after), `reset()` returns to idle. Three variants:
`trace` (border crawl), `fill` (a color layer sweeps in and drains),
`ripple` (a circle expands from the press point). Container-based;
pass the button element. The button is made `position: relative` if
static and restored on `destroy()` — the feedback SVG lives inside it.

| option | default | meaning |
|---|---|---|
| `variant` | `'trace'` | `'trace'`, `'fill'` or `'ripple'` |
| `radius` | `8` | corner radius, px — match the button's border-radius |
| `durationMs` | `1100` | one lap around the perimeter |
| `segmentFraction` | `0.22` | the crawler's length as a fraction of the perimeter |
| `strokeWidth` | `2` | trace thickness, px |
| `color` | `null` | trace color |
| `dangerColor` | `'#e5484d'` | the `fail()` feedback color |

Controller also exposes: `svg`, `segment`/`layer`, `begin()`,
`success()`, `fail()`, `reset()`, `isRunning()` (the demo loop OR a
pending `begin()`). Reduced motion: every call is a no-op.

## ToastLoader — `src/styles/toast-loader.js`

The toast's countdown: `begin(ms)` drains a bar along the bottom edge
over `ms` (wall-clock accurate at any refresh rate; hover pauses the
clock without losing position), then stops. `dismiss()` stops early,
leaving the bar where it is. Container-based; the container is made
`position: relative` if static and restored on `destroy()`.

| option | default | meaning |
|---|---|---|
| `variant` | `'edge'` | `'edge'` (bottom rail), `'bar'` (inset track) or `'ring'` (corner timer circle) |
| `thickness` | `3` | bar thickness, px |
| `ringSize` | `22` | the ring variant's corner circle size, px |
| `durationMs` | `3200` | the demo loop's countdown length |
| `restMs` | `1200` | the demo loop's pause between toasts |
| `color` | `null` | bar color |
| `d` | `null` | optional path `d` — a curved bottom edge |
| `pauseOnHover` | `true` | hover pauses the countdown |
| `onComplete` | `null` | fired once the countdown reaches zero (not on an early `dismiss()`); under reduced motion the bar paints drained and the callback still lands when the lifetime elapses |
| `onComplete` | `null` | fired once the countdown reaches zero (not on an early `dismiss()`); under reduced motion the bar paints drained and the callback still lands when the lifetime elapses |

Controller also exposes: `svg`, `bar`, `begin(ms)`, `dismiss()`,
`start()`, `stop()`, `destroy()`, `isRunning()`. `begin(0)` is floored
to one frame's worth so a zero lifetime can't NaN the bar.

## SwapLoader — `src/styles/swap-loader.js`

Two panels trading places: the leaving panel accelerates out (short,
fading) while the arriving one decelerates in from the far side. The
one-shot transition behind log-in/sign-up flips, tab bodies and wizard
steps. Container-based — the panels are the container's element
children, in swap order; give the container its final size.

`swapTo(i)` drives it for real UI; the demo loop cycles the panels.

| option | default | meaning |
|---|---|---|
| `axis` | `'x'` | `'x'` slides horizontally, `'y'` vertically |
| `exitMs` | `170` | the leaving panel's slide-and-fade — shorter than the entrance, exits accelerate |
| `durationMs` | `300` | the arriving panel's slide-and-fade |
| `restMs` | `2600` | the demo loop's pause on each panel |
| `distance` | `5` | slide distance, % of the container |
| `matchHeight` | `true` | grow/shrink the container to the arriving panel's natural height as the swap plays — a flip between different-height panels resizes instead of clipping. `false` keeps a fixed-size container |
| `triggers` | `null` | clickable in-panel links that swap on click: `[{ sel: ".signup-link", to: 1 }]`. A click pauses the demo loop for one rest, so the click never fights the cycle |
| `autoStart` | `true` | run the demo loop immediately |

Controller exposes: `el`, `panels`, `index()`, `swapTo(i)` (wraps
modulo the panel count), `next()`, `start()`, `stop()`, `destroy()`,
`isRunning()` (the demo loop, including its one-rest click pause).
The container is made `position: relative` if static and restored on
`destroy()`; an in-flight trade is canceled on `destroy()` so no panel
is left stuck invisible.

## RouteLoader — `src/styles/route-loader.js`

The route/page content transition: new content arrives while the old
content leaves, driven by your code. Where SwapLoader trades between
panels that already exist, RouteLoader owns the content lifecycle — it
mounts the page you hand it, animates the old one out, and unmounts
it — which is what a route change needs. Container-based; the arriving
page sits in normal flow (so it defines the container's height even
when pages differ) while the leaving page is pinned as an absolute
overlay. The container is made `position: relative` if static and gets
`overflow: hidden` — a page transition is a closed world; override the
overflow in your own CSS if popovers must escape mid-transition.

    var route = RouteLoader.wrap('.view', { variant: 'wipe' });
    route.to('<h2>Page two</h2>…');            // HTML string
    route.to(element);                          // or an element (adopted)
    route.to(1);                                // or an items index
    route.to(x, { direction: 'right' });        // reverse

Variants: `fade` (crossfade), `slide` (old exits toward `direction`,
new enters from the opposite side), `wipe` (a cover panel sweeps
across; the content swaps underneath at the moment of full cover, then
the panel keeps travelling and departs — the swap is chained to the
cover animation's own finish event, so it can never fire early or
late; `durationMs` is the time to cover, the full crossing is twice
that).

A second `to()` while one is in flight cancels the first cleanly: the
newer call always wins, never a torn half-state. `items` plus
`autoStart` runs a demo loop over HTML pages (an empty container starts
on `items[0]`).

| option | default | meaning |
|---|---|---|
| `variant` | `'fade'` | `'fade'`, `'slide'` or `'wipe'` |
| `direction` | `'left'` | which way the content travels: `'left'`, `'right'`, `'up'`, `'down'` — for slide, the old page exits this way; for wipe, the panel travels this way |
| `exitMs` | `170` | the leaving page's fade/slide — exits accelerate, entrances decelerate |
| `durationMs` | `300` | the arriving page's fade/slide; for wipe, the time to cover |
| `distance` | `8` | slide travel, % of the container |
| `wipeColor` | `null` | the cover panel's color; omit for `var(--tl-card)` |
| `items` | `null` | HTML strings for the demo loop; `to(i)` indexes this list |
| `restMs` | `2400` | the demo loop's pause on each page |
| `onDone` | `null` | callback after each transition lands, with the mounted page; per-call `opts.onDone` wins |
| `autoStart` | `true` | run the demo loop when `items` exist |

Controller also exposes: `to(content, opts)`, `next()`, `index()`
(last items index shown, `-1` for custom content), plus the shared
`start()` / `stop()` / `destroy()` / `isRunning()`. Reduced motion:
every `to()` is an instant content swap — the page still changes,
nothing moves.

## PathWipeLoader — `src/styles/pathwipe-loader.js`

The path-wipe reveal: content is unmasked (or masked) by a traveling
shaped edge — a wave, a zigzag, a diagonal, an arc, or your own path
profile — sweeping across the container as an SVG clip-path. Where
RouteLoader's wipe swaps CONTENT under a rectangular cover panel,
PathWipe reveals or conceals the content that is already there, and
the edge is an actual SVG path, not a straight rectangular edge.
Container-based (the container IS the stage); the container is made
`position: relative` if static.

Mechanism: an SVG `<clipPath>` (userSpaceOnUse) holds the closed
reveal region — the edge profile closed toward the reveal side — and
the container is clipped with `clip-path: url(#id)`. The region
travels as one WAAPI transform on the path inside the clipPath, so the
browser composites the wipe; there is no per-frame JS. An optional
`edgeColor` line draws the open edge profile in an overlay SVG running
the same transform, so the front reads as a drawn stroke.

    var pw = PathWipeLoader.wrap('.reveal', { shape: 'wave', edgeColor: '#d97757' });
    pw.reveal();                    // edge sweeps across, content appears
    pw.conceal();                   // edge sweeps back, content hides
    pw.reveal({ direction: 'down' }); // per-call override

`reveal()` snaps the clip fully closed before animating open — a
re-reveal replays the wipe from the start. `conceal()` animates from
the edge's current position (read from the in-flight animation's
computed transform), so concealing mid-reveal never snaps or flashes;
a direction change mid-flight snaps to the new region's open end
instead, because the old region's coordinates mean nothing to the new
one. `show()` / `hide()` are the instant paths (and the reduced-motion
path — checked once at creation: reveal/conceal become show/hide, the
content still appears/hides, nothing moves).

| option | default | meaning |
|---|---|---|
| `shape` | `'wave'` | `'diagonal'`, `'wave'`, `'zigzag'`, `'arc'` or `'custom'` |
| `d` | `null` | custom edge profile (`'custom'`, or an override of a built-in): drawn across the container on the travel cross-axis; the library closes it toward the reveal side |
| `direction` | `'right'` | edge travel: `'left'`, `'right'`, `'up'`, `'down'` — `'right'` reveals from the left edge rightward; per-call override |
| `durationMs` | `700` | one reveal or conceal |
| `amplitude` | `0.12` | edge excursion, fraction of the travel span |
| `detail` | `4` | hump/tooth count for wave/zigzag |
| `edgeColor` | `null` | visible edge line on the reveal front |
| `restMs` | `1600` | demo loop pause between reveal/conceal |
| `autoStart` | `true` | run the demo loop at creation |
| `onDone` | `null` | callback after each reveal or conceal lands, with `'reveal'` or `'conceal'`; per-call `opts.onDone` wins |

Controller also exposes: `reveal(opts)`, `conceal(opts)`, `show()`,
`hide()`, plus the shared `start()` / `stop()` / `destroy()` /
`isRunning()`. Per-call opts: `direction`, `durationMs`, `onDone`.

## ProgressLoader — `src/styles/progress-loader.js`

Determinate progress along any path: `setProgress(p)` fills the path
from its start to fraction `p`, with a glowing head dot at the
frontier; `done()` snap-fills the rest. Path-based like the core —
pass a path element, or a container plus `d`.

| option | default | meaning |
|---|---|---|
| `d` | required with a container | the track's path data |
| `viewBox` | `"0 0 100 100"` | the SVG's viewBox |
| `width` | `100%` | CSS width of the injected SVG |
| `strokeWidth` | `2` | track stroke width, px |
| `headRadius` | `3` | the frontier dot's radius, px |
| `color` | `null` | fill and head color |
| `guideOpacity` | `0.3` | the unfilled track's opacity |
| `variant` | `'bar'` | `'bar'` (continuous fill), `'ring'` (circular track), `'steps'` (fill quantizes to `steps` boundaries — each new segment pops the head; tick marks sit on the track), `'indeterminate'` (a chunk slides the track forever) |
| `steps` | `4` | segment count for the `'steps'` variant |

Controller also exposes: `el`, `svg`, `path`, `head`,
`setProgress(p)`, `done()`, `start()`, `stop()`, `destroy()`,
`isRunning()`. `setProgress` routes by variant: `'steps'` quantizes to
the nearest boundary, `'indeterminate'` stops the loop first,
everything else eases a continuous fill. Container calls get the
static-position fixup (restored on `destroy()`); a path-based call
never touches the caller's positioning. Under reduced motion
`setProgress()` still paints (a static fill is fine — it's not
motion); `steps` is floored at 1 so a zero count can't NaN the fill.

## SequenceLoader — `src/styles/sequence-loader.js`

The choreography API: a timeline of one-shot style calls. Each step
is a plain function (usually a call into a controller you already
built), timed `at` (ms from `play()`) or `after` (ms after the
previous step); steps are sorted by resolved time and ties keep call
order. No visuals of its own — it schedules.

```js
var seq = SequenceLoader.create([
  { at: 0,      do: function () { wipe.show(); } },
  { after: 350, do: function () { search.open(); } },
  { after: 500, do: function () { countup.start(); } }
], { onDone: function () {} });
seq.play();
```

| option | default | meaning |
|---|---|---|
| `loop` | `false` | replay the whole timeline after `loopRestMs` |
| `loopRestMs` | `800` | the pause between loop replays |
| `onDone` | `null` | called when the timeline finishes (not on `stop()`) |
| `onError` | `null` | called with `(error, stepIndex)` if a step's `do` throws — the sequence then stops as if `stop()` had been called; the error is still rethrown to the console |
| `autoPlay` | `false` | `play()` at creation |

Controller: `play()` (restarts a running sequence), `stop()` (fired
steps stay fired; pending steps never run), `destroy()`,
`isRunning()`, `duration()` (the last step's time), `firedSteps()`
(indices fired in the current run). The timeline is a setTimeout
chain — each step is scheduled when the previous one fires — so
`stop()` is exact and a throttled tab delays the tail instead of
reordering it. Under reduced motion the timeline still runs: it is
scheduling, not motion, and every style collapses itself to its
final state on its own.

## SearchLoader — `src/styles/search-loader.js`

The search bar: `open()` widens the field and draws its underline out
from the left with a glowing head; `close()` retracts both. The
underline is a path, so it crawls with the same dasharray motion as
everything else; the width animates with a CSS transition in step.

| Option | Default | Meaning |
|---|---|---|
| `collapsedWidth` | `44` | the field's resting width, px |
| `expandedWidth` | `260` | the field's open width, px |
| `durationMs` | `450` | one open or close |
| `restMs` | `1400` | the demo loop's pause per state |
| `strokeWidth` | `2` | underline thickness, px |
| `color` | `null` | underline color; omit for currentColor |
| `placeholder` | `'Search'` | text that fades in once the field is open; `''` for none |
| `autoStart` | `true` | run the demo loop immediately |
| `onOpen` | `null` | called once the field is open |
| `onClose` | `null` | called once it has retracted |

Controller also exposes: `open()`, `close()`, `toggle()`, `line`,
`icon` (the Lucide magnifier — ring draws, then the handle),
`placeholder`.

Static hosts get the position fixup (restored on
`destroy()`); `isRunning()` is true while the demo loop runs OR the
field is open.

## ModalLoader — `src/styles/modal-loader.js`

The dialog entrance: the backdrop fades, the panel rises and settles,
and the panel's border traces itself once on arrival. A modal whose
border draws itself reads as *assembled*, not *appeared*.

| Option | Default | Meaning |
|---|---|---|
| `radius` | `12` | panel corner radius, px |
| `durationMs` | `480` | one open or close |
| `restMs` | `1600` | the demo loop's pause per state |
| `strokeWidth` | `2` | border-trace thickness, px |
| `color` | `null` | trace color; omit for currentColor |
| `backdrop` | `true` | inject and fade a backdrop sibling |
| `backdropPosition` | `'fixed'` | `'fixed'` for real dialogs; `'absolute'` for previews |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `open()`, `close()`, `frame`,
`closeBtn` (the Lucide X — draws after the border trace; clicking it
closes the dialog).

Static hosts get the position fixup (restored on
`destroy()`); `isRunning()` is true while the demo loop runs OR the
dialog is open.

## AccordionLoader — `src/styles/accordion-loader.js`

The expanding section: `open()` grows the panel's height and draws its
left edge downward with a glowing head, so the eye follows the reveal
instead of jumping to the end state.

| Option | Default | Meaning |
|---|---|---|
| `durationMs` | `420` | one open or close |
| `restMs` | `1500` | the demo loop's pause per state |
| `strokeWidth` | `2` | edge thickness, px |
| `closedHeight` | `0` | resting height, px — pass the header row’s height so it stays visible while the body collapses |
| `color` | `null` | edge color; omit for currentColor |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `open()`, `close()`, `toggle()`, `edge`,
`chevron` (Lucide chevron-down — draws on first open, rotates with
every toggle after).

Static hosts get the position fixup (restored on
`destroy()`); `isRunning()` is true while the demo loop runs OR the
section is open. `durationMs` is floored at 1.


## StepperLoader — `src/styles/stepper-loader.js`

Progress through a step flow, drawn as motion: the connector between
steps crawls from the step you left to the step you reach, completed
steps fill and a check draws itself inside, the newly active step's
ring pops once. Moving backward retracts the connectors instead of
snapping. The loader builds the step DOM (numbered circles + labels)
itself and measures the connectors from the real node positions, so
any container width works and resizes stay pinned.

| Option | Default | Meaning |
|---|---|---|
| `items` | 3 generic steps | labels, one per step |
| `step` | `0` | initial step index, 0-based |
| `color` | `null` | accent; omit for currentColor |
| `size` | `28` | step circle diameter, px |
| `strokeWidth` | `2` | connector + ring thickness, px |
| `durationMs` | `480` | one connector segment's draw |
| `restMs` | `1600` | the demo loop's pause per step |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `setStep(n)`, `next()`, `previous()`,
`setError(idx?)`, `clearError(idx?)`, `step` (the current index),
`nodes`. `setError` marks a step failed — red ring and number
(`--tls-error` overrides the color) plus one shake, skipped under
reduced motion; the mark persists until `clearError` clears one step
or all of them. Whether validation blocks advancing is the caller's
call — the library shows the state.

Static hosts get the position fixup (restored on
`destroy()`); `isRunning()` is true while the demo loop runs OR a
`setStep` transition is in flight. `durationMs` is floored at 1 and
the step index is clamped to the list. Accessibility: the steps are a
real list, the active step carries `aria-current="step"`, and the
connector SVG is `aria-hidden` — the motion is decoration, the
structure is readable. The done disc's check reads as the disc's
negative; override with `--tls-check` on dark-on-light themes.


## TooltipLoader — `src/styles/tooltip-loader.js`

The tooltip, as motion: the bubble scales out of the anchor's edge
with a caret that pops a beat later, and retracts faster than it
appeared (hide quicker than show — the asymmetry that keeps a tooltip
from feeling sluggish). The bubble is built inside the anchor and
positioned on the chosen side, centered on the cross axis.

| Option | Default | Meaning |
|---|---|---|
| `label` | `'Tooltip'` | the bubble's text |
| `content` | `null` | rich content — an element or an HTML string (developer-provided markup, mounted via `<template>` like RouteLoader; never user input). When set, it replaces the label text and the bubble wraps (`tl-rich`) — this is the hover-card pattern |
| `side` | `'top'` | `'top'`, `'bottom'`, `'left'`, or `'right'` |
| `durationMs` | `200` | one show |
| `restMs` | `1400` | the demo loop's pause per state |
| `color` | `null` | bubble background; omit for currentColor |
| `trigger` | `'hover'` | `'hover'` wires pointer + focus; `'none'` for manual control |
| `autoStart` | `false` | run the demo loop immediately — while it runs, hover wiring is suspended (the loop owns the bubble) |

Controller also exposes: `show()`, `hide()`, `toggle()`, `bubble`,
`caret`.

Note the inverted `autoStart` default: a tooltip's real life is
hover-driven, so real usage is `autoStart: false` (or omitted) and
the pointer does the rest; the playground preview cards pass
`autoStart: true, trigger: 'none'` to run the loop instead.
Accessibility: the bubble is a real `role="tooltip"` element and the
anchor gets `aria-describedby` while visible; hover triggers also fire
on keyboard focus. Static hosts get the position fixup (restored on
`destroy()`); `isRunning()` is true while the demo loop runs OR the
bubble is shown. `durationMs` is floored at 1. The bubble's text is
light (`--tl-tooltip-fg`, default `#fff`) — override it when the
accent it sits on is light.


## TimelineLoader — `src/styles/timeline-loader.js`

The vertical timeline, as motion: the spine draws downward from node
to node, each dot pops as the line reaches it, and its entry settles
in right behind — the eye follows the line instead of jumping to the
end state. `reset()` retracts the spine back up the list. The loader
builds the item DOM (dot + text rows, a real list) and measures the
spine from the real dot positions; a faint guide track
(`guideOpacity`, default 0.2) keeps an unrevealed timeline readable.

| Option | Default | Meaning |
|---|---|---|
| `items` | 3 generic entries | one text row per node |
| `revealed` | `1` | items visible at creation |
| `color` | `null` | accent; omit for currentColor |
| `dotSize` | `12` | node diameter, px |
| `strokeWidth` | `2` | spine thickness, px |
| `durationMs` | `420` | one spine segment's draw |
| `restMs` | `1500` | the demo loop's pause per item |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `reveal(n)`, `revealAll()`, `reset()`,
`revealed` (the count currently shown), `nodes`.

Like the stepper, every segment and node is reconciled against its
target state on each call — mid-flight re-targets settle correctly
and already-settled segments don't re-animate. Static hosts get the
position fixup (restored on `destroy()`); `isRunning()` is true while
the demo loop runs OR a reveal is in flight. `durationMs` is floored
at 1 and the reveal count is clamped to the list. Accessibility: the
items are a real list; the spine SVG is `aria-hidden`; under reduced
motion reveals snap (the loader marks its own list once at creation).


## CommandLoader — `src/styles/command-loader.js`

The command palette (⌘K), as motion: the backdrop fades, the panel
rises while its border traces itself, rows stagger in, typing filters
live, the arrow keys walk a highlight whose accent bar snaps in from
the row's left edge, Enter selects and closes, Escape dismisses. A
built-in trigger button toggles it; `triggerKey: true` also wires
⌘K / Ctrl+K on the document.

| Option | Default | Meaning |
|---|---|---|
| `items` | 4 generic rows | strings or `{ label, hint }` objects |
| `placeholder` | `'Type a command…'` | the input's placeholder |
| `trigger` | `'Search…'` | the built-in button's label |
| `triggerKey` | `false` | also wire ⌘K / Ctrl+K on the document |
| `color` | `null` | accent; omit for currentColor |
| `durationMs` | `360` | one open or close |
| `restMs` | `1600` | the demo loop's pause per state |
| `backdropPosition` | `'fixed'` | `'fixed'` for real pages; `'absolute'` for previews |
| `onSelect` | `null` | callback `(index, item)` on Enter or row click |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `open()`, `close()`, `toggle()`,
`query(q)` (programmatic filter), `choose(i?)`, `highlight()`,
`panel`, `input`, `list`.

The demo loop runs the full interaction: open, walk, filter, walk the
filtered rows, select, close — and `open()` always resets the query.
Accessibility: the panel is a `role="dialog"` with `aria-modal`, the
input drives a real listbox (`role=option` rows, `aria-selected`,
`aria-activedescendant`), focus moves into the input on open and
returns to the trigger on close. Static hosts get the position fixup
(restored on `destroy()`); `isRunning()` is true while the demo loop
runs OR the palette is open. `durationMs` is floored at 1.


## SwitchLoader — `src/styles/switch-loader.js`

The toggle switch, as motion: the thumb slides the track while the
track shifts to the accent color and a Lucide check draws inside the
thumb on turn-on; turning off fades the check instead of un-drawing
it (un-drawing reads as flicker, a fade reads as state). The thumb
slide and track color ride CSS transitions, so they retarget cleanly
mid-flight; only the check draw is WAAPI.

| Option | Default | Meaning |
|---|---|---|
| `on` | `false` | initial state |
| `color` | `null` | accent; omit for currentColor |
| `check` | `true` | draw a check inside the thumb |
| `label` | `'Toggle'` | the switch's aria-label |
| `durationMs` | `240` | the check draw (thumb/track ride CSS transitions) |
| `restMs` | `1600` | the demo loop's pause per state |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `on()`, `off()`, `toggle()`, `onOff(v)`,
`isOn()`, `track`, `thumb`.

The track is a real `<button role="switch">` with `aria-checked`
kept truthful, so Space and Enter toggle it natively and clicks work
out of the box. Static hosts get the position fixup (restored on
`destroy()`); `isRunning()` is true while the demo loop runs OR a
check draw is in flight (the CSS transitions are too fast to be
worth reporting). `durationMs` is floored at 1. The thumb and its
check stay light (`--tsw-thumb-bg`/`--tsw-thumb-fg`) — override them
when the accent they sit on is light.


## CheckboxLoader — `src/styles/checkbox-loader.js`

The checkbox, as motion: the Lucide check draws itself inside the box
while the border shifts to the accent color; unticking fades the
check instead of un-drawing it (same reasoning as the switch —
un-drawing reads as flicker, a fade reads as state). The check uses
the same stroke geometry as the switch's, so the two controls read
as one family on a settings page. Only the check draw is WAAPI; the
border color rides a CSS transition.

| Option | Default | Meaning |
|---|---|---|
| `checked` | `false` | initial state |
| `color` | `null` | accent; omit for currentColor |
| `check` | `true` | draw a check inside the box |
| `label` | `'Checkbox'` | the box's aria-label |
| `durationMs` | `260` | the check draw (border rides a CSS transition) |
| `restMs` | `1600` | the demo loop's pause per state |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `check()`, `uncheck()`, `toggle()`,
`setChecked(v)`, `isChecked()`, `box`.

The box is a real `<button role="checkbox">` with `aria-checked`
kept truthful, so Space and Enter tick it natively and clicks work
out of the box. Static hosts get the position fixup (restored on
`destroy()`); `isRunning()` is true while the demo loop runs OR a
check draw is in flight. `durationMs` is floored at 1.


## RadioLoader — `src/styles/radio-loader.js`

The radio group, as motion: choosing an option draws that radio's
ring the first time it's picked (later choices only move —
re-drawing a settled ring reads as noise) while its dot scales in
with a slight overshoot, and the previously chosen dot fades out.
A lone radio is meaningless, so this style is a group: pass `items`
and it renders the whole set with real radio semantics. Only the
ring draw is WAAPI; the dot and ring color ride CSS transitions.

| Option | Default | Meaning |
|---|---|---|
| `items` | required | the choice labels, in order |
| `value` | `0` | initially selected index (applied silently) |
| `color` | `null` | accent; omit for currentColor |
| `label` | `'Radio group'` | the group's aria-label |
| `durationMs` | `240` | the ring draw / dot scale |
| `restMs` | `1600` | the demo loop's pause per step |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `select(i)`, `value()`, `group`, `buttons`.

The group is `role="radiogroup"`, each option a real
`<button role="radio">` with `aria-checked` kept truthful and
roving tabindex — ArrowUp/Down/Left/Right walk the group (moving
both focus and selection, wrapping at the ends), Space/Enter choose
the focused option. Static hosts get the position fixup (restored
on `destroy()`); `isRunning()` is true while the demo loop runs OR
a ring draw is in flight. `durationMs` is floored at 1.


## SliderLoader — `src/styles/slider-loader.js`

The range slider, as motion: the filled portion of the track is a
path that crawls to the thumb's new position on every change
(dashoffset retargeting mid-flight — change direction halfway and
the fill reverses smoothly from where it is), while the thumb rides
a matching CSS transition, so they arrive together. Click or drag
anywhere on the track to set; arrow keys nudge by step, Home/End
jump to the bounds.

| Option | Default | Meaning |
|---|---|---|
| `value` | `40` | initial value (applied silently) |
| `min` | `0` | the low bound |
| `max` | `100` | the high bound (must exceed `min`) |
| `step` | `1` | the snap granularity |
| `color` | `null` | accent; omit for currentColor |
| `label` | `'Slider'` | the slider's aria-label |
| `durationMs` | `280` | the fill crawl (thumb rides a matching transition) |
| `restMs` | `1600` | the demo loop's pause per sweep |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `set(v)`, `value()`, `row`, `fill`, `thumb`.

The track is a focusable element with `role="slider"` and
`aria-valuemin/max/now` kept truthful; the rail SVG is aria-hidden.
The track width is measured once at creation (the library-wide
convention). Static hosts get the position fixup (restored on
`destroy()`); `isRunning()` is true while the demo loop runs OR a
fill crawl is in flight. `durationMs` is floored at 1.


## OtpLoader — `src/styles/otp-loader.js`

The one-time-code field: a row of digit boxes, a Verify button and the
three states a real 2FA form needs. Submitting draws a small ring around
every box while it checks, then either draws a tick inside each one or
lights them red and shakes them — and the red clears the moment the code
is edited, because an error you cannot dismiss by typing is a dead end.

| Option | Default | Meaning |
|---|---|---|
| `length` | `4` | number of boxes (2–8) |
| `code` | `null` | the accepted code; `null` accepts any full-length entry |
| `value` | `''` | pre-filled digits (a resting state) |
| `label` | `'Verification code'` | the group's accessible name |
| `hint` | `''` | caption under the row |
| `button` | `'Verify'` | the submit button's label |
| `color` | `null` | accent for the checking ring |
| `durationMs` | `900` | the checking ring's travel per box |

Typing auto-advances, Backspace walks back and clears, pasting a code
fills every box, arrows move between boxes, Enter verifies. Controller:
`verify()`, `reset()`, `setValue(s)`, `value()`, `state()` (`idle` /
`checking` / `success` / `error`), `focus()`, `destroy()`, `isRunning()`.
The row is a `role="group"` of labelled inputs; failures set
`aria-invalid` and the message is a polite live region. Reduced motion:
the states land without the ring travel or the shake.

## RatingLoader — `src/styles/rating-loader.js`

Stars that fill in sequence with a small overshoot. Half steps are a
clipped fill on the same glyph, so the row never changes shape.

| Option | Default | Meaning |
|---|---|---|
| `value` | `0` | current rating (halves honoured when `half`) |
| `max` | `5` | how many stars |
| `half` | `false` | allow half-star steps (click or drag the left half) |
| `size` | `20` | star size, px |
| `color` | `null` | accent for filled stars |
| `label` | `'Rating'` | accessible name |
| `readOnly` | `false` | display-only |
| `onChange` | `null` | called with the new value |

Controller: `set(v)`, `value()`, `readOnly()`, `setReadOnly(on)`,
`destroy()`. Interactive ratings are a `radiogroup` of radio buttons with
`aria-checked` and arrow/Home/End keys; read-only ratings are labelled.

## RevealLoader — `src/styles/reveal-loader.js`

Content enters the first time it is seen, once, with a small stagger down
the list. An `IntersectionObserver` decides when (it costs nothing while
the page is idle); after the first pass nothing re-animates, however far
you scroll.

| Option | Default | Meaning |
|---|---|---|
| `items` | the children | elements to reveal, in order |
| `from` | `'bottom'` | `'bottom'` \| `'top'` \| `'left'` \| `'right'` \| `'fade'` |
| `distance` | `14` | travel in px |
| `durationMs` | `420` | one item's entrance |
| `staggerMs` | `70` | delay between items |
| `threshold` | `0.18` | how much must be visible |
| `rootMargin` | `'0px 0px -8% 0px'` | observer margin |
| `once` | `true` | `false` re-arms after leaving the viewport |
| `autoStart` | `true` | watch immediately |

Controller: `reveal()`, `reset()`, `start()`, `stop()`, `isRunning()`,
`destroy()`. Items carry `is-revealed` as their resting state, so a
reduced-motion user (or a reveal before paint) never sees a blank box.

## MagneticLoader — `src/styles/magnetic-loader.js`

An element that leans toward the pointer while it is inside its own area
and springs back when the pointer leaves. The pull is a capped fraction of
the pointer distance, so it strengthens toward the edges and stops before
it leaves its slot.

| Option | Default | Meaning |
|---|---|---|
| `strength` | `0.35` | how far it follows the pointer (0–1) |
| `max` | `10` | cap on the travel, px |
| `axis` | `'both'` | `'both'` \| `'x'` \| `'y'` |
| `scale` | `1` | optional lift while pulled |
| `spring` | `260` | ms for the return |

Controller: `pull(x, y)` (for touch and keyboard users), `release()`,
`isPulled()`, `isRunning()`, `destroy()`. The inline transform is restored
on destroy; reduced motion refuses the lean in JS, not just in CSS.

## DockLoader — `src/styles/dock-loader.js`

Items grow as the pointer approaches and settle as it passes, so the item
you are heading for is already bigger before you reach it. Scale only, so
the row never reflows.

| Option | Default | Meaning |
|---|---|---|
| `magnify` | `1.7` | scale at the pointer's item |
| `range` | `110` | px of influence |
| `falloff` | `1.6` | curve sharpness |
| `spring` | `220` | settle time, ms |
| `axis` | `'x'` | `'x'` (horizontal dock) \| `'y'` (vertical rail) |
| `centerScale` | `0.94` | resting scale out of range |

Controller: `reset()` (re-measure after a scroll), `isActive()`,
`isRunning()`, `destroy()`. Positions are measured on pointer entry, not per
move, and re-measured by `reset()`.

## BeamsLoader — `src/styles/beams-loader.js`

Node to node: measures two elements, builds the connecting path between
them and sends a light along it. A single-path beam would just be
DotLoader — what this adds is connecting two DOM nodes that move with
layout.

| Option | Default | Meaning |
|---|---|---|
| `pairs` | `[]` | `[{ from, to }]` selectors or elements |
| `from` / `to` | — | shorthand for one pair |
| `curvature` | `0.28` | how far the path bows |
| `durationMs` | `1800` | one light's travel |
| `delayMs` | `400` | rest between passes |
| `width` | `1.5` | stroke width |
| `guide` | `true` | draw the faint path too |
| `loop` | `true` | keep sending lights |
| `autoStart` | `true` | |

Controller: `refresh()` (re-measure), `start()`, `stop()`, `isRunning()`,
`destroy()`. Selectors resolve inside the container first, so two cards can
share class names. Reduced motion keeps the guide and drops the travelling
light.

## ScrollProgressLoader — `src/styles/scrollprogress-loader.js`

A progress bar whose fill is the scroll position of a target, not a timer.
A passive scroll listener on the target is coalesced into one
`requestAnimationFrame` update, so nothing runs while the page is still.

| Option | Default | Meaning |
|---|---|---|
| `target` | `window` | `window` \| selector \| element to read scroll from |
| `smooth` | `true` | ease the fill toward the position |
| `ease` | `0.18` | smoothing factor |
| `orientation` | `'x'` | `'x'` (top bar) \| `'y'` (side rail) |
| `thickness` | `3` | px |
| `color` | `null` | fill color |
| `label` | `'Reading position'` | the aria-label |

Controller: `update()`, `value()`, `isRunning()`, `destroy()`. Renders
`role="progressbar"` with `aria-valuenow`; a selector resolves inside the
container first. Reduced motion jumps instead of easing.

## TextRotateLoader — `src/styles/textrotate-loader.js`

One word swaps for another with a vertical slide, in a slot reserved from
the widest word so the sentence around it never reflows.

| Option | Default | Meaning |
|---|---|---|
| `words` | three words | the words to rotate |
| `index` | `0` | start position |
| `intervalMs` | `2600` | dwell per word |
| `durationMs` | `420` | the swap |
| `autoStart` | `true` | begin rotating |
| `color` | `null` | word color |
| `label` | `null` | accessible label for the slot |

Controller: `next()`, `start()`, `stop()`, `index()`, `isRunning()`,
`destroy()`. Reduced motion changes the word in place with no interval.

## ComboboxLoader — `src/styles/combobox-loader.js`

A filtering listbox under an input: type to narrow, arrows to move, Enter to
choose, Escape to close. DropdownLoader opens a fixed menu; this one filters
as you type.

| Option | Default | Meaning |
|---|---|---|
| `options` | `[]` | strings or `{ value, label }` |
| `value` | `''` | initial selected value |
| `label` | `'Search'` | accessible name for the input |
| `placeholder` | `'Type to filter…'` | |
| `maxItems` | `6` | results shown |
| `emptyText` | `'No matches'` | |
| `autoStart` | `true` | open on focus/typing |
| `onChange` | `null` | called with `(value, option)` |

Controller: `open()`, `close()`, `value()`, `setValue(v)`, `setOptions()`,
`focus()`, `isOpen()`, `destroy()`. The input is the `combobox`, the popup
is a `listbox`, and the highlighted option is announced through
`aria-activedescendant`, so focus never leaves the input.

## ContextMenuLoader — `src/styles/contextmenu-loader.js`

The menu that opens on right-click (and on the context-menu key): placed at
the pointer, clamped inside its own container, dismissed by Escape or a click
elsewhere. `DropdownLoader` covers the click case; this is the other input
mode, and it ignores the anchor entirely.

| Option | Default | Meaning |
|---|---|---|
| `items` | `[]` | labels, or `{ label, danger, disabled, value }` |
| `label` | `'Menu'` | accessible name |
| `durationMs` | `140` | the open |
| `trigger` | `'contextmenu'` | `'contextmenu'` \| `'click'` |
| `closeOnSelect` | `true` | close after choosing |
| `onSelect` | `null` | called with `(item, index)` |

Controller: `open(x, y)`, `openAtCenter()` (touch/demo), `close()`,
`isOpen()`, `destroy()`. The menu is `role="menu"` with `role="menuitem"`
rows; arrows, Home/End, Enter and Escape move and act, and focus enters the
first item on open.

## SplitLoader — `src/styles/split-loader.js`

Two panes and a divider you can drag, with the divider as a real keyboard
control (`role="separator"`, arrows to nudge, Shift for a bigger step,
Home/End to the limits). The panes are yours; the loader owns the ratio.

| Option | Default | Meaning |
|---|---|---|
| `defaultSize` | `40` | first pane's share, % |
| `min` / `max` | `12` / `88` | smallest and largest share, % |
| `direction` | `'horizontal'` | `'horizontal'` \| `'vertical'` |
| `step` | `2` | keyboard nudge, % |
| `divider` | `8` | divider thickness, px |
| `onChange` | `null` | called with the new share |

Controller: `setSize(pct)`, `size()`, `divider`, `panes`, `isRunning()`
(true only during a live drag — nothing animates on its own), `destroy()`.

## ChatLoader — `src/styles/chat-loader.js`

One message as a real row: avatar (initials and an optional presence dot), a
bubble with the text, and a meta line with author and time. It enters once
with a short rise from the side it belongs to, then rests.

| Option | Default | Meaning |
|---|---|---|
| `text` | `''` | the message body |
| `author` | `''` | name in the meta line |
| `side` | `'in'` | `'in'` (left) \| `'out'` (right, accent bubble) |
| `initials` | from `author` | avatar letters |
| `presence` | `null` | `'online'` \| `'away'` \| `'busy'` \| `'offline'` |
| `time` | `''` | timestamp text |
| `enter` | `'rise'` | `'rise'` \| `'fade'` \| `'none'` |
| `durationMs` | `320` | the entrance |
| `autoStart` | `true` | play it on creation |

Controller: `replay()`, `setText(t)`, `setTime(t)`, `text()`, `isRunning()`,
`destroy()`. The row is a labelled `group`, so a screen reader hears the
author before the body.

## ThreadLoader — `src/styles/thread-loader.js`

A chat transcript that behaves: it sticks to the newest message while you are
at the bottom, stops sticking the moment you scroll up to read, and offers a
jump back down. Appending is the only event it needs.

| Option | Default | Meaning |
|---|---|---|
| `target` | the element | the scroll container (selector or element) |
| `threshold` | `48` | px from the bottom that still counts as "at the bottom" |
| `smooth` | `true` | ease the follow |
| `jumpLabel` | `'New messages'` | the jump button's label |
| `autoStart` | `true` | start following |

Controller: `append(html \| node)`, `stick()`, `stop()`, `atBottom()`,
`isSticky()`, `isRunning()` (always false — it has no animation of its
own), `destroy()`. The rule it enforces: **follow only if the reader was
already at the bottom**, which is the bug most chat UIs ship.

## SegmentLoader — `src/styles/segment-loader.js`

A segmented control: one track, a single indicator that slides to whichever
option is chosen. Single-select uses radiogroup semantics (arrows move the
selection); `multiple: true` gives pressed toggles and no travelling
indicator, because several answers are not a position.

| Option | Default | Meaning |
|---|---|---|
| `items` | the children | labels (strings) or elements |
| `value` | `0` | selected index, or an array when `multiple` |
| `multiple` | `false` | several segments on at once |
| `durationMs` | `260` | the indicator's travel |
| `size` | `'md'` | `'sm'` \| `'md'` \| `'lg'` |
| `label` | `'Options'` | accessible name for the group |
| `onChange` | `null` | called with `(value, label)` |

Controller: `select(v)`, `toggle(i)`, `value()`, `label()`, `next()`,
`prev()`, `refresh()` (after a resize), `isRunning()`, `destroy()`. The
indicator's width and offset are measured from the chosen button, never
assumed, and a resize re-measures.

## CarouselLoader — `src/styles/carousel-loader.js`

A shelf you can drag. Pointer drag follows the finger and the *release
velocity* picks the slide — a flick advances, a slow half-drag settles
back — with arrows, dots and Left/Right/Home/End driving the same
single motion. Offscreen slides are `aria-hidden`; the strip is a group
with `aria-roledescription="carousel"`.

| Option | Default | Meaning |
|---|---|---|
| `slides` | the children | HTML strings or elements to mount |
| `index` | `0` | the slide to start on |
| `gap` | `12` | space between slides, px |
| `align` | `'start'` | `'start'` \| `'center'` |
| `loop` | `false` | wrap past the ends |
| `drag` | `true` | pointer drag with velocity snapping |
| `arrows` | `true` | previous / next buttons |
| `dots` | `true` | one dot per slide |
| `autoPlay` | `false` | advance on a timer (off on purpose) |
| `restMs` | `3200` | dwell time when `autoPlay` is on |
| `durationMs` | `320` | snap duration |
| `label` | `'Carousel'` | accessible name |
| `onChange` | `null` | called with the new index |

Controller: `go(i)`, `next()`, `prev()`, `index()`, `refresh()` (after a
resize), `start()`, `stop()`, `isRunning()`, `destroy()`. Drags end in a
rubber band at the edges rather than a dead stop, and a drag never turns
into a click on the slide underneath.

## KbdLoader — `src/styles/kbd-loader.js`

A keyboard shortcut rendered as real `<kbd>` caps. The caps drop onto
their own bottom edge while the keys are held, then come back up — the
honest way to show a key going down, and the only motion it has: a
shortcut sits still until someone presses it.

| Option | Default | Meaning |
|---|---|---|
| `keys` | `'Cmd+K'` | the shortcut: `'Cmd+K'`, `'Shift+Enter'`, or an array |
| `listen` | `false` | own the real keystroke and press the caps yourself |
| `size` | `'md'` | `'sm'` \| `'md'` \| `'lg'` |
| `variant` | `'cap'` | `'cap'` (raised) \| `'flat'` (quiet, inline) |
| `color` | `null` | accent for the pressed fill |
| `durationMs` | `140` | how long a cap stays down |
| `onPress` | `null` | called with the combo when the shortcut fires |
| `label` | `null` | overrides the spoken description |

Controller: `press()`, `stop()`, `setKeys(keys)`, `describe()`,
`combo()`, `isRunning()`, `destroy()`. With `listen: true` the container
matches the real keyboard strictly (the modifier set must be exactly what
the label says) and calls `preventDefault()`; without it, a caller that
already detected the shortcut calls `press()`. Caps are `<kbd>` elements
grouped under an `aria-label` such as "Keyboard shortcut: Command K".

## TiltLoader — `src/styles/tilt-loader.js`

A card that leans toward the pointer in 3D inside its own plane and
springs back on leave. The angle is proportional to pointer distance from
the centre and clamped, so it leans rather than tumbles.

| Option | Default | Meaning |
|---|---|---|
| `max` | `8` | maximum lean, degrees |
| `scale` | `1` | how much it grows while hovered |
| `depth` | `0` | translateZ while hovered, px |
| `glare` | `false` | soft highlight that follows the pointer |
| `spring` | `240` | return duration on leave |
| `axis` | `'both'` | `x`, `y` or `both` |

Controller: `tilt(rx, ry)`, `flatten()`, `destroy()`, `isRunning()`.
Reduced motion: registered but inert.

## AvatarLoader — `src/styles/avatar-loader.js`

The avatar, and the avatar group. A disc carries initials; a presence
ring draws itself once around it in the status colour and a dot pops in
at its foot. A group overlaps quietly at rest and fans out when you
reach for it (hover or focus), with a `+N` disc for the people it is not
showing. Container-based; `create()` and `wrap()` are the same call.

| Option | Default | Meaning |
|---|---|---|
| `initials` | required | a string for one avatar, an array for a group |
| `presence` | `null` | `online` / `busy` / `away` / `offline`; draws the ring + dot |
| `size` | `44` | disc diameter, px |
| `overlap` | `0.32` | group only: how much neighbours overlap (fraction of size) |
| `spill` | `0` | group only: how many more people the `+N` disc stands for |
| `label` | `null` | accessible name (a lone avatar falls back to its initials) |
| `color` | `null` | accent for the ring and the monogram |
| `durationMs` | `520` | the ring draw / stack settle |
| `autoStart` | `true` | draw on arrival |

Controller: `setPresence(status)` (re-draws the ring in the new colour),
`presence()`, `spread(on)`, `play()`, `destroy()`, `isRunning()`, `discs`.
A group is `role="list"` with one `listitem` per disc; a single avatar
carries its name as `aria-label`. Reduced motion: the ring is painted
solid, the stack sits in its resting overlap.

## PaginationLoader — `src/styles/pagination-loader.js`

The pager: numbered pages that never move, and one indicator that
crawls underneath to the page you chose. Container-based.

| Option | Default | Meaning |
|---|---|---|
| `pages` | `5` | how many pages |
| `current` | `0` | the active page, zero-based |
| `window` | `0` | `>0` collapses the middle into an ellipsis; `0` shows every number |
| `color` | `null` | accent for the indicator |
| `label` | `'Pagination'` | the nav's accessible name |
| `durationMs` | `320` | the indicator's travel |
| `onChange` | `null` | called with the new index |
| `autoStart` | `true` | draw the indicator on arrival |

Controller: `go(i)`, `next()`, `prev()`, `index()`, `destroy()`,
`isRunning()`. Each number is a real button with `aria-current="page"`
on the active one; the arrows disable at the ends; ArrowLeft/Right and
Home/End walk the pages. The indicator is decoration (`aria-hidden`).
Reduced motion: the indicator is placed without travelling.

## ShimmerLoader — `src/styles/shimmer-loader.js`

A narrow band of light sweeps across a surface and is gone — the
"this one is special" mark for a badge, pill or price. Unlike a pulsing
ring it never changes the element's silhouette, so it reads as premium
rather than demanding. Container-based; needs a sized element.

| Option | Default | Meaning |
|---|---|---|
| `color` | `null` | the shine's colour; omit for a white band |
| `durationMs` | `1600` | one sweep, edge to edge |
| `gapMs` | `1400` | rest between sweeps while looping |
| `width` | `40` | the band's width, % of the element |
| `angle` | `20` | skew, degrees (0 = straight) |
| `intensity` | `0.55` | band opacity, 0–1 |
| `loop` | `true` | keep sweeping while started |
| `autoStart` | `true` | begin on arrival |

Controller: `start()`, `stop()`, `pause()`, `sweep()` (one pass, no
loop), `destroy()`, `isRunning()`. The band is a masked layer moved by
one composited transform, so the element never re-lays out. Reduced
motion: no band at all.

## FlipLoader — `src/styles/flip-loader.js`

The flip-in entrance: an element turns into place around its own axis
in 3D — a card arriving edge-on and swinging to face you, with a
small overshoot at the end so it lands rather than stopping dead.
Container-based; `create()` and `wrap()` are the same call. Unlike
SwapLoader (trades panels that already exist, flat) and RouteLoader
(swaps page content under a cover), this turns a *single* element in
space.

| Option | Default | Meaning |
|---|---|---|
| `axis` | `'y'` | `'y'` turns around the vertical axis (a card swinging); `'x'` tips around the horizontal one |
| `direction` | `'right'` | which edge it starts turned away on (`left`/`right`/`up`/`down`) |
| `angle` | `78` | how far away it starts, degrees (1–100; 90 is edge-on) |
| `depth` | `40` | px of translateZ it starts behind |
| `perspective` | `900` | px; smaller is a stronger 3D effect |
| `durationMs` | `620` | the flip length |
| `overshoot` | `0.06` | fraction of the angle it swings past before settling (0 disables) |
| `fade` | `true` | fade in over the first half |
| `autoStart` | `true` | play immediately |
| `onDone` | `null` | called once the flip has settled |

Controller: `play()`, `reset()` (parks it edge-on, ready to replay),
`destroy()`, `isRunning()`. Purely visual — no ARIA is touched and
nothing is hidden from assistive tech. Reduced motion: the element is
left visible with no transform, and `play()` is a no-op.

## LikeLoader — `src/styles/like-loader.js`

The like button. Liking draws the heart's outline, fills it with a
small overshoot and throws a ring of particles while the count bumps;
un-liking settles back to an outline with no burst (celebrating an
undo reads as a mistake). The heart is Lucide's `heart` geometry at
stroke-width 2, so it draws with the same dash crawl as every other
TraceLoop icon. Container-based; `create()` and `wrap()` are the same
call.

| Option | Default | Meaning |
|---|---|---|
| `liked` | `false` | start liked |
| `count` | `null` | number to show and bump; `null` hides it |
| `color` | `null` | accent; omit for currentColor |
| `size` | `24` | the heart's px size |
| `particles` | `8` | burst dots; `0` disables the burst |
| `durationMs` | `420` | the draw + burst length |
| `label` | `'Like'` | aria-label when not liked |
| `labelOn` | `'Unlike'` | aria-label when liked |
| `trigger` | `'click'` | `'none'` leaves toggling to your own calls |

Controller: `toggle()`, `like()`, `unlike()`, `isLiked()`, `count()`
(current number), `destroy()`, `isRunning()`, `heart`. The host becomes
`role="button"` (a real `<button>` keeps its own role) with
`aria-pressed` kept truthful; the heart, burst and count are
`aria-hidden`. Reduced motion: state changes land instantly, no draw,
no burst.

## CompareLoader — `src/styles/compare-loader.js`

The before/after comparison: two layers share one frame and a divider
decides how much of each you see. The divider draws itself in on
arrival, sweeps to its start position, then hands over — drag
anywhere on the frame, or use the arrow keys (2% nudges, Shift+arrow
10%, Home/End to the edges). Container-based; the frame needs exactly
two children — the before layer, then the after layer.

| Option | Default | Meaning |
|---|---|---|
| `start` | `50` | the divider position, 0–100 |
| `color` | `null` | accent; omit for currentColor |
| `label` | `'Compare images'` | the frame aria-label |
| `durationMs` | `520` | the entrance draw + sweep |
| `autoStart` | `true` | play the entrance immediately |

Controller also exposes: `set(v)`, `value()`, `play()` (re-run the
entrance), `destroy()`, `isRunning()`, `handle`. The frame is
`role="slider"` with `aria-valuemin/max/now` kept truthful; the
divider SVG is decoration. Reduced motion: the divider sits at its
start position with no draw and no sweep. `start` is clamped 0–100.

## HighlightLoader — `src/styles/highlight-loader.js`

The marker sweep: a translucent band draws left-to-right ACROSS the
text like a highlighter pen, then retracts the way it came. The
container is the text run (wrap just the text you want highlighted);
the band is one thick rounded stroke measured from the container's
box at each sweep, so reflows stay honest. It paints OVER the text at
a translucent alpha — the way a real highlighter does — so it works
on any background without blend modes.

| Option | Default | Meaning |
|---|---|---|
| `color` | `var(--tl-accent-rule)` | band color; pass an `rgba()` for real emphasis — it paints over the text |
| `durationMs` | `500` | one sweep |
| `restMs` | `1600` | the demo loop's pause per state |
| `coverage` | `0.72` | band height as a fraction of the text box |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `sweep()`, `clear()`, `toggle()`, `band`.

The SVG is `aria-hidden` and the text is never touched, so screen
readers read it exactly as before. Static hosts get the position
fixup (restored on `destroy()`); `isRunning()` is true while the demo
loop runs OR a sweep is in flight. `durationMs` is floored at 1 and
`coverage` is clamped to 0.2–1.


## ZoomLoader — `src/styles/zoom-loader.js`

The shared-element image preview: the thumbnail zooms from its own
rect to a centered large box while a backdrop fades in, and reverses
back INTO the thumbnail on close — the image grows out of the page
and returns to it. The zoom is a clone pinned to the thumbnail's
measured rect and carried by ONE transform (translate + scale,
transform-origin top-left keeps the math exact); the thumbnail itself
never moves, so layout never shifts. Clone coordinates are
stage-relative, so the same math serves `fixed` overlays (stage =
viewport) and `absolute` preview stages (stage = the container).

| Option | Default | Meaning |
|---|---|---|
| `maxWidth` | `0.85` | target width as a fraction of the stage |
| `maxHeight` | `0.85` | target height as a fraction of the stage |
| `label` | image alt | the overlay's aria-label |
| `color` | default tint | backdrop color |
| `durationMs` | `380` | one zoom |
| `restMs` | `1600` | the demo loop's pause per state |
| `backdropPosition` | `'fixed'` | `'fixed'` for real pages; `'absolute'` for previews |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `open()`, `close()`, `toggle()`, `stage`.

Escape and a backdrop click also close. The overlay is a
`role="dialog"` labelled from `label` (or the image's alt). Static
hosts get the position fixup (restored on `destroy()`); `isRunning()`
is true while the demo loop runs OR the preview is open OR a zoom is
in flight. `durationMs` is floored at 1 and the max fractions are
clamped to 0.1–1.


## SpeedDialLoader — `src/styles/speeddial-loader.js`

The speed dial: a trigger button that fans its actions out along a
direction with staggered scale-in — each action grows out of the
trigger's edge a beat after the last — and reverses the stagger on
close (the last out is the first home; leaving is faster than
arriving). The trigger rotates 45° while open.

| Option | Default | Meaning |
|---|---|---|
| `actions` | 3 generic actions | strings or `{ label }` objects |
| `trigger` | `'+'` | the trigger button's label |
| `direction` | `'up'` | `'up'`, `'down'`, `'left'`, or `'right'` |
| `color` | `null` | accent; omit for currentColor |
| `durationMs` | `300` | one action's stagger step |
| `restMs` | `1600` | the demo loop's pause per state |
| `gap` | `10` | spacing between actions, px |
| `onSelect` | `null` | callback `(index, action)` on click |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `open()`, `close()`, `toggle()`, `trigger`,
`list`, `actions` (the row buttons).

Accessibility: the trigger carries `aria-expanded` +
`aria-haspopup`, the actions are real buttons in a `role="menu"`
list, Escape always closes. Static hosts get the position fixup
(restored on `destroy()`); `isRunning()` is true while the demo loop
runs OR the dial is open OR a stagger is in flight. `durationMs` is
floored at 1 and `gap` is floored at 0. The trigger's glyph is light
(`--tsd-trigger-fg`) — override when the accent is light.


## BannerLoader — `src/styles/banner-loader.js`

The page-level announcement banner: slides in from the top or bottom
edge while its accent edge draws down (the accordion's edge-draw
language) and the dismiss X draws itself on first show (afterwards it
stays drawn — redrawing a control users hit repeatedly reads as
noise). Dismiss slides it out and retracts the edge. Persistent by
design — no countdown, which is exactly what makes it a banner and
not a toast.

| Option | Default | Meaning |
|---|---|---|
| `title` | `''` | the banner's heading |
| `message` | `''` | the body text |
| `tone` | `'info'` | `'info'`, `'success'`, `'warning'`, `'error'` |
| `side` | `'top'` | pin to `'top'` or `'bottom'` edge |
| `dismissible` | `true` | build the X dismiss button |
| `durationMs` | `420` | one show or dismiss |
| `restMs` | `1600` | the demo loop's pause per state |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `show()`, `dismiss()`, `toggle()`, `bar`,
`edge`, `xBtn`.

Tones map to the brand accents (info blue, success green,
warning/error orange) and set the ARIA role: `status` for
info/success/warning, `alert` for error, so screen readers announce
it. The accent edge colors come with the tone. Static hosts get the
position fixup (restored on `destroy()`); `isRunning()` is true while
the demo loop runs OR the banner is shown OR an edge animation is in
flight. `durationMs` is floored at 1.


## DrawerLoader — `src/styles/drawer-loader.js`

The drawer, as a component: the panel slides in from its edge while
the edge facing the content draws itself — a left drawer's right edge
draws downward, a bottom sheet's top edge draws across. Three types
via `side`: `'left'`, `'right'`, and `'bottom'` (bottom sheet, with a
grab handle that draws after the edge lands).

| Option | Default | Meaning |
|---|---|---|
| `side` | `'left'` | `'left'`, `'right'`, or `'bottom'` |
| `durationMs` | `420` | one open or close |
| `restMs` | `1600` | the demo loop's pause per state |
| `strokeWidth` | `2` | leading-edge thickness, px |
| `color` | `null` | edge color; omit for currentColor |
| `backdrop` | `true` | inject and fade a backdrop sibling |
| `backdropPosition` | `'fixed'` | `'fixed'` for real drawers; `'absolute'` for previews |
| `handle` | `true` | bottom-sheet grab handle; `false` to skip |
| `label` | `null` | aria-label for the dialog panel |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `open()`, `close()`, `toggle()`, `edge`,
`backdrop`.

The panel is caller-positioned by contract (fixed or
absolute) � no position fixup is applied; `isRunning()` is true while
the demo loop runs OR the drawer is open. `durationMs` is floored at 1.


## DropdownLoader — `src/styles/dropdown-loader.js`

The select menu: the panel drops from the trigger while its border
draws itself, items stagger in top-down, and `select(i)` draws a
Lucide check beside the chosen row before closing. Flips upward
automatically when there is no room below. The trigger button is built
for you inside the container.

| Option | Default | Meaning |
|---|---|---|
| `items` | `['Option 1', …]` | the menu rows |
| `trigger` | `'Options'` | the trigger button's label |
| `placement` | `'auto'` | `"top"` forces the menu to open upward (footer selectors near a card's bottom edge); `"bottom"` forces it downward (navbar rows near a card's top edge). Default `auto` flips by viewport room. |
| `durationMs` | `320` | one open or close |
| `restMs` | `1400` | the demo loop's pause per state |
| `color` | `null` | border/check color; omit for currentColor |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `open()`, `close()`, `toggle()`,
`select(i)`, `value()`, `trigger`, `panel`, `frame`.

Static hosts get the position fixup (restored on
`destroy()`); `isRunning()` is true while the demo loop runs OR the
menu is open.

## InputLoader — `src/styles/input-loader.js`

The text field: `focus()` draws the underline with the label floating
up, `success()` hands the line to mint and draws a Lucide check at the
right edge, `error()` hands it to red and shakes the field once,
`blur()` retracts everything.

| Option | Default | Meaning |
|---|---|---|
| `label` | `'Email'` | the floating label text; `''` for none |
| `value` | `''` | typed value — the demo loop types it in after focus, character by character |
| `durationMs` | `360` | one focus or blur |
| `restMs` | `1500` | the demo loop's pause per state |
| `strokeWidth` | `2` | underline thickness, px |
| `color` | `null` | focus underline; omit for currentColor |
| `autoStart` | `true` | run the demo loop immediately |
| `onSettled` | `null` | called once `success()`/`error()`'s check draw or shake finishes (or immediately under reduced motion) |

Controller also exposes: `focus()`, `blur()`, `success()`,
`error()`, `line`, `label`, `status`.

Static hosts get the position fixup (restored on
`destroy()`); `isRunning()` is true while the demo loop runs OR the
field is focused/in a success or error state.

## ShakeLoader — `src/styles/shake-loader.js`

The attention shake: the element judders in place and settles — the
one-shot "this needs your eyes" transition for an invalid field, a
rejected card, a row that can't be deleted. Container-based
(`create()` and `wrap()` are the same call and shake the element you
hand it); no CSS file — every keyframe is generated in the module.
The shake is translate plus a little rotation (pure translate reads
as sliding), and the steps are deterministic so every playback is
identical. By default the amplitude decays across the shot the way a
struck tuning fork settles; `decay: 0` restores constant-amplitude
shaking.

| Option | Default | Meaning |
|---|---|---|
| `variant` | `'default'` | `'little'` (~1.5px polite nudge), `'default'` (~3px clear no), `'hard'` (~5px alarm) |
| `durationMs` | `600` | the whole decayed shake |
| `decay` | `1` | 1 settles to quarter strength, 0.5 half, 0 rings at constant amplitude |
| `restMs` | `0` | 0 shakes once; > 0 repeats after this pause |
| `autoStart` | `true` | shake immediately on create |

Controller also exposes: `stop()`, `destroy()`, `isRunning()`.
Reduced motion: no shake at all — the element simply stays put.

## CountUpLoader — `src/styles/countup-loader.js`

The number: counts `el`'s text up from `from` to `to` — stat
cards, dashboards, totals, "users joined" badges. A rAF loop with an
easing on the progress; the value is clamped so a long frame can't
shoot past the target; decimals are fixed and thousands separators
applied at print time. Container-based: `create()` and `wrap()`
are the same call and take the element whose text the counter owns —
no CSS file. Reduced motion: the final value is set once, no count.

| Option | Default | Meaning |
|---|---|---|
| `from` | `0` | the value the count starts at |
| `value` | `100` | the value it lands on — not `to`, which the playground's scene renderer reserves for static fills |
| `durationMs` | `2000` | how long the count takes |
| `easing` | `'easeOutExpo'` | `linear`, `easeOutCubic`, `easeOutExpo` (fast start, long decelerating tail), `easeOutBack` (overshoots past the target and settles — playful, for small numbers), `easeOutBounce` (lands and bounces, like a dropped ball) or `easeOutElastic` (rings past the target and oscillates into place) |
| `decimals` | `0` | digits after the decimal point |
| `separator` | `','` | thousands separator; `null` for none |
| `prefix` / `suffix` | `''` | e.g. `"$"` / `"%"` |
| `restMs` | `0` | `0` runs once; `> 0` repeats the count after this pause (demo loops) |
| `delayMs` | `0` | pause before the count begins — for staggering several counters |
| `onComplete` | `null` | called once the count lands on `to` |
| `autoStart` | `true` | start counting at creation |

Controller also exposes: `el`, `start()`, `stop()`, `destroy()`,
`isRunning()`, `value()`. `durationMs` is floored at 1 — a negative
duration used to make the rAF progress stay negative forever and loop
without end. Reduced motion prints the final value once (a number
that never moves is the accessible version). — `src/styles/shake-loader.js`

The attention shake: the element judders in place and settles — an
invalid field, a rejected card, a row that can't be deleted.
Container-based, no CSS file; every keyframe is generated. Where
csshake rings at constant amplitude until removed, this is a damped
shake by default: the amplitude decays across the shot the way a
struck tuning fork settles, so the element reads as resisting and
giving up rather than glitching. Translate is mixed with a little
rotation — pure translate reads as sliding, the rotation is what
makes it read as shaking. Reduced motion: no shake at all.

| Option | Default | Meaning |
|---|---|---|
| `variant` | `'default'` | `'little'` (~1.5px, a polite nudge), `'default'` (~3px, a clear no), `'hard'` (~5px, alarm) |
| `durationMs` | `600` | the whole decayed shake |
| `decay` | `1` | how much the amplitude dies away: `1` settles to a quarter strength, `0` constant amplitude like csshake |
| `restMs` | `0` | `0` shakes once; `> 0` repeats after this pause (demo loops) |
| `autoStart` | `true` | shake at creation |

Controller also exposes: `el`, `start()`, `stop()`, `destroy()`,
`isRunning()`. Unknown variants fall back to the default amplitude;
`stop()` clears the inline transform so the element lands exactly
where it started.

## TypewriterLoader — `src/styles/typewriter-loader.js`

The typewriter reveal: characters arrive one at a time, left to
right, each fading up a couple of pixels as it lands, while a drawn
caret blinks at the end of the line. Distinct from ShuffleLoader —
this reveals IN ORDER (the text is being written), that one settles
out of noise (the text is being resolved). Container-based; the host
keeps the full line as its `aria-label` while the animated copy is
`aria-hidden`, so screen readers hear the sentence once, not every
character.

| Option | Default | Meaning |
|---|---|---|
| `text` | the element's text | the line to write (required, non-empty) |
| `typeMs` | `55` | milliseconds per character |
| `startDelay` | `0` | pause before the first character |
| `caret` | `true` | show the blinking caret |
| `restMs` | `1600` | the demo loop's pause per cycle |
| `onComplete` | `null` | called once when the line finishes |
| `color` | `null` | accent; omit for currentColor |
| `autoStart` | `true` | run the demo loop immediately |

Controller also exposes: `type()`, `finish()` (reveal everything
at once), `clear()`, `start()` / `stop()` / `destroy()` /
`isRunning()`, plus `line`, `chars`, `caret`. Reduced motion: the
text appears whole and the caret never blinks. `typeMs` is floored
at 8 so an instant-typing config still lands character by character
in one frame each.

## ShuffleLoader — `src/styles/shuffle-loader.js`

The reorder: a list that keeps reshuffling itself, each row gliding
from its old spot to its new one — task queues, standings,
leaderboards. The FLIP pattern (measure First, reorder Last, Invert,
Play) with this library's own reorder policy: one deterministic mover
per cycle, the last child promoted to the top by default, so demo
loops are reproducible and the eye can follow a single element
through the swap. Container-based, no CSS file; the container's
element children are the rows. Reduced motion: rows snap, no glide.

| Option | Default | Meaning |
|---|---|---|
| `intervalMs` | `2600` | the pause between shuffles — the demo loop's rhythm |
| `durationMs` | `480` | how long one glide takes |
| `moveFrom` | `'last'` | which child is promoted to the top each cycle: `'last'`, `'first'` (demotes instead), or an index |
| `easing` | fast-out curve | the glide's easing — items leave promptly, arrive gently |
| `autoStart` | `true` | shuffle on the loop immediately |

Controller also exposes: `container`, `shuffle()`, `start()`,
`stop()`, `destroy()`, `isRunning()`. Fewer than two children → no
loop. Reduced motion still promotes the row (a layout change, not
motion) but skips the glide.

## StatusDotLoader — `src/styles/statusdot-loader.js`

A presence dot: online, busy, away or offline. Deliberately **not animated** — a
dot that breathes on a roster of twenty people is noise, so the state lives in
the colour and in the accessible name, and the halo is static.

| Option | Default | Meaning |
|---|---|---|
| `state` | `'online'` | `'online'` \| `'busy'` \| `'away'` \| `'offline'` |
| `label` | the state name | spoken name for the dot |
| `size` | `8` | px |
| `ring` | `true` | a quiet static halo in the same colour |

Controller: `set(state)`, `state()`, `isRunning()` (always false), `destroy()`.

## AlertLoader — `src/styles/alert-loader.js`

An inline message — the one that lives inside a form, unlike `BannerLoader`'s
one-shot announcement. Its accent edge draws top to bottom once when it
appears and then holds. Tone decides the role: warning and error are announced
assertively (`role="alert"`), info and success politely (`role="status"`).

| Option | Default | Meaning |
|---|---|---|
| `tone` | `'info'` | `'info'` \| `'success'` \| `'warning'` \| `'error'` |
| `title` | `''` | bold first line |
| `text` | `''` | the message |
| `durationMs` | `420` | the edge draw |
| `autoStart` | `true` | draw on creation |

Controller: `play()`, `setText(t)`, `isRunning()`, `destroy()`.

## LiftLoader — `src/styles/lift-loader.js`

Hover or focus and the element rises a few pixels into a deeper shadow. This is
the whole hover vocabulary of a card grid, and it uses only transform and
shadow, so it never nudges the layout around it.

| Option | Default | Meaning |
|---|---|---|
| `rise` | `4` | px to rise |
| `scale` | `1` | optional growth (`1.012` is plenty) |
| `spring` | `220` | ms to settle back |

Controller: `lift()`, `settle()`, `isLifted()`, `isRunning()` (false), `destroy()`.
Reduced motion keeps the shadow and drops the travel.

## LinkUnderlineLoader — `src/styles/linkunderline-loader.js`

A link whose underline draws in from one edge. Focus is treated exactly like
hover — one pseudo-element, one rule — because a hover-only affordance
disappears for keyboard users.

| Option | Default | Meaning |
|---|---|---|
| `durationMs` | `240` | the draw |
| `thickness` | `1.5` | px |
| `from` | `'left'` | `'left'` \| `'right'` \| `'center'` |

Controller: `isActive()`, `isRunning()` (false), `destroy()`.

## TickerLoader — `src/styles/ticker-loader.js`

Equalizer bars, out of step: the "a stream is playing" gesture. Distinct from
`TypingLoader` (three dots in a wave) and `MarqueeLoader` (content travelling).

| Option | Default | Meaning |
|---|---|---|
| `bars` | `5` | 1–24 |
| `durationMs` | `900` | one bar's cycle |
| `staggerMs` | `90` | offset between bars |
| `color` | `null` | bar colour |
| `label` | `'Activity'` | the aria-label; pass a specific one (`'Audio playing'`, `'Sync running'`) |
| `autoStart` | `true` | play on creation |

Controller: `start()`, `stop()`, `bars`, `isRunning()`, `destroy()`.

## SparklineLoader — `src/styles/sparkline-loader.js`

A tiny trend line that draws itself once, left to right. Charts are judged by
their shape; the draw exists only to say these readings are fresh.

| Option | Default | Meaning |
|---|---|---|
| `values` | seven sample points | any numeric range |
| `width` / `height` | `96` / `28` | px |
| `durationMs` | `700` | the draw |
| `color` | `null` | stroke and fill colour |
| `area` | `true` | a faint fill under the line |
| `autoStart` | `true` | draw on creation |

Controller: `play()`, `svg`, `isRunning()`, `destroy()`. Announced as an image,
never as a chart a screen reader should parse.

## MeterLoader — `src/styles/meter-loader.js`

A quantity, not a goal: disk used, stock level, signal strength. `tone: 'auto'`
turns it warm past 70 and red past 90.

| Option | Default | Meaning |
|---|---|---|
| `value` | `0` | 0–100 |
| `tone` | `'auto'` | `'auto'` \| `'ok'` \| `'warn'` \| `'bad'` |
| `warnAt` | `70` | auto-tone warn threshold, 0–100 |
| `badAt` | `90` | auto-tone bad threshold, 0–100 |
| `thickness` | `6` | px |
| `durationMs` | `600` | the fill |
| `label` | `'Level'` | accessible name |
| `autoStart` | `true` | fill on creation |

Controller: `set(v)`, `value()`, `fill`, `isRunning()`, `destroy()`. Uses
`role="meter"` with `aria-valuenow`.

## ProgressRingLoader — `src/styles/progressring-loader.js`

A determinate ring whose arc closes as the value rises, with the number in the
middle — for tiles where a line would be too wide. `ProgressLoader` fills along
an arbitrary path; this is the small circular sibling.

| Option | Default | Meaning |
|---|---|---|
| `value` | `0` | 0–100 |
| `size` / `thickness` | `44` / `4` | px |
| `color` | `null` | arc colour |
| `track` | `true` | draw the empty circle |
| `durationMs` | `700` | the sweep |
| `label` | `'Progress'` | accessible name |
| `showValue` | `true` | number in the middle |

Controller: `set(v)`, `value()`, `arc`, `isRunning()`, `destroy()`.

## NotificationBadgeLoader — `src/styles/notificationbadge-loader.js`

A count pinned to the corner of its host that **bumps once** when it changes.
A badge that animates forever is a demand for attention; one that bumps is news.

| Option | Default | Meaning |
|---|---|---|
| `count` | `0` | hidden at 0 |
| `max` | `99` | above this it reads `99+` |
| `dot` | `false` | no number, just a dot |
| `durationMs` | `260` | the bump |
| `label` | `null` | prefix for the accessible name |

Controller: `set(n)`, `value()`, `badge`, `isRunning()`, `destroy()`.

## CountdownLoader — `src/styles/countdown-loader.js`

A countdown that reads the clock instead of decrementing a variable, so a tab
throttled in the background still shows the right time on return. The last
`warnAt` seconds turn warm.

| Option | Default | Meaning |
|---|---|---|
| `seconds` | `30` | from here to zero |
| `format` | `'mm:ss'` | `'mm:ss'` \| `'ss'` |
| `warnAt` | `10` | seconds at which it turns warm |
| `onDone` | `null` | called at zero |
| `autoStart` | `true` | start immediately |

Controller: `start()`, `stop()`, `set(secs)`, `remaining()`, `isRunning()`
(true only while the timer is live), `destroy()`. One timeout per second, no
rAF loop, and digits are tabular so the width never jitters.

## QuoteFadeLoader — `src/styles/quotefade-loader.js`

One testimonial leaves as the next arrives. The stage reserves the **tallest**
quote's height up front, so a longer quote never shoves the page below it.

| Option | Default | Meaning |
|---|---|---|
| `quotes` | `[]` | `[{ text, author }]` or strings |
| `intervalMs` | `4200` | rotation |
| `durationMs` | `520` | the exchange |
| `autoStart` | `true` | rotate on creation |

Controller: `next()`, `start()`, `stop()`, `index()`, `isRunning()` (true only
while a swap is in flight), `destroy()`.
## ChipLoader — `src/styles/chip-loader.js`

A pill for a tag, a filter or an entity. The difference from a badge is the
dismiss: `removable: true` adds a button that is a real keyboard target with
its own accessible name.

| Option | Default | Meaning |
|---|---|---|
| `label` | `''` | the chip's text |
| `tone` | `'neutral'` | `'neutral'` \| `'accent'` \| `'ok'` \| `'warn'` |
| `removable` | `false` | show the dismiss button |
| `avatar` | `null` | initials shown first |
| `onRemove` | `null` | called after the chip leaves the DOM |

Controller: `label()`, `setLabel(t)`, `setTone(tone)`, `remove()`, `isRunning()`
(false), `destroy()`.

## ToggletipLoader — `src/styles/toggletip-loader.js`

A disclosure bubble opened by a button, not by hover. `TooltipLoader` is the
hover affordance; this is the one you can reach by touch and by keyboard, and
the only one that should ever hold content a reader has to act on.

| Option | Default | Meaning |
|---|---|---|
| `content` | `''` | text or HTML in the bubble |
| `label` | `null` | the trigger's accessible name |
| `placement` | `'top'` | `'top'` \| `'bottom'` |
| `icon` | `true` | draw the small glyph when the trigger is empty |

Controller: `open()`, `close()`, `toggle()`, `isOpen()`, `isRunning()`,
`destroy()`. The trigger is a `role="button"` with `aria-expanded`; Escape
closes and returns focus; a pointer-down outside closes.

## ThemeSwitchLoader — `src/styles/theme-switch-loader.js`

Light, dark or system in one control with a single measured indicator. It
reports the mode and calls `onChange`; applying the theme is the app's job,
which keeps the component honest about what it knows.

| Option | Default | Meaning |
|---|---|---|
| `value` | `'system'` | `'light'` \| `'dark'` \| `'system'` |
| `modes` | all three | which modes to offer |
| `labels` | `{}` | override a mode's spoken name |
| `onChange` | `null` | called with the new mode |
| `durationMs` | `260` | the indicator's travel |

Controller: `value()`, `set(mode)`, `refresh()` (after a resize), `buttons`,
`isRunning()` (false), `destroy()`. `role="radiogroup"` with arrow, Home and
End keys.

## CopyButtonLoader — `src/styles/copy-button-loader.js`

Copy a value and say so. The label and glyph fold to a tick for `holdMs`, then
return — the confirmation is the feature.

| Option | Default | Meaning |
|---|---|---|
| `text` | the element's text | what to copy |
| `label` / `copiedLabel` | `'Copy'` / `'Copied'` | the two states |
| `holdMs` | `1400` | how long the confirmation stays |
| `onCopy` | `null` | called with the copied text |

Controller: `copy()`, `text()`, `setText(t)`, `copied()`, `isRunning()`
(true while the confirmation is up), `destroy()`. Falls back to a hidden
textarea when the clipboard API is unavailable; Enter and Space also copy.

## BookmarkLoader — `src/styles/bookmark-loader.js`

A save toggle. Pressing fills the outline and pops once; pressing again empties
it quietly. `aria-pressed` carries the state, so the fill is never the only
signal.

| Option | Default | Meaning |
|---|---|---|
| `saved` | `false` | starting state |
| `label` | `'Save'` | accessible name |
| `onChange` | `null` | called with the new boolean |

Controller: `toggle()`, `set(saved)`, `value()`, `svg`, `isRunning()`,
`destroy()`.

## IconButtonLoader — `src/styles/icon-button-loader.js`

A square icon button that answers a press with a ring expanding from the glyph.
The button itself never moves, which is what keeps a toolbar still.

| Option | Default | Meaning |
|---|---|---|
| `label` | `'Button'` | accessible name |
| `tone` | `'neutral'` | `'neutral'` \| `'accent'` \| `'danger'` |
| `size` | `30` | px |
| `durationMs` | `380` | one press ring |
| `onPress` | `null` | called on activate |

Controller: `press()`, `isRunning()`, `destroy()`.

## StepperInputLoader — `src/styles/stepper-input-loader.js`

A quantity field with − and +: the buttons clamp, the field takes typing, and
arrow keys nudge. A change you did not type is announced politely.

| Option | Default | Meaning |
|---|---|---|
| `value` | `1` | starting value |
| `min` / `max` | `0` / `99` | the clamp |
| `step` | `1` | how much one press moves |
| `label` | `'Quantity'` | accessible name |
| `onChange` | `null` | called with the clamped number |

Controller: `value()`, `set(n)`, `field`, `isRunning()` (false), `destroy()`.

## TagInputLoader — `src/styles/tag-input-loader.js`

A token field. Enter or comma adds a tag, Backspace on an empty field removes
the last one, and every tag has its own dismiss button.

| Option | Default | Meaning |
|---|---|---|
| `tags` | `[]` | starting tags |
| `placeholder` | `'Add a tag…'` | the empty field's hint |
| `label` | `'Tags'` | accessible name |
| `max` | `24` | how many fit |
| `onChange` | `null` | called with the array |

Controller: `add(tag)`, `remove(i)`, `tags()`, `set(tags)`, `field`,
`isRunning()` (false), `destroy()`. Duplicates are refused.

## VotingLoader — `src/styles/voting-loader.js`

Two arrows and a score. A vote bumps the number once in the direction moved;
pressing the same arrow again takes it back (Reddit-style).

| Option | Default | Meaning |
|---|---|---|
| `value` | `0` | current score |
| `label` | `'Score'` | accessible name |
| `onChange` | `null` | called with `(score, direction)` |

Controller: `vote(dir)`, `value()`, `state()` (−1, 0 or 1), `set(n)`,
`isRunning()` (false), `destroy()`. Direction is in `aria-pressed`.

## SubscribeLoader — `src/styles/subscribe-loader.js`

An inline subscribe field: on submit the field is replaced by a drawn tick and a
line of confirmation. A form that clears itself silently reads as a failure, so
the swap is the feedback.

| Option | Default | Meaning |
|---|---|---|
| `placeholder` | `'you@example.com'` | the field's hint |
| `buttonLabel` | `'Subscribe'` | the button |
| `successText` | `"You're on the list."` | the confirmation |
| `onSubscribe` | `null` | called with the address |

Controller: `submit(address)`, `isDone()`, `field`, `isRunning()`, `destroy()`.
The address is validated on the server's terms — format only — and a bad one is
announced through `role="alert"`.

## FabLoader — `src/styles/fab-loader.js`

A floating action button that opens into its actions. Closed actions are out of
the tab order and non-interactive; Escape closes and returns focus to the
trigger. That is what makes an expanding FAB usable on a keyboard.

| Option | Default | Meaning |
|---|---|---|
| `actions` | `[]` | `[{ label, icon, onClick }]` |
| `label` | `'Actions'` | the trigger's accessible name |
| `durationMs` | `260` | the fan-out |

Controller: `open()`, `close()`, `toggle()`, `isOpen()`, `trigger`, `items`,
`isRunning()` (false), `destroy()`.

## CharCounterLoader — `src/styles/char-counter-loader.js`

A live count under a field: plain, then warm past `warnAt`, then red once the
limit is passed. It counts characters because that is what a limit is.

| Option | Default | Meaning |
|---|---|---|
| `target` | required | the field to watch |
| `max` | `280` | the limit |
| `warnAt` | `0.8` | fraction at which it turns warm |

Controller: `count()`, `update()`, `isRunning()` (false), `destroy()`. The
element is `aria-live="polite"`, so the number is spoken but not shouted.
## TabBarLoader — `src/styles/tab-bar-loader.js`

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
| `durationMs` | `180` | one open (close runs at 0.7×) |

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
| `direction` | `'none'` | `'none'` \| `'asc'` \| `'desc'` |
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
| `direction` | `'left'` | `'left'` \| `'right'` |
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

Controller: `push({ text, tone, sticky })` (returns an id; `tone` is
`success | error | warning | info`), `dismiss(id)`,
`clear()`, `count()`, `ids()`, `isRunning()` (true while any timer is live),
`destroy()`. The container is `role="status" aria-live="polite"
aria-relevant="add remove"`, so additions and removals are both announced.
## DropzoneLoader — `src/styles/drop-zone-loader.js`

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
| `placement` | `'bottom'` | `'bottom'` \| `'top'` |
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
| `onChoose` | `null` | called with `'accept'` \| `'decline'` |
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
| `onLoad` | `null` | called when the real image finishes loading |
| `onError` | `null` | called when it fails to load |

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
| `direction` | `'left'` | `'left'` \| `'right'` \| `'up'` |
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
| `onToggle` | `null` | called with `(isCompact)` when the state flips |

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
## LiquidHoverLoader — `src/styles/liquid-hover-loader.js`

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

Controller: `isTracking()`, `blob`, `isRunning()` (false — it is CSS
transitions driven by pointer events), `destroy()`. Reduced motion removes the
blob entirely rather than freezing it mid-button.

## GlowFollowLoader — `src/styles/glow-follow-loader.js`

A radial light that lives where the pointer is. Two custom properties and one
`radial-gradient`, so tracking costs no per-frame work at all — this is the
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
| `count` | `8` | tiles (1–20) |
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
measured from the target cell — an index alone cannot know the gaps — and
arrow keys move by one cell or one row.
## FlipMoveLoader — `src/styles/flip-move-loader.js`

Any list, animated on **insert, remove and reorder**, using FLIP: record every
child's box, let the DOM change, measure again, then run each survivor from where
it was to where it is. It knows nothing about what the list contains.

`SortableLoader` animates *dragging* a row; `RevealLoader` animates a list
*arriving*. Neither animates the list *changing* — which is the transition a
todo list, a filter result or a toast queue actually needs.

| Option | Default | Meaning |
|---|---|---|
| `durationMs` | `280` | the move |
| `enterMs` | `200` | a new child's fade-in |
| `staggerMs` | `0` | delay per child, in document order |
| `easing` | a springy cubic-bezier | the travel |
| `observe` | `true` | watch the child list with a `MutationObserver` |

Controller: `takeSnapshot()`, `play()`, `mutate(fn)` (snapshot, run your change,
play on the next frame — the one call most callers want), `observe(on)`,
`isRunning()` (true only while a move is in flight), `destroy()`.

Two measurements, then transforms only: after the first frame the list costs a
layout per animation but no reflow per child. Reduced motion skips the move
entirely rather than narrowing it.
## CharFlipLoader — `src/styles/char-flip-loader.js`

Each letter turns on its own axis, one after another, so a word arrives like a
split-flap board. `TextRotateLoader` slides a whole word, `ShuffleLoader`
scrambles glyphs, this one turns individual characters in space.

| Option | Default | Meaning |
|---|---|---|
| `text` | the element's text | what to flip |
| `durationMs` | `420` | one glyph's turn |
| `staggerMs` | `45` | delay between glyphs |
| `intervalMs` | `0` | repeat every n ms; `0` plays once |
| `axis` | `'x'` | `'x'` \| `'y'` |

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
| `shape` | `'perspective'` | `'perspective'` \| `'cylinder'` \| `'diagonal'` |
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
| `color` | `null` | accent; omit for currentColor |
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
| `side` | `'right'` | `'right'` \| `'left'` |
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
| `origin` | `'top'` | `'top'` \| `'bottom'` |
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
the grid, one element for the wave. The wave is a translated highlight band
clipped to the grid's lines, so the disturbance reads as moving along the
lines themselves rather than floating over them — direction, wavelength and
amplitude are options, and reduced motion renders the grid at rest.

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

## ScrollVelocityLoader — `src/styles/scrollvelocity-loader.js`

A marquee that answers the page: at rest it drifts at `speed`, and while
you scroll it picks up speed in the direction you are going, then eases
back over roughly a third of a second. Built from the children the
container already has, like `MarqueeLoader`, but coupled to the reader
instead of running on a fixed loop.

| option | default | meaning |
|---|---|---|
| `speed` | `40` | pixels per second at rest |
| `direction` | `'left'` | `'left'` or `'right'` |
| `reactivity` | `1.6` | how hard scrolling pushes it, 0–4; `0` makes it a plain marquee |
| `gap` | `40` | pixels between items and between copies |
| `pauseOnHover` | `false` | hover parks the row so a line can be read |
| `autoStart` | `true` | start immediately |

Controller: `start()`, `stop()`, `pause()`, `resume()`, `destroy()`,
`isRunning()`, `velocityFactor()` (the current coupling, exposed so a
test can prove the row reacts to a scroll). Only the first copy of the
content is exposed to a screen reader; the copies that make the wrap
seamless are `aria-hidden`. The scroll listener reads the offset once
per frame, never once per event, and the row is stopped whenever it is
offscreen or the tab is hidden.

## DitherFieldLoader — `src/styles/dither-loader.js`

A light field printed as one-bit dots: a procedural value is compared
against a 4×4 Bayer threshold per cell, so each cell is either ink or
ground. The result is a halftone / 1-bit-display texture that is
monochrome by construction — there is no colour to get wrong.

| option | default | meaning |
|---|---|---|
| `cell` | `6` | dot pitch in CSS pixels; 4 is fine print, 10 a coarse screen |
| `pattern` | `'orb'` | `'orb'`, `'waves'` or `'dunes'` |
| `speed` | `0.6` | drift speed; `0` freezes the field |
| `contrast` | `1` | `0.5` flattens the field, `2` hardens it |
| `ink` | the ink role | colour of a lit cell |
| `ground` | `null` | colour of an unlit cell; `null` leaves it transparent |
| `autoStart` | `true` | start drifting immediately |

Controller: `start()`, `stop()`, `pause()`, `resume()`, `draw()`,
`step(ms)` (advance and draw once — the deterministic path a test
uses), `destroy()`, `isRunning()`, `cellSize()`. The canvas is
`aria-hidden` and `pointer-events: none`, draws at DPR capped to 2, and
is stopped while offscreen.

## ParticleFieldLoader — `src/styles/particlefield-loader.js`

A rotating cloud of points in real perspective: each point is rotated,
projected through a camera and drawn larger and brighter the nearer it
is. The field leans toward the pointer and eases back on leave.

| option | default | meaning |
|---|---|---|
| `count` | `220` | points, 8–900 |
| `speed` | `0.35` | radians per second of spin |
| `fov` | `1.6` | perspective strength; higher is flatter |
| `tilt` | `0.35` | radians the cloud is tipped toward the viewer |
| `pointer` | `1` | how far it leans toward the pointer, 0–3 |
| `shape` | `'sphere'` | `'sphere'` (a solid ball), `'shell'` (surface only), `'ring'` or `'sheet'` |
| `dot` | `1.9` | point radius in CSS pixels at the near plane |
| `near` / `far` | paper / ink roles | the two ends of the depth ramp |

Controller: `start()`, `stop()`, `pause()`, `resume()`, `step(ms)`,
`destroy()`, `isRunning()`, `points()`. The point set is generated from
a fixed seed, so the same field appears on every mount and a screenshot
means something. One canvas pass per frame, no per-frame allocation.

## TextIlluminateLoader — `src/styles/textilluminate-loader.js`

A sentence that lights up word by word as it crosses the viewport. Each
word is an inline span; one progress number — where the element sits
between the bottom and the top of the viewport — drives every word's
opacity, so the line arrives left to right as the reader scrolls.

| option | default | meaning |
|---|---|---|
| `dim` | `0.18` | opacity of a word that has not lit yet |
| `lit` | `1` | opacity of a word that has |
| `spread` | `0.32` | how much of the ramp one word takes; below 1 words overlap, above 1 they arrive in strict sequence |
| `dir` | `'up'` | `'up'` lights as the element rises, `'down'` as it descends |
| `autoStart` | `true` | follow the scroll; `false` reveals immediately |

`reveal()` lights the whole sentence at once (a hero already on screen).
Text is split into words, never characters: a character split breaks
screen readers, copy-paste and text selection. Controller: `reveal()`,
`apply(p)`, `progress()`, `words()`, `destroy()`, `isRunning()`.
`destroy()` puts the sentence back as plain text. Reduced motion reveals
immediately, and only opacity changes, so the sentence is selectable at
every stage.

## Solid3DLoader — `src/styles/solid3d-loader.js`

An interactive 3D object drawn in WebGL: a generated mesh, a key light, a
studio sky it reflects, and a camera that answers the scroll. Drag to turn
it — the object keeps turning for a beat after release, which is what
makes it read as an object with mass rather than a slider.

This is the first style built on TraceLoop's own GL foundation
(`src/webgl/gl-core.js`, `gl-geometry.js`, `gl-shell.js`): WebGL is a
browser API, so real 3D here costs no dependency. Geometry is generated,
never loaded, so the whole scene is source and looks identical on every
mount.

| option | default | meaning |
|---|---|---|
| `shape` | `'icosahedron'` | `'icosahedron'`, `'sphere'`, `'torus'` or `'box'` |
| `detail` | `1` | subdivision / tessellation, 0–3 |
| `material` | `'matte'` | `'matte'`, `'metal'`, `'glass'` or `'wire'` |
| `speed` | `0.18` | idle rotation, radians per second; `0` holds still until dragged |
| `light` | `1` | key-light intensity, 0–2 |
| `zoom` | `1` | camera distance factor, 0.6–1.8 |
| `scroll` | `0.6` | how far the scroll tips the object, 0–2 |
| `pointer` | `true` | drag to turn |
| `tone` | per material | override the base tone, 0–1 grey |

Controller: `start()`, `stop()`, `pause()`, `resume()`, `step(ms)` (one
frame, for tests and captures), `isRunning()`, `setShape()`,
`setMaterial()`, `setSpeed()`, `setLight()`, `setZoom()`, `reset()`,
`destroy()`. The canvas is `aria-hidden`, DPR is capped at 2, the loop
stops offscreen and on a hidden tab, and reduced motion draws one lit
frame at rest — dragging still works there, because that is the user
asking for movement. Where WebGL is unavailable the host shows a quiet
"I need WebGL" note instead of a dead rectangle.

Materials are stylised rather than physical: there is no environment map
and no refraction pass. Metal is a two-lobe specular plus a
reflection-vector sky; glass is a frosted surface with a bright rim.

## FloatingPanelLoader — `src/styles/floatingpanel-loader.js`

A panel that owns its position: drag the title bar, arrow-key it when
the bar is focused, and it raises above its siblings on press. The body is
your HTML; the panel never leaves its anchor's bounds.

| Option | Default | Meaning |
|---|---|---|
| `title` | `'Panel'` | bar text and accessible name |
| `html` | `''` | body content |
| `x`, `y` | `24, 24` | initial offset inside the anchor |
| `width` | `260` | px |
| `onClose` | `null` | called when the panel closes |

Controller: `move(x, y)`, `position()`, `close()`, `destroy()`.

## EditableLoader — `src/styles/editable-loader.js`

Text at rest, a real field when active. Enter or blur commits, Escape
cancels, and a pencil affordance appears on hover so the resting state carries
no chrome.

| Option | Default | Meaning |
|---|---|---|
| `value` | `''` | initial text |
| `placeholder` | `'Click to edit'` | shown when empty |
| `multiline` | `false` | textarea instead of input |
| `maxLength` | `120` | hard cap on the committed value |
| `onSave` | `null` | called with the committed string |

Controller: `get()`, `set(v)`, `begin()`, `commit()`, `cancel()`, `destroy()`.

## KnobLoader — `src/styles/knob-loader.js`

A dial with a 270-degree arc: drag vertically, arrow keys step,
Home/End bound. A real aria slider — role, valuemin, valuemax, valuenow —
with the arc as a stroke path like every other path in the library.

| Option | Default | Meaning |
|---|---|---|
| `value` | `0` | 0-100 |
| `size` | `84` | px, square |
| `color` | `null` | accent; omit for currentColor |
| `label` | `'Value'` | accessible name |
| `step` | `2` | keyboard step |
| `onInput` | `null` | called with the value on change |

Controller: `get()`, `set(v)`, `destroy()`.

## MentionLoader — `src/styles/mention-loader.js`

Type the trigger character and a suggestion card opens below the field:
arrow keys navigate, Enter inserts the token, Escape closes. A real combobox
pattern (aria-expanded, listbox, options). The list sits below the field —
caret-precise positioning needs a mirror div and belongs to a framework.

| Option | Default | Meaning |
|---|---|---|
| `trigger` | `'@'` | the character that opens the list |
| `people` | `[]` | `[{ name, title }]` or strings |
| `placeholder` | `'Mention with @'` | |
| `onToken` | `null` | called with the chosen person |

Controller: `get()`, `set(v)`, `openList()`, `closeList()`, `isOpen()`, `destroy()`.

## SplitButtonLoader — `src/styles/splitbutton-loader.js`

The main action fires directly; the caret opens a real menu — arrow
keys, Enter, Escape, outside-click via the shared dismissable layer.

| Option | Default | Meaning |
|---|---|---|
| `label` | `'Action'` | the main button's text |
| `items` | `[]` | `[{ label, value, danger }]` |
| `onAction` | `null` | called with the item's value, or `null` for the main action |

Controller: `openMenu()`, `closeMenu()`, `isOpen()`, `destroy()`.

## PickListLoader — `src/styles/picklist-loader.js`

Candidates on the left, chosen on the right. Click a row (or the arrow
buttons) to move it; the connector stroke draws once per transfer so the move
reads as a move.

| Option | Default | Meaning |
|---|---|---|
| `source` | `[]` | strings or `{ id, label }` |
| `target` | `[]` | |
| `labels` | `['Available','Chosen']` | panel headings |
| `onChange` | `null` | called with `{ source, target }` |

Controller: `get()`, `move(index, direction)`, `destroy()`.

## CascadeLoader — `src/styles/cascade-loader.js`

Columns render beside each other; picking in one reveals its children
in the next, with a staggered entrance. The chosen path reads in the value
line.

| Option | Default | Meaning |
|---|---|---|
| `tree` | `[]` | `[{ label, children: [same shape] }]` |
| `placeholder` | `'Choose…'` | |
| `onSelect` | `null` | called with the labels down the path at a leaf |

Controller: `get()` (index path), `labels()`, `reset()`, `destroy()`.

## LightboxLoader — `src/styles/lightbox-loader.js`

The stage scales out of the thumbnail and closes back into it; arrows
and Escape work, the backdrop traps focus, and the caption counts.

| Option | Default | Meaning |
|---|---|---|
| `items` | `[]` | `[{ src, alt }]` |
| `index` | `0` | item shown in the trigger strip |
| `onIndex` | `null` | called with the index on change |

Controller: `open()`, `close()`, `go(dir)`, `index()`, `isOpen()`, `destroy()`.

## DataScrollerLoader — `src/styles/datascroller-loader.js`

The list grows as you approach the bottom; while the next page loads the
tail is skeleton rows, so waiting has a shape. A sentinel drives it and a
manual More button works everywhere, including where IntersectionObserver
does not fire.

| Option | Default | Meaning |
|---|---|---|
| `rows` | `[]` | strings or `{ label, meta }` |
| `pageSize` | `5` | |
| `loadMore` | `null` | `(done)` — call `done(newRows)`; `done([])` finishes |
| `rowHtml` | `null` | optional `(row) => html` |

Controller: `append(rows)`, `finish()`, `isLoading()`, `count()`, `destroy()`.

## TerminalLoader — `src/styles/terminal-loader.js`

You own the command handler; this owns the transcript: prompt line,
typed echo, output lines, and a caret that blinks only while a command runs.
A handler that never calls done is released after eight seconds.

| Option | Default | Meaning |
|---|---|---|
| `prompt` | `'$'` | |
| `greeting` | `''` | initial line(s) |
| `onCommand` | `null` | `(cmd, done)` — call `done(lines)` to print |

Controller: `print(text, cls)`, `input`, `focus()`, `clear()`, `isRunning()`, `destroy()`.

## DatePickerLoader — `src/styles/datepicker-loader.js`

A real ARIA calendar grid: arrows move focus across the weeks,
Enter selects, PageUp/PageDown change month, and the month slide is the one
motion. With a `trigger` the grid becomes a popover under the input, placed
by the shared positioner and closed by Escape and outside presses.

| Option | Default | Meaning |
|---|---|---|
| `value` | `null` | selected date: `Date` or `'YYYY-MM-DD'` |
| `weekStartsOn` | `1` | `0` = Sunday, `1` = Monday |
| `min`, `max` | `null` | disable days outside the range |
| `trigger` | `null` | input element/selector; popover mode when set |
| `onSelect` | `null` | called with the chosen `Date` |

Controller: `get()`, `set(v)`, `show()`, `hide()`, `isOpen()`, `destroy()`.

## TextareaLoader — `src/styles/textarea-loader.js`

The field grows with its content between a row floor and ceiling, then
scrolls. With `maxLength` a live count rides the footer; `invalid(msg)` shakes
once and says why — durable text first, motion second, nothing under reduced
motion.

| Option | Default | Meaning |
|---|---|---|
| `label` | `null` | visible label above the field |
| `value` | `''` | initial text |
| `placeholder` | `''` | |
| `minRows` | `3` | height floor, in rows |
| `maxRows` | `8` | height ceiling; beyond it the field scrolls |
| `maxLength` | `0` | `0` = no counter; otherwise a live count |
| `onInput` | `null` | called with the value as it changes |

Controller: `get()`, `set(v)`, `invalid(msg)`, `clearInvalid()`, `focus()`, `destroy()`.

## TableLoader — `src/styles/table-loader.js`

A real <table> — thead, tbody, th scope=col, so the accessibility is
the element, not an aria re-creation. Sortable headers carry aria-sort and
arrow between columns; rows FLIP to their new positions on a sort at state
scale (160ms, transform only, collapsed under reduced motion).

| Option | Default | Meaning |
|---|---|---|
| `columns` | `[]` | `[{ key, label, align?, width? }]` |
| `rows` | `[]` | row objects keyed by column key |
| `sortable` | `true` | headers sort on click |
| `zebra` | `true` | odd-row tint |
| `dense` | `false` | tighter row height |
| `caption` | `null` | accessible table caption |
| `empty` | `'No rows'` | message when rows is empty |
| `onRowClick` | `null` | called with (row, index); rows become focusable |
| `onSort` | `null` | called with `{ key, dir }` |

Controller: `setRows(rows)`, `sort(key, dir)`, `getSort()`, `destroy()`.

## TimePickerLoader — `src/styles/timepicker-loader.js`

Two steppers either side of a colon, each a real spinbutton
(role, valuemin, valuemax, valuenow, arrow keys, typed entry); minutes step
in fives by default and wrap within the hour. The value line is a live
region reading HH:MM.

| Option | Default | Meaning |
|---|---|---|
| `value` | `'09:00'` | `'HH:MM'` or a Date (local time used) |
| `minuteStep` | `5` | minute stepper increment, 1-30 |
| `format24` | `true` | 24-hour value line; false adds an AM/PM toggle |
| `label` | `'Time'` | accessible group name |
| `onChange` | `null` | called with `'HH:MM'` |

Controller: `get()`, `set(v)`, `bumpHour(n)`, `bumpMinute(n)`, `destroy()`.

## RichTextLoader — `src/styles/richtext-loader.js`

A contenteditable rich text field with a real toolbar: bold, italic,
underline, bullet and numbered lists, link, clear formatting. Built on
`document.execCommand` — deprecated in the specs, but the only
zero-dependency way to edit rich text across browsers, and the header
says so. The counter counts words, not characters, and says so; the
toolbar is a real `role="toolbar"` whose buttons carry `aria-pressed`
from `queryCommandState`, and the placeholder lives in the DOM (an
attribute read by `::before`) because `:empty` lies once a stray `<br>`
arrives. The style owns an inner `.tlrt-shell` — never trust the
consumer box's display.

| Option | Default | Meaning |
|---|---|---|
| `label` | `null` | visible label above the editor |
| `html` | `''` | initial content (developer-provided markup) |
| `placeholder` | `''` | shown while the field is empty |
| `minRows` | `4` | height floor, in rows |
| `maxRows` | `12` | height ceiling; beyond it the field scrolls |
| `maxWords` | `0` | 0 = no counter; otherwise a live word count |
| `onInput` | `null` | called with the html as it changes |

Controller: `getHTML()`, `getText()`, `wordCount()`, `setHTML(html)`,
`focus()`, `destroy()`.

## CubeFieldLoader — `src/styles/cubefield-loader.js`

A field of cubes waving in depth: real WebGL geometry, one merged
buffer, one draw call. The wave lives in the vertex shader — every cube
carries its centre and phase as attributes, so the CPU draws one static
buffer and the GPU does the motion. The pointer pans the camera; far
rows sink into the page through a depth fade.

`fill: "background"` mounts the canvas fixed behind the page's content
at `z-index: -1` — above the page's own background, below every content
element, so the consumer adds nothing: no stacking context to manage,
no z-index arms race. The canvas renders at devicePixelRatio 1 without
MSAA (a dim full-bleed surface nobody inspects up close; on software GL
the full-rate surface is the difference between a page and a crash),
pointer events are off, and the pointer listeners move to the window so
the whole page steers the backdrop.

| Option | Default | Meaning |
|---|---|---|
| `cols` / `rows` | `10` / `6` | field dimensions |
| `size` | `0.34` | cube edge length |
| `gap` | `0.72` | spacing factor between cube centres |
| `wave` | `1` | wave amplitude factor, 0–2 |
| `speed` | `1` | wave speed factor, 0–3 |
| `depth` | `1` | camera distance factor, 0.7–1.6 |
| `pointer` | `true` | the pointer pans the view |
| `fill` | `'panel'` | `'panel'` or `'background'` |
| `tone` | `null` | override the base tone (0–1 grey) |
| `accent` | `null` | `{ corner, tone, strength }` — one corner cluster in the paper tone |
| `mix` | `0` | a deterministic sprinkle of bright cubes through the field (0–0.3); inside the accent corner it inverts, leaving a few dark cubes among the bright |

Controller: `setWave(v)`, `setSpeed(v)`, `setDepth(v)`, `pause()`,
`resume()`, `step(ms)`, `destroy()`. Reduced motion shows the field
frozen mid-wave; pointer panning still works.

## WireGlobeLoader — `src/styles/wireglobe-loader.js`

A wireframe globe: latitude rings and longitude meridians as real GL
lines, node points at the crossings. One rule for everything —
brightness is depth: the vertex shader derives each vertex's shade from
its view-space distance, so the far side sinks into the page and the
near side reads. Drag to steer.

| Option | Default | Meaning |
|---|---|---|
| `rings` | `9` | latitude rings, 3–18 |
| `meridians` | `12` | longitude meridians, 3–24 |
| `nodes` | `true` | points at the crossings |
| `speed` | `0.16` | idle spin, radians per second |
| `zoom` | `1` | camera distance factor, 0.7–1.8 |
| `pointer` | `true` | drag to steer |
| `tone` | `null` | override the line tone (0–1 grey) |

Controller: `setSpeed(v)` (takes effect on the next create — the orbit
helper's idle rate is fixed at construction), `pause()`, `resume()`,
`step(ms)`, `destroy()`.

## GyroLoader — `src/styles/gyro-loader.js`

The gyroscope: concentric rings, each rotating about its own world axis,
with a bright core and dots riding every ring. A perfect circle spinning
about its own normal shows nothing — the visible motion is each ring's
PLANE tumbling, which the dots accent: they reveal direction and speed,
and they pass in front of and behind the core. Same rule as WireGlobe —
brightness is depth, the far side of every ring sinks into the page.

| Option | Default | Meaning |
|---|---|---|
| `rings` | `3` | concentric rings, 2–4 |
| `speed` | `1` | rate multiplier for every ring, 0–3 |
| `dots` | `true` | riding dots that reveal each ring's spin |
| `zoom` | `1` | camera distance factor, 0.7–1.8 |
| `tone` | `null` | override the ring tone (0–1 grey) |

Controller: `setSpeed(v)`, `pause()`, `resume()`, `step(ms)`, `destroy()`.
Reduced motion holds the rings at staggered resting angles — the frame is
complete on the first paint and never tumbles.

## PressLoader — `src/styles/press-loader.js`

The canonical touch feedback: the element dips to 0.96 under the pointer
over 150ms ease-out and settles back over 220ms on the spring. A pressed
control that does not answer the hand feels broken; scale IS the
acknowledgement. Binds pointerdown/pointerup itself; `bind: false` hands
control to the caller. A disabled control never scales.

| Option | Default | Meaning |
|---|---|---|
| `scale` | `0.96` | the pressed scale, 0.9–0.99 |
| `pressMs` | `150` | the dip down |
| `settleMs` | `220` | the release back |
| `bind` | `true` | answer pointerdown/pointerup on the element |

Controller: `press()`, `release()`, `stop()`, `destroy()`. Reduced motion:
no dip; the control answers through its own active styles.

## IconSwapLoader — `src/styles/iconswap-loader.js`

A two-icon cross-fade: the outgoing icon scales to 0.25 through a 4px
blur while the incoming grows from exactly that state. Both faces stay
mounted in one grid cell, so the swap never reflows the control. The
play/pause flip, copy/copied, the eye that opens and closes.

| Option | Default | Meaning |
|---|---|---|
| `alt` | — (required) | the alternate icon: HTML string or element |
| `durationMs` | `300` | one cross-fade |
| `blurPx` | `4` | the blur the icons travel through |

Controller: `toggle()`, `set(showAlt)`, `isAlt()`, `destroy()`. Reduced
motion: the icons still swap, instantly — the state change is
information, only the journey is decoration.

## PopLoader — `src/styles/pop-loader.js`

The confirmation pop: the element surges past rest to the overshoot peak
and the spring's own damping brings it home. The saved, added, sent
moment — feedback that says yes with its whole body.

| Option | Default | Meaning |
|---|---|---|
| `scale` | `1.12` | the overshoot peak, 1.02–1.3 |
| `autoStart` | `false` | play on create — pop is event-triggered; the option makes the four attention-gesture styles' API shape uniform |
| `durationMs` | `450` | the whole pop |
| `restMs` | `0` | 0 plays once; > 0 repeats after this pause |

Controller: `play()`, `stop()`, `destroy()`. Reduced motion: no pop.

## WiggleLoader — `src/styles/wiggle-loader.js`

The attention wobble: the element rocks side to side on its base —
rotation only, pivoted at the bottom centre — and the angle decays the
way a struck bell settles. Where the shake says no, the wiggle says
over here: a notification bell, an unwatched tab, a feature hint.

| Option | Default | Meaning |
|---|---|---|
| `variant` | `"default"` | `"little"` ~2°, `"default"` ~4°, `"hard"` ~7° |
| `durationMs` | `520` | the whole decayed wobble |
| `decay` | `1` | how much the angle dies away, 0–1 |
| `cycles` | `2.5` | full left-right cycles, 1–6 |
| `restMs` | `0` | 0 wobbles once; > 0 repeats after this pause |

Controller: `start()`, `stop()`, `destroy()`. Reduced motion: no wobble.

## FlashLoader — `src/styles/flash-loader.js`

A single pulse of brightness across the element and gone — a filter
brightness curve over the element's own pixels, so it works on anything
without knowing what is inside. Fast rise, slower decay: the afterimage
is the confirmation. The just-saved, row-copied moment.

| Option | Default | Meaning |
|---|---|---|
| `intensity` | `1.35` | the brightness peak, 1.05–1.8 |
| `autoStart` | `false` | play on create — flash is event-triggered; the option makes the four attention-gesture styles' API shape uniform |
| `durationMs` | `450` | the whole pulse |
| `restMs` | `0` | 0 flashes once; > 0 repeats after this pause |

Controller: `play()`, `stop()`, `destroy()`. Reduced motion: no flash.

## SuccessCheckLoader — `src/styles/successcheck-loader.js`

The post-submit confirmation: a ring draws itself, a check draws inside
it, an optional label fades in beside it. Why a standalone style when
like/checkbox already draw checks: those draw inside a control the user
is still holding; this one replaces the control — it is the whole
response. The ring draws first (the envelope arriving), the check lands
inside it (the message), the label last. The ring is the success tone by
default — a green that means "went well", not decoration. The loader
builds its own DOM in the container; `create()` and `wrap()` are the same
call.

| Option | Default | Meaning |
|---|---|---|
| `size` | `44` | the circle's px size |
| `color` | `null` | stroke color; omit for the success tone |
| `label` | `null` | text beside the check, fading in after it lands |
| `durationMs` | `700` | circle draw + check draw, total |
| `restMs` | `0` | 0 plays once; > 0 repeats after this pause (demo loops) |
| `onComplete` | `null` | called once the check lands |
| `autoStart` | `true` | play immediately |

Controller: `play()`, `stop()`, `destroy()`, `isRunning()`. Reduced
motion: the finished state renders at create and `play()` is a no-op —
the confirmation is information, only the journey is decoration.

## ConfettiLoader — `src/styles/confetti-loader.js`

The celebration burst: a fountain of small pieces erupts from the
container's centre, arcs under gravity, tumbles as it falls and fades
before it lands. The milestone moment — purchase complete, goal
reached. Why a standalone style when like already throws a particle
burst: like's burst is eight dots within a heart's radius, an accent
on a toggle; a celebration is an event of its own, and confusing the
two would make every like read as a launch party.

The physics is sampled, not simulated per frame: each piece's parabola
is computed once and emitted as WAAPI keyframes, so the main thread
does no per-frame work. The palette is read at runtime from
`--tl-confetti-*` custom properties defined in confetti.css over the
design tokens — festive within the paper world, never party-store
saturation.

| Option | Default | Meaning |
|---|---|---|
| `pieces` | `24` | how many pieces, 8–80 |
| `spread` | `100` | the fountain's arc width, degrees |
| `power` | `1` | launch speed multiplier, 0.5–1.6 |
| `durationMs` | `1500` | one burst, launch to fade |
| `size` | `7` | the long edge of a piece, px |
| `colors` | `null` | array of CSS colors; omit for the token palette |
| `restMs` | `0` | 0 plays once; > 0 repeats (demo loops) |
| `onComplete` | `null` | called when the burst finishes |
| `autoStart` | `false` | play immediately — a celebration is event-triggered |

Controller: `play()`, `stop()`, `destroy()`, `isRunning()`. Reduced
motion: `play()` is a no-op — a burst is pure celebration decoration;
the state change it marks belongs to the caller's own styles (the same
contract pop documents).

## ReadMoreLoader — `src/styles/readmore-loader.js`

The truncation disclosure: a text block clamped to a few lines with a
"Read more" control; expanding releases the clamp and the control flips
to "Read less". Why height, not a fade: the text below the cut is not
decoration appearing — it is the page making room for content the
reader asked for. The clamp releases to the measured full height and is
then removed entirely, so later reflows stay honest. The cut edge
carries a fade mask applied to the text itself (mask-image, not an
overlay), so it works on any surface. The control is a real button with
aria-expanded and aria-controls.

| Option | Default | Meaning |
|---|---|---|
| `lines` | `3` | visible lines while clamped |
| `moreLabel` | `'Read more'` | the control's label while clamped |
| `lessLabel` | `'Read less'` | the label while expanded |
| `durationMs` | `320` | one expand or collapse |

Controller: `toggle()`, `open()`, `close()`, `isOpen()`, `destroy()`,
`isRunning()`. Reduced motion: the clamp toggles instantly — the state
change is the point.

## HoverActionsLoader — `src/styles/hoveractions-loader.js`

The row that reveals its own controls: a list whose rows carry a
cluster of icon buttons at the trailing edge, hidden until the row is
hovered **or focused**. Why a standalone style when hoverpreview
exists: hoverpreview reveals a *preview* — content from elsewhere
appearing beside the pointer; this reveals the row's *own controls*,
which were always there, spatially. And why not plain CSS: the actions
must exist as real buttons with labels, keyboard reach and a focus
twin — building them once here means every list gets the accessible
version, not the CSS-only one mouse users can see and keyboard users
cannot reach. The reveal is CSS-driven (`:hover` and `:focus-within`
are twins — hover-only affordances are a regression); the JS builds
the buttons, wires clicks, and stops the event from also selecting
the row.

| Option | Default | Meaning |
|---|---|---|
| `actions` | `[]` | `[{ icon, label }]` — icon is an SVG string, label the accessible name |
| `onSelect` | `null` | called with `(index, row, action)` |
| `durationMs` | `140` | one reveal |

Controller: `rows`, `destroy()`, `isRunning()` (false). Reduced motion:
the reveal is instant — the actions appear without the slide.

## DragHandleLoader — `src/styles/draghandle-loader.js`

The grip affordance: a six-dot handle that marks an element as
draggable, drags it with the pointer, and settles it back with a
spring on release. Why a standalone style when sortable exists:
sortable reorders a list — it owns the *order*; this owns the
*affordance*, attachable to any element whether or not anything is
being reordered. The grip is a real button with an accessible name,
and dragging has a keyboard path: arrow keys nudge by a step, Home
returns the element to its start. A drag only a mouse can start is a
locked door for keyboard users. Reduced motion: the drag still
follows the pointer exactly (that is the feature, not decoration);
only the settle spring is skipped.

| Option | Default | Meaning |
|---|---|---|
| `axis` | `'both'` | `'both'`, `'x'` or `'y'` |
| `position` | `'left'` | which edge carries the grip |
| `label` | `'Drag'` | the grip's accessible name |
| `step` | `8` | one keyboard nudge, px |
| `durationMs` | `260` | the settle on release |
| `onDrop` | `null` | called with `(x, y)`, the offset from start |

Controller: `grip`, `reset()`, `destroy()`, `isRunning()`.

## WaveformLoader — `src/styles/waveform-loader.js`

The playback waveform: a row of bars with a playhead sweeping through
them; bars behind it are lit, bars ahead are dim, and while playing
the whole shape breathes gently. Why a standalone style when progress
exists: a progress bar says "this much has happened"; a waveform says
"this is what the sound looks like, and here is where you are in it".
The heights are data (or a plausible generated shape for previews);
wiring a real analyser node is the caller's job — the loader takes
`heights` and `progress` and stays dependency-free. The breathing is
the only continuous motion and stops the moment playback does — a
waveform that idles-bounces while paused is lying about the sound.
The element is a slider role; click or arrow keys seek.

| Option | Default | Meaning |
|---|---|---|
| `bars` | `48` | bar count when no heights are given |
| `heights` | `null` | array of 0–1 amplitudes |
| `color` | `null` | unplayed bar color; omit for currentColor |
| `played` | `null` | played bar color; omit for the success tone |
| `gap` | `2` | px between bars |
| `sweepMs` | `6000` | the demo playhead's traverse |
| `restMs` | `1200` | the demo loop's pause at the end |
| `autoStart` | `true` | run the demo sweep immediately |

Controller: `play()`, `pause()`, `progress(p)`, `value()`,
`destroy()`, `isRunning()`. Reduced motion: no breathing ever; the
playhead still moves — it is the functional state.

## VideoScrubberLoader — `src/styles/videoscrubber-loader.js`

The seek bar with the preview: a scrub track whose hover raises a
thumbnail bubble that slides along the track, so you can see the frame
you are about to land on before you commit. Why a standalone style
when slider exists: a slider picks a value; a scrubber shows you where
you will land — the preview bubble is the whole point. The preview
content is the caller's (real frames, a filmstrip sprite, or the
generated timestamp placeholder); the loader owns the track, the
thumb, the bubble's positioning and the scrub interaction. Scrubbing
is a state change driven by the pointer, not an animation. Keyboard:
the track is a slider; arrows seek by 5% (shift for 10%), Home/End
jump.

| Option | Default | Meaning |
|---|---|---|
| `total` | `0` | the media length in seconds, for the timestamp; 0 hides it |
| `value` | `0` | starting position, 0–1 |
| `preview` | `null` | `(p) => html` for the bubble's frame; omit for the timestamp placeholder |
| `onScrub` | `null` | called with `(p)` on release |
| `onInput` | `null` | called with `(p)` while scrubbing |
| `bubbleMs` | `140` | the bubble's slide ease |

Controller: `value()`, `seek(p)`, `destroy()`, `isRunning()`. Reduced
motion: the bubble appears and moves instantly; scrubbing itself is
pointer-driven and unchanged.

## MasonryLoader — `src/styles/masonry-loader.js`

The masonry wall that reflows with a glide: items are packed into
columns shortest-first, and when the container resizes or the item set
changes, every item travels to its new position instead of
teleporting. Why FLIP (shuffle uses the same pattern): a masonry
reflow moves almost every item — without the glide, adding one card
makes the whole wall blink into a new shape, which reads as a glitch
rather than as the wall absorbing something. Items are absolutely
positioned by the loader (the container's height comes from the
tallest column), so the caller's markup needs no per-item styles;
column count derives from the container width and `columnWidth`. The
loader is the single writer of each item's transform, so the previous
position lives here — offsetLeft/offsetTop are useless for
transform-positioned items.

| Option | Default | Meaning |
|---|---|---|
| `columnWidth` | `190` | target column width, px — column count derives from it |
| `gap` | `12` | px between items, both axes |
| `durationMs` | `420` | one reflow glide |
| `onReflow` | `null` | called after a reflow settles |

Controller: `items`, `reflow()`, `addItem(node)`, `removeItem(node)`,
`destroy()`, `isRunning()` (false). Reduced motion: the reflow is
instant — the new arrangement is the state; the travel is the
decoration.

## PasswordStrengthLoader — `src/styles/passwordstrength-loader.js`

The segmented strength meter under a password field: segments fill as
the password earns them, the tone moves from warning to success, and a
short phrase says what the color alone would leave unsaid. Why a
standalone style when meter exists: meter is a continuous gauge for an
arbitrary 0–100 value; a password meter is a different instrument —
discrete segments (you cannot be 63% strong), a scoring rule over the
password itself, and a phrase that tells the reader what to do next.
The scoring is deliberately simple and local: length plus character
classes, repetition penalised — a UX signal, not a security audit; no
network, no dependencies.

| Option | Default | Meaning |
|---|---|---|
| `segments` | `5` | segment count, 3–6 |
| `labels` | `null` | phrases per score, low to high; omit for the built-ins |
| `durationMs` | `360` | one fill step |
| `restMs` | `2200` | the demo loop's pause between sample passwords |
| `onScore` | `null` | called with `(score, segments)` |
| `autoStart` | `true` | run the demo loop immediately |

Controller: `set(password)`, `score()`, `destroy()`, `isRunning()`.
Reduced motion: segments and label jump to the new state — the
assessment is information; only the fill travel is decoration.

## RangeSliderLoader — `src/styles/rangeslider-loader.js`

The dual-handle range: two thumbs on one track, the band between them
lit, each thumb draggable and clamped so min never crosses max. Why a
standalone style when slider exists: slider is one thumb picking one
value; a range is two values and a constraint between them — price
brackets, date windows, zoom extents — and the interaction is genuinely
different: the thumbs push against each other, the band is the
selection, and "which thumb does this drag move" is a real question a
single-thumb slider never asks. Each thumb is a real slider
(role=slider, arrow keys, shift for ×10, Home/End to that thumb's
reachable bound) inside a group. Dragging follows the pointer exactly.

| Option | Default | Meaning |
|---|---|---|
| `min` / `max` | `0` / `100` | the bounds |
| `start` | `null` | `[lo, hi]` starting values; omit for the outer quartiles |
| `step` | `1` | the snap granularity |
| `color` | `null` | band color; omit for the accent mark |
| `label` | `'Range'` | the group's accessible name |
| `sweepMs` | `5200` | the demo sweep's traverse |
| `restMs` | `1000` | the demo loop's pause at the ends |
| `onRange` | `null` | called with `(lo, hi)` after a change |
| `autoStart` | `true` | run the demo sweep immediately |

Controller: `thumbs`, `setRange(lo, hi)`, `values()`, `destroy()`,
`isRunning()`. Reduced motion: no demo sweep; dragging and keyboard
are unchanged — they are the feature.

## ColorPickerLoader — `src/styles/colorpicker-loader.js`

The color picker: a trigger swatch that opens a small panel with a
saturation-value pad, a hue strip and a live hex readout. Why a
standalone style when swatch exists: swatch is a row of preset chips —
choosing from a menu; a picker is choosing from a *space*: two
dimensions of saturation and brightness over a hue, which is how
design tools have done it since before the web. The pad's gradients
are the instrument itself (the SV square IS a gradient by definition),
not decoration. The trigger is a real button with aria-expanded; the
panel closes on Escape and outside click; the hex readout is a live
region. HSV math is local and tiny — no dependencies.

| Option | Default | Meaning |
|---|---|---|
| `value` | `'#788c5d'` | the starting color, hex |
| `swatches` | `null` | preset chips shown above the pad |
| `onChange` | `null` | called with `(hex)` on every change |
| `autoStart` | `true` | open the panel on create — a picker closed in a preview teaches nothing |

Controller: `trigger`, `panel`, `open()`, `close()`, `toggle()`,
`isOpen()`, `value()`, `setValue(hex)`, `destroy()`, `isRunning()`
(false). Reduced motion: the panel opens instantly; dragging the pad
and strip is pointer-driven and unchanged.

## SignaturePadLoader — `src/styles/signaturepad-loader.js`

The draw-to-sign pad: a canvas that captures pointer strokes as smooth
ink, with a Clear affordance and a data URL out at the end — the
"sign here" field on agreements, deliveries and consents. Why canvas
and not SVG paths: a signature is hundreds of points per second of
pointer travel; SVG nodes per point would drown the DOM. Strokes are
smoothed with quadratic midpoints (draw to the midpoint of the last
two samples, so fast strokes curve instead of cornering), and
coalesced pointer events are used when the browser offers them, so a
fast signature keeps its tails. Strokes are kept as point lists, so a
resize redraws instead of stretching. The pad is a labelled group with
a Clear button — a canvas with no name and no way out is a dead end
for anyone who signed wrong.

| Option | Default | Meaning |
|---|---|---|
| `ink` | `null` | stroke color; omit for currentColor |
| `lineWidth` | `2` | stroke width, px |
| `height` | `120` | the pad's height, px |
| `label` | `'Signature'` | accessible name |
| `placeholder` | `'Sign here'` | shown while the pad is empty |
| `onChange` | `null` | called with `(isEmpty)` when ink appears or the pad is cleared |

Controller: `canvas`, `clear()`, `isEmpty()`, `toDataURL()`,
`destroy()`, `isRunning()`. Reduced motion: drawing is the input
itself, not motion — unchanged.

## DepthStackLoader — `src/styles/depthstack-loader.js`

Floating panels in real perspective: stacked sheets translated apart on
the z axis, drifting slowly, parting further when the pointer moves.
Pure CSS 3D transforms — the effect IS the transform, so no canvas and
no GL context. Doubles as a background layer behind content.

| Option | Default | Meaning |
|---|---|---|
| `layers` | `5` | panel count, 2–8 |
| `spread` | `46` | z distance between panels, px |
| `drift` | `1` | idle drift speed, 0–3 |
| `pointer` | `1` | pointer parallax strength, 0–2 |
| `tone` | `null` | panel presence, 0–1 grey |

Controller: `setSpread(v)`, `setPointer(v)`, `pause()`, `resume()`,
`step(ms)`, `destroy()`. Reduced motion shows the stack parted at rest;
pointer parallax still works.
