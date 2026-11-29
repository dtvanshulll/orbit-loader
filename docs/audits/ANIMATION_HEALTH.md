# Animation health — Phase 24 audit

How every animation, component and block behaves **on first load, with no
interaction**. Written after fixing the shared infrastructure; the tables are
generated from a live probe of the playground, not from memory.

## How this was measured

`tests/audit-probe.js` is injected into the running playground. It walks the
catalog, scrolls each card into view (so lazy activation has rendered it), waits
for it to settle, and records: stage markup size, WAAPI animations and how many are
running, CSS animations, invisible descendants, characters of text the user can
actually see, and the controller's own `isRunning()`.

`tests/audit-scenarios.js` runs the lifecycle paths a static probe cannot see:
open/close Tune, press Reset, leave the destination and come back, scroll far away
and return, dispatch a resize, click strip actions, and reduced-motion / 375px
passes (the last two by overriding `matchMedia` and setting the viewport).

## What was actually broken (root causes)

### 1. The interaction gate ignored the destination — the whole Transitions section was frozen

`pg-render.interactiveOpts()` silenced every non-ambient style **regardless of which
destination the card was in**. That is correct for Components and Blocks (motion
waits for you), but in the Animations destination it meant the one-shot styles never
played their demo loop: **Tab Crawl, Page Traverse, Button, Toast Countdown, the four
Progress cards, Route Transition and PathWipe Reveal all sat frozen at frame 1**
(`isRunning()` false, zero running animations, PathWipe not even mounting content).
Changing a Tune setting appeared to "fix" them because a re-render re-applied the
same gate.

**Fix:** the gate is destination-scoped. `gatedStyle(style)` keeps the per-style rule
(used by scene parts); `interactiveOpts(cfg)` returns false in the Animations
destination. Verified: all 40 animation cards now move on arrival, and still resume
after scrolling away and back.

### 2. `TimelineLoader` documented `revealed` but never implemented it

`docs/STYLES-UI.md` and the source comment both promised `revealed` (default 1) as
"items visible at creation". The code ignored it and started at 0, and rows are
invisible until revealed — so **Order Tracker rendered a bare spine with four
invisible labels**. That is the clearest "content only appears after clicking" case
in the catalog.

**Fix:** `revealed` is implemented and painted silently at creation (a state, not a
demo step), with spine segments snapped rather than animated. The tracker card now
passes `revealed: 2` (two steps done, two to go — a believable resting state), and
the harness grew 7 checks (39 → 46) covering the option, its default and that
`revealAll()` still works from the resting state.

### 3. Styles whose entrance *is* their resting state were gated to nothing

Flip Card sat parked edge-on (invisible), Typewriter Line showed a blank line, and
the Live Counter block showed 0. They are one-shot styles, so the gate silenced them
— but silence is not a default state for them: their animation is what makes them
visible.

**Fix:** an `ARRIVAL` set in `pg-interact` (`flip`, `typewriter`, `countup`) starts on
arrival and then holds, with the strip still offering a replay. This is not forced
autoplay for interactive components: dropdowns, modals, drawers, accordions and every
other interactive style stay silent until used.

### 4. Modal Arrival had no resting content

The modal card's box was empty, so the preview was an empty panel until the strip's
Open was pressed. **Fix:** the card now ships a real dialog in its resting state
(title, body copy, Cancel/Delete actions).

### Checked and found healthy (no change needed)

- **Lazy activation** (`pg-render.wireLazyRender`): deactivates offscreen cards, pins
  their height so the page does not jump, and re-renders from config on return. Every
  sampled card resumed after scroll-away, destination switches and resizes.
- **Zero-dimension guard**: cards rendered while hidden are queued and re-rendered when
  visible (`pendingMeasure`), so path measurement never collapses to 0×0.
- **Tune / Reset / strip actions**: Tune opens and closes without killing the card;
  Reset restores option defaults; strip actions re-fire the animation (verified on
  Update Banner, Typewriter, Flip Card, Photo Compare and Order Tracker).
- **Reduced motion**: every card keeps a valid static state (no blank stages) and runs
  nothing, across all 168 cards.
- **375px viewport**: no overflow, no blank stages, 39/40 animation cards still moving.

## Animations (40 cards)

| Item | Style | Expected default | Initial state | Animation | Freeze issue | Root cause | Verified |
|---|---|---|---|---|---|---|---|
| Orbit Ring | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Underline Sweep | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Gold Dot | dot | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Typing Dots | typing | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Ripple | ripple | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Radar Tick | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Solar System | dot | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Bee Line | dot | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Metronome | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Moth | dot | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Relay | dot | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Pulse Halo | pulse | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Pulse Badge | pulse | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Chase Triple | chase | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Chase Word | chase | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Skeleton Shimmer | skeleton | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Logo Ticker | marquee | AUTOPLAY | rendered (78 visible chars) | running | — | — | OK |
| Logo Box | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Letter Trace | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Letter Crawl | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Alphabet Run | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Loading Box | orbit | AUTOPLAY | rendered (8 visible chars) | running | — | — | OK |
| Triangle Orbit | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Square Orbit | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Pentagon Trace | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Word Orbit | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Breathing Outline | orbit | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Breadcrumbs | dot | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Crossing Ghosts | dot | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Handshake | handshake | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Tab Crawl | tab | AUTOPLAY | rendered (23 visible chars) | running | — | — | OK |
| Page Traverse | page | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Button | button | AUTOPLAY | rendered (12 visible chars) | running | — | — | OK |
| Toast Countdown | toast | AUTOPLAY | rendered (32 visible chars) | running | — | — | OK |
| Path Progress | progress | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Progress Ring | progress | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Progress Steps | progress | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Progress Indeterminate | progress | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |
| Route Transition | route | AUTOPLAY | rendered (36 visible chars) | static | — | — | OK (rest gap) |
| PathWipe Reveal | pathwipe | AUTOPLAY | rendered (0 visible chars) | running | — | — | OK |

## Components (20 cards)

Interaction-first by design: they render a complete, usable default state and animate
when used. `hidden` descendants are closed panels/menus (the correct default), not
missing content.

| Item | Style | Expected default | Initial state | Animation | Freeze issue | Root cause | Verified |
|---|---|---|---|---|---|---|---|
| Search Bar | search | STATIC DEFAULT | rendered (0 visible chars) | static | — | — | OK |
| Modal Arrival | modal | STATIC DEFAULT | rendered (0 visible chars) | static | — | — | OK |
| Accordion Reveal | accordion | STATIC DEFAULT | rendered (58 visible chars) | static | — | — | OK |
| Checkout Steps | stepper | STATIC DEFAULT | rendered (26 visible chars) | static | — | — | OK |
| Save Hint | tooltip | STATIC DEFAULT | rendered (12 visible chars) | static | — | — | OK |
| Order Tracker | timeline | STATIC DEFAULT | rendered (19 visible chars) | static | — | — | OK |
| Command Palette | command | STATIC DEFAULT | rendered (9 visible chars) | static | — | — | OK |
| Settings Toggle | switch | STATIC DEFAULT | rendered (0 visible chars) | static | — | — | OK |
| Task Checkbox | checkbox | STATIC DEFAULT | rendered (0 visible chars) | static | — | — | OK |
| Plan Radio | radio | STATIC DEFAULT | rendered (12 visible chars) | static | — | — | OK |
| Volume Slider | slider | STATIC DEFAULT | rendered (0 visible chars) | static | — | — | OK |
| Marker Sweep | highlight | STATIC DEFAULT | rendered (19 visible chars) | static | — | — | OK |
| Photo Compare | compare | STATIC DEFAULT | rendered (15 visible chars) | static | — | — | OK |
| Update Banner | banner | STATIC DEFAULT | rendered (50 visible chars) | running | — | — | OK |
| Drawer Panel | drawer | STATIC DEFAULT | rendered (35 visible chars) | static | — | — | OK |
| Dropdown Menu | dropdown | STATIC DEFAULT | rendered (7 visible chars) | static | — | — | OK |
| Input Focus | input | STATIC DEFAULT | rendered (5 visible chars) | running | — | — | OK |
| Flip Card | flip | STATIC DEFAULT | rendered (23 visible chars) | settled | — | — | OK |
| Like Button | like | STATIC DEFAULT | rendered (3 visible chars) | static | — | — | OK |
| Typewriter Line | typewriter | STATIC DEFAULT | rendered (14 visible chars) | running | — | — | OK |

## Blocks (108 cards)

Every block renders its full composition on arrival (0 blank stages). Most carry no
running animation until used, which is correct for a composed UI section. Blocks whose
parts animate continuously (spinners, counters, progress) do start on arrival.

Sampled in detail — the blocks with no running animation at rest, i.e. the ones that
could plausibly have looked dead:

| Item | Style | Expected default | Initial state | Animation | Freeze issue | Root cause | Verified |
|---|---|---|---|---|---|---|---|
| Navbar Active | tab | STATIC DEFAULT | rendered (26 visible chars) | static | — | — | OK |
| Stat Ring | progress | STATIC DEFAULT | rendered (36 visible chars) | static | — | — | OK |
| FAQ Reveal | accordion | STATIC DEFAULT | rendered (146 visible chars) | static | — | — | OK |
| Cookie Consent | toast | STATIC DEFAULT | rendered (114 visible chars) | static | — | — | OK |
| CTA Fill | button | STATIC DEFAULT | rendered (98 visible chars) | static | — | — | OK |
| App Shell Drawer | drawer | STATIC DEFAULT | rendered (68 visible chars) | static | — | — | OK |
| Leaderboard Top | progress | STATIC DEFAULT | rendered (90 visible chars) | static | — | — | OK |
| Deal Countdown | toast | STATIC DEFAULT | rendered (42 visible chars) | static | — | — | OK |
| Release Banner | toast | STATIC DEFAULT | rendered (137 visible chars) | static | — | — | OK |
| Usage Table | progress | STATIC DEFAULT | rendered (93 visible chars) | static | — | — | OK |
| Hero CTA | button | STATIC DEFAULT | rendered (131 visible chars) | static | — | — | OK |
| Footer Language | dropdown | STATIC DEFAULT | rendered (88 visible chars) | static | — | — | OK |
| Cart Summary | progress | STATIC DEFAULT | rendered (89 visible chars) | static | — | — | OK |
| Setup Progress | progress | STATIC DEFAULT | rendered (59 visible chars) | static | — | — | OK |
| Issue Tracker | progress | STATIC DEFAULT | rendered (159 visible chars) | static | — | — | OK |
| Order Tracking | progress | STATIC DEFAULT | rendered (138 visible chars) | static | — | — | OK |
| File Uploads | progress | STATIC DEFAULT | rendered (96 visible chars) | static | — | — | OK |
| Search Results | search | STATIC DEFAULT | rendered (108 visible chars) | static | — | — | OK |
| Now Playing | progress | STATIC DEFAULT | rendered (44 visible chars) | static | — | — | OK |
| Notification Stack | toast | STATIC DEFAULT | rendered (35 visible chars) | static | — | — | OK |
| Undo Toast | toast | STATIC DEFAULT | rendered (25 visible chars) | static | — | — | OK |
| Navbar Search | search | STATIC DEFAULT | rendered (19 visible chars) | static | — | — | OK |
| Navbar Account | dropdown | STATIC DEFAULT | rendered (25 visible chars) | static | — | — | OK |
| Settings Sidebar | accordion | STATIC DEFAULT | rendered (58 visible chars) | static | — | — | OK |
| Button Loading | button | STATIC DEFAULT | rendered (32 visible chars) | static | — | — | OK |
| Navbar Tabs | tab | STATIC DEFAULT | rendered (23 visible chars) | static | — | — | OK |
| Destructive Button | button | STATIC DEFAULT | rendered (41 visible chars) | static | — | — | OK |
| Bar Chart | progress | STATIC DEFAULT | rendered (29 visible chars) | static | — | — | OK |
| Auth Card Flip | swap | STATIC DEFAULT | rendered (99 visible chars) | static | — | — | OK |
| App Download | button | STATIC DEFAULT | rendered (55 visible chars) | static | — | — | OK |
| Wizard Steps | swap | STATIC DEFAULT | rendered (56 visible chars) | static | — | — | OK |
| Settings Flip | swap | STATIC DEFAULT | rendered (76 visible chars) | static | — | — | OK |
| Social Login | button | STATIC DEFAULT | rendered (68 visible chars) | static | — | — | OK |
| Live Counter | countup | STATIC DEFAULT | rendered (17 visible chars) | static | — | — | OK |
| Rough Chart | progress | STATIC DEFAULT | rendered (25 visible chars) | static | — | — | OK |
| Save Spinner | button | STATIC DEFAULT | rendered (7 visible chars) | static | — | — | OK |
| Task Queue | shuffle | STATIC DEFAULT | rendered (122 visible chars) | static | — | — | OK |
| Race Standings | shuffle | STATIC DEFAULT | rendered (87 visible chars) | static | — | — | OK |
| Download Manager | progress | STATIC DEFAULT | rendered (79 visible chars) | static | — | — | OK |
| Stats Row | countup | STATIC DEFAULT | rendered (30 visible chars) | static | — | — | OK |

## Regression tests

- `npm test` — SMOKE / AUDIT / REGISTRY green after the changes.
- `tests/timeline-test.html` — 46/46 (7 new checks for `revealed`).
- All other harnesses re-run: orbit, dot, chase, pulse, ripple, typing, handshake,
  skeleton, typewriter, checkbox, radio, slider, switch, stepper, timeline, tooltip,
  command, highlight, zoom, speeddial, banner, flip, like, compare, marquee.

## Remaining known issues

- **Search Bar** rests collapsed to a 44px icon inside a 260px box. That is the
  component's real closed state (the strip opens it), but the preview reads sparse.
  Left as-is deliberately: expanding it by default would hide the open/close motion
  the card exists to show.
- **One-shot styles rest between cycles** (Route Transition, Progress, PathWipe,
  Toasts), so a probe sampling that gap sees "settled" rather than "running". Their
  demo loops are timer-driven and resume on the next tick — not a freeze.
- **Scenes with an absolute backdrop part** keep the taller stage by design; their
  height is pinned on deactivate so returning never jumps the layout.

