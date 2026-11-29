# TraceLoop — loaders and motion

The map, the lifecycle and the rules. This page deliberately does **not**
repeat the per-style option tables — those live in their own reference
pages ([STYLES.md](STYLES.md) for the looping loaders, [STYLES-UI.md](STYLES-UI.md)
for transitions and component styles), and one copy of a default is the
only copy that can stay true.

## Overview

Two kinds of style ship in this library, and almost every mistake comes
from using the wrong one:

- **Continuous loaders** run until you stop them. They answer "something
  is happening" — a request in flight, content arriving, a live state.
- **Event-driven transitions** play once, per action. They answer "that
  just happened" — a tab changed, a button submitted, a page swapped.

A continuous loader on a finished block is decoration. A one-shot
transition used as a spinner never stops telling the user something is
loading that is not loading.

The five motion classes below come from
[the motion policy](../design/MOTION_AND_COMPONENT_QUALITY_RULES.md) and are
what the catalog is audited against.

| Class | Meaning | Typical members |
|---|---|---|
| `static` | finished UI, no motion at all | finished blocks |
| `micro` | a small state change on interaction | KbdLoader, SwitchLoader, MagneticLoader |
| `state` | a component changing state | ModalLoader, DrawerLoader, AccordionLoader, CarouselLoader |
| `functional` | motion reports real progress or a real state | PageLoader, StepperLoader, ScrollProgressLoader |
| `showcase` | motion *is* the thing being demonstrated | OrbitLoader, ChaseLoader, RevealLoader |

## Path-Based Loaders

These four animate an SVG path you give them. The motion follows the shape
instead of approximating it with a CSS keyframe, which is the reason the
library exists.

| Loader | What it is for | Reference |
|---|---|---|
| OrbitLoader | one glowing segment travelling the path forever | [OrbitLoader](#doc-orbitloader) |
| DotLoader | one or more dots on the path, with trail, wobble or crossing | [DotLoader](#doc-dotloader) |
| ChaseLoader | several short dashes chasing in formation | [ChaseLoader](#doc-chaseloader) |
| HandshakeLoader | two segments converge, flash where they meet, retract | [HandshakeLoader](#doc-handshakeloader) |

```js
import { OrbitLoader, DotLoader, shapes } from 'traceloop';

// a generated shape instead of a hand-written d string
var ring = shapes.circle(96);
OrbitLoader.wrap('#logo', { d: ring, viewBox: '0 0 96 96', segmentFraction: 0.25 });

// a train of dots on the same path
DotLoader.wrap('#logo', { d: ring, viewBox: '0 0 96 96', dots: 3, trail: 3 });
```

Behaviour shared by all four, and the traps:

- **`d` and `viewBox` must agree.** A path written for 100×100 rendered in
  a 24×24 box draws a corner of itself.
- **`create()` takes a path element; `wrap()` takes a container** and builds
  the SVG itself from `options.d`.
- **`wrap()` makes a static container `position: relative`** and restores the
  caller's value on `destroy()` — without that, the injected absolutely
  positioned SVG escapes to the nearest positioned ancestor.
- **`guideD` / `guideOpacity`** draw a faint static copy under the motion;
  this is what makes outline letters readable.
- **`stop()` then `start()` restarts the lap** from the path's start.

## Ambient Loaders

Continuous, container-based, deliberately small — and the styles most often
overused. Treat this as a set of narrow tools, not a menu.

| Loader | The question it answers | Reference |
|---|---|---|
| SkeletonLoader | "content is coming, here is its shape" | [SkeletonLoader](#doc-skeletonloader) |
| TypingLoader | "someone is writing a reply right now" | [TypingLoader](#doc-typingloader) |
| RippleLoader | "this event just originated here" | [RippleLoader](#doc-rippleloader) |
| PulseLoader | "this thing is live right now" | [PulseLoader](#doc-pulseloader) |
| MarqueeLoader | "this list continues past the edge" | [MarqueeLoader](#doc-marqueeloader) |

Pick by the question, not by looks:

- **A request is in flight** → SkeletonLoader when you know the shape of what
  is coming, TypingLoader in a conversation. Not a pulse ring by reflex.
- **Something is live** → PulseLoader. This is the one place a pulse is
  correct: the ring *is* the state being reported.
- **A list is longer than the screen** → MarqueeLoader, and only when the
  content genuinely continues.

```js
import { TypingLoader, SkeletonLoader } from 'traceloop';

var dots = TypingLoader.create(document.querySelector('#typing'));
dots.stop();          // the message arrived; nothing bounces anymore

var skel = SkeletonLoader.create(document.querySelector('#article'), { rows: 4 });
skel.destroy();       // real content replaced the placeholder
```

Accessibility and behaviour shared by the ambient family:

- SkeletonLoader blocks are `aria-hidden` and the host carries
  `aria-busy="true"` while the loader exists — announce loading in words, in
  your own markup.
- MarqueeLoader keeps two copies of your children, travels exactly one copy's
  width per cycle and marks the second copy `aria-hidden`, so nothing is read
  twice. Hover and focus pause it.
- A stopped skeleton still reads as a placeholder; a stopped pulse ring leaves
  nothing visible.

## Transition & Feedback Loaders

These play once per action and then get out of the way. Most take a
`durationMs` for one play and a `restMs` that only the playground's demo loop
uses — in real code you trigger them yourself.

| Loader | Trigger | Main methods | Reference |
|---|---|---|---|
| TabLoader | a tab was selected | `play(from, to)`, `set(f)` | [TabLoader](#doc-tabloader) |
| PageLoader | a route started / finished | `start()`, `done()` | [PageLoader](#doc-pageloader) |
| ButtonLoader | a submit began / ended | `begin()`, `success()`, `fail()`, `reset()` | [ButtonLoader](#doc-buttonloader) |
| ToastLoader | a toast appeared / is expiring | `begin(ms)`, `dismiss()` | [ToastLoader](#doc-toastloader) |
| SwapLoader | two panels trade places | `swapTo(i)` | [SwapLoader](#doc-swaploader) |
| RouteLoader | the page content changed | `to(html \| element \| index)` | [RouteLoader](#doc-routeloader) |

```js
import { ButtonLoader, RouteLoader } from 'traceloop';

var save = ButtonLoader.wrap('#save', { variant: 'trace' });
save.begin();
fetch('/api/save').then(function (r) { r.ok ? save.success() : save.fail(); });

var view = RouteLoader.wrap('#view', { variant: 'wipe' });
view.to('<h2>Settings</h2><p>…</p>');     // owns the content lifecycle
```

- **One play per action.** Calling `begin()` twice restarts rather than
  stacking, and `reset()` returns the button to its resting state.
- **Cancellation is explicit.** SwapLoader and RouteLoader cancel the
  in-flight switch when a newer one arrives; `destroy()` is safe to call
  twice, and mid-animation.
- **`restMs` is not a loop.** It exists so a playground card can replay a
  transition without a fake click.
- **These are not interchangeable spinners.** A tab underline cannot stand in
  for a page load; a button trace cannot stand in for a route change.

## Controllers & Lifecycle

Every style returns a controller from `create()` / `wrap()`. The shared
surface is small and consistent:

| Member | Meaning |
|---|---|
| `start()` | begin (or resume) the animation |
| `stop()` | halt it; what stays on screen is the style's resting state |
| `destroy()` | stop, remove injected markup, restore everything the loader changed |
| `isRunning()` | truthful: is anything currently animating |
| `el` | the host element |

Style-specific members sit on top of those and are listed per loader in the
reference pages (for example `ButtonLoader.begin()`, `RouteLoader.to()`,
`RevealLoader.reveal()`, `ComboboxLoader.value()`).

Lifecycle rules that matter in a real app:

1. **`destroy()` is complete.** It cancels animations, removes injected nodes,
   restores inline styles the loader set (`position: relative`, `color`,
   `overflow`, the magnetic transform) and drops its classes and listeners.
   Safe to call twice.
2. **`autoStart` decides the first frame.** Continuous loaders default to
   `true`; pass `false` and call `start()` when the request actually begins.
3. **Interruption is not a bug.** Tuning an option, resizing or switching
   panels mid-play cancels and re-creates the controller; nothing is left
   half-drawn.
4. **Nothing runs offscreen forever.** When a card, route or tab is hidden,
   destroy the controller. The playground does exactly this for every
   offscreen card, which is why the catalog costs nothing at rest.

```js
var c = PulseLoader.create('#status');
// …much later, when the status resolves:
c.destroy();
```

## Configuration & API Reference

Options are one plain object, passed at creation. Shared conventions:

| Convention | Meaning |
|---|---|
| `color: null` | inherit `currentColor` — style the loader from the container's CSS |
| `durationMs` | milliseconds for one full cycle or one play |
| `restMs` | the demo loop's pause (playground previews only) |
| `autoStart` | begin at creation (`true` on continuous loaders) |
| `d` / `viewBox` | path-based styles only; both must agree |
| `strokeWidth` | px where documented, otherwise path units |

A generated path is a valid `d`, so the shape helpers and the loaders are the
same toolkit:

| Helper | Returns |
|---|---|
| `shapes.circle(size)` | a circle `d` |
| `shapes.roundRect(w, h, r)` | a rounded rectangle `d` |
| `shapes.underline(width)` | a horizontal line `d` |
| `shapes.polygon(sides, size)` | a regular polygon `d` |
| `shapes.infinity(width)` | the infinity loop `d` |
| `shapes.letter(ch, size)` | one letter `d` |
| `shapes.text(str, size)` | `{ d, width, height, viewBox }` |
| `shapes.textBoxForElement(el, pad, r)` | a box fitted to a DOM element |

Loading it:

```js
import { OrbitLoader, shapes } from 'traceloop';        // ESM / bundler
const { OrbitLoader } = require('traceloop');           // CJS
// or a script tag: window.OrbitLoader, window.TraceLoop, window.OrbitLoaderShapes
```

Type hints ship in `src/index.d.ts`. For an exact option table, defaults and
controller members, use the loader's own reference section (linked from every
table above) or the MCP server's `traceloop_get_loader`, which reads the same
API out of the repository.

## Accessibility

Motion is an accessibility concern before it is a design one.

| Rule | What the library does |
|---|---|
| `prefers-reduced-motion: reduce` | checked once at creation in every style; nothing moves or blinks, but the resting state still renders |
| Decorative SVG | every injected SVG carries `aria-hidden="true"` |
| Loading announcements | SkeletonLoader sets `aria-busy="true"` and hides its bars; announce in words in your own markup |
| Interactive styles | radios, switches, sliders, ratings, OTP boxes, pagers, carousels and comboboxes are real controls with truthful ARIA state and arrow-key support |
| Focus | controls are keyboard reachable with a visible `:focus-visible` ring, never removed |
| Meaning | no state is carried by motion alone — every animated state also has a text, colour or shape change |

**Use the platform where it has caught up.** Three things this library does in
JavaScript are now first-class in current browsers, and a consumer on a modern
target should prefer them:

- `animation-timeline: scroll()` replaces the scroll listener behind
  `ScrollProgressLoader`, `StickyHeaderLoader` and `ScrollShadowLoader`.
- `document.startViewTransition()` replaces the JS transition in
  `RouteLoader`/`PageLoader` for full-page changes.
- `anchor()` positioning is coming for what `TooltipLoader` and `PopoverLoader`
  place by hand.

We keep the JS versions because they work everywhere and cannot degrade into a
broken layout, but the docs should say the native path exists.

Practical guidance:

- **Announce state changes in a live region.** A saved button, a toast, an
  appended message, a step change: none of them should rely on motion or colour
  to be noticed. Pair them with `role="status"` (polite) or `role="alert"`
  (assertive) text — WCAG 2.2 SC 4.1.3 asks for exactly this.
- Read the preference once, at creation. A controller that re-checks every
  frame costs more and changes behaviour mid-animation.
- A reduced-motion user still needs the *outcome*: a page transition must
  still swap the content, a toast must still dismiss, a button must still
  report success. Only the travel is dropped.
- Never let a looping loader be the only signal that work is pending — pair it
  with text.
- If your page has more than one always-on loader, that is usually one loader
  too many: check the budget in the motion policy before adding another.
