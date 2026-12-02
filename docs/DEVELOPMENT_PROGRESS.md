# TraceLoop — Development Progress Tracker

The source of truth for incremental development. Read this first every
session; update it before ending one. Statuses: `NOT STARTED`,
`IN PROGRESS`, `REVIEW`, `POLISHING`, `VERIFICATION`, `COMPLETE`.

The audit report (2026-11-25) established the roadmap; the registered
audit protocol lives in [docs/rules/CODEBASE-AUDIT.md](rules/CODEBASE-AUDIT.md).

## Workstream: the 50-component expansion (COMPLETE)

Directive: "at least 50 new components, even simple ones." Fifty sibling styles
were built in four waves, each with its own CSS, controller, typed API, React
export, playground card, harness and documentation — no branches inside existing
styles, no duplicate components for a config difference.

| Wave | Theme | Styles | Harness |
|---|---|---|---|
| 1 | simple visual | statusdot, alert, lift, linkunderline, ticker, sparkline, meter, progressring, notificationbadge, countdown, quotefade | `tests/visual-kit-test.html` — 42/42 |
| 2 | interactive controls | chip, toggletip, themeswitch, copybutton, bookmark, iconbutton, stepperinput, taginput, voting, subscribe, fab, charcounter | `tests/controls-kit-test.html` — 58/58 |
| 3 | navigation and selection | tabbar, menubar, actionlist, actionbar, scrolltop, coachmark, breadcrumb, sortheader, sortable, swipe, treeview, toaststack | `tests/nav-kit-test.html` — 56/56 |
| 4 | surfaces and data | dropzone, attachment, popover, creditcard, cookiebar, sharebar, blurup, ripplebutton, textmask, maskinput, swatch, progresspills, scrollshadow, stickyheader, emptystate | `tests/surface-kit-test.html` — 54/54 |

**Totals: 239 cards, 112 styles registered (108 in the playground registry),
105 CSS parts, 210 assertions across the four new harnesses.** All four gates
green; nothing committed.

### Bugs the harnesses caught (and the rules they earned)

- **The toast trim looped forever.** `push()` trimmed the stack with the same
  deferred `dismiss()` used for the exit animation, so the array never shrank
  and the renderer died. Overflow is now removed synchronously. *Rule: a
  bounded queue may never await an animation to enforce its bound.*
- **The scroll-to-top control stayed in the tab order.** `apply()` returned
  early when the state had not changed, so the initial `tabindex` was never
  corrected. *Rule: the first pass must set the tab order, not just the
  subsequent ones.*
- **`isRunning()` lied while a filled animation was finishing.** A WAAPI
  animation with `fill: forwards` can be `finished` before its `onfinish`
  callback runs, so the flag outlived the motion. It now reads `playState`.
- **Hover-only affordances are regressions.** LinkUnderline treats focus exactly
  like hover; Toggletip exists because Tooltip's hover is unreachable by touch
  and keyboard; Swipe's action is a real button under the row.

### Composition notes

- The **toggletip** versus **popover** split is deliberate: a glance does not
  take focus, a form does.
- **Chip** is a badge you can dismiss; **TagInput** is the field that makes
  them; **Attachment** is the file version of the same shape.
- Live-updating values (`meter`, `progressring`, `notificationbadge`,
  `countdown`, `step pills`, `char counter`) all announce through `aria-live`
  or a range role — WCAG 2.2 SC 4.1.3 is the reason, not decoration.

## Workstream: full backlog build-out (COMPLETE)

Nineteen backlog styles shipped in one pass — text (`charflip`, `wordmorph`,
`letterstagger`, `kinetictext`), 3D (`coverflow` × three geometries), pointer
(`pixeldissolve`, `cursorcard`, `hoverpreview`, `sharedtooltip`, `deckfan`), the
new **scene** category (`aurora`, `rays`, `lightlines`, `wavegrid`, `gridplane`),
and surfaces (`gooeymorph`, `cornerbrackets`, `scattersettle`, `stackcards`).

Harness `tests/backlog-kit-test.html` — 67/67. Every style has source, CSS,
types, React export, card, README row and a STYLES-UI section; all four gates
green.

**The backlog is now empty.** Candidate work from here is enhancement, not
addition: a `spring:` option on the pointer styles, `variant` selects that merge
near-duplicate styles, and the native-platform notes
(`animation-timeline: scroll()`, `document.startViewTransition()`).

## Workstream: Batch 7 + FlipMove (COMPLETE)

Batch 7 scraped the **engines and platform APIs** (16/16 after two URL fixes):
Lenis, Embla, Floating UI, AutoAnimate, Swup, Barba.js, View Transitions
(Chrome/MDN), Web Animations API (MDN), scroll-driven animations, react-spring,
d3-transition, ScrollReveal, Locomotive Scroll, Shoelace, Web Awesome.

Built from it: **`FlipMoveLoader`** — FLIP animation for any list (insert, remove,
reorder), harness 10/10. Documented in `docs/STYLES-MOTION.md` that
`animation-timeline: scroll()` and `document.startViewTransition()` are the
native replacements for three of our JS styles, kept only for compatibility.

New backlog: `stackcards` (CSS scroll-timeline), `coverflow` (confirmed),
a `spring:` option on the pointer styles.

## Workstream: Vengeance UI pass — pointer physics (COMPLETE)

Scraped all 80 components of [Vengeance UI](https://www.vengenceui.com) with
Scrapling (inventory only) into `.audit/research/vengeance/inventory.json`, and
reported coverage in `docs/research/VENGEANCE_INVENTORY.md`.

Shipped the five pointer-driven patterns we lacked: `liquidhover`,
`glowfollow`, `cursortrail`, `elasticstack`, `cellglide` — each with its own CSS,
controller, types, React export, card, README row, STYLES-UI section and a shared
harness (`tests/pointer-kit-test.html`, 35/35).

**Backlog from this pass (21, in build order):** `charflip`, `wordmorph`,
`letterstagger`, `pixeldissolve`, `coverflow` (three carousel geometries),
`cursorcard`, `hoverpreview`, `sharedtooltip`, `deckfan`, `kinetictext`,
`gooeymorph`, `cornerbrackets`, `scattersettle`, and the background-scene
category (`aurora`, `rays`, `lightlines`, `wavegrid`, `gridplane`).

**Refused (15):** WebGL shaders, three.js scenes and character art. That refusal
is a design decision, not an omission.

## Workstream: Reference-library expansion program (IN PROGRESS)

Directive: study MIT-licensed UI libraries one at a time, compare their
catalogs against TraceLoop, and implement the motion patterns we lack.
**Scoping decision (binding):** TraceLoop is an *animation* library, not
a design system (PRD, "Out of scope": static UI). For each reference
library the comparison therefore classifies by **motion pattern**, not
by component name — form controls, data grids and static display
components are SKIP by identity, while transition/feedback/overlay
*motion* the library lacks becomes a new sibling style module under the
standing architecture rules (ES5 IIFE, ≤400 lines, own CSS, harness,
registration in all four lists, docs, playground cards).

### Queue

| # | Library | License verified | Research | Gap analysis | Implementations | Status |
|---|---|---|---|---|---|---|
| 01 | Mantine | MIT (master, v9.8.2) | done | done | stepper, tooltip, timeline — all COMPLETE | COMPLETE |
| 02 | shadcn/ui | MIT (main, LICENSE.md 2023) | done | done | command palette COMPLETE | COMPLETE |
| 03 | Radix UI | MIT (main, 2022 WorkOS) | done | done | switch COMPLETE; hover-card variant COMPLETE | COMPLETE |
| 04 | Chakra UI | MIT (main, 2019 Chakra Systems) | done | done | highlight sweep COMPLETE | COMPLETE |
| 05 | Headless UI | MIT (main, 2020 Tailwind Labs) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 06 | Ark UI | MIT (main, 2024 Chakra Systems) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 07 | Base UI | MIT (main, repo API) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 08 | Ant Design | MIT (master, v6.7.2) | done | done | zoom COMPLETE | COMPLETE |
| 09 | MUI | MIT (master, v10 alpha) | done | done | speed dial COMPLETE | COMPLETE |
| 10 | Fluent UI | MIT (master, Microsoft) | done | done | banner COMPLETE | COMPLETE |
| 11 | Flowbite | MIT (main, 2023 Bergside) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 12 | DaisyUI | MIT (master, 2020 Pouya Saadeghi) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 13 | PrimeReact | MIT (master, 2016-2025 PrimeTek) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 14 | React Bootstrap | MIT (master, 2014 Collings/Honnibal/Vanderwerff) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 15 | Semantic UI | MIT (master) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 16 | Element Plus | MIT (repo API spdx) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 17 | Naive UI | MIT (main) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 18 | PrimeVue | MIT (master, 2018-2025 PrimeTek) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 19 | Vuetify | MIT (packages/vuetify, 2016-now Vuetify LLC) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 20 | Quasar | MIT (dev branch) | done | done | none needed — full coverage | COMPLETE (audit-only) |
| 21 | Melt UI | MIT (develop) | done | done | none needed — headless behavior | COMPLETE (audit-only) |
| 22 | Bits UI | MIT (main) | done | done | none needed — headless behavior | COMPLETE (audit-only) |
| 23 | Skeleton | MIT (main) | done | done | none needed — full coverage | COMPLETE (audit-only) |

### Library 01 — Mantine

License: MIT, verified from `mantinedev/mantine@master/LICENSE`
("MIT License, Copyright (c) 2021 Vitaly Rtishchev"), version 9.8.2.
Research method: full catalog review (docs llms pages + catalog
knowledge), classified by motion pattern.

**ALREADY EXISTS** (do not duplicate): Toast/Notification →
ToastLoader; Accordion, Drawer, Modal, Menu/Dropdown, Tabs +
SegmentedControl → TabLoader; Progress → ProgressLoader; Loader → the
seven looping styles; Text shuffle → ShuffleLoader; CountUp →
CountUpLoader; route/page transitions → RouteLoader; reveal wipes →
PathWipeLoader; input focus → InputLoader; search → SearchLoader;
panel swaps → SwapLoader.

**COMPOSITION** (no new module): RingProgress / SemiCircleProgress =
ProgressLoader fed a circle/arc `d`; LoadingOverlay = backdrop + any
looping loader.

**SKIP** (static UI / data display — outside the PRD's scope): Table,
Grid/Stack/Flex, all inputs, Select/Combobox/DatePicker/ColorPicker,
Avatar, Card, Image, Rating, Slider, Switch, Checkbox, TransferList,
Tree, JsonViewer, Pagination, Spoiler, ScrollArea, AppShell, Affix,
Badge (static), Mark (static), Blockquote, ThemeIcon.

**MISSING — approved batch** (motion patterns TraceLoop genuinely
lacks, priority order):

1. **StepperLoader (P0)** — progress through a step flow: the
   connector between steps *draws*, completed steps get a check that
   draws itself, the active step's ring pops. The connector is a real
   path — the most on-brand gap Mantine exposed.
2. **TooltipLoader (P1)** — animated tooltip reveal (scale+fade with a
   directional caret, show/hide). A micro-interaction class the
   library has none of.
3. **TimelineLoader (P1)** — vertical timeline: the spine draws
   downward, each node pops as the spine reaches it.
4. **CarouselLoader (P2)** — slide transitions between slides.
5. **HighlightLoader (P2)** — a marker sweep that draws across a text
   run (Mantine Highlight, as motion).
6. **BadgeLoader (P2)** — notification-badge pop on an anchor
   (ROADMAP-listed pattern; this directive is the use case).

**Deferred:** Tour/spotlight cutout (P3 — large, mask-based; revisit
after PathWipe patterns settle), HoverCard (P3 — a hover-trigger
variant of DropdownLoader, not a new identity), Burger icon morph
(P3), animated Pagination digits (P3).

Status: ALL THREE IMPLEMENTATIONS COMPLETE — Library 01 COMPLETE
(see the checkpoint report below).

### TimelineLoader — COMPLETE (Library 01, item 3)

`src/styles/timeline-loader.js` (326 lines), `src/css/timeline.css`.
The vertical timeline as motion: the spine draws downward from node
to node, each dot pops as the line reaches it, its entry settles in
right behind; `reset()` retracts the spine back up the list. Same
reconciling core as the stepper (skips already-settled segments read
from computed style; finished animations untrack via `finish`).
Dots and text stay invisible until revealed (no end-state leak);
under reduced motion the loader marks its own list `tlt-no-anim` so
the CSS transitions snap too.

Registration: same eleven surfaces (build-css, traceloop entry,
types + React declare + adapter, playground css/script/GLOBALS/
CONTAINER_STYLES/section/2 cards, README row + counts 27→28 styles,
STYLES-UI section, AGENTS/CLAUDE file list).

Tests: `tests/timeline-test.html` — **39/39 PASS** (guards, build,
demo loop with max-revealed polling, reset retract, reveal lifecycle
with dash + opacity assertions, revealAll idempotence, clamps,
mid-flight re-target both directions, static host + color restore,
resize-after-destroy, reduced motion incl. the no-anim class,
destroy cleanup, isRunning truthfulness). Three harness-only bugs
fixed on the way (miscounted spine pairs — 3 items make 2 gaps; a
loop sample that raced the reset tick; an un-normalized color
comparison). Gates: smoke 51/176 OK, registry 23 styles OK, build
4/4, regression PASS, dist OK, tabs READY, React mounts all three
new components. Visual: playground card verified by screenshot —
spine mid-draw, dots filled, text readable, contained.

### LIBRARY 01 CHECKPOINT REPORT — Mantine

**Reference:** Mantine — mantine.dev, github.com/mantinedev/mantine,
master @ v9.8.2. License MIT, verified from the repo's LICENSE file
("MIT License, Copyright (c) 2021 Vitaly Rtishchev"). No code, assets
or styles copied — ideas only, implemented against TraceLoop's own
architecture and DESIGN tokens.

**Research:** full catalog review (core + views + notifications +
code-highlight packages), classified by motion pattern per the
program's binding scoping decision.

**Discovery (ALREADY EXISTS):** toast/notification, accordion, drawer,
modal, menu/dropdown, tabs + segmented control, progress, loaders,
text shuffle, count-up, route/page transitions, reveal wipes, input
focus, search, panel swaps — 15 pattern families already covered.

**Missing functionality found:** stepper progress motion, tooltip
reveal, timeline spine draw, carousel slide transitions, text
highlight sweep, notification-badge pop, tour/spotlight, hover-card.

**Implementations completed:** StepperLoader (P0), TooltipLoader
(P1), TimelineLoader (P1) — all three through the full lifecycle:
source ≤400 lines, own CSS, all four registration lists, types, React
adapter, playground cards, README/STYLES-UI/AGENTS docs, dedicated
harnesses (36/36, 34/34, 39/39 — 109 new checks, all PASS).

**Deferred:** CarouselLoader, HighlightLoader, BadgeLoader (P2 —
next candidates if the program continues), Tour/spotlight, HoverCard,
Burger, animated pagination (P3, reasons in the gap analysis above).

**Tests:** 3 new harnesses 109/109 PASS; full regression suite PASS
(smoke 51 files/176 animations, registry 23 styles/63 categories,
build 4/4, regression, dist, tabs, React mount incl. the three new
components).

**Website:** 6 new playground cards (2 per style), all verified live
by DOM probes and screenshots; search, category counts and the
primary-category registry test all updated and green.

**Quality:** reduced motion honored in all three (checked once at
creation; CSS transitions marked off too); keyboard/aria (real lists,
aria-current, role=tooltip + aria-describedby, focus triggers);
static-host fixups applied and restored; colors restored on destroy;
no timers or animations leak past destroy (harness-asserted);
performance — one SVG + WAAPI per component, no rAF loops.

**Git:** working tree intentionally left uncommitted — the pre-existing
uncommitted playground work (primary-category filtering) lives in the
same files the registrations touch (pg-data.js, pg-sections.js,
index.html), so committing would bundle someone else's in-flight
changes. All work is on `main`, nothing pushed.

**Library status: COMPLETE.**

### Library 04 — Chakra UI

License: MIT, verified from `chakra-ui/chakra-ui@main/LICENSE`
("MIT License, Copyright (c) 2019 Chakra Systems Inc."). Research
method: full component catalog review, classified by motion pattern.

**ALREADY EXISTS / SKIP:** Accordion/Collapse → AccordionLoader;
Dialog/AlertDialog → ModalLoader; Drawer → DrawerLoader;
Menu/Popover/HoverCard → Dropdown/Tooltip; Toast → ToastLoader;
Tooltip → TooltipLoader; **Steps → StepperLoader** (shipped in
Library 01); **Timeline → TimelineLoader**; Switch → SwitchLoader
(shipped in Library 03); Stat's count-up → CountUpLoader; Status
dot's pulse → PulseLoader; **Progress circular → already
demonstrated as a composition** (the "Path Progress" and "Progress
Ring" cards feed ProgressLoader circle/arc `d` strings); Tabs/
SegmentGroup → TabLoader; Skeleton → deliberately removed. Static
UI (slider, pin/number input, pagination, table, tag, treeview's
accordion-mechanics expansion) → out of scope.

**MISSING — approved batch:**

1. **HighlightLoader (P2 → promoted)** — the marker sweep across a
   text run: a translucent band draws left-to-right over the text
   like a highlighter pen, then retracts. Flagged by BOTH Mantine
   (Highlight) and Chakra (Highlight) — two libraries pointing at the
   same gap. A text-emphasis micro-interaction the library has none
   of; the draw is pure dashoffset on a measured stroke line.

### HighlightLoader — COMPLETE (Library 04, item 1)

`src/styles/highlight-loader.js` (208 lines), `src/css/highlight.css`.
The marker sweep: a translucent band draws left-to-right ACROSS the
text like a highlighter pen, then retracts the way it came (animating
from the current fraction, so mid-flight calls retarget smoothly).
The band paints OVER the text at a translucent alpha — the way a real
highlighter does — so it works on any background without blend modes.

Design decisions from testing:
- **The band hugs the TEXT, not the container** — measured via a
  TreeWalker over text nodes (excluding the injected SVG, which
  would otherwise measure itself), unioned across nesting depth and
  multiple lines. Three visual-audit iterations: container-box
  measurement dwarfed the text; a contents-Range included the SVG;
  the TreeWalker is the honest version.
- **Demo cards must carry the text they highlight** — the first card
  screenshots showed a band over nothing; the loader animates
  existing text and the cards now ship `html` with the copy.
- `sweep()`/`clear()` idempotent; `toggle()` for selection-driven
  emphasis; reduced motion snaps both ways.

Registration: same eleven surfaces (build-css, traceloop entry,
types + React declare + adapter, playground css/script/GLOBALS/
CONTAINER_STYLES/section/2 cards, README row + counts 30→31 styles,
STYLES-UI section, AGENTS/CLAUDE file list).

Tests: `tests/highlight-test.html` — **25/25 PASS** (guards, build,
text untouched, demo loop, sweep/clear/toggle with dashoffset
assertions, idempotence, band geometry vs the text run, reflow
re-measure, coverage clamp, static host, reduced motion, destroy).
Gates: smoke 54/182 OK, registry 26 styles OK, build 4/4, regression
PASS, dist OK, React mounts. Visual: verified by screenshot — text
legible through the band, band hugging the line.

### LIBRARY 04 CHECKPOINT REPORT — Chakra UI

**Reference:** Chakra UI — chakra-ui.com,
github.com/chakra-ui/chakra-ui, main branch. License MIT, verified
from the repo LICENSE ("Copyright (c) 2019 Chakra Systems Inc.").
No code copied.

**Research:** full component catalog review, classified by motion
pattern.

**Discovery:** 12 pattern families already covered (accordion,
dialog, drawer, menu/popover/hover-card, toast, tooltip, steps,
timeline, switch, stat count-up, status pulse, circular progress as
an already-demonstrated composition, tabs/segment group).

**Implementations completed:** HighlightLoader (P2 promoted — the
gap both Mantine and Chakra flag as Highlight).

**Deferred:** rating fill animation (P3), tag removal (P3),
treeview expansion (accordion mechanics variant).

**Tests:** harness 25/25 PASS; full regression suite PASS (smoke 54
files/182 animations, registry 26 styles/63 categories, build 4/4,
regression, dist, React mount incl. Highlight).

**Website:** 2 new playground cards verified live.

**Library status: COMPLETE.**

### Library 03 — Radix UI

License: MIT, verified from `radix-ui/primitives@main/LICENSE`
("MIT License, Copyright (c) 2022 WorkOS"). Research method: full
primitives catalog review, classified by motion pattern. Radix is
behavior-first — most of its value is headless interaction logic
(focus management, dismissal, roving focus) that TraceLoop's
consumers already own, so the motion-pattern surface is thin:

**ALREADY EXISTS / SKIP:** Accordion+Collapsible → AccordionLoader;
Dialog/AlertDialog → ModalLoader; Dropdown/Context/Menubar/Popover →
DropdownLoader (popover = anchored-panel variant, no new motion);
Tooltip → TooltipLoader; Toast → ToastLoader; Progress →
ProgressLoader; Tabs → TabLoader; Select → DropdownLoader.
Behavior utilities (roving-focus, dismissable-layer, focus-scope,
portal, visually-hidden) carry no motion — SKIP. Static/interaction
controls (slider, avatar, scroll-area, separator, OTP input,
toggle-group) → out of scope per the PRD.

**MISSING — approved batch:**

1. **SwitchLoader (P1)** — the animated state change of a toggle:
   the thumb slides the track while the track's color shifts to the
   accent and a Lucide check draws inside the thumb on turn-on and
   fades on turn-off. A control animation in the same family as
   ButtonLoader/InputLoader; keyboard-operable (role="switch",
   aria-checked, Space/Enter).
2. **HoverCard as a TooltipLoader rich-content variant (P2)** — the
   hover-intent reveal of a rich panel is the same motion as the
   tooltip; implement as an IMPROVE EXISTING (accept element/HTML
   content) rather than a duplicate module.

**Deferred:** navigation menu's animated viewport (P3 — complex
morphing panel), switch-group compositions.

### SwitchLoader — COMPLETE (Library 03, item 1)

`src/styles/switch-loader.js` (216 lines), `src/css/switch.css`.
The toggle as motion: thumb slides the track (CSS transition,
retargetable mid-flight) while the track shifts to the accent and a
Lucide check draws inside the thumb on turn-on; turn-off fades the
check instead of un-drawing it. The track is a real
`<button role="switch">` with `aria-checked` kept truthful — Space,
Enter and clicks all toggle natively.

**Bug the visual audit caught:** the `<button>` track received the
UA's `color: buttontext`, so the on-track's `currentColor` rendered
black and the check was invisible — fixed with an explicit
`color: inherit` (the same trap CommandLoader's trigger already
guarded against). Also initialized `aria-checked="false"` at build
and wired the click listener the docs claimed (the CommandLoader
lesson, again: wire what the docs promise).

Registration: same eleven surfaces (build-css, traceloop entry,
types + React declare + adapter, playground css/script/GLOBALS/
CONTAINER_STYLES/section/2 cards, README row + counts 29→30 styles,
STYLES-UI section, AGENTS/CLAUDE file list).

Tests: `tests/switch-test.html` — **33/33 PASS** (guards, build +
aria, demo loop, on/off lifecycle with thumb-transform and
check-opacity assertions, check:false variant, click wiring, static
host + color restore, reduced motion, destroy cleanup, clamps).
Gates: smoke 53/180 OK, registry 25 styles OK, build 4/4, regression
PASS, dist OK, React mounts. Visual: on-state verified by screenshot
(green track, thumb right; the 20px check is confirmed by computed
opacity/dashoffset assertions — too small to read in a screenshot).

### TooltipLoader rich-content variant — COMPLETE (Library 03, item 2)

The Radix HoverCard classified as an IMPROVE EXISTING: the
hover-intent reveal of a rich panel is the tooltip's exact motion, so
instead of a duplicate module TooltipLoader gained a `content` option
(an element, or an HTML string mounted via `<template>` — the
RouteLoader pattern; developer-provided markup only, documented as
never-user-input). Rich bubbles get the `tl-rich` class: wrap,
min/max width, left-aligned. Whitespace-only strings fall back to the
label. Harness grew to **37/37 PASS** (3 new checks: element
adoption, template mount, whitespace fallback). README row and
STYLES-UI option table updated.

### LIBRARY 03 CHECKPOINT REPORT — Radix UI

**Reference:** Radix UI Primitives — radix-ui.com/primitives,
github.com/radix-ui/primitives, main branch. License MIT, verified
from the repo LICENSE ("Copyright (c) 2022 WorkOS"). No code copied.

**Research:** full primitives catalog review, classified by motion
pattern. Radix is behavior-first; its headless interaction logic is
exactly the layer TraceLoop leaves to consumers, so the motion
surface is thin.

**Discovery:** 9 pattern families already covered (accordion,
dialog, dropdown family, tooltip, toast, progress, tabs, select,
popover-as-variant).

**Implementations completed:** SwitchLoader (P1, new module) and the
TooltipLoader `content` variant (P2, improve-existing — the
hover-card pattern without a duplicate module).

**Deferred:** navigation menu's animated viewport (P3).

**Tests:** harnesses 33/33 + 37/37 PASS; full regression suite PASS
(smoke 53 files/180 animations, registry 25 styles/63 categories,
build 4/4, regression, dist, React mount incl. Switch).

**Website:** 2 new switch cards verified live.

**Library status: COMPLETE.**

### Library 02 — shadcn/ui

License: MIT, verified from `shadcn-ui/ui@main/LICENSE.md` ("MIT
License, Copyright (c) 2023 shadcn") and the repo's spdx_id (MIT).
Research method: full component catalog review, classified by motion
pattern.

**ALREADY EXISTS / COMPOSITION (no new module):** Collapsible →
AccordionLoader; Dialog/AlertDialog → ModalLoader; Sheet →
DrawerLoader; Dropdown/Context/Menubar → DropdownLoader; Tooltip →
TooltipLoader (shipped in Library 01); Toast/Sonner → ToastLoader;
Progress → ProgressLoader; Tabs → TabLoader; Skeleton → deliberately
removed (tracker record stands); **Carousel → RouteLoader already
provides the exact slide/fade/wipe content-swap mechanics plus a demo
loop over items — a carousel module would duplicate it** (SKIP as
duplicate; a carousel is a RouteLoader card, not a new identity).
Static UI (button, card, table, form, calendar, charts, switch,
slider, avatar, badge, breadcrumb…) → out of scope per the PRD.

**MISSING — approved batch:**

1. **CommandLoader (P1)** — the command palette (⌘K): an overlay that
   rises and traces its border, rows stagger in, typing filters live,
   arrow keys walk the highlight, Enter selects and closes, Escape
   dismisses. The interaction (filter + keyboard walk) is genuinely
   new to the library; the visual language reuses the house border
   trace.

**Deferred:** animated breadcrumb draw (P3), input-otp (niche),
resizable panels (interaction, not motion).

### CommandLoader — COMPLETE (Library 02, item 1)

`src/styles/command-loader.js` (396 lines), `src/css/command.css`.
The command palette (⌘K) as motion: backdrop fades, panel rises while
its border traces, rows stagger in, typing filters live, arrow keys
walk a highlight whose accent bar snaps in from the row's left edge,
Enter selects and closes, Escape dismisses. Built-in trigger button;
`triggerKey: true` wires ⌘K/Ctrl+K on the document.

Design decisions:
- **Filtering is instant, opening is choreographed** — rows stagger
  only on open; per-keystroke re-renders don't re-animate.
- **Focus management follows the dialog standard**: focus moves into
  the input on open, returns to the palette's own trigger on close
  (the Radix/shadcn pattern; the pre-open focus is often body).
- **Real listbox semantics**: role=dialog + aria-modal, role=option
  rows with aria-selected, aria-activedescendant on the input.
- Highlight wraps at both ends; the empty state is a real row that
  reads as state; `open()` always resets the query.
- The demo loop runs the FULL interaction (open, walk, filter, walk
  the filtered rows, select, close) so the preview teaches honestly.

Bugs the harness caught before they shipped: the trigger's click
listener was never bound (the button did nothing); close() restored
focus to the pre-open element instead of the trigger.

Registration: same eleven surfaces (build-css, traceloop entry,
types + React declare + adapter, playground css/script/GLOBALS/
CONTAINER_STYLES/section/2 cards, README row + counts 28→29 styles,
STYLES-UI section, AGENTS/CLAUDE file list).

Tests: `tests/command-test.html` — **37/37 PASS** (guards, build,
demo loop incl. a selection, open lifecycle + row/aria assertions,
keyboard walk with wrap at both ends, Enter/Escape, live filtering +
empty state + restore, choose(i), trigger toggle, ⌘K/Ctrl+K wiring +
listener removal, focus management, static host + color restore,
reduced motion, clamps, destroy cleanup, isRunning truthfulness).
Gates: smoke 52/178 OK, registry 24 styles OK, build 4/4, regression
PASS, dist OK, React mounts all four new components. Visual:
playground cards verified by screenshot.

### LIBRARY 02 CHECKPOINT REPORT — shadcn/ui

**Reference:** shadcn/ui — ui.shadcn.com, github.com/shadcn-ui/ui,
main branch. License MIT, verified from LICENSE.md ("Copyright (c)
2023 shadcn") and the repo's spdx_id. No code copied.

**Research:** full component catalog review, classified by motion
pattern.

**Discovery:** 10 pattern families already covered (collapsible,
dialog, sheet, dropdown family, tooltip, toast, progress, tabs,
skeleton-removed, select); carousel classified SKIP-as-duplicate —
RouteLoader already provides the exact content-swap mechanics.

**Implementations completed:** CommandLoader (P1) — the command
palette, through the full lifecycle (396-line source, CSS, all four
registration lists, types, React adapter, 2 playground cards, README
+ STYLES-UI + AGENTS docs, 37-check harness, visual verification).

**Deferred:** animated breadcrumb draw (P3), input-otp (niche),
resizable panels (interaction, not motion).

**Tests:** harness 37/37 PASS; full regression suite PASS (smoke 52
files/178 animations, registry 24 styles/63 categories, build 4/4,
regression, dist, React mount).

**Website:** 2 new playground cards, verified live.

**Library status: COMPLETE.**

### Library 05 — Headless UI

License: MIT, verified from `tailwindlabs/headlessui@main/LICENSE`
("MIT License, Copyright (c) 2020 Tailwind Labs"). Research method:
full component catalog review, classified by motion pattern.

Headless UI is behavior-only by design — its components ship logic
and leave the visuals to the consumer, so its motion surface is
exactly the enter/leave transition presets. Classification against
the current 31-style inventory:

- Dialog → ModalLoader (EXISTS)
- Disclosure → AccordionLoader (EXISTS)
- Menu → DropdownLoader (EXISTS)
- Popover → anchored-panel variant of DropdownLoader (SKIP)
- Switch → SwitchLoader (EXISTS, Library 03)
- Tab → TabLoader (EXISTS)
- Combobox / Listbox → filtered-list motion = CommandLoader
  (palette form) / DropdownLoader (anchored form) — COMPOSITION
- RadioGroup → static selection, no motion (SKIP)
- Transition → the enter/leave preset system itself; each TraceLoop
  style already owns its enter/leave choreography (EXISTS as
  architecture)
- DataInteractive → static data display (SKIP)

**Approved batch: EMPTY — zero missing motion patterns.** Every
Headless UI surface is covered by an existing TraceLoop style, and
the program's own rules forbid duplicates. Library 05 completes as
an audit-only cycle; the classification above is the deliverable.

### LIBRARY 05 CHECKPOINT REPORT — Headless UI

**Reference:** Headless UI — headlessui.com,
github.com/tailwindlabs/headlessui, main branch. License MIT,
verified from the repo LICENSE ("Copyright (c) 2020 Tailwind
Labs"). No code copied.

**Research:** full catalog review (Combobox, Dialog, Disclosure,
Listbox, Menu, Popover, RadioGroup, Switch, Tab, Transition,
DataInteractive), classified by motion pattern.

**Implementations completed:** none — full coverage verified; no
gaps, no duplicates forced.

**Library status: COMPLETE (audit-only).**
### Library 06 — Ark UI

License: MIT, verified from `chakra-ui/ark@main/LICENSE` ("MIT
License, Copyright (c) 2024 Chakra Systems Inc."). Research method:
full component catalog review (docs llms index + component anatomy
pages), classified by motion pattern.

- Carousel → SKIP-as-duplicate (RouteLoader provides the slide/
  fade/wipe content-swap mechanics; documented since Library 02)
- TreeView → expansion motion = accordion mechanics (SKIP/variant)
- Timer → countdown drain = ToastLoader's wall-clock drain
  mechanics (EXISTS as pattern)
- Tour → spotlight cutout, deferred P3 (consistent with the
  Mantine deferral)
- Presence → mount/unmount transition architecture (EXISTS as
  architecture — each style owns its enter/leave)
- Dialog, Menu, Popover, Select, Combobox, Toast, Tooltip,
  Accordion, Tabs, Stepper, Switch, Progress, Rating, Pagination →
  EXISTS or static/out-of-scope

**Approved batch: EMPTY.** Library 06 completes as an audit-only
cycle.

### LIBRARY 06 CHECKPOINT REPORT — Ark UI

**Reference:** Ark UI — ark-ui.com, github.com/chakra-ui/ark, main
branch. License MIT, verified from the repo LICENSE ("Copyright (c)
2024 Chakra Systems Inc."). No code copied.

**Research:** full catalog review via the docs llms index and
component anatomy pages (Carousel anatomy examined in detail),
classified by motion pattern.

**Implementations completed:** none — every motion pattern is
already covered; the distinctive components classify as duplicate
(Carousel), variant (TreeView), existing pattern (Timer), or
deferred (Tour).

**Library status: COMPLETE (audit-only).**

### Library 07 — Base UI

License: MIT, verified via the GitHub repository API for
`mui/base-ui` (license key: mit). Research method: full component
catalog review, classified by motion pattern.

Base UI (the MUI team's headless primitives) catalog: Dialog,
AlertDialog, Menu, Popover, Select, Tooltip, Toast, Tabs, Accordion,
Collapsible, Slider, Switch, Toggle, ScrollArea, Separator, Field,
Input, NumberField, Toolbar, Menubar, NavigationMenu... — all
behavior-first primitives whose motion patterns map onto existing
TraceLoop styles:

- Dialog/AlertDialog → ModalLoader (EXISTS)
- Menu/Menubar/Popover/Select/Combobox → DropdownLoader +
  CommandLoader (EXISTS)
- Tooltip → TooltipLoader (EXISTS)
- Toast → ToastLoader (EXISTS)
- Tabs → TabLoader (EXISTS); Accordion/Collapsible →
  AccordionLoader (EXISTS); Switch/Toggle → SwitchLoader (EXISTS)
- Slider, NumberField, ScrollArea, Field, Toolbar → static or
  interaction-first, no motion of its own (SKIP)

**Approved batch: EMPTY.** Library 07 completes as an audit-only
cycle.

### LIBRARY 07 CHECKPOINT REPORT — Base UI

**Reference:** Base UI — base-ui.com, github.com/mui/base-ui, main
branch. License MIT, verified via the repository API. No code
copied.

**Research:** full catalog review, classified by motion pattern.

**Implementations completed:** none — full coverage verified.

**Library status: COMPLETE (audit-only).**
### Library 08 — Ant Design

License: MIT, verified from `ant-design/ant-design@master/LICENSE`
("MIT LICENSE, Copyright (c) 2015-present Ant UED"), version 6.7.2.
Research method: full component catalog review, classified by motion
pattern.

**ALREADY EXISTS / SKIP:** Message/Notification → ToastLoader;
Progress line/circle → ProgressLoader (+ circle composition);
Steps → StepperLoader; Timeline → TimelineLoader; Statistic →
CountUpLoader; Spin → the seven looping styles; Skeleton →
deliberately removed; Carousel → SKIP-as-duplicate (RouteLoader);
Tree/Transfer → accordion mechanics/static (SKIP); Tour →
deferred P3; Anchor → scroll-linked indicator, P3 (a TabLoader
variant if a use case lands); Badge/Tag/Avatar/Table/Menu/DatePicker
→ static or out of scope.

**MISSING — approved batch:**

1. **ZoomLoader (P1)** — the shared-element image preview: a
   thumbnail zooms from its own rect to a centered large box while a
   backdrop fades in, and reverses back into the thumbnail on close.
   A transition class TraceLoop has none of (shared-element/hero
   transitions); Ant's Image preview is the canonical example. The
   motion is pure transform math between measured rects — on-brand.

### ZoomLoader — COMPLETE (Library 08, item 1)

`src/styles/zoom-loader.js` (328 lines), `src/css/zoom.css`. The
shared-element image preview: the thumbnail zooms from its own rect
to a centered, aspect-preserving box while the backdrop fades, and
flies back INTO the thumbnail's CURRENT rect on close (scroll- and
layout-safe). The zoom is a clone pinned at the measured rect and
carried by ONE transform (translate + scale, transform-origin 0 0
keeps the math exact); the thumbnail never moves, so layout never
shifts. Clone coordinates are stage-relative, so one math serves
`fixed` overlays (stage = viewport) and `absolute` preview stages.

**Design lessons from the harness fight (all real bugs caught before
they shipped):**
- **The overlay must live on the thumbnail's nearest POSITIONED
  ancestor** — attaching inside the thumbnail made the stage the
  thumb's own box and the zoom collapsed inward (scale 0.85).
- **Fresh overlay per open.** The first draft reused one
  backdrop/stage/clone across opens; close() flips isOpen
  synchronously but removes the overlay asynchronously (fly-home), so
  an open arriving mid-close double-appended clones into one stage.
  The rewrite builds a fresh overlay every open and clears leftovers
  first — no state can survive a close.
- **Cleanup is backed by a timeout AND the finish event** — a lost
  WAAPI finish event can never strand a modal overlay.
- **transform-origin must be set explicitly** (default 50% 50% broke
  the fly math by half the clone's size).
- stop() snaps the overlay down — a stopped preview loop must not
  leave a modal stranded.

Registration: same eleven surfaces (build-css, traceloop entry,
types + React declare + adapter, playground css/script/GLOBALS/
CONTAINER_STYLES/section + 2 SCENE cards (Gallery category — the
zoom needs a large stage + small thumbnail, which the scene parts
format supports), README row + counts 31→32 styles, STYLES-UI
section, AGENTS/CLAUDE file list).

Tests: `tests/zoom-test.html` — **24/24 PASS** (guards, lazy build,
demo loop, open lifecycle with clone-geometry assertions — rect match
at start, centered + larger + aspect-preserved at target — close,
Escape, backdrop click, static host, reduced motion, clamps, destroy,
isRunning truthfulness). Gates: smoke 55/184 OK, registry 27 styles
OK, build 4/4, regression PASS, dist OK, React mounts. Visual:
verified by screenshot — enlarged image centered over the dimmed
backdrop inside the card.

### LIBRARY 08 CHECKPOINT REPORT — Ant Design

**Reference:** Ant Design — ant.design,
github.com/ant-design/ant-design, master @ v6.7.2. License MIT,
verified from the repo LICENSE ("Copyright (c) 2015-present Ant
UED"). No code copied.

**Research:** full component catalog review, classified by motion
pattern.

**Discovery:** 9 pattern families already covered (message/
notification, progress, steps, timeline, statistic count-up, spin,
skeleton-removed, carousel-duplicate, tree/transfer mechanics).

**Implementations completed:** ZoomLoader (P1) — the shared-element
image preview, through the full lifecycle.

**Deferred:** Tour (P3), Anchor's scroll-linked indicator (P3, a
TabLoader variant), Tag checkable animation (P3).

**Tests:** harness 24/24 PASS; full regression suite PASS (smoke 55
files/184 animations, registry 27 styles/63 categories, build 4/4,
regression, dist, React mount).

**Website:** 2 new scene cards (Gallery category) verified live.

**Library status: COMPLETE.**
### Library 09 — MUI

License: MIT, verified from `mui/material-ui@master/LICENSE`
("MIT License, Copyright (c) 2014 Call-Em-All"), v10.0.0-alpha.
Research method: full component catalog review, classified by motion
pattern.

**ALREADY EXISTS / SKIP:** Snackbar → ToastLoader; Dialog →
ModalLoader; Drawer/SwipeableDrawer → DrawerLoader; Tabs →
TabLoader; Tooltip → TooltipLoader; Progress → ProgressLoader;
Stepper → StepperLoader; Skeleton → deliberately removed; the
Zoom/Grow/Slide/Fade transition family → the per-style enter/leave
architecture (and ZoomLoader now covers the shared-element case);
Backdrop → part of modal/zoom; Tree View → accordion mechanics;
Pagination, Chip, Avatar, lists, grids, tables → static/out of
scope. Badge pop → still deferred P2 (from Library 01); Rating →
P3.

**MISSING — approved batch:**

1. **SpeedDialLoader (P2)** — the speed dial: a trigger button that
   fans its actions out along a direction with staggered scale-in,
   reverses the stagger on close, Escape dismisses, an action click
   fires a callback and closes. A reveal-from-origin pattern the
   library has none of; the stagger is the same choreography the
   dropdown rows use, but fanned along an axis from the trigger's
   edge.

### SpeedDialLoader — COMPLETE (Library 09, item 1)

`src/styles/speeddial-loader.js` (294 lines), `src/css/speeddial.css`.
The speed dial: the trigger fans its actions out along a direction
with staggered scale-in (each action grows from the trigger's edge a
beat after the last), close REVERSES the stagger (last out, first
home) and is faster than the open; the trigger rotates 45° while
open. Actions are real buttons in a role="menu" list; the trigger
carries aria-expanded + aria-haspopup; Escape closes; onSelect fires
and closes. The demo loop runs the full interaction (open, choose the
middle action, close) like the command palette's.

**Bugs the harness/visual audit caught before they shipped:**
- `toggle()` was documented and wired but never defined (the
  CommandLoader/SwitchLoader lesson, third occurrence — the docs
  promise / code missing class is now a named recurring hazard).
- **The trigger rendered white instead of the accent**: a
  currentColor self-reference — the trigger's own `color`
  (the light glyph color) became its own background. Fixed by
  resolving the accent in JS and pinning it as an inline background
  plus a `--tsd-accent` custom property for the focus ring.
- **Action rows positioned against the list's auto box instead of
  the host** — the list layer now spans the host (`inset: 0`) and
  placement uses rect-based coordinates (offsetTop/offsetLeft mix
  border-box bases).
- The demo card clipped the top pill — card height raised.

Registration: same eleven surfaces (build-css, traceloop entry,
types + React declare + adapter, playground css/script/GLOBALS/
CONTAINER_STYLES/section + 1 scene card (Application Shell category),
README row + counts 32→33 styles, STYLES-UI section, AGENTS/CLAUDE
file list).

Tests: `tests/speeddial-test.html` — **30/30 PASS** (guards, build +
aria, demo loop with a selection, open lifecycle with stagger +
placement assertions, reversed close settle, choose + onSelect,
Escape, trigger click, left direction, static host + color restore,
reduced motion, clamps, destroy cleanup incl. the document key
listener, isRunning truthfulness). Gates: smoke 56/185 OK, registry
28 styles OK, build 4/4, regression PASS, dist OK, React mounts.
Visual: verified by screenshot — orange trigger, white glyph, pills
fanned and contained.

### LIBRARY 09 CHECKPOINT REPORT — MUI

**Reference:** MUI — mui.com, github.com/mui/material-ui, master @
v10.0.0-alpha. License MIT, verified from the repo LICENSE
("Copyright (c) 2014 Call-Em-All"). No code copied.

**Research:** full component catalog review, classified by motion
pattern.

**Discovery:** 10 pattern families already covered (snackbar, dialog,
drawer, tabs, tooltip, progress, stepper, skeleton-removed, the
transition family as architecture, backdrop).

**Implementations completed:** SpeedDialLoader (P2) — through the
full lifecycle.

**Deferred:** Badge pop (P2, carried from Library 01), Rating (P3).

**Tests:** harness 30/30 PASS; full regression suite PASS (smoke 56
files/185 animations, registry 28 styles/63 categories, build 4/4,
regression, dist, React mount).

**Website:** 1 new scene card verified live.

**Library status: COMPLETE.**
### Library 10 — Fluent UI

License: MIT, verified from `microsoft/fluentui@master/LICENSE`
("MIT License, Copyright (c) Microsoft Corporation"). Research
method: full component catalog review, classified by motion pattern.

**ALREADY EXISTS / SKIP:** Dialog → ModalLoader; Panel →
DrawerLoader; Snackbar → ToastLoader; CommandBar → CommandLoader
(the palette covers the filter+keyboard interaction); HoverCard →
TooltipLoader's content variant; Overlay → modal/zoom backdrops;
Progress, Spinners, Shimmer → ProgressLoader / the looping styles /
deliberately removed; Tabs → TabLoader; Stepper → StepperLoader;
Calendar/DetailsList/ComboBox/etc → static or out of scope.
Coachmark/TeachingBubble's pulsing beacon → P3 (a PulseLoader
variant anchored to an element).

**MISSING — approved batch:**

1. **BannerLoader (P2 → promoted)** — the page-level announcement
   banner (Fluent MessageBar / Mantine Alert / Ant Alert, all the
   same pattern): slides in from a screen edge while its accent edge
   draws, the dismiss X draws itself (the modal's language), and
   dismiss reverses. Persistent (no countdown — that is what makes
   it a banner and not a toast). Promoted from Library 01's deferred
   list; a second library pointing at the same gap.

### BannerLoader — COMPLETE (Library 10, item 1)

`src/styles/banner-loader.js` (287 lines), `src/css/banner.css`. The
page-level announcement banner: slides in from the top or bottom edge
while its accent edge draws down (the accordion's edge-draw language)
and the dismiss X draws itself on first show only — afterwards it
stays drawn (redrawing a control users hit repeatedly reads as
noise). Dismiss slides out and retracts the edge. Persistent by
design — no countdown, which is exactly what makes it a banner and
not a toast. Tones map to the brand accents (info blue, success
green, warning/error orange) and set the ARIA role: `status` for
info/success/warning, `alert` for error.

**Design decisions from the harness:**
- **stop() snaps the banner down but lets in-flight draw animations
  finish invisibly** — canceling them would kill their onfinish
  handlers and leave the inline dash state unsettled (harness-caught:
  the X's drawn state was lost when the demo loop stopped mid-draw).
- Inline dash values settle via onfinish on every draw animation,
  matching the rest of the library's contract.
- The edge SVG pins to the bar's own top, so both `side` values draw
  correctly.

Registration: same eleven surfaces (build-css, traceloop entry,
types + React declare + adapter, playground css/script/GLOBALS/
CONTAINER_STYLES/section + 2 scene cards (Notification category),
README row + counts 33→34 styles, STYLES-UI section, AGENTS/CLAUDE
file list).

Tests: `tests/banner-test.html` — **27/27 PASS** (guards, build +
tone role + accent, demo loop with shown-polling, show/dismiss
lifecycle with computed dashoffset assertions, X draw-once semantics,
X click dismiss, error tone = alert role, bottom side pinning,
non-dismissible variant, static host, reduced motion, clamps, destroy,
isRunning truthfulness). Gates: smoke 57/187 OK, registry 29 styles
OK, build 4/4, regression PASS, dist OK, React mounts. Visual:
verified by screenshot — blue banner flush at the card's top edge,
readable text, visible X.

### LIBRARY 10 CHECKPOINT REPORT — Fluent UI

**Reference:** Fluent UI — fluent2.microsoft.design,
github.com/microsoft/fluentui, master. License MIT, verified from the
repo LICENSE ("Copyright (c) Microsoft Corporation"). No code copied.

**Research:** full component catalog review, classified by motion
pattern.

**Discovery:** 9 pattern families already covered (dialog, panel,
snackbar, command bar, hover card, overlay, progress/spinner/shimmer,
tabs, stepper).

**Implementations completed:** BannerLoader (P2 promoted — the
MessageBar/Alert pattern flagged by Fluent, Mantine AND Ant).

**Deferred:** Coachmark/TeachingBubble's pulsing beacon (P3 — a
PulseLoader variant anchored to an element).

**Tests:** harness 27/27 PASS; full regression suite PASS (smoke 57
files/187 animations, registry 29 styles/63 categories, build 4/4,
regression, dist, React mount).

**Website:** 2 new scene cards (Notification category) verified live.

**Library status: COMPLETE.**
### Library 11 — Flowbite

License: MIT, verified from `themesberg/flowbite@main/LICENSE.md`
("MIT License, Copyright (c) 2023 Bergside Inc."). Research method:
full component catalog review, classified by motion pattern. Flowbite
is Tailwind-styled HTML — its motion surface is the standard set:

- Accordion → AccordionLoader (EXISTS); Alert → BannerLoader
  (EXISTS, Library 10); Carousel → SKIP-as-duplicate (RouteLoader);
  Dropdown → DropdownLoader; Drawer → DrawerLoader; Modal →
  ModalLoader; Toast → ToastLoader; Tooltip → TooltipLoader;
  Timeline → TimelineLoader; Progress → ProgressLoader; Navbar/
  Sidebar/Breadcrumb/Pagination/Card/Table/Badge/ Rating/ Datepicker
  → static or out of scope.

**Approved batch: EMPTY — zero missing motion patterns.** Library 11
completes as an audit-only cycle.

### LIBRARY 11 CHECKPOINT REPORT — Flowbite

**Reference:** Flowbite — flowbite.com,
github.com/themesberg/flowbite, main branch. License MIT, verified
from LICENSE.md ("Copyright (c) 2023 Bergside Inc."). No code copied.

**Research:** full catalog review, classified by motion pattern.

**Implementations completed:** none — full coverage verified.

**Library status: COMPLETE (audit-only).**
### Library 12 — DaisyUI

License: MIT, verified from `saadeghi/daisyui@master/LICENSE`
("MIT License, Copyright (c) 2020 Pouya Saadeghi"). Research method:
full component catalog review, classified by motion pattern. DaisyUI
is Tailwind component classes — almost entirely static styling:

- Modal/Drawer/Dropdown/Tooltip/Toast → Modal/Drawer/Dropdown/
  Tooltip/Toast Loaders (EXISTS); Collapse/Accordion →
  AccordionLoader; Steps → StepperLoader; Timeline →
  TimelineLoader; Progress/RadialProgress → ProgressLoader
  (radial = the circle-`d` composition); Loading → the seven
  looping styles; Swap → SwitchLoader's state-toggle motion;
  Tabs → TabLoader; Chat bubbles, cards, badges, tables → static.
- **Countdown** (target→0 numeric tick) → P3: a VARIANT of
  CountUpLoader (a `from` option counting down), not a new module.

**Approved batch: EMPTY.** Library 12 completes as an audit-only
cycle.

### LIBRARY 12 CHECKPOINT REPORT — DaisyUI

**Reference:** DaisyUI — daisyui.com,
github.com/saadeghi/daisyui, master. License MIT, verified from the
repo LICENSE. No code copied.

**Research:** full catalog review, classified by motion pattern.

**Implementations completed:** none — full coverage verified; one
P3 variant recorded (CountUpLoader countdown).

**Library status: COMPLETE (audit-only).**

### Library 13 — PrimeReact

License: MIT, verified from `primefaces/primereact@master/LICENSE.md`
("The MIT License (MIT), Copyright (c) 2016-2025 PrimeTek").
Research method: full component catalog review, classified by motion
pattern.

- Toast/ConfirmDialog/Dialog/Sidebar/OverlayPanel → Toast/Modal/
  Drawer/Dropdown Loaders (EXISTS); Timeline → TimelineLoader;
  Steps → StepperLoader; ProgressBar/ProgressSpinner/Knob →
  ProgressLoader (Knob = circle-`d` composition); Galleria →
  SKIP-as-duplicate (RouteLoader); Skeleton → deliberately removed;
  DataTable/PickList/OrderList/Tree/Table → data display, out of
  scope; Slider/Slider-based interaction → out of scope.
- **ScrollTop** (a back-to-top button revealed by scroll position)
  → P3: scroll-linked reveal, a TriggerLoader-style pattern if a
  use case lands.
- **Terminal** (typed command/answer sequence) → P3: a
  ShuffleLoader/InputLoader composition variant.

**Approved batch: EMPTY.** Library 13 completes as an audit-only
cycle.

### LIBRARY 13 CHECKPOINT REPORT — PrimeReact

**Reference:** PrimeReact — primereact.org,
github.com/primefaces/primereact, master. License MIT, verified from
LICENSE.md. No code copied.

**Research:** full catalog review, classified by motion pattern.

**Implementations completed:** none — full coverage verified; two
P3 patterns recorded (ScrollTop reveal, Terminal typing).

**Library status: COMPLETE (audit-only).**

### Library 14 — React Bootstrap

License: MIT, verified from
`react-bootstrap/react-bootstrap@master/LICENSE` ("The MIT License
(MIT), Copyright (c) 2014-present Stephen J. Collings, Matthew
Honnibal, Pieter Vanderwerff"). Research method: full component
catalog review, classified by motion pattern.

- Modal → ModalLoader; Toast → ToastLoader; Collapse →
  AccordionLoader; Carousel → SKIP-as-duplicate (RouteLoader);
  ProgressBar → ProgressLoader; Spinner → the looping styles;
  Tooltip/Popover → TooltipLoader/DropdownLoader; Tabs → TabLoader;
  Accordion → AccordionLoader; Offcanvas → DrawerLoader;
  Breadcrumb/Form/Table/Badge/Card → static or out of scope.

**Approved batch: EMPTY.** Library 14 completes as an audit-only
cycle.

### LIBRARY 14 CHECKPOINT REPORT — React Bootstrap

**Reference:** React Bootstrap — react-bootstrap.github.io,
github.com/react-bootstrap/react-bootstrap, master. License MIT,
verified from the repo LICENSE. No code copied.

**Research:** full catalog review, classified by motion pattern.

**Implementations completed:** none — full coverage verified.

**Library status: COMPLETE (audit-only).**

### Library 15 — Semantic UI

License: MIT, verified from
`Semantic-Org/Semantic-UI@master/LICENSE.md` ("# The MIT License").
Research method: full component catalog review, classified by motion
pattern.

- Modal/Popup/Dropdown/Sidebar → Modal/Dropdown/Drawer Loaders
  (EXISTS); Toast/Snackbar → ToastLoader; Accordion/Accordion-
  style reveal → AccordionLoader; Progress → ProgressLoader;
  Rating → P3 (carried); Tab → TabLoader; Transition module →
  the per-style enter/leave architecture (EXISTS as architecture);
  Embed/Statistic/Flag/Label/Reveal(hover image swap) → static or
  P3 (Reveal's crossfade is a hover image transition — niche).

**Approved batch: EMPTY.** Library 15 completes as an audit-only
cycle.

### LIBRARY 15 CHECKPOINT REPORT — Semantic UI

**Reference:** Semantic UI — semantic-ui.com,
github.com/Semantic-Org/Semantic-UI, master. License MIT, verified
from LICENSE.md. No code copied.

**Research:** full catalog review, classified by motion pattern.

**Implementations completed:** none — full coverage verified.

**Library status: COMPLETE (audit-only).**
### Libraries 16–23 — cross-framework ecosystems (batch audit)

All eight licenses verified MIT: Element Plus (repo API spdx_id MIT),
Naive UI (`tusen-ai/naive-ui@main/LICENSE`), PrimeVue
(`primefaces/primevue@master/LICENSE.md`, "Copyright (c) 2018-2025
PrimeTek"), Vuetify (`vuetifyjs/vuetify@master/packages/vuetify/
LICENSE.md`, "Copyright (c) 2016-now Vuetify, LLC"), Quasar
(`quasarframework/quasar@dev/LICENSE`), Melt UI
(`melt-ui/melt-ui@develop/LICENSE`), Bits UI
(`huntabyte/bits-ui@main/LICENSE`), Skeleton
(`skeletonlabs/skeleton@main/LICENSE`). No code copied.

Classified by motion pattern against the 34-style inventory:

- **Element Plus** — v-loading overlay (composition: backdrop + any
  looping loader), everything else static or data-display. P3:
  InfiniteScroll directive (scroll-linked).
- **Naive UI** — standard set (modal, drawer, dropdown, toast,
  tooltip, tabs, progress, spinners), all EXISTS; data tables and
  form components out of scope.
- **PrimeVue** — mirrors PrimeReact (audited in Library 13): all
  EXISTS or duplicate. P3: Dock's hover-magnification (a distinctive
  cursor-proximity scale interaction).
- **Vuetify** — v-banner → BannerLoader (EXISTS); v-speed-dial →
  SpeedDialLoader (EXISTS); v-snackbar/overlay/navigation-drawer →
  Toast/Modal/Drawer Loaders; v-img's hover zoom → P3.
- **Quasar** — QAjaxBar → PageLoader (EXISTS); QNotify →
  ToastLoader; QDialog/QDrawer → Modal/Drawer Loaders; QSpinner →
  the looping styles; QPullToRefresh → drag interaction, out of
  scope.
- **Melt UI / Bits UI** — headless Svelte builders: behavior-only,
  the same classification as Radix (Library 03) — zero motion
  surface of their own; every pattern they animate maps onto an
  existing style.
- **Skeleton (skeleton.dev)** — Svelte+Tailwind design system:
  loaders/steppers/tabs/toasts all EXISTS; its namesake skeleton
  loaders were deliberately removed from this library.

**Approved batch: EMPTY across all eight.** The 34-style inventory
now covers every motion pattern these ecosystems expose; the
remaining gaps are P3 variants recorded above, none justified by a
concrete use case yet (ROADMAP rule: no speculative code).

### LIBRARIES 16–23 CHECKPOINT REPORT — cross-framework batch

**References:** as listed above, all MIT-verified. No code copied.

**Research:** full catalog reviews, classified by motion pattern.

**Implementations completed:** none — full coverage verified across
all eight; P3 variants recorded in the tracker, not code.

**Libraries 16–23 status: COMPLETE (audit-only).**

### PROGRAM QUEUE COMPLETE

All 23 reference libraries processed: 7 with implementations
(01 Mantine, 02 shadcn/ui, 03 Radix, 04 Chakra, 08 Ant Design,
09 MUI, 10 Fluent UI), 16 audit-only with full coverage verified.
Ten new style modules shipped (25 → 34 styles, 170 → 187 playground
animations); every one through the full lifecycle: source ≤400 lines,
own CSS, all four registration lists, types, React adapter,
playground cards, README/STYLES-UI/AGENTS docs, dedicated harness,
visual verification.

### TooltipLoader — COMPLETE (Library 01, item 2)

`src/styles/tooltip-loader.js` (257 lines), `src/css/tooltip.css`.
The tooltip as motion: the bubble scales out of the anchor's edge
(transform-origin at the caret), the caret pops a beat later, and the
hide retracts faster than the show — the asymmetry that keeps a
tooltip from feeling sluggish. Four sides, hover + keyboard-focus
triggers, `role="tooltip"` + `aria-describedby` while visible.

Design decisions:
- **Inverted `autoStart` default (false)** — a tooltip's real life is
  hover-driven; the demo loop is the preview mode. While the loop
  runs it owns the bubble and hover events are guarded out, so the
  two drivers can never fight (harness-checked).
- Finished animations untrack via a `finish` listener (the Stepper
  lesson applied from the start); `isRunning()` = loop OR shown.
- Interruptible: hide-during-show settles hidden; show-during-show is
  idempotent; the hide's `onfinish` re-checks `shown` so a quick
  re-show never ends with the bubble stuck invisible.
- Bubble background rides currentColor (or `color`); its text is
  light via `--tl-tooltip-fg` (documented override for light accents).

Registration: same eleven surfaces as the stepper (build-css,
traceloop entry, types + React declare + adapter, playground css/
script/GLOBALS/CONTAINER_STYLES/section/2 cards, README row + counts
26→27 styles, STYLES-UI section, AGENTS/CLAUDE file list).

Tests: `tests/tooltip-test.html` — **34/34 PASS** (guards, build,
demo loop, show/hide/toggle with aria assertions, all four sides,
hover + focus triggers, hover suspension during the loop, mid-flight
interruption both directions, static host + destroy cleanup incl.
listener removal, reduced motion, clamps). Two harness-only bugs
fixed on the way (invalid selector on an id-less host; a truthfulness
check that sampled while the bubble was legitimately shown). Gates:
smoke 50/174 OK, registry 22 styles OK, build 4/4. Visual: playground
card verified by screenshot — bubble, caret, text, containment all
correct.

### StepperLoader — COMPLETE (Library 01, item 1)

`src/styles/stepper-loader.js` (379 lines), `src/css/stepper.css`.
Progress through a step flow as motion: the connector between steps
crawls forward and retracts backward, completed steps fill and a
Lucide check draws itself inside, the newly active step's ring pops.
The loader builds the step DOM (numbered circles + labels, a real
list with `aria-current="step"`) and measures the connectors from the
real node positions, spanning the gap between circles — never under
them. A faint guide track (`guideOpacity`, default 0.25) keeps an
untouched stepper reading as a stepper.

Design decisions from testing:
- **State reconciliation, not deltas.** `setStep()` reconciles every
  segment against its target state and skips already-settled ones
  (read from computed style) — a mid-flight re-target can never make
  an undrawn segment pop into view to "retract", and stale states
  settle correctly.
- **Finished animations leave the tracked array** via a `finish`
  listener — `isRunning()` reads the array, so it stays truthful
  (harness-caught bug: finished fill:forwards animations never left).
- `stop()` ends the demo loop but lets an in-flight transition settle
  naturally — `isRunning()` stays true until it lands (truthful).
- Color is applied to the container (cascades via currentColor) and
  restored on destroy; static hosts get the position fixup + restore.

Registration: build-css order, traceloop entry (import/export/styles),
index.d.ts (LoaderOptions `step`, StepperLoader declare, React
`Stepper`), react adapter, playground (css+script tags, GLOBALS,
CONTAINER_STYLES, Components section, 2 cards), README row + counts
(25→26 styles), STYLES-UI section, AGENTS/CLAUDE file list.

Tests: `tests/stepper-test.html` — **36/36 PASS** (guards, build,
demo loop, forward/backward setStep with dash assertions, clamps,
next/previous, mid-flight re-target, static host + color restore,
aria-current, resize-after-destroy, reduced motion, destroy cleanup,
isRunning truthfulness). React mount verified (circles render).
Gates: smoke 49/172 OK, registry 21 styles OK, build 4/4,
regression PASS, dist OK. Visual: playground cards verified by
screenshot — filled discs + white checks + visible connectors.

## Workstream: Website upgrade (playground + examples)

**Interrupted:** Component 2 — Path-Wipe Reveal was inspected (PRD/ROADMAP
read, RouteLoader template studied) but never started — no files written.
Resume it after the website workstream. **(Resolved: Component 2 is now
COMPLETE — see its record under Category 1.)**

The website is `playground/` (index.html + 10 `pg-*` plain-script modules
sharing `window.PG` + 8 CSS partials) and `examples/` (3 static pages).
No framework, no build step — by design, same rules as the library.

### Phase 1 — Audit (COMPLETE)

**Preserve (already good):** `--pg-*` token system with motion tokens;
real generated controls that re-render; live search + sidebar filter +
scrollspy; copy with clipboard fallback + icon feedback; scene mockups;
skip link, focus trap in the nav drawer, reduced-motion handling; every
module under the 400-line ceiling.

**Findings (prioritized):**

1. **P1 — no lazy activation.** Entering the catalog renders all 176
   cards at once: **300 concurrent animations, 174 of 176 stages
   offscreen** (measured). Fix: IntersectionObserver-gated render —
   activate near the viewport, destroy + placeholder when it leaves
   (stages have min-heights, so placeholders prevent scroll jump).
2. **P2 — stale hardcoded counts.** About panel says "19 styles / 113
   live demos"; actual 24/176. Hero prose hardcodes the same numbers in
   words. Fix: compute both from the loaded configs (single source).
3. **P3 — bug:** `pg-nav.js` looks up `pg-nav-toggle`; the button's id
   is `pg-menu-btn` — aria-expanded isn't reset when a scene category
   closes the mobile drawer.
4. **P4 — dead code:** `buildEmbedBlock` (pg-snippet.js) has no caller;
   `PG.SCRIPTS` exists only for it.
5. **P5 — controls bug:** the `direction` select hardcodes
   forward/reverse; RouteLoader's direction is left/right/up/down, so
   route cards offer wrong values.
6. **P6 — polish:** no meta description/og tags; duplicate `radius` key
   in RANGES.

**Deliberate non-changes:** dark-only theme (the "dark lab bench" is the
documented DESIGN.md direction; loader colors and 176 config backgrounds
are tuned to it — a light theme would be a redesign, not an upgrade);
static script tags stay (parser-blocking order is the no-build
contract); Google Fonts stay external (preconnect + display=swap
already present); `examples/` stays as-is (consumer-facing examples,
not site chrome).

### Phases

- Phase 2 — architecture cleanup & bug fixes: `COMPLETE` (P2–P6 fixed;
  commit `a2ca3fd`)
- Phase 3 — design system: `COMPLETE` — focus-ring audit found one gap
  (About panel link + close button had no `:focus-visible`; everything
  else already covered); two hardcoded accent hexes moved onto
  `--pg-accent` / new `--pg-accent-hi` token (`0ba62cb`)
- Phase 4 — reusable components: the pg-* modules already are them; no
  over-fragmentation planned
- Phase 5 — showcase infra: `COMPLETE` — per-style direction options
  (`a2ca3fd`); Reset control + live Usage snippets (`0ba62cb`). Found
  while verifying: **every slider wrote the LAST option key** (var-in-
  loop closure bug, pre-existing) — multi-option cards' tuning controls
  silently set the wrong option. Fixed with per-iteration capture.
- Phase 6 — lazy loading & performance: `COMPLETE` (P1 fixed;
  300→9 concurrent animations on browse, verified across scroll cycles;
  scene-card live-flag leak found and fixed during verification)
- Phase 7 — page polish: `COMPLETE` — the mobile header/code fixes in
  Phase 8 covered the found polish gaps; desktop catalog verified by
  screenshot in Phases 5/6
- Phase 8 — responsive/a11y review: `COMPLETE` (`5b578df`). Found and
  fixed: menu-button click bubbled into the brand handler (stole focus
  into search + flipped to intro mid-drawer); the skip link was dead
  on real keyboards (fixed-position + off-screen transform is dropped
  from Chrome tab traversal — rebuilt with the clip-path pattern);
  phone header fit (wordmark clipped to "Th", search collapsed) —
  mark hidden, wordmark capped, responsive placeholder swap; code
  blocks scroll instead of mid-token wrapping on phones. Reduced-
  motion and contrast audited — already compliant.
- Phase 9 — regression gate: `COMPLETE` — smoke 49 OK, build OK,
  route-test 44/44, regression 7/7, react mounts, playground e2e
  (browse/lazy/copy/about/search) clean, no console errors.

**Watched item:** one transient tune-render left a stage empty
(unreproduced; render clears before building, so a mid-build throw
would leave a blank card). If it recurs, wrap the build half of
render() and re-queue on failure.

---

## Current category

**Category 1 — Page Transitions & Choreography**

Sequence: 1) Route/Page Transition System → 2) Path-Wipe Reveal →
3) Choreography / Sequence API.

## Existing-components cleanup workstream (IN PROGRESS)

Category order (by age × importance × unexamined surface — the fix
batch already cleared the known defects in transitions/components):

1. **Looping loaders** (orbit, dot, ripple, pulse, chase, typing,
   handshake — shimmer REMOVED from the library during the component
   cleanup, see its record below) — the oldest code and the library's
   identity; dedicated harnesses now exist for orbit and dot.
2. One-shot transitions (tab, page, button, toast, swap) — route/
   pathwipe already meet the bar.
3. Progress + feedback (progress, countup, shake, shuffle).
4. Component animations (search, modal, accordion, drawer, dropdown,
   input).
5. Cross-cutting: React adapter, `index.d.ts` LoaderOptions grab-bag
   dissolution (backlogged — a mass refactor if done all at once).

### Category 1 audit — looping loaders

All eight KEEP (each genuinely distinct; documented in ARCHITECTURE).
Shared findings across the path-based five (orbit, dot, shimmer,
chase, handshake):

- `wrap()` never fixes up a `position: static` container, though the
  injected SVG is absolutely positioned — the component styles all do
  this; the looping styles predate the pattern. Real visual bug.
- No dedicated test harness (only orbit appeared incidentally in
  other tests).
- Verified NON-issue: `getTotalLength()` under `display:none` works
  (pure path-data geometry per SVG2) — a deferred-measurement retry
  was prototyped for this and removed after the harness proved the
  hypothesis wrong; a regression test now pins the spec behavior.

Orbit-specific: `create()` on a non-path threw a cryptic TypeError
(now a clear error); the `steps` doc said "> 0" while the code needs
"> 1" (doc fixed); STYLES.md's controller line listed `guide`/`anim`
which the controller never exposed (doc fixed).

Order: orbit (reference implementation) → dot → shimmer (REMOVED
instead — see the component-cleanup record) → chase → handshake
(same fixup pattern) → ripple/pulse/typing verification → docs sync →
playground verification → category gate.

### Component cleanup — ShimmerLoader REMOVED; Shell Toast, Skeleton
### demos, Logo Strip removed; orbit overuse corrected; ButtonLoader
### gains fail() (COMPLETE, uncommitted)

Driven by an external audit directive. Stage-by-stage:

**Removed from the library:**

- `ShimmerLoader` (the component the directive named "Shimmer"):
  source, CSS, build order, traceloop entry, React adapter, types,
  playground script/GLOBALS/band ranges, 3 looping-section cards,
  STYLES.md section, README row. Its usage profile was the
  placeholder-sheen family the directive prunes (skeletons, logo
  sheen, hover sheen); with its scene surface removed it had no
  remaining job. Styles: 25 → 24 (7 looping).
- Scene demos: Skeleton Card + Skeleton List [Skeleton], Logo Strip
  [Logos], Blog Teaser [Blog] (shimmer-dependent), Shell Toast
  [Application Shell]. Categories Logos + Blog emptied and dropped
  from the sidebar registry; Skeleton was an orphan category (never
  registered).
- `examples/infinity-banner.html` (a whole page built on Shimmer);
  shimmer figure/script/css links removed from the other examples.

**Registration bug fixed:** 20 scene categories (Button, Skeleton,
Rating, Form, Toast, Auth, …) had demos but no sidebar section — they
all piled into the first scene grid ("Navbar"). SCENE_SECTIONS now
covers every category: 63 sections = 63 categories, zero orphans.

**Orbit overuse corrected (judged per demo, not bulk-swapped):**

- The five CHART demos (Sparkline Stat, Live Counter, Dashboard Mini,
  Revenue Chart, Donut Chart) drew data with the loader's glowing
  comet — misread as loading. Converted to ProgressLoader, whose
  solid fill reads as data plotting itself; guide lines preserved.
- Save Spinner [Form]: the orbit ring inside the button is gone; the
  button's own border trace (ButtonLoader) carries the wait.
- Kept, with reasons: the path-trace demos (underlines, check draws,
  strike-throughs, annotation, magnifier, sort arrow, spines) — those
  ARE the library's core competency; and the meaningful rings
  (selection, presence, play, pager, active tool) — the ring is the
  state indicator, not decoration. Orbit remains an independent
  component with its own demo cards.

**Button overhaul:**

- Audited all 10 button experiences (ButtonLoader + Button/Auth/
  Social/Checkout/Hero/Download/CTA/Form demos). All KEEP — each
  shows a distinct pattern (fill, trace, ripple, check-draw,
  paired-count); none redundant.
- ButtonLoader: new `fail()` state on all three variants (trace:
  danger-color border settle with trace-color restore; fill: danger
  sweep-drain; ripple: danger pulse from center), new `dangerColor`
  option (default #e5484d). File held at exactly 400 lines.
- Button demos now presented under their own "Button" sidebar section
  (was: piled into Navbar via the orphan fallback).
- Fixed: Button Loading's note claimed a check handoff the config
  never had (note now matches); Sidebar Icons' note said "skeleton"
  (searchable residue — reworded).

**Verified:** smoke 47 files / 170 animations, build 4/4 (CSS 17
parts), all six harnesses PASS (orbit 34, dot 26, route 44, pathwipe
31, regression 7, dist), playground 170 cards no errors, search
returns 0 for shimmer/skeleton/blog/shell toast, fail() danger color
verified in-browser, mobile 375px layout intact (no overflow).

### CATEGORY 1 GATE — looping loaders (PASS)

All 7 components through the full lifecycle. Gate checks:

- **Full regression**: smoke 47/170 OK, build 4/4, ALL 11 harnesses
  PASS (orbit 34, dot 26, ripple 23, pulse 25, chase 28, typing 25,
  handshake 23 = 184 looping checks; route 44, pathwipe 31,
  regression 7, dist, tabs).
- **API consistency** (verified from source, not assumed): all 7
  check reduced motion once at creation, wire `activeClass`, apply
  the static-container fixup (in `create()` for container-based, in
  `wrap()` for path-based), and expose `start/stop/destroy/
  isRunning`. Path-based styles guard their input with a clear
  `<path>` error and expose `path`; container-based styles throw
  "container not found" and expose `el`/`svg` — consistent within
  each family.
- **Gate fix**: Pulse and Chase were missing their React type
  declares in `index.d.ts` (the adapter exported them; the hints
  didn't exist). Added — all 7 now declare in types.
- **Docs**: STYLES.md has a section + controller line for all 7;
  README table rows present; zero Shimmer residue.
- **Exports/registration**: traceloop entry (16 refs), React adapter,
  types, playground — all present for all 7.
- **Website**: 70 looping cards render, no init errors; lazy
  activation working (cards run when scrolled into view).

**Verdict: Category 1 PASSES its completion gate.** Next category:
2 — one-shot transitions (tab, page, button, toast, swap; route and
pathwipe already meet the bar).

## Category 2 audit — one-shot transitions

Evidence scan (lines, guards, fixups, clamps, harness existence,
docs): tab 272L (has React tabs-test coverage; its SVG is in-flow —
no escape bug), page 367L (fixup + clamps present, no harness),
button 400L (trace SVG absolutely positioned INSIDE the button —
escape bug, no harness), toast 320L (1 clamp, no harness), swap
196L (fixup never restored, no isRunning, untracked swap animations,
no controller docs, no harness). Order: button → swap → page →
toast → tab → gate.

### CATEGORY 2 GATE — one-shot transitions (PASS)

All 5 components through the full lifecycle (route and pathwipe
already met the bar at ship time).

- **Full regression**: smoke 47/170 OK, build 4/4, ALL 13 harnesses
  PASS (button 28, swap 22, page 29, toast 19 + the 7 looping
  harnesses 184 checks + route 44 + pathwipe 31 + regression 7 +
  dist + tabs).
- **API consistency** (verified from source): all 5 check reduced
  motion once, expose `isRunning()`, clean up in `destroy()`, and
  carry robustness clamps. 4 of 5 apply the static-container fixup +
  restore — tab legitimately doesn't (its SVG is in-flow, nothing to
  escape). All 5 have Controller sections in STYLES-UI (swap's was
  absent before this category).
- **Recurring bug pattern found and fixed category-wide**: triggered
  styles kept animations/timers the demo loop created without
  tracking them, so `stop()`/`destroy()` mid-flight left frozen
  states (swap's fill:forwards panels, page's fill:both bars). Both
  now track and cancel.
- **Website**: 33 transition cards render, no init errors.

**Verdict: Category 2 PASSES its completion gate.** Next category:
3 — progress + feedback (progress, countup, shake, shuffle).

### Cross-cutting — React adapter + type hints (COMPLETE)

- **React declares gap**: `Progress`, `Search`, `Modal`, `Accordion`,
  `Drawer`, `Dropdown`, `Input` were exported by `react/index.js` but
  had no `export declare const` in `src/index.d.ts` (the same class
  of registration bug the category 1 gate caught for Pulse/Chase).
  All 7 added; ButtonLoader's type block gained `fail()` (shipped in
  2.1 but never typed).
- **React adapter bug**: `Progress` was registered path-based, so its
  `width` prop sized the host div but was never forwarded as the
  style option the injected SVG needs, and a `d`-less usage threw.
  ProgressLoader is a container+d style — registered container-based
  like Ripple/Pulse.
- Adapter otherwise clean: all 24 styles exported, options passed
  through raw (callbacks survive), recreate keyed on a JSON
  signature, destroy on unmount, SSR-safe.

Verified: build 4/4 (react bundle included), TABS READY, smoke
47/170.

### Cleanup 4.1 — component styles (COMPLETE)

Category 4 audit: search 270L, modal 251L, accordion 218L, drawer
269L, dropdown 313L, input 291L. All six injected SVGs; five applied
the static-container fixup but never restored it (drawer's panel is
caller-positioned by contract — no fixup, correct).

- **Fixup restore** added to search/modal/accordion/dropdown/input.
- **isRunning truthfulness** (the ButtonLoader 2.1 standard): all six
  only reported the demo loop. Now: demo loop OR the component's
  engaged state (open field/dialog/section/drawer/menu, focused or
  success/error input). These are stateful components — staying
  engaged while open is the truthful answer.
- Clamps: accordion + drawer `durationMs` floored at 1.

Tests: new `tests/components-test.html` — **30/30 PASS** (open/close
lifecycle for all six, fixup restore ×5, destroy cleanup, engaged
semantics, reduced motion opens instantly). Gate: smoke 47/170,
build OK.

### Cleanup 3.1 — progress + feedback styles (COMPLETE)

Category 3 audit: progress 353L (57 demos, no harness), countup 176L
(10 demos), shake 129L (4 demos), shuffle 180L (4 demos). None had
the static-container fixup.

- **ProgressLoader**: `steps: 0` divided by zero in
  `setProgressSteps` (NaN fill) — floored at 1; container calls now
  get the static-position fixup (restored on destroy; path calls
  never touch the caller's positioning).
- **CountUpLoader**: negative `durationMs` made the rAF progress
  stay negative forever — an infinite loop; floored at 1.
- **ShakeLoader / ShuffleLoader**: `durationMs` floored at 1 to
  match (WAAPI treats negative as 0, churning the repeat loop).
- STYLES-UI: all three feedback styles gained the Controller shape
  (they had none); progress's dual-mode ownership documented.

Tests: new `tests/progress-test.html` **15/15 PASS** (dual-mode,
continuous + steps quantization, done(), indeterminate rAF loop,
fixup, destroy ownership, reduced motion, steps clamp); new
`tests/feedback-test.html` **22/22 PASS** (count formatting/easing/
repeat/clamp, shake variants/decay/reduced, shuffle FLIP/determinism/
clamps). Gate: smoke 47/170, build OK.

### Cleanup 2.5 — TabLoader (COMPLETE)

Decision: **KEEP — polish only** (the healthiest of the category:
React tabs-test coverage, in-flow SVG, resize handling, destroy
cleanup all already present).

- Robustness clamps to match the siblings: `segmentFraction`
  0.01–1 (values > 1 drew an underline longer than the rail),
  `stretch` ≥ 1 (below 1 the segment contracts mid-crawl — the doc
  defines 1 as rigid), `strokeWidth` ≥ 0, `durationMs` ≥ 1,
  `restMs` ≥ 0.
- No dedicated vanilla harness: tab's behavior is covered by
  `tests/tabs-test.jsx` (React, 12 checks), the smoke run, and the
  playground cards — a third overlapping harness would test the same
  dash math a third time.

Verified: TABS READY, smoke 47/170, build OK, playground tab cards
running.

### Cleanup 2.4 — ToastLoader (COMPLETE)

Decision: **IMPROVE**.

- Static-position fixup applied but never restored on `destroy()`;
  now saved/restored.
- `begin(0)` divided the per-frame drain by a zero lifetime (NaN
  dasharray) — floored at one frame's worth (16ms).
- Clamps: `thickness` ≥ 1, `ringSize` ≥ 3× thickness (a ring smaller
  than its own stroke broke the corner geometry), `durationMs` ≥ 1,
  `restMs` ≥ 0.
- STYLES-UI: variants, `pauseOnHover`, wall-clock behavior, and the
  full controller shape documented (was a 2-line stub).

Tests: new `tests/toast-test.html` — **19/19 PASS** (edge/bar/ring
variants, wall-clock drain, dismiss-in-place, hover pause + resume,
begin(0) NaN guard, static host, destroy, reduced motion).

### Cleanup 2.3 — PageLoader (COMPLETE)

Decision: **IMPROVE**.

- Untracked cycle animations: the wipe variants' cover/hold/reveal
  animations were local to `runCycle()` and never canceled — the
  `bars` variant animates with `fill: both`, so a `stop()` mid-cycle
  left the bars frozen mid-extension. Cycle animations are now
  tracked and canceled in `stop()`/`destroy()`.
- The static-position fixup was applied but never restored on
  `destroy()`; now saved/restored.
- Clamps: `barCount` rounded + floored at 1 (0 built zero panels and
  the wipe cycle stalled silently — `onfinish` never fired to schedule
  the next cycle), `thickness` ≥ 1, `durationMs` ≥ 1, `restMs` ≥ 0.
- STYLES-UI: variants documented, `done()`'s no-op on wipe variants
  documented, resize re-measure documented.

Tests: new `tests/page-test.html` — **29/29 PASS** (bar trickle/done
lifecycle, curved-d path measuring, all four wipe variants' cycles,
stop-mid-cycle freeze check, clamps, resize re-measure, destroy,
reduced motion).

### Cleanup 2.2 — SwapLoader (COMPLETE)

Decision: **IMPROVE**.

- `destroy()` mid-swap left panels stuck invisible: the trade's two
  WAAPI animations hold `fill: forwards` (opacity 0 on the leaving
  panel) and were never tracked or canceled. Now tracked and canceled
  in `destroy()`.
- `isRunning()` was missing entirely — every other style exposes it.
  Returns the demo loop's engaged state (including the one-rest click
  pause, truthfully).
- The static-position fixup was applied but never restored on
  `destroy()`; now saved/restored like the looping loaders.
- Input clamps: `exitMs`/`durationMs` ≥ 1 (negatives reach WAAPI,
  which throws), `restMs`/`distance` ≥ 0.
- STYLES-UI: controller shape documented (was absent).

Tests: new `tests/swap-test.html` — **22/22 PASS** (validation,
swap mechanics incl. modulo wrap of out-of-range/negative indices,
static host, destroy-mid-swap opacity check, trigger swap + resume,
reduced-motion instant settle, clamps).

### Cleanup 2.1 — ButtonLoader (COMPLETE)

Decision: **IMPROVE**.

- The trace SVG is absolutely positioned INSIDE the button; a static
  button (the common case) let it escape to the nearest positioned
  ancestor. All three variants force `position: relative` and restore
  on `destroy()`; verified anchored to the button box.
- `isRunning()` only reflected the demo loop; a manual `begin()` left
  it false. Now returns demo-loop OR pending begin.
- The harness caught a real flaw in `fail()`: the danger color was
  swapped in and synchronously restored, so it never showed. The fill
  variant now rides the danger color IN the drain keyframes and
  restores the caller's fill on finish.

Tests: new `tests/button-test.html` — **28/28 PASS** (guards,
static-host anchoring, trace/fill/ripple lifecycles, `fail()` on all
three variants, demo loop, destroy restoration, reduced motion).
STYLES-UI ButtonLoader section expanded (variants, fail, dangerColor,
isRunning semantics).

### Cleanup 1.7 — HandshakeLoader (COMPLETE)

Decision: **IMPROVE**.

- `wrap()` static-container fixup + restore; `controller.container`
  exposed; `svgClassName`/`pathClassName` options (parity).
- `create()` rejects a non-`<path>` element with a clear error.
- Clamps: `meetAt` to 0.01–0.99 (values outside built dashes past the
  path end — negative dasharray gaps), `overlap` to 0–0.5.
- `destroy()` now preserves a caller-set inline opacity on the path:
  the 0.8 flash opacity is set UNCONDITIONALLY (it is the mechanism),
  so the old unconditional clear wiped the caller's own value — the
  one style where "clear what we set" needed a saved prior value.

Tests: new `tests/handshake-test.html` — **23/23 PASS** (guards,
two-segment choreography: mirrored keyframe anchors A-at-start /
B-at-end, peak-past-midpoint overlap, clamps, static host, guide,
class overrides, caller-opacity preservation, clone removal, reduced
motion). Gate: smoke 47/170, build OK.

### Cleanup 1.6 — TypingLoader (COMPLETE)

Decision: **IMPROVE** (same container-based pattern as ripple/pulse).

- Static-container fixup + restore; `activeClass` added (typing didn't
  even have the option — now documented and wired like the others);
  input clamps (`dots` rounded + floored at 1, `staggerMs` ≥ 0 so
  negative values can't produce negative delays, `lift` 0–1 so dots
  can't sink or fly out of the viewBox, `dotRadius` ≥ 0).

Tests: new `tests/typing-test.html` — **25/25 PASS** (duality, even
spacing, wave stagger via `effect.getTiming()`, activeClass wiring,
clamps incl. keyframe-level lift and negative-delay/dotRadius checks,
color serialization, destroy restoration, reduced motion, missing
container). Gate: smoke 47/170, build OK.

### Cleanup 1.5 — ChaseLoader (COMPLETE)

Decision: **IMPROVE**.

- `wrap()` static-container fixup + restore; `controller.container`
  exposed (the shared path-based defect).
- `create()` rejects a non-`<path>` element with a clear error.
- `segmentFraction` floored at 0 (negative fractions built a nonsense
  dasharray); the existing upper clamp (0.9/segments, documented) is
  now covered by a test.
- Controller gains `path` as an alias of `el` — orbit and dot expose
  `path`; chase was the odd one out.
- `wrap()` gains `svgClassName`/`pathClassName` (orbit/dot parity;
  were hardcoded).

Tests: new `tests/chase-test.html` — **28/28 PASS** (guards,
formation math: 4 dash/gap pairs summing to the period, upper+lower
fraction clamps, direction keyframes, shape-spec resolution, guide,
class overrides, container exposure, color/strokeWidth apply+clear,
destroy restoration, reduced motion). Gate: smoke 47/170, build OK.

### Cleanup 1.4 — PulseLoader (COMPLETE)

Decision: **IMPROVE** (same pattern as ripple — the two container-based
styles shared the same gaps).

- Static-container fixup + restore; `activeClass` was a dead option
  (documented, never wired) — now added on `start()`/removed on
  `stop()`; input clamps (`rings` floored at 1 + rounded, `minScale`
  0.05–1, `maxOpacity` 0.05–1, `strokeWidth` ≥ 0).

Tests: new `tests/pulse-test.html` — **25/25 PASS** (duality, ring+dot
build, half-period stagger via `effect.getTiming()`, dot base clock,
activeClass wiring, dot toggle, clamps incl. minScale/maxOpacity
keyframe inspection, color serialization, destroy restoration,
reduced motion, missing container). Gate: smoke 47/170, build OK.

### Cleanup 1.3 — RippleLoader (COMPLETE)

Decision: **IMPROVE**.

- `wrap()`/`create()` static-container fixup + restore (the category's
  shared defect; ripple is container-based so it applied directly).
- `activeClass` was a dead option — documented, never wired. Now added
  to the container on `start()` and removed on `stop()`, matching the
  other styles' contract.
- Input clamps: `rings` rounded and floored at 1 (0/negative built zero
  rings and a permanently idle loader), `startScale` clamped to
  0.01–1, `strokeWidth` floored at 0.

Tests: new `tests/ripple-test.html` — **23/23 PASS** (duality, ring
build, stagger timing via `effect.getTiming()`, activeClass wiring,
clamps, color serialization, destroy restoration, reduced motion,
missing container). Gate: smoke 47/170, build OK.

### Cleanup 1.2 — DotLoader (COMPLETE)

Decision: **IMPROVE**.

- `stop()` now clears the ghost breadcrumbs' opacity — previously a
  stopped loader left its trail frozen visible, contradicting the
  stylesheet's "invisible whenever no rAF loop is running" contract
  (bug found by reading `stop()` against the CSS comment).
- `start()` after `stop()` restarts the lap from the path's start with
  an empty trail history — OrbitLoader's fresh-lap semantics (was:
  silently continued from the stopped position; sibling inconsistency).
- `wrap()` static-container fixup + restore (same as orbit);
  `controller.container` exposed.
- `create()` rejects a non-`<path>` element with a clear error.
- `relay` is ignored when `crossing` is set (the flash owns the dots'
  opacity — the two modes silently fought per frame before);
  documented in the source header and STYLES.md.
- `wrap()` gains `svgClassName`/`pathClassName` (orbit parity; were
  hardcoded).
- STYLES.md: removed the nonexistent `dots: [3, 8, 1]` array form
  (documented-but-never-implemented; idea recorded in ROADMAP);
  controller shape corrected.

Tests: new `tests/dot-test.html` — **26/26 PASS** (guards, on-path
positioning, trail build + stop clearing, restart semantics, static
host fixup, relay/crossing/precedence, wobble deviation, color
serialization, full destroy, reduced motion). Full gate: smoke
48/178 OK, build OK, orbit/route/regression/dist PASS, playground
dot card live and positioned.

### Cleanup 1.1 — OrbitLoader (COMPLETE)

Decision: **IMPROVE**.

- `wrap()` makes a static container `position: relative` and restores
  the caller's value on `destroy()` (matches the component styles'
  forcedPosition pattern); `controller.container` exposed.
- `create()` rejects a non-`<path>` element with a clear message
  (was: cryptic `getTotalLength is not a function`).
- Doc truth: `steps` metronome requires > 1 (1 falls back to the
  glide — documented in the source header and STYLES.md).
- Deferred-measurement machinery prototyped for a suspected
  hidden-container bug was REMOVED after testing showed
  `getTotalLength()` works under `display:none` (SVG2 geometry is
  layout-independent); the behavior is pinned by a regression test
  instead.
- STYLES.md: controller shape corrected (`path` + start/stop/destroy/
  isRunning; wrap adds `svg`/`container` — the listed `guide`/`anim`
  never existed).

Tests: new `tests/orbit-test.html` — **34/34 PASS** (guards, visible
+ hidden measurement, static-host fixup + restore, steps/breathe/
reverse keyframe shapes via `effect.getKeyframes()`, guide, offset,
color/strokeWidth apply+clear, destroy restoration, reduced motion,
empty-d degenerate dasharray). Full gate: smoke 48/178 OK, build OK,
route/regression/dist PASS, playground orbit cards live with the SVG
anchored to the host (offset cards extend exactly `offset` px, as
documented).

## Current component

**Component 2 — PathWipeLoader (`src/styles/pathwipe-loader.js`)** — status: `COMPLETE`
(verified; see test log below).

### Completed work

- Sibling style module, container-based, ES5 IIFE — the container IS
  the stage; `create()` and `wrap()` are the same call.
- Mechanism: an SVG `<clipPath>` (userSpaceOnUse) holds the closed
  reveal region; the container is clipped with `clip-path: url(#id)`;
  the region travels as ONE WAAPI transform on the path inside the
  clipPath (browser-composited, no per-frame JS). Optional `edgeColor`
  overlay SVG draws the open edge profile with the same transform.
- Shapes: `diagonal`, `wave`, `zigzag`, `arc`, `custom` (consumer `d`
  sampled once via an offscreen SVG for its bounding box, closed
  toward the reveal side).
- Directions: `left/right/up/down`, per-call override.
- `reveal()` snaps fully closed then sweeps open (re-reveal replays);
  `conceal()` resumes from the in-flight animation's computed
  transform — no snap flash mid-reveal; a direction change mid-flight
  snaps to the new region's open end (old coordinates are meaningless
  to the new region).
- `show()`/`hide()` instant (also the reduced-motion path, checked
  once at creation). `hide()` closes along `lastDir || direction` so
  it never parks a foreign region.
- Demo loop (`conceal → rest → reveal → rest`) with a `looping` flag:
  every continuation re-checks it, so `stop()` during any phase ends
  the loop instead of letting the in-flight step's onDone restart it
  (bug found by the harness, fixed).
- `ensureDefs` re-applies the clip style on every call — `hide()`
  after `show()` used to leave the content visible because the early
  return skipped the style re-application (bug found by the harness,
  fixed).
- `canAnimate` = `!reducedMotion && el.animate` — the original draft
  had an `&&`/`||` precedence bug that would have animated under
  reduced motion.

### Files created

- `src/styles/pathwipe-loader.js` (400 lines — at the ceiling),
  `src/css/pathwipe.css`, `tests/pathwipe-test.html`.

### Files modified

- `scripts/build-css.js` (pathwipe in CSS order, 18 parts),
  `src/traceloop.js` (import/export/styles map), `src/index.d.ts`
  (PathWipeOptions, PathWipeCallOptions, PathWipeLoader, React
  `PathWipe` declare), `react/index.js` (PathWipe component),
  `playground/index.html` (script tag), `playground/js/pg-data.js`
  (GLOBALS + CONTAINER_STYLES), `playground/js/pg-sections.js` (UI
  transitions list), `animations/transitions.js` (2 demo cards),
  `README.md` (style table row + counts 24→25 styles, 176→178),
  `docs/STYLES-UI.md` (reference section).

### Tests performed

- `npm test` (smoke): PASS — 48 files, 178 animations registered.
- `npm run build`: PASS — ESM/UMD/React bundles + CSS (18 parts),
  PathWipeLoader present in all three bundles.
- `tests/pathwipe-test.html` in a real browser (agent-browser/CDP):
  **31/31 PASS** after fixing the two bugs above. Covers: create
  fixups, reveal/conceal lifecycle + onDone, conceal idempotence when
  closed, show/hide instant, all four built-in shapes, all four
  directions, custom `d`, `d`-without-shape forcing custom, edgeColor
  overlay presence, demo loop start/stop (incl. stop-during-flight),
  per-call direction override, invalid shape fallback, missing
  container throws, destroy restoration, reduced-motion instant path.
- Visual: playground PathWipe Wave Reveal + Zigzag cards render live
  (clip-path applied, edge overlay present, demo loop running, region
  transform verified moving across samples), code contained in the
  card.

**Component 1 — RouteLoader (`src/styles/route-loader.js`)** — status: `COMPLETE`
(verified; see test log below).

### Completed work

- Sibling style module, container-based, ES5 IIFE — follows the
  swap-loader/shake-loader patterns.
- Variants: `fade`, `slide`, `wipe` (cover panel crosses; content swap
  chained to the cover animation's finish event — no timer drift).
- Direction: `left/right/up/down`, per-call override = reversal.
- Content lifecycle: mounts HTML strings (via `<template>`), adopts
  elements, indexes `items`; old page pinned as absolute overlay while
  animating out, removed on finish; arriving page in normal flow so it
  defines container height.
- Cancellation: a newer `to()` snaps any in-flight transition (current
  slot transfers at mount for fade/slide, at cover for wipe — the fix
  for the orphaned-page bug found in testing).
- Reduced motion / no WAAPI: instant content swap.
- Demo loop over `items` (empty container auto-starts on `items[0]`).
- `onDone(page)` callback (controller-level and per-call).

### Files created

- `src/styles/route-loader.js`, `src/css/route.css`,
  `tests/route-test.html`, `docs/rules/CODEBASE-AUDIT.md` (registered
  standing rule), this tracker.

### Files modified

- `scripts/build-css.js` (route in CSS order), `src/traceloop.js`
  (import/export/styles map), `src/index.d.ts` (RouteOptions,
  RouteCallOptions, RouteLoader, React `Route` declare),
  `react/index.js` (Route component), `playground/index.html` (script
  tag + hero counts), `playground/js/pg-data.js` (GLOBALS/SCRIPTS/
  CONTAINER_STYLES/RANGES), `playground/js/pg-sections.js` (UI
  transitions list), `animations/transitions.js` (2 demo cards),
  `README.md` (style table row + counts), `docs/STYLES-UI.md`
  (reference section), `AGENTS.md` + `CLAUDE.md` (standing rules +
  file list).

### Tests performed

- `npm test` (smoke): PASS — 47 files, 176 animations registered.
- `npm run build`: PASS — ESM/UMD/React bundles + CSS (17 parts),
  RouteLoader present in all three bundles.
- `tests/route-test.html` in a real browser (agent-browser/CDP):
  **44/44 PASS, stable across 4 consecutive runs.** Covers: create
  fixups, initial capture, string/element/index content, onDone,
  rapid re-cancellation, wipe cover-swap + mid-cover cancel, destroy
  cleanup, reduced-motion instant swap, invalid input, empty+items,
  demo loop start/stop/destroy, 1ms durations.
- Visual: playground Route Wipe/Route Slide cards render full page
  content, contained, nothing clipped; wipe cover panel verified
  mid-sweep in a controlled trigger.

### Issues discovered → fixed

1. **Orphaned mid-flight page** (high): during fade/slide, `current`
   still pointed at the old page, so a mid-flight `to()` orphaned the
   mounted page forever. Fixed: the arriving page owns the settled
   slot from mount (fade/slide) or from the cover beat (wipe).
2. **Whitespace HTML accepted** (medium): `"   "` produced a bare
   text-node page. Fixed: strings with no element children and no
   trimmed text are rejected.
3. **`opts._done` leaked into the caller's options object** (low).
   Fixed: `done` passed as an argument.
4. **Dead `timer` variable and dead CSS rule** (low). Removed.
5. **Wipe panel invisible in the demo cards** (low): panel color
   `--tl-card` equaled the demo box background. Fixed: demo boxes use
   `--tl-raised`.
6. **Test harness raced WAAPI finish events** (medium, harness): fixed
   timeouts race frame production on a loading page. Rewritten to await
   each transition's own `onDone`.

### Remaining work for this component

- None known. (Pre-existing, out-of-scope items are backlogged below.)

## Fix batch — existing-component cleanup (COMPLETE)

Eight issues from the audit of existing components, all verified
against source and fixed across three commits (`3a75e1b`, `6aa5ef8`,
`4395979`):

1. **React adapter dropped `d`/`viewBox`/`width` for container-based
   styles** — forwarded. (`6aa5ef8`)
2. **`resolveD` silently rendered nothing on unknown shape names** —
   throws now. (`6aa5ef8`)
3. **React `Tabs` ignored `segFraction`** — the prop was never
   forwarded to TabLoader's `segmentFraction` (names differ), so the
   drawn underline kept the 0.16 default while `measure()` used the
   custom fraction; label text was also missing from the effect deps,
   so label changes left the underline under stale geometry. Both
   fixed; verified in-browser: `segFraction={0.5}` draws exactly 0.5
   of the rail, label swap re-measures. (`4395979`)
4. **React adapter didn't forward `d`/`viewBox`** — see #1. (`6aa5ef8`)
5. **ToastLoader depletion assumed 16.7ms frames** — drained ~2x too
   fast on 120Hz displays. Now driven by the rAF timestamp delta
   (wall-clock accurate at any refresh rate); hover-pause advances the
   timestamp without consuming lifetime. Verified in-browser: a 1000ms
   toast with a 400ms mid-count pause expires at ~1400ms. (`4395979`)
6. **ProgressLoader's `steps` variant was dead code** —
   `setProgressSteps()` existed but `setProgress()` never routed to
   it, so `steps` behaved exactly like the continuous fill. Routed
   (and the demo loop quantizes too); verified: `setProgress(0.3)`
   with `steps: 4` paints 0.25, continuous variant unquantized. Docs
   for `variant`/`steps` added to STYLES-UI. (`4395979`)
7. **DropdownLoader `select(i)` while closed mutated state** — guarded
   like its siblings `open()`/`close()`; verified no-op closed,
   functional open. (`4395979`)
8. **`wrap()` SVG boilerplate duplicated across orbit/dot/shimmer/chase/
   handshake loaders** — decision: **keep, documented**. Extracting a
   shared helper would break the standalone `<script>`-per-file
   contract (a sibling style must never import another style module);
   the duplication is noted in ARCHITECTURE's "Why loader styles are
   sibling files" section with a keep-in-sync warning. (`4395979`)

Regression gates for the batch: smoke 49 files OK, build OK,
route-test 44/44 PASS, `tests/regression.html` 7/7 PASS, React
adapter mounts OK.

## Backlog (discovered during this component, not fixed here)

- `index.d.ts`: `LoaderOptions` remains a grab-bag for the 20 older
  styles (React declares for Swap/CountUp/Shake/Shuffle now present,
  Route declare moved up with its siblings).

## Repository restructuring (COMPLETE)

Stages executed across commits `5047c37`, `c3c94e6`, `e0145a2`,
`f6d493b`, `0ba62cb` (types), `5b578df` (tracker):

1. **Root hygiene** (`5047c37`): 5 tracked `tmp-*.png` screenshots
   removed (committed by accident, zero references); react test
   bundles relocated from repo root into `tests/` with the test pages'
   script src updated; `.gitignore`'s five overlapping png patterns
   replaced by one anchored `/*.png`.
2. **Executed plans removed** (`c3c94e6`): `plans/001-003` all
   executed (dropdown placement documented, smoke.js shipped, filter
   fade shipped); `docs/superpowers/plans/` hybrid-redesign plan
   executed (playground has hero, sections, drawer, search). Git
   history preserves all.
3. **Misleading names fixed** (`e0145a2`): `src/css/variants.css` →
   `page-variants.css` (only PageLoader's wipe panels); `animations/
   scenes-more.js` → `scenes-2.js` (sequence now scenes.js, scenes-2,
   scenes-3 … scenes-13); `tests/fix-verify.html` → `regression.html`.
4. **Registration sprawl documented** (`0ba62cb`): ARCHITECTURE's
   "Why style registration stays in four explicit lists" — the wrap()
   boilerplate keep-in-sync note and the four-list rationale.

Regression gates for the restructuring: smoke OK, build OK,
`tests/regression.html` 7/7 PASS.

## Components remaining in this category

- Component 2 — Path-Wipe Reveal: `COMPLETE`
- Component 3 — Choreography / Sequence API: `COMPLETE`

## Component 3 — Choreography / Sequence API (COMPLETE)

`SequenceLoader` (`src/styles/sequence-loader.js`, ~210 lines, ES5
IIFE): a timeline of one-shot style calls. Steps are plain functions
timed `at` (ms from `play()`) or `after` (ms after the previous
step), sorted by resolved time with call order breaking ties.

- **Deliberate design**: steps are functions, not `{ style, method }
  descriptors — the sequence must not know every style's method
  names (the coupling the library avoids everywhere else). It has no
  visuals, ships no CSS, gets no playground cards; ARCHITECTURE
  documents why it still lives in `src/styles/`.
- **Scheduling**: a setTimeout chain, each step scheduled when the
  previous fires — `stop()` cancels exactly one timer, a throttled
  tab delays the tail instead of reordering it. `loop` + `loopRestMs`
  replay; `onDone` fires on natural completion, never on `stop()`.
- **Reduced motion**: the timeline still runs (it is scheduling, not
  motion); each style collapses itself.
- Registered in `src/traceloop.js` (import + named export +
  `styles.sequence`), typed in `src/index.d.ts` (`SequenceStep`,
  full controller shape), README API table row, STYLES-UI section.
- No React component: steps are imperative callbacks — React
  consumers compose effects; documented in the tracker, not code.

Tests: new `tests/sequence-test.html` — **23/23 PASS** (validation
throws, absolute+relative timing, sort + tie order, stop mid-flight,
restart, onDone semantics, loop mode, destroy, autoPlay) plus a live
integration check sequencing a real PageLoader (start → done → stop,
firedSteps verified). Gate: smoke 48 files, build OK.

**Category 1 is now complete: all 3 components done.**

### CATEGORY 1 GATE — page transitions & choreography (PASS)

All 3 new-development components through the full lifecycle.

- **Full regression** (all run): route 44/44, pathwipe 31/31,
  sequence 23/23, regression harness PASS, smoke 48 files / 170
  animations, build 4/4.
- **API consistency**: all three are one-shot triggered styles with
  `isRunning()`, clean `destroy()`, reduced-motion checks, and
  harnesses; sequence adds the orchestration layer without touching
  any style's internals.
- **Docs**: STYLES-UI has all three sections; README's table lists
  25 source files; ARCHITECTURE documents the sequence's no-visuals
  placement; AGENTS/CLAUDE synced.

**Verdict: Category 1 (new development) PASSES its completion gate.**
The library now stands at 25 styles / 170 animations, with every
style through the cleanup lifecycle and the P3 choreography API
shipped.

## Category completion

**COMPLETE — all 3 components done and the category gate PASSED**
(see the gate verdict above). The category section of this tracker
now moves to the cleanup workstream's remaining categories, all of
which are also complete (2.1–2.5, gate, 3.1, 4.1, cross-cutting).

---

# Phase 2 — Component Quality Audit & Playground UX Correction

**Date:** quality pass after the 23-library expansion program completed.
**Scope:** duplicates, showcase layout, demo backgrounds, tuning UI,
Stepper audit, full component audit, website consistency, responsive,
a11y, regression. No new components; no API breaks.

## A. Duplicate audit

The library's 29 style modules were compared pairwise on concept,
animation mechanics, structure, interaction and API. **No module-level
merges were warranted** — pulse vs ripple (breathing-in-place vs
expanding rings), shake vs shuffle, countup vs typing, and the
transition styles are mechanically distinct. The duplication was at
the **demo-card level**: several styles carried two or three showcase
cards whose only real difference was color or a tunable parameter.

| Component/group | Similar to | Difference | Decision | Reason |
|---|---|---|---|---|
| Stepper "Onboarding Flow" | "Checkout Steps" | color + item count (both tunable) | MERGE | color-only duplicate |
| Tooltip "Field Hint" | "Save Hint" | color + side (side now a Tune select) | MERGE | color-only duplicate |
| Timeline "Changelog Feed" | "Order Tracker" | color + items | MERGE | color-only duplicate |
| Command "Palette Filter" | "Command Palette" | color + items format | MERGE | filter loop teaches from one card |
| Switch "Quiet Toggle" | "Settings Toggle" | `check:false` (now a Tune checkbox) | MERGE | parameter, not a component |
| Highlight "Search Term" | "Marker Sweep" | color (tunable) | MERGE | color-only duplicate |
| Drawer "From Right"/"Bottom Sheet" | "Drawer From Left" | side (now a Tune select) | MERGE ×2 | same reveal, mirrored |
| Dropdown "Dropdown Actions" | "Dropdown Menu" | color + items | MERGE | color-only duplicate |
| Input "Input Search" | "Input Focus" | color + label/value | MERGE | color-only duplicate |
| Accordion "FAQ" | "Accordion Reveal" | color + content | MERGE | color-only duplicate |
| Ripple "Concentric Pulse"/"Slow Pond" | "Ripple" | color + rings/tempo/startScale (all tunable) | MERGE ×2 | parameter presets, not components |
| Typing "Typing Crowd" | "Typing Dots" | dot count (tunable) | MERGE | parameter duplicate |
| PathWipe "Zigzag" | "Wave Reveal" | shape (now a Tune select) | MERGE | variant duplicate |
| Banner scene "Error Banner" | "Update Banner" scene | tone + side | MERGE | tone-only duplicate |
| Banner (new) | — | — | ADDED component card | banner had only scene cards, i.e. no tunable demo at all |

**Net: 187 → 172 demo cards (15 removed, 1 added).** No library
module, export, type or test was removed — compatibility is total;
only redundant showcase entries went away. Genuinely distinct variants
kept their cards: Page's five wipe variants, Toast's bar/ring/countdown,
Button's trace/fill/ripple, Chase's shape demos, Route's wipe/slide.

## B. Component showcase layout

Rebuilt `pg-card` anatomy: the card is now **head → note → showcase row
(live demo left, Usage code right, 58/42) → action row (Reset left,
Tune/Close right) → tuning panel**. The old vertical stack (demo above
a tune|code lower band) is gone. Code stays capped (~7 lines) with
scroll and an expand toggle, so it can never dominate the demo.
Verified in-browser at 1440px: same row, 58% demo share. Breakpoints:
side-by-side ≥861px; stacked below (demo first), no horizontal scroll
at 1440/820/390.

## C. Dropdown and background fixes

Stripped the decorative outer panel (background/border/shadow) from
demo boxes where the surface was decoration, not the component:
Dropdown, Input, Accordion, Stepper, Switch, Timeline, Command,
Highlight, Tooltip (kept the anchor's own surface — that IS the
trigger), PathWipe. Drawer boxes lost their painted background (the
loader's panel is the visual). Modal keeps its surface — the backdrop
fade needs a page behind it. Verified by screenshot: the dropdown now
floats directly on the stage.

## D. Tuning UI redesign

`pg-controls` rewritten: controls are **grouped by what they change**
(Content, Structure, Size, Timing, Behavior, Appearance, Other) with
small-caps group headers; single-group panels drop the header. New
control types: fixed-set **selects** (side, tone, placement, shape,
variant, direction — scoped per style so banner's side select only
offers top/bottom), and **checkboxes** for boolean options. The action
row is Reset (left) / Tune↔Close (right); the panel opens beneath the
row, attached to the card, never covering the demo; **Reset preserves
open state** and restores slider/picker values; Tune's label flips to
Close so the state is in the label. Reduced-motion gets no panel
animation.

**Follow-up polish (same phase):** Reset is now **hidden until an
option actually differs from the card's original config** (dirty
tracking via a JSON deep-compare; appears on first edit, hides again
on restore). The action buttons became quiet rounded pills; the panel
gained a one-line hint ("Edits update the demo and the Usage code
live."); option keys render as humanized labels ("Duration (ms)",
"Stroke width") via a LABELS map; native accent-filled range sliders
replaced the custom thumb; label/header contrast and hierarchy were
retuned after screenshot review. A stale `.pg-actions button` rule in
page.css (old design, higher specificity) was removed.

## E. Stepper audit

- **Docs bug found and fixed:** STYLES-UI promised a `step` option
  (initial index) that the source never read — the recurring
  "docs promise / code missing" hazard. Now honored: the initial step
  snaps into place (no arrival animation, no isRunning blip).
- **Error state added:** `setError(idx?)` marks a step failed (red ring
  + number via `--tls-error`, one shake; skipped under reduced motion);
  `clearError(idx?)` clears one or all. Persisted across setStep —
  validation gating stays the caller's call. Synced into types,
  STYLES-UI, and the harness.
- **aria-current moved** from the inner circle div to the listitem —
  the semantically correct element.
- **Label overflow:** long labels now ellipsize instead of colliding
  when many steps shrink the columns.
- **Demo card** gained a `strokeWidth` slider; note merged from the
  removed duplicate.
- Audited and left as-is (correct): clamping, backward retract,
  mid-flight re-target reconciliation, resize re-measure, static-host
  fixup, reduced-motion snap, destroy cleanup. Keyboard navigation is
  intentionally out of scope — the stepper is a display component; the
  consumer's buttons own interaction.
- File kept at exactly 400 lines (the ceiling) after the additions.

## F. Full component audit (29 styles + 63 scene categories)

Classification after fixes: **PASS 24 styles** (orbit, dot, pulse,
chase, typing, handshake, tab, page, button, toast, progress, route,
search, swap, countup, shake, shuffle, sequence, modal, drawer,
timeline, command, zoom, speeddial) · **POLISH→fixed 5** (stepper —
see E; dropdown/input/accordion — background strip + merge; tooltip —
merge + side select) · **DUPLICATE→resolved 9 card groups** (see A) ·
**MAJOR 0** · **INCOMPLETE 0** · **REVIEW 0**. Scene categories were
audited through the same probe (layout, stage height, actions row):
all render side-by-side with correct per-section stage heights.

## G. Website-wide audit

- Playground: 172/172 cards build with **zero init errors** (a crash
  in the new controls builder on option-less cards was caught by this
  audit and fixed — unknown keys now land in an "Other" group).
- Search: query → ranked results with highlights → clear restores all
  172 (verified live).
- Sidebar counts are computed from real cards, so the merges updated
  them automatically; active-state rail intact.
- Examples page loads clean, no horizontal scroll.
- Systemic fixes made at the source: card anatomy (pg-card.js),
  showcase grid + action row (cards.css), control builder
  (pg-controls.js), control styling (controls.css) — no per-card
  patches.

## H. Responsive

Verified at 1440 / 820 / 390 px: no horizontal scroll at any width;
side-by-side holds on wide desktop, stacks demo-first below 861px;
code panel contained at every width; tuning panel full-width and
usable on phones.

## I. Accessibility

- Stepper: aria-current on the listitem; error state visual-only
  (no false SR announcements); shake skipped under reduced motion.
- Tune button carries aria-expanded; panel animation honors
  prefers-reduced-motion; focus outlines unchanged.
- Demo cards keep their ARIA roles (status/alert banners, tooltip
  roles, list semantics) — untouched by the layout rework.

## J. Files changed

- `playground/js/pg-card.js` — side-by-side showcase + action row.
- `playground/js/pg-controls.js` — grouped controls, selects,
  checkboxes, "Other" bucket, per-style select scoping.
- `playground/css/cards.css`, `playground/css/controls.css` — layout
  and control styling.
- `animations/components.js`, `animations/looping.js`,
  `animations/transitions.js`, `animations/scenes-13.js` — duplicate
  merges, background strips, banner component card, stepper
  strokeWidth.
- `src/styles/stepper-loader.js`, `src/css/stepper.css` — step option,
  error state, aria fix, label ellipsis.
- `src/index.d.ts`, `docs/STYLES-UI.md`, `README.md` — synced.

## K. Tests

- `npm test` → SMOKE OK (57 files, 172 animations) + REGISTRY OK
  (172 configs, 63 categories, 29 styles).
- `npm run build` → 4/4 (ESM, UMD, React, CSS 26 parts).
- Harnesses: stepper **43/43** (was 36 — grew by error-state, initial-
  step, aria-position checks), tooltip 37/37, timeline 39/39,
  command 37/37, switch 33/33, highlight 25/25, zoom 24/24,
  speeddial 30/30, banner 27/27, orbit/dot/pulse/chase/typing/
  handshake/page/button/toast/progress/route/pathwipe/swap/sequence/
  components/feedback all PASS, regression FIX VERIFY: PASS,
  DIST OK, TABS READY, REACT MOUNTED.
- Drawer/search/modal/accordion/dropdown/input/countup/shake/shuffle
  have no dedicated harness files (pre-existing); they are covered by
  smoke, the registry gate and the components/feedback harnesses.
- Live DOM probes: tune open/close, live snippet updates, reset
  restores + preserves open state, copy feedback, expand toggle
  gating, side-by-side geometry, no horizontal scroll at 3 widths.

## L. Remaining issues / backlog

- Drawer card's box radius is authored for the left side; tuning side
  to right/bottom keeps that radius (cosmetic, loader doesn't own
  panel corners).
- Styles without dedicated harness files (list in K) — worth adding
  in a future test-coverage pass, not this one.
- P3 backlog unchanged (Tour/spotlight, ScrollTop, Terminal typing,
  Countdown variant, Dock magnification, Rating fill, Coachmark
  beacon, Anchor scrollspy).

## M. Git

Branch `main`; working tree intentionally uncommitted (the pre-existing
in-flight playground work shares files with these changes; preserving
it untouched remains the rule). Nothing staged, nothing pushed.

---

# Phase 2 follow-up — user-reported fixes (round 3)

**Scope:** stepper connector geometry, two-column tuning panel,
scene-card polish (Order Tracker, Navbar Search, Dots Stepper, Burst
Confirm, Handwritten Annotation), and swap-flip height animation.

- **Stepper connector line** (user screenshot): two geometry bugs —
  segments were measured relative to the step list but drawn in
  container coordinates (vertical offset), and ran center-to-center
  (through the rings). Now offset-corrected and trimmed to the circle
  edges + 3px gap; verified by screenshot and 43/43 harness.
- **Tuning panel layout** (user request): groups now sit in **two
  columns** (hint spans both; single-group panels span full width;
  one column under 700px). Fields use auto-fit so they stretch across
  their column — no dead right half.
- **Order Tracker / TimelineLoader**: same offset-parent bug as the
  stepper — the spine was drawn list-relative into container space,
  landing beside the dots. Fixed; DOM probe confirms dot center ==
  spine center; 39/39 harness.
- **Usage snippet `[object Object]`**: array/object option values now
  serialize as real code (quoted string arrays; JSON object arrays)
  via a shared `valueCode` in pg-snippet.js — Command Palette's copy
  was printing `[object Object],[object Object]`.
- **Navbar Search**: the expanded field (130px) overflowed the
  navbar's 288px content area, pushing the visible underline past the
  mockup edge — expandedWidth 130 → 112; probe confirms zero visible
  overflow through the open phase.
- **Scene stage sizing**: scene stages now hug their mockup's height
  (align-self:start, min-height 0) instead of a fixed 300px panel;
  overlay scenes (drawer/modal/command — stage-anchored backdrops)
  opt back in via `.pg-stage-abs`. Navbar stage: 300px → 110px.
- **Dots Stepper**: the current step's taller wrapper pushed its
  label off the shared baseline — all dot columns now share one
  28px-cell geometry; labels verified aligned.
- **Burst Confirm**: the row was 13px too tight, wrapping "Payment
  confirmed" and "receipt sent" — box widened to 344, text lines
  pinned nowrap; both verified single-line.
- **Handwritten Annotation**: the underline path sat mid-height in its
  viewBox and struck through "demo needs it" — path moved to the
  baseline band + bottom padding on the span; verified as a true
  underline by screenshot.
- **Swap flip height** (user: "when things flip so does height — this
  is not there"): SwapLoader gained `matchHeight` (default true) —
  the container now grows/shrinks to the arriving panel's natural
  height as the swap plays (WAAPI height tween, reduced-motion snap,
  initial size set at creation). Auth Card Flip and Settings Flip
  reworked to natural-height panels with genuinely different heights
  (log-in 189px ↔ sign-up 238px; settings 170px ↔ profile 189px,
  verified live). Docs table + option documented; other swap scenes
  (equal-height panels) are unaffected no-ops.

**Gates after the round:** smoke 57/172, registry 29/63, build 4/4,
stepper 43/43, timeline 39/39, swap PASS, orbit PASS, regression PASS,
dist OK, tabs READY, react MOUNTED.

---

# Phase 3 — Tuning expansion, website restructure (Animations / Components / Blocks)

**Scope:** component tuning for scene cards, editable text with live
code sync, destination-based website architecture (Animations /
Components / Blocks / About + homepage), sliding tab indicator,
section-scoped search, homepage overview, footer/about polish,
animation review, full regression.

## Tuning infrastructure (Phases 1-4, 6)

- **Shared option builder:** `optionControl(key, value, opts, redraw,
  style)` in pg-controls.js is now the single source of truth for how
  every option type renders (ranges, selects, booleans, color, text,
  lists). Both style cards and scene cards build from it.
- **Scene/part tuning:** new `pg-parts.js` — scene cards (the Blocks
  demos) get one tuning group per animated part, labeled by the loader
  and its target element (e.g. "Orbit · tl-burst-tile", "Swap ·
  tl-auth"). Every part option is real: mutating it re-renders the
  composite and the copied recipe.
- **Editable text (Phase 4):** string options (title, message, label,
  value, placeholder, trigger) render as text inputs wired to the real
  option. List content (stepper steps, timeline entries, dropdown and
  command items) gets a per-item editor: edit each label, remove rows
  (min 2), add rows (max 8) — command palette objects expose label +
  hint fields. Every edit updates preview, snippet and clipboard
  source together (verified: rename "Account"→"Bag" updates the live
  step label AND the copied code; add/remove updates the step count).
- **Scene reset/dirty:** Reset restores every part's options from a
  per-part deep copy; the Reset button appears only when a scene's
  parts differ from their config (same dirty contract as style cards).
- **Guard rails:** `triggers`, `backdropPosition` and `to` are
  staging/wiring options and get no controls; object lists without a
  `label` key get no items editor (can't corrupt trigger wiring).
  Scene snippets skip playground-internal keys (`to`, autoStart,
  restMs) so copied recipes are honest.
- **Tuning eligibility (Phase 1):** all 15 component styles were
  highly/moderately tunable and expose their real options; scene cards
  expose per-part options; text-only decoration inside scene mockup
  HTML is deliberately NOT editable (it is markup, not component
  state — no simulated controls).

## Website restructure (Phases 7-14)

- **Four destinations + home:** Animations (looping + transition style
  demos, 47 cards), Components (component style demos, 13), Blocks
  (the 63 scene categories, 112 cards), About — plus the homepage.
  State lives on `<body>` (`pg-dest-*`, with the legacy `pg-intro`
  class kept in sync); sections are tagged `data-dest` at build time
  and CSS shows one destination at a time, so lazy activation,
  scrollspy and filters work untouched.
- **Sliding tabs (Phase 8):** header tabs with one measured underline
  moved by transform — correct on load, after navigation, on resize
  and after font load; arrow-key navigation; reduced-motion snap.
- **Section-scoped search (Phase 9):** search filters only the active
  destination (`inScope` in pg-filter), placeholder updates per
  section ("Search animations…/components…/blocks…"), search hides on
  home/about, "/" drops into the last-browsed catalog. Verified:
  "toast" finds 3 on Animations, 0 on Components.
- **Homepage (Phases 10-11):** hero gains quiet Components/Blocks
  links; new overview section with three destination cards carrying
  live counts (47/13/112 — filled from the loaded configs) and a
  feature strip (styles, demos, 0 deps, ES5, MIT, credit). No invented
  numbers.
- **Header/footer (Phase 12):** duplicate About link removed (the tab
  is the About entry); footer gains a destination nav; sidebar rails
  scope per destination; the mobile drawer carries the destination
  switch (tabs yield to the hamburger below 900px — same navigation,
  not a duplicate) and closes on navigation.
- **Blocks as first-class (Phase 14):** own destination, own heading
  and description, own scoped search, category rail, code + copy +
  per-part tuning on every block card.
- **About (Phase 13):** copy updated to the three-destination
  structure; attribution stays the verified ones only (Built by
  Anshul, github.com/dtvanshulll/traceloop, MIT) — nothing invented.

## Animation review (Phase 5)

Config-wide scan: no frantic demo loops (no looping style with
restMs < 700), one intentionally slow sequence (Alphabet Run, 9s — an
alphabet showcase), five multi-part scenes (4-5 parts) which are
staggered data visualizations (chart bars, rating stars), not
simultaneous noise. Combined with the earlier phases' reductions
(removed decorative surfaces, one effect per component, reduced-motion
collapse everywhere), the motion budget reads healthy; no changes
were forced for polish's sake.

## Verification (Phases 15-18)

- Live DOM probes: destination switching (all five), indicator
  geometry (transform == active tab offsetLeft), scoped search both
  directions, drawer destinations + close-on-navigate, hero/footer
  routing, keyboard arrows, scene tune groups, items editor
  add/remove/edit, scene reset/dirty, snippet sync.
- Viewports 1440 / 820 / 390: no horizontal scroll; tabs yield to the
  drawer on phones; showcase keeps side-by-side on desktop.
- Screenshots reviewed (home, blocks, components) — indicator visible
  under the active tab, dest heads render, layouts clean.
- Gates: smoke 57 files / 172 animations, registry 29 styles / 63
  categories, build 4/4, all 26 harnesses PASS (stepper 43/43,
  timeline 39/39, tooltip 37/37, command 37/37, switch 33/33,
  highlight 25/25, zoom 24/24, speeddial 30/30, banner 27/27, swap,
  orbit, dot, pulse, chase, typing, handshake, page, button, toast,
  progress, route, pathwipe, sequence, components, feedback,
  regression, dist, tabs, react).

## Files changed

- `playground/js/pg-controls.js` — shared optionControl, text inputs,
  skip list, panel builder export.
- `playground/js/pg-parts.js` (new) — scene per-part controls, items
  editor.
- `playground/js/pg-dest.js` (new) — destinations, tabs + sliding
  indicator, scoped search plumbing, drawer switch, deep links.
- `playground/js/pg-card.js` — scene tune/reset/dirty wiring.
- `playground/js/pg-filter.js` — destination scoping, intro
  delegation, "/" behavior.
- `playground/js/pg-main.js` — section destination tags, destination
  boot, per-destination counts, old about/brand/browse handlers
  removed (superseded).
- `playground/js/pg-snippet.js` — valueCode for arrays/objects; scene
  snippet skips internal keys.
- `playground/index.html` — tabs nav, dest head, homepage overview,
  sidebar destination tags + drawer switch, footer nav, About copy,
  skip link, script/css includes.
- `playground/css/dest.css` (new) + `controls.css`, `hero.css` —
  destination visibility, tabs + indicator, overview, items editor.
- `README.md` — playground section rewritten to the four destinations.

## Remaining issues

- Sidebar badge counts for a style include scene cards powered by it
  (e.g. Zoom 6) while the destination filter shows only the style
  demo — pre-existing count semantics, worth unifying later.
- Body-copy contrast on dark is readable but dim in places (noted by
  visual review); a token-level contrast pass is backlog.
- Scene mockup HTML text is not editable by design (markup, not
  component state).

## Git

Branch `main`; working tree intentionally uncommitted (pre-existing
in-flight user work shares these files). Nothing staged, pushed, or
published.

## Phase 19 — Interaction-First Components & Blocks

**Objective:** Animations are something you watch; Components and Blocks
are something you use. Every card outside the Animations destination
stopped autoplaying its demo loop and now waits for real input.

### Mechanism

- `playground/js/pg-interact.js` (new, 380 lines) — the interaction
  layer: destination gate (`gates`), per-style `autoStartFor` (ambient
  styles — orbit, dot, pulse, chase, ripple, typing, handshake — keep
  playing as state indicators; every one-shot style starts silent),
  per-style handlers, generic one-shot handlers for scene parts, the
  "try it" strip, and arm/disarm lifecycle.
- `playground/js/pg-render.js` — render() disarms before rebuilding,
  injects `autoStart: false` for one-shot styles on interaction-first
  cards (single + scene parts), collects part info on the scene
  composite (`parts: infos`), arms after render; deactivate() disarms.
  Scene progress parts without a fraction get a static `to: 0.65` (a
  frozen 0% bar reads broken).
- Try-it strip (`.pg-try`, controls.css) — pill buttons between the
  showcase and the Tune row: the card's primary actions + Reset.
  Scenes offer only their first interactive part's buttons; Reset is
  never gated. Reset re-renders the card (initial state, no page
  reload, unrelated cards untouched).
- Real interaction per style: search (click opens, Search runs, Esc
  closes), modal (Open btn, X, Esc), accordion (click toggles), drawer
  (Open/Close, backdrop click, Esc), input (click/focus floats the
  label, real keydown typing appends to the value, Enter succeeds,
  Backspace works, focusout blurs), stepper (Back/Next + click any
  node to jump, snaps to step 0 at rest), tooltip (loader's own
  hover/focus + tabindex), timeline (Next + click entries), highlight
  (click sweeps), zoom (click toggles), banner (shown at rest, X
  dismisses, Show restores), command/dropdown/switch/speeddial
  (self-wired loaders + Esc for command). Generic scene parts: button
  (click → begin → success), toast (click/Show toast), swap (click
  advances), tab (click a label — the underline crawls there, current
  fraction read off the segment's dash pattern), progress (click
  cycles 30/60/done/reset), countup, shake, shuffle.
- Pressable helper gives click targets tabindex, role="button",
  aria-label and Enter/Space activation; hover-only tooltip keeps its
  focus wiring. Reduced motion stays with the loaders.

### Config updates

- Save Hint (tooltip) dropped `trigger: "none"`/`autoStart: true` —
  hover is the interaction now.
- Notes rewritten where they described scripted sequences: Login Form,
  Forgot Password, Task Queue, Race Standings. Ambient-loop notes
  (Annotation, Rating Stars, Checkout Stepper, Sparkline Stat) kept —
  those loops still run.

### Verification (browser, all live)

- Components destination: 13/13 cards respond to their real input
  (search open, modal open/Esc, accordion 48→150px, stepper Next/Back
  aria-current moves, tooltip hover+focus, timeline reveal, command
  open/type/filter, switch toggle, highlight sweep, banner
  dismiss/Show, drawer open/Esc, dropdown open/select/close,
  input type/Enter-success). Zero `isRunning()` after 2.5s idle.
- Blocks destination: 27 active cards audited across scroll depths —
  13 ambient indicators running (intended), 0 scripted sequences.
  Login Form types + submits, Notification Stack toast fires on
  click, Auth Card Flip swaps on click, try strips present.
- Animations destination: Logo Box / Letter Trace / Loading Box /
  Breadcrumbs all still autoplay (regression guard).
- Reset: stepper returns to step 0, controller replaced, no page
  reload. Tune panel still opens and re-wires on edit.
- Gates: smoke 171 animations, registry OK, build OK; harnesses
  stepper 43/43, timeline 39/39, swap PASS, banner 27/27, switch
  33/33, tooltip 37/37, command 37/37, highlight 25/25, zoom 24/24,
  speeddial 30/30, components PASS, regression PASS, dist OK.
- Also this round: SwapLoader `onSwap` callback (live-writable
  property) + playground `onSwapMark` convention — Wizard Steps dots
  and Settings Flip tabs now follow the live panel (verified: dots
  advance 1→2→3 with the panels, tabs flip with the swap).

### Known limits (backlog)

- Scenes offer only their first interactive part's strip buttons; a
  scene with two toast parts can trigger only the first from the strip
  (the second is still click-reachable where visible).
- Search-style demos have no real text input (the loader renders a
  placeholder span) — typing into search fields is a loader-level
  enhancement, not wired here.
- Countup parts rest at 0 until clicked (deliberate: no autoplay).

## Polish sweep — stepper geometry, per-block audit, form validation

- **Stepper connectors** (`src/styles/stepper-loader.js`): segments were
  trimmed 4px from the circle CENTERS, so lines ran under the rings and
  showed through transparent circle fills. Now trimmed edge to edge
  (right edge of one circle + gap → left edge of the next − gap).
  Timeline already measured edge-to-edge; stepper harness 43/43.
- **CountUpLoader `finish()`** (new): snaps to the final value so an
  unstarted counter never reads as a zeroed stat. Playground countup
  parts rest at their real numbers; click re-counts.
- **Form validation convention**: a scene may declare
  `form: { submit: "<selector>" }` — the button part becomes a real
  submit: empty fields fail the button and mark each empty input's
  error state; filled fields run begin→success. Applied to Login Form,
  Forgot Password, Checkout Pay. The submit claims the try-strip
  ("Submit") and suppresses the generic button handler.
- **FAQ Reveal**: second question row was dead markup — now a second
  accordion part with real answer text; `flex:none` + taller box so
  opening one section no longer squeezes the other.
- **Stat Ring**: guide track raised to 0.35 and fill to 0.72 — the
  unfilled arc reads as a track, not missing geometry.
- **Race Standings**: box height +10px kills a 5px row spill.
- **pg-interact try-strip merged into the action row** — the demo's
  primary actions now share the Reset/Tune row (one quiet row, no
  second ragged strip); Reset stays visible on interactive cards and
  restores both options and interaction state; stale try-buttons are
  cleared on re-render (they used to accumulate, and an earlier
  cleanup pass even removed the shared action row — fixed); cards
  without tune controls get a fallback strip with Reset.
- **GENERIC.tab double-wiring removed** — the loader already wires its
  own labels; the fallback now only covers label-less rails.
- **pg-interact split** (441 → 247 + 220 lines): handler tables moved
  to `pg-interact-handlers.js`, registered via `PG.interactTables`.
- **Per-block audit (111 blocks, scripted sweep)**: rest-state render,
  interaction affordance, overflow, countup-zero checks. Remaining
  flags were invisible rest-state geometry (opacity-0 panels/edges) —
  verified open-state positions fit their stages. Tooltip, Command
  Palette and Marker Sweep reviewed visually: no defects to fix.
- Gates: smoke/registry/build green; harnesses stepper 43/43,
  timeline 39/39, swap, banner 27/27, switch 33/33, tooltip 37/37,
  command 37/37, highlight 25/25, zoom 24/24, speeddial 30/30,
  components PASS, regression PASS, dist OK.


## Navigation sync + consolidation program

- Scrollspy rebuilt (playground/js/pg-nav.js): per-item is-here marking
  resolved section-first (the section owning the reading line, then its
  first card below it), coarse group is-current kept, repaint on
  scroll/resize/destination change/filter change. Sidebar can no longer
  disagree with the viewport. Verified: down, up, section jumps,
  filters, deep links, back/forward, reload.
- Consolidation (docs/COMPONENT-AUDIT.md, 34 batches): Page family
  5→1 (variant select), Button 3→1, Route 2→1, Toast Ring removed
  (variant was already tunable), Product Zoom removed (identical zoom
  demo). 171→162 cards, 63→57 categories.
- Category families: Authentication (Login+Signup+Auth+Verification,
  10 blocks), Banners & Toasts (Banner+Cookie Banner+Notification+Toast,
  6 blocks). SCENE_SECTIONS reordered to match.
- Search tags on 50 cards (auth/banner/position/purpose aliases);
  registry test asserts tag shape and the key aliases.
- pg-controls SELECT_OVERRIDES scoped variant lists for page, button,
  route (toast, banner existed).
- Gates all green; counts on the homepage computed live (38/13/111).

## Overnight session — Phase E: library expansion (Checkbox, Radio)

### CheckboxLoader — complete
- `src/styles/checkbox-loader.js` + `src/css/checkbox.css`: the checkbox
  as motion — the Lucide check draws itself inside the box (WAAPI
  dasharray crawl) while the border shifts to the accent (CSS
  transition); unticking fades the check instead of un-drawing it
  (same reasoning as the switch). Real `<button role="checkbox">`,
  aria-checked truthful, Space/Enter native. Same check stroke as
  SwitchLoader so the pair reads as one family. Options: checked,
  color, check, label, durationMs (260), restMs, autoStart. Reduced
  motion snaps. Demo loop via start().
- Registered: build-css order, traceloop.js (import/export/styles map),
  src/index.d.ts, react/index.js, playground (index.html script+css
  links, pg-data GLOBALS + CONTAINER_STYLES, pg-dest comp list,
  pg-sections Components styles, animations/components.js "Task
  Checkbox" block with tags).
- Harness `tests/checkbox-test.html`: 34/34 PASS (guards, build/aria,
  demo loop, lifecycle, checked init, check:false, click wiring,
  static-host fixup, color restore, reduced motion, destroy,
  isRunning, clamps). Browser-verified in the playground: border
  rgba(128,128,128,.55) -> accent #788c5d on tick, check draws
  (dashoffset 0), untick fades opacity to 0 and restores the border.
- Docs: README API table row, docs/STYLES-UI.md section.
- **Fixed a real pre-existing bug found on the way**: react/index.js
  never imported SwitchLoader — `dist/react.js` threw "SwitchLoader
  is not defined" on load. SwitchLoader + CheckboxLoader now imported;
  rebuilt bundle verified to load and export both components.

### RadioLoader — complete
- `src/styles/radio-loader.js` + `src/css/radio.css`: the radio GROUP
  as motion (a lone radio is meaningless — `items` is required).
  Choosing an option draws that radio's ring the first time it's
  picked (later choices only move — re-drawing a settled ring reads
  as noise) while its dot scales in with a slight overshoot
  (cubic-bezier(.34,1.56,.64,1)); the previous dot fades. Real
  semantics: role="radiogroup", per-option role="radio" buttons with
  truthful aria-checked, roving tabindex, ArrowUp/Down/Left/Right
  walk the group (focus + selection together, wrapping), Space/Enter
  choose. Options: items (required), value (0, applied silently),
  color, label, durationMs (240), restMs, autoStart. Reduced motion
  snaps. Demo loop cycles the items.
- Registered across the same surface as checkbox (build-css,
  traceloop.js, index.d.ts, react, playground script/css links,
  GLOBALS, CONTAINER_STYLES, dest comp list, sections, "Plan Radio"
  block with tags).
- Harness `tests/radio-test.html`: 41/41 PASS (guards incl. missing
  items, build/aria/roving tabindex, demo cycling, lifecycle,
  ring-draws-once, silent initial value, click wiring, all four
  arrows + wrap + focus, static host, color restore, reduced motion,
  destroy, isRunning, clamps). Browser-verified: ring stroke gray ->
  accent on choose, dot opacity 0 -> 1, previous dot fades, arrows
  move selection and focus.
- Docs: README API table row + style count 34->36 wording,
  docs/STYLES-UI.md section.
- MCP: catalog parses both new loaders; taught parseLoaderDoc the
  `(required)` option form (items now listed). Smoke + integration
  re-run green.

### SliderLoader — complete
- `src/styles/slider-loader.js` + `src/css/slider.css`: the range
  slider as motion — the filled track is a path that crawls to the
  thumb's new position on every change (dashoffset retargets
  mid-flight from the live offset), while the thumb rides a matching
  CSS transition (inline duration synced to durationMs). Real
  semantics: role="slider" with aria-valuemin/max/now, click AND
  drag (pointerdown/move/up on window, cleaned up on destroy),
  Arrow keys nudge by step, Home/End jump. Options: value (40,
  silent initial), min/max (validated), step, color, label,
  durationMs (280), restMs, autoStart. Reduced motion snaps. Demo
  loop sweeps bound to bound.
- Registered across the same surface (build-css, traceloop.js,
  index.d.ts, react, playground links + GLOBALS + CONTAINER_STYLES +
  dest list + sections, "Volume Slider" block with tags).
- Harness `tests/slider-test.html`: 43/43 PASS (guards incl.
  max<=min, build/aria, demo sweep, lifecycle, clamping + snapping,
  silent initial, click + drag + release, all keys, mid-flight
  retarget, static host, color restore, reduced motion, destroy).
  Browser-verified: click to 87% moves thumb + crawls fill to the
  exact target, Home snaps to 0.
- Docs: README row + counts (37 styles / 20 component animations),
  docs/STYLES-UI.md section.
- npm pack --dry-run clean: 81 files, new styles included, no mcp/
  leakage.

### SkeletonLoader — complete (scraping-informed gap fill)
- Scraped inventories (Scrapling lib, names only, no code copied):
  animate.css 94 keyframes, hover.css 105 effects, SpinKit spinners,
  MUI transitions. Diffed against the 32 styles in
  docs/COMPONENT-GAPS.md; skeleton shimmer was the top genuine gap.
- `src/styles/skeleton-loader.js` + `src/css/skeleton.css`: gray
  placeholder blocks (rows, optional avatar, short-last silhouette)
  with a highlight band sweeping each, staggered. Ambient/looping,
  WAAPI infinite, aria-busy on host, blocks aria-hidden. Options:
  rows (3), avatar, shortLast, color, durationMs (1400), staggerMs
  (180), autoStart. Reduced motion: static blocks, no sweep.
- Registered: build-css, traceloop.js, index.d.ts, react, playground
  (script/css links, GLOBALS, CONTAINER_STYLES, AMBIENT allowlist,
  Looping loaders section, "Skeleton Shimmer" block with tags).
- Harness `tests/skeleton-test.html`: 26/26 PASS. Browser-verified:
  3 bars + avatar, band animations running (ambient autoplay via the
  gate's allowlist).
- Docs: README row + counts (38 style files, 8 looping loaders),
  docs/STYLES.md section, MCP catalog parses it (search + options).

## Naming & structure audit (this session)
- Root PNGs (clip*/shot*/tune-*) and tests/react-test.b4.js: verified
  as intentional local artifacts, documented in .gitignore, referenced
  by tests/tabs-test.html — left in place, not clutter.
- docs/STYLES.md vs docs/STYLES-UI.md split kept (looping vs
  transitions+components); the discoverability gap was the real issue:
  README and AGENTS.md pointed to only one of the two. Fixed both.
- scripts/audit-catalog.js added as the permanent drift gate (in npm
  test). No cosmetic renames performed — every name checked earns its
  place or is documented.

## Quality passes (this session)
- Full-catalog sweep: all 163 cards render across the three
  destinations with zero console errors.
- **Fixed a render-abort bug**: the timeline interact handler called
  pressable() on a `{row,dot,text}` object (TimelineLoader nodes have
  no `.item`), which threw during renderPending and left every later
  card's stage permanently empty (13-14 components blank until now on
  fresh loads). Fixed the handler (uses `.row`) and hardened wireOne
  with try/catch + console.warn so one bad handler can never abort
  the render pass again.
- Interaction sampling verified in-browser: dropdown opens
  (aria-expanded), switch toggles (aria-checked), checkbox ticks,
  slider arrow-keys nudge, radio selects, timeline Next reveals,
  Reset restores the initial state.
- The four newest components (checkbox, radio, slider, skeleton) each
  shipped with a dedicated harness (34/34, 41/41, 43/43, 26/26) and
  multiple browser-verified fix cycles during this program.

## Autonomous program — MCP page, identity, audits, mobile (this session)
See AUTONOMOUS_WORK_LOG.md for the full record. Headlines:
- Identity corrected everywhere (AGENTS/CLAUDE/README/PRD/package/
  playground/ROADMAP): general-purpose UI library, loaders one category.
- MCP frontend page built and verified (playground/mcp.html).
- scripts/audit-catalog.js gate added to npm test; ShakeLoader docs gap
  fixed; 3 duplicate blocks consolidated (166→163 cards, 57→56 cats).
- Mobile: homepage drawer fix, search focus-breathe fix, touch targets.
- Render-abort bug fixed (timeline interact handler) that left 13+
  component stages permanently empty on fresh loads.
- MCP catalog mtime invalidation; caching documented in ARCHITECTURE.
- Research log: docs/research/UI_INSPIRATION.md.

### TypewriterLoader — complete (roadmap gap #2)
- `src/styles/typewriter-loader.js` + `src/css/typewriter.css`: the
  typewriter reveal — characters arrive left to right, each fading up
  3px as it lands (CSS transition), while a drawn SVG caret blinks
  while typing and holds still at rest. Host keeps the full line as
  `aria-label`; the animated copy is aria-hidden, so screen readers
  get the sentence once. Options: text (required, trimmed), typeMs
  (55, floored at 8), startDelay, caret, restMs, color, autoStart.
  Controller: type(), finish(), clear(), start/stop/destroy,
  isRunning(), line/chars/caret. Reduced motion writes the whole line
  at once with a still caret (verified: never an empty box).
- Registered: build-css, traceloop.js (import/export/styles map),
  index.d.ts, react adapter (Typewriter), playground (script + css
  link, GLOBALS, CONTAINER_STYLES, dest components list, section,
  "Typewriter Line" card with tags) + a playground interact handler
  (Reset/Type/Tune strip; clicking the line re-writes it).
- Harness `tests/typewriter-test.html`: 27/27 PASS. Browser-verified:
  progressive reveal measured per 200ms (4→7→11→14→17→20→23→24 at
  55ms/char), Type button triggers it, caret/aria wired.
- Fixed while verifying: empty-text guard now trims; reduced motion
  previously left the line blank (now writes it whole).
- Also fixed this session: the playground's own js/css are now
  version-stamped (`?v=`) plus no-cache meta, so an edit is never
  masked by a stale browser cache (cost several reload cycles today).
- Docs: README API row, docs/STYLES-UI.md section; audit gate green.

### MarqueeLoader — complete (roadmap gap #1)
- `src/styles/marquee-loader.js` + `src/css/marquee.css`: the ticker.
  The track carries two copies of the caller's children and travels
  exactly the first copy's width per cycle, so the wrap is seamless;
  the host masks its edges so the loop reads as endless. Ambient loop
  (translate, not a path crawl); hover/focus pauses where that helps.
  Second copy aria-hidden so nothing is announced twice. Options:
  speed (px/s, 60), direction, gap (32), pauseOnHover (true), color,
  autoStart. Controller: start/stop/pause/resume/destroy, isRunning.
  Reduced motion: plain static row, no mask, no scroll.
- Registered across the full surface + "Logo Ticker" card
  (Acme/Vertice/Northwind/Sable/Kite Labs) in Looping loaders.
- Harness `tests/marquee-test.html`: 27/27 PASS. Browser-verified in
  the playground: 2 groups / 10 items, animation running, hover
  pauses and leave resumes.
- Fixed while testing: start() now retries across frames until the
  host is measurable (a host created during page parse measured 0
  wide and silently never started), and respects a pause() that lands
  before the first measurement.
- Also hardened the whole harness suite: every tests/*.html now sends
  no-cache meta, so a stale cached loader can no longer make a harness
  report a phantom failure (cost several debugging cycles today).
- Docs: README row + counts (39 styles / 9 looping loaders),
  docs/STYLES.md section.

### CompareLoader — complete (research gap: before/after comparison)
- `src/styles/compare-loader.js` + `src/css/compare.css`: two layers
  share one frame and a divider decides how much of each you see. The
  divider draws itself in while the value sweeps 0 → start, then hands
  over: drag anywhere on the frame, or arrow keys (2%, Shift 10%,
  Home/End). Container-based; needs exactly two children (before, then
  after); each layer gets an inset clip so the seam is exact at any
  handle width. role="slider" with truthful aria-valuemin/max/now;
  handle SVG is decoration (line + knob + two chevrons, all strokes).
  Options: start (50), color, label, durationMs (520), autoStart.
  Controller: set/value/play/destroy/isRunning/handle.
- Card "Photo Compare" (Original vs Duotone layers) in Components.
- Harness `tests/compare-test.html`: 33/33 PASS. Browser-verified in
  the playground (300×170, aria 52, clip 52%, drag 20 → 80).
- Two real bugs found by the harness:
  1. `place()` rewrites the internal `value`, so the sweep computed
     its target as 0 → the divider never moved. Capture the target
     before the first place().
  2. The entrance drove itself with requestAnimationFrame, which does
     not fire until the page's first paint — a component created during
     page load sat at 0 while isRunning() stayed true. One 16ms timer
     now drives both the line draw and the value sweep, so isRunning()
     is simply "the timer is live".
- Docs: README row + counts (40 styles / 21 component animations),
  docs/STYLES-UI.md section.

### LikeLoader — complete (roadmap gap: like/heart burst)
- `src/styles/like-loader.js` + `src/css/like.css`: the like button.
  Liking draws the heart's outline (dash crawl on Lucide's `heart`
  geometry), fills it with an overshoot pop and throws a ring of
  particles while the count bumps; un-liking settles back to an
  outline with no burst. Host becomes role="button" (a real `<button>`
  keeps its own), aria-pressed truthful, heart/burst/count aria-hidden
  since the pressed state is the accessible fact. Options: liked,
  count (null hides it), color, size, particles, durationMs, label,
  labelOn, trigger. Controller: toggle/like/unlike/isLiked/count/
  destroy/isRunning/heart.
- Card "Like Button" (count 128) in Components; strip button "Like".
- Harness `tests/like-test.html`: 46/46 PASS. Browser-verified in the
  playground (pressed flips, count 128 → 129, heart fills the accent,
  burst running).
- One harness assertion was wrong, not the loader: finished animations
  with `fill: forwards` stay in `getAnimations()`, so "no particle
  animation after unlike" now asserts every dot animation is finished.
- Roadmap + research log updated: marquee, compare, like, typewriter,
  skeleton moved to shipped; remaining gaps are flip-in-place, beams
  (as a node-to-node component — a single-path beam would duplicate
  DotLoader's `trail`), dock magnification, confetti.
- Docs: README row + counts (41 styles / 22 component animations),
  docs/STYLES-UI.md section.

### Phase 24 — default state, autoplay and frozen-animation audit
- Full audit of all 168 cards with a live probe (`tests/audit-probe.js`)
  and lifecycle scenarios (`tests/audit-scenarios.js`); results and the
  per-item table are in `docs/audits/ANIMATION_HEALTH.md`.
- **Root cause 1 (shared infra):** `pg-render.interactiveOpts()` applied
  the interaction gate by *style* with no destination check, so every
  one-shot style in the Animations destination was silenced — Tab Crawl,
  Page Traverse, Button, Toast Countdown, the four Progress cards, Route
  Transition and PathWipe Reveal were all frozen at frame 1. The gate is
  now destination-scoped (`gatedStyle` keeps the per-style rule for scene
  parts; `interactiveOpts(cfg)` skips it for Animations).
- **Root cause 2:** `TimelineLoader` documented `revealed` (default 1)
  but never implemented it, so a gated tracker showed a bare spine and
  invisible labels. Implemented as a silent initial paint (spine snapped,
  no animation); the tracker card now rests at `revealed: 2`.
- **Root cause 3:** styles whose entrance *is* their resting state were
  gated to nothing (Flip Card parked edge-on, Typewriter blank, Live
  Counter at 0). New `ARRIVAL` set (`flip`, `typewriter`, `countup`)
  starts on arrival and holds; interactive styles stay silent.
- **Root cause 4:** Modal Arrival's card had no resting content — it now
  ships a real dialog (title, copy, Cancel/Delete).
- Verified: Tune open/close, Reset, strip replays, destination switches,
  scroll-away/return, resize, reduced motion (all 168 cards keep a valid
  static state, nothing runs), 375px (no overflow, no blanks).
- `tests/timeline-test.html`: 39 → 46 checks (the `revealed` option).
- Docs destination (replaces About): sidebar + the full style reference
  rendered from `docs/STYLES.md` / `STYLES-UI.md`, an MCP section, and a
  home-page MCP band with the config snippet and a truthful Copy button
  (falls back to "Press Ctrl+C" rather than claiming success).

### Phase 33 — component research (68 pages) and the three styles it produced
- Scraped with Scrapling: 46 catalog pages (`scripts/research_scrape.py`) and
  22 deep pages/repos (`scripts/research_deep.py`); reduced to an ecosystem
  consensus list (`scripts/research_summarize.py`). Full tracker with the gap
  table, techniques and the phase report: `docs/research/UI_INSPIRATION.md`.
- Shipped from the consensus gaps: `avatar` (12 sources), `pagination` (10),
  `shimmer` (5) — each with a harness (34/34, 36/36, 26/26), README + STYLES-UI
  docs, type hints and a React adapter component.
- Blocks upgraded from the research: Pricing Popular and Icon Buttons now use a
  shine with an accent border/icon and a soft lift instead of a pulsing ring.
- Fixed while researching (all reported from screenshots): InputLoader no longer
  leaves a dot after its underline retracts and now paints its `value` at rest;
  FAQ Reveal's dead gap; Invalid Field's wavy strikethrough → plain underline;
  Auth Card Flip's Sign up / Log in triggers (a double-fired swap cancelled out).

### Component & block quality recovery (motion policy)

Shipped:

- `docs/design/MOTION_AND_COMPONENT_QUALITY_RULES.md` — the motion policy:
  section budgets, five motion classes, banned defaults, the alternatives
  ladder, performance/accessibility rules and pre-build/pre-ship checklists.
- `motion:` on all 175 configs (`scripts/classify-motion.js`), enforced by
  `scripts/audit-catalog.js` and `tests/playground-registry.js`.
- Audit guards: looping-circular budget (10% of Components+Blocks) and
  no repeated looping motif inside one category now fail `npm test`.
- `docs/audits/COMPONENT_BLOCK_QUALITY_AUDIT.md` — generated per-item audit
  (135 Components+Blocks) plus root causes and measured performance.
- **30 blocks converted from decorative looping to static UI**; 5 kept with a
  written reason. Looping-primary surfaces: 32% → 4%.
- "Static" is now a legal classification (`style: "static"`, `parts: []`) with
  the code panel explaining it instead of emitting an empty import.
- Content repaired where removal exposed a wireframe (Kanban Board tickets).
- Input caret no longer blinks on resting fields (peak running animations while
  scrolling Blocks: 34 → 24, average 5 → 3).
- AGENTS.md/CLAUDE.md carry the short binding checklist.

Open follow-ups (logged, not done): placeholder-style bars remain in some
static blocks; `FlipLoader` has no harness; FPS not profiled with devtools.

#### KbdLoader (research backlog, component)

- `src/styles/kbd-loader.js` + `src/css/kbd.css`: a shortcut as real `<kbd>` caps.
  Caps drop onto their own 2px edge while held (transform + border-width, no
  opacity tricks), release after `durationMs`; `listen: true` owns the real
  keystroke and matches the *exact* modifier set (Cmd+K does not fire for
  Cmd+Shift+K), `press()` is for callers that already detected it.
- Options `keys` (string or array), `size`, `variant`, `color`, `durationMs`,
  `onPress`, `label`; controller `press()`, `stop()`, `setKeys()`, `describe()`,
  `combo()`, `isRunning()`, `destroy()` (removes its keydown listener).
- Card "Key Caps" in Components; harness `tests/kbd-test.html` **33/33**.
- Docs: README API row, `docs/STYLES-UI.md` section, research tracker marked
  shipped, card + interact strip (Press / Shift+Enter).

### Card Code/Tune tabs + Loaders & Motion docs

- `playground/js/pg-tabs.js` — one shared tab strip: `role="tablist"`,
  roving tabindex, Arrow/Home/End, a sliding underline placed by *measured*
  tab offset and width, `ResizeObserver` + font-ready + a bounded retry for
  cards built detached (rAF does not run before first paint).
- `playground/js/pg-card.js` — the bottom "Tune" button and its dropdown are
  gone. Every card now has a side panel with Code (default) and Tune tabs;
  the demo stays mounted, the controller is untouched by a switch, Reset sits
  alone in the action row (collapsed when there is nothing to restore) and
  keeps the card on the tab you were using. 146 cards show controls, 30 show
  the "no adjustable options" empty state.
- `playground/css/tabs.css` — strip, ink, panels, the tune panel's single
  column + internal scroll, reduced-motion rules.
- `docs/STYLES-MOTION.md` — the Loaders & Motion guide: overview and
  continuous-vs-event-driven, path-based, ambient, transition & feedback,
  controllers & lifecycle, configuration & API reference, accessibility.
  Every default quoted matches `docs/STYLES.md` / `docs/STYLES-UI.md`.
- `playground/js/docs-page.js` + `playground/index.html` + `playground/css/docs.css`
  — three doc sources in sidebar order (Components → Loaders & Motion →
  Loaders per-style), group icons from `PG.ICONS`, collapsible groups, and
  `demo: false` so the guide has no "see it running" buttons.
- `animations/components.js` — Carousel card ("Slide Shelf") + interact strip;
  `src/styles/carousel-loader.js`, `src/css/carousel.css`,
  `tests/carousel-test.html` (31/31). Harness caught a real bug: the
  adopt-existing-children path pushed `el.firstChild` without removing it,
  which never terminates.
- `tests/audit-scenarios.js` — the Tune scenario now switches tabs instead of
  clicking a button that no longer exists.

#### Scraping backlog closed: seven more components

Every remaining gap in `docs/research/UI_INSPIRATION.md` is now shipped as a
component (cards in the Components destination, harness each):

| Style | Card | Motion class | Harness |
|---|---|---|---|
| `reveal` | Section Reveal | showcase | 13/13 |
| `magnetic` | Magnetic Button | micro | 11/11 |
| `dock` | Dock Rail | micro | 10/10 |
| `beams` | Connected Nodes | showcase | 11/11 |
| `scrollprogress` | Reading Progress | functional | 16/16 |
| `textrotate` | Rotating Word | showcase | 14/14 |
| `combobox` | Filter Search | state | 22/22 |

Design notes worth keeping:

- **`mount` on a card** (`pg-render.js`, honoured by `pg-snippet.js`): a
  component that owns a slot inside its box (the scroll bar beside a panel, a
  word inside a sentence, a button inside its stage) names that element, so the
  loader is not forced onto the whole box. The copied code names the same slot.
- **Scoped selector resolution** in `beams` and `scrollprogress`: a selector
  resolves inside the container first, so two cards can share class names.
- **`reveal` and `textrotate` joined `ARRIVAL`** in `pg-interact`: their
  entrance *is* their resting state, so silencing them would leave a blank or
  frozen card.
- Combobox is a component, not a composed block: composing dropdown+input gave
  no filtering, and filtering is the whole point of the pattern.

#### Large-scale shadcn/ui inventory

- `scripts/research_shadcn.py` — discovers component slugs from the docs index
  (normalising the default / `base/` / `aria/` flavors to one name each) and
  fetches every component page: title, lede, section headings, example links.
  **66/66 pages fetched**, records in `.audit/research/shadcn/<slug>.json`.
- `scripts/gen-shadcn-report.js` — maps each component to its TraceLoop answer
  and writes `docs/research/SHADCN_INVENTORY.md`: 27 covered, 13 partial,
  7 block-only, 15 missing, 4 n/a, plus the ordered gap list.
- The gap table in `docs/research/UI_INSPIRATION.md` now carries the nine
  composition gaps this pass surfaced (segmented control first).

#### Two card fixes from review

- **Price Strike** — the conversion to static left `text-decoration:none` and a
  dead `tl-strike` class, so the old price had no strikethrough at all. It now
  uses a real `line-through` with a declared thickness and colour.
- **FAQ Reveal** — the block rested fully collapsed (nothing to look at) and its
  second row carried visible answer text clipped to 44px. `AccordionLoader`
  gained a documented `startOpen` option (rests open without playing), the
  block uses it, the second row is a real closed row with a chevron, and the
  edge now slides out by dash offset instead of shrinking to a zero-length
  dash (which painted a dot at the panel's corner).

#### Segmented control + the four composition gaps after it

Shipped as components (card, interact action, harness, README row, STYLES-UI
section, type hints, React adapter):

| Style | Card | Motion class | Harness |
|---|---|---|---|
| `segment` | Segmented Control | micro | 26/26 |
| `contextmenu` | Right-click Menu | state | 20/20 |
| `split` | Split Panes | functional | 21/21 |
| `chat` | Chat Message | state | 21/21 |
| `thread` | Chat Thread | functional | 16/16 |

Decisions worth keeping:

- **The segmented indicator is measured**, never assumed, and a resize
  re-measures; `multiple: true` swaps radiogroup semantics for pressed
  toggles and drops the travelling indicator (several answers are not a
  position).
- **The context menu is clamped inside its own container** and reachable
  without a mouse (`openAtCenter()`), because right-click is not available on
  touch or from a keyboard.
- **The split divider is a `separator` with `aria-valuenow`**, arrow keys,
  Shift for a bigger step and Home/End at the limits — a split view is a
  control, not a decorative line.
- **The thread follows only when the reader was already at the bottom**, opens
  on the newest message, and offers a jump back. Its `follow()` measures twice
  because an appended node's height is not in `scrollHeight` until layout runs.

## Component organization, Tune redesign, docs & MCP update

- **Taxonomy**: `catalog/groups.js` — 11 functional groups (text, buttons, forms,
  nav, feedback, overlays, surfaces, data, loaders, transitions, scenes), one style
  each, function over appearance. One file feeds playground sections, the category
  dropdown, the audit and the MCP server.
- **Cards stamped**: `scripts/annotate-groups.js` writes `group:` onto all 156 style
  cards; blocks keep their own `category` and carry no group.
- **Gate**: `scripts/check-groups.js` (in `npm test`) fails on ungrouped, duplicated,
  too-small groups, and on any card whose stamp disagrees with the taxonomy.
- **Category dropdown**: `playground/js/pg-groups.js` — trigger + menu panel, live
  counts, keyboard, outside-close, `PG.groupMatch`; combines with search
  (`pg-filter.js` ANDs the predicate), lists block categories on Blocks.
- **Tune panel**: generic hint line removed from both builders, group heads get a
  hairline rule, one 28px control height, 6px radii — reads as an inspector.
- **Docs**: Loaders & Motion guide (`docs/STYLES-MOTION.md`) section confirmed wired
  with Overview / Path-Based / Ambient / Transition & Feedback / Controllers &
  Lifecycle / Config & API / Accessibility.
- **MCP**: `groups` in the catalog type, `group` on every card summary, `group`
  filter on `traceloop_search`, "## Categories" block on `traceloop_list_styles`;
  `catalog/` added to the cache stamp.
- **Verification**: `npm test` (SMOKE 171 files / AUDIT / GROUPS / REGISTRY),
  `tests/groups-test.html` 31/31, MCP smoke + integration passed, headless Chrome
  DOM dump: 11 sections, 11 dropdown options, 187 tune panels, no runtime errors.

### Deep audit of the category pass (findings + fixes)

Seven real defects came out of auditing what had just been built, all now fixed
and covered by tests:

| Finding | Fix | Covered by |
|---|---|---|
| Category icons never painted — `iconSvg()` wrapped `PG.ICONS` entries, which are already complete `<svg>` elements, producing a nested `<svg>` with no viewport | return the entry as-is, size it in CSS | groups-test: one `<svg>` per row, every row has geometry, no two rows share a glyph (11 distinct) |
| Menu rows were 27px — under any tap-target minimum | 32px, 40px on coarse pointers | mobile-test at a real 375px viewport |
| The empty panel only ever appeared for a failed search; a category, or a category plus a sidebar filter, left a blank page | one painter for three modes (query / category / combination) with copy and a matching action | discovery-test (23 checks) against the live playground |
| Every menu row was a tab stop inside a `role="menu"` | roving tabindex, Home/End, Tab closes the menu | groups-test, discovery-test |
| ArrowUp from outside the list landed on the second-to-last row | explicit `at < 0` branch | groups-test |
| `mount()` registered its document listeners again on every rebuild | registered once behind a `mounted` flag | code |
| Row labels were interpolated into `innerHTML` | rows built from nodes; a label is text | groups-test (a category containing `<img onerror>` renders as literal text) |
| `groupMatch()` could return a non-boolean | always boolean, and absolute about blocks vs styles | groups-test |

MCP, while auditing the same metadata: `group` now resolves by id **or label**
in any casing, an unknown category is refused with the real list (instead of
being reported as "no matches"), a filtered miss names the filter in force, and
results print `forms (Inputs & Forms)` rather than a bare id. `mcp/npm test`
now runs smoke + integration + `scripts/groups.ts`; `check-mcp-page.js` joined
the root `npm test`.

### Grouping moved into the sidebar (correction)

The category dropdown inside the catalog body was the wrong shape: the sidebar
is already the map of the library, so a second control repeating its names was
a duplicate, and it made grouping read as a filter rather than as navigation.

- `pg-groups.js` now builds the **sidebar's grouped navigation**: one
  collapsible header per functional group (real disclosure button with
  `aria-expanded`/`aria-controls` and a chevron that matches), its style rows
  beneath, and an **All** row above them as the reset. Collapse state survives a
  rebuild; a group with nothing on that rail is skipped rather than promised.
- One rail per destination (Animations / Components / Blocks), each in its own
  `[data-dest]` container — they share a parent, so a shared bag had every
  build deleting its siblings.
- Blocks are a flat list of categories under "All blocks": a facet per category
  would be a disclosure holding exactly one row.
- **Destination is derived from the taxonomy** instead of two hand-written
  arrays: `loaders` + `transitions` are Animations, everything else Components,
  anything with a `category` is Blocks. The playground's array had grown to
  nearly the whole library (both rails showed the same rows) and the MCP
  server's had fifteen names, so the two surfaces disagreed about what an
  animation was.
- The in-page dropdown, its CSS and its filter predicate are gone; `pg-main`'s
  stale `PG.groups.mount()` call — which threw and silently aborted the whole
  init chain before the sidebar was wired — is gone too.

Verified: `tests/groups-test.html` (33, sidebar model), `tests/discovery-test.html`
(18, drives the real page), `tests/mobile-groups-test.html` (18 at 375x812),
`tests/tune-interaction-test.html` (19), `npm test`, `mcp/npm test`; browser dump
shows 11 groups across two rails, 190 rows, 187 tune panels, no in-page
dropdown, no runtime errors.

#### Three follow-up fixes after a visual check

A screenshot of the Components tab showed the Animations map in the sidebar and
an empty page. Three separate causes:

1. **The rails were not scoped to the destination.** `dest.css` hid
   `.pg-nav-group[data-dest]` and `.pg-nav-list[data-dest]`, but the grouped
   navigation lives in `.pg-nav-facets[data-dest]` containers — so every rail
   rendered at once and the first one (Animations) was what you saw on any tab.
2. **Collapsing a group looked broken.** `.pg-nav-list { display: block }`
   outranked the UA rule for `[hidden]`, so the header toggled a class and an
   attribute while the rows stayed visible. `[hidden]` now wins.
3. **Sections were still tagged by position.** `destForSection =
   ["animations","animations","components"]` was written when the catalog had
   three sections; once sections became the eleven taxonomy groups it sent Text
   and Buttons to Animations and everything else to Components. Sections now
   follow their group (loaders + transitions = Animations), and ordinals count
   within a destination so Components reads 01…09 instead of starting at 03.

#### Docs de-duplicated

The Docs page said the same thing in more than one place.

- `docs/STYLES.md` opened with a "Shared conventions" list that repeated the
  guide's "Configuration & API Reference" table item for item. The conventions
  are now written once, in the guide, and the reference points at them.
- The "Loaders & Motion" section subtitle and the guide's opening paragraph both
  announced "the map, the lifecycle and the rules". The guide now opens with the
  one note only it can make: that it will not repeat the per-style tables.
- The docs sidebar had a group named "Overview" while the guide had a section by
  the same name; the first group is now "Getting started".
- The rail's subtitle echoed the page H1 ("Every style…" twice in adjacent
  blocks); it now says what the rail is for.

A rendered-text scan across 145 sections finds no pair sharing more than 18% of
their phrasing. `STYLES.md` also stopped advertising "63 categories, 170 demos"
— the catalog has 56 categories and 108 blocks.

## Polishing pass — batches of five

Two new instruments made polish measurable instead of impressionistic:

- **`tests/polish-audit-test.html`** renders every card on purpose (the
  playground renders lazily, so auditing only what is scrolled into view audits a
  handful) and measures five craft rules across the catalogue: note contrast
  against the card (WCAG 4.4:1), interactive targets in the demo (≥20px), content
  silently clipped by the stage, icons that are filled blobs rather than stroke
  geometry, and card padding off the 4px grid. It excuses two overflows that are
  by design — a panel parked out of frame by a transform, and a decorative
  overlay that the stage clips on purpose.
- **`scripts/check-tokens.js`** joined `npm test`: any hex outside the design
  palette fails, unless it is listed as scene artwork. The catalogue had drifted
  to 37 values of its own (245 uses).

| Batch | Items | Result |
|---|---|---|
| 1 | chip remove, tag-input remove, attachment remove, carousel dots, toggletip trigger | 14/12/16/6/16px targets → 24px, layout unchanged (negative margins take the extra box back) |
| 2 | modal close, timeline rows, link underline, stepper buttons, breadcrumb links | 16/19/20/12/16px → 24px; the modal's close became a real `<button>` instead of an SVG wearing `role="button"` |
| 3 | `#141413`, `#3f3d34`, `#4a483f`, `#6a655c`, `#e8e6dc` | → stage, border-hi ×2, muted, text (203 uses) |
| 4 | `#2c2a25`, `#d9a757`, `#6f6d65`, `#d6d4cb`, `#3a3833` | → raised, warn, muted, secondary, border (56 uses) |
| 5 | `#201f1c`, `#2a2824`, `#ffffff`, `#4a3f35`, `#2c3a4d` | → card-hi, raised, text, border-hi, card (17 uses) |
| 6 | `#4a473f`, `#d64545`, `#c9a227`, `#dcd9d0`, `#3a5a7a` | → border-hi, error, warn, secondary, blue (9 uses) |
| 7–8 | credit-card tin/gold/stripe, dropzone hover, elastic-stack, three OTP tints, swipe delete tint | → tokens (9 uses) |

After eight batches the catalogue ships one palette: 31 illustration tints remain
and every one is inside a `scenes-*.js` picture, which the gate allows. The
polish audit reports **0 findings across 119 rendered demos**.

### Batches 9-25 — the grid, and one clipped label

The audit's grid rule only covered card padding; the demo boxes themselves were
the bigger offender. **86 dimensions were off-grid** (78, 150, 170, 190, 210,
330) — the kind of drift nobody can point at but everybody feels: a card 2px
taller than its neighbour. All 99 dims across 17 config files are rounded to the
nearest multiple of four, and `scripts/check-grid.js` now fails `npm test` when a
card leaves the grid again.

One label was cut mid-word: Elastic Panels' header lost 26px of text with no
ellipsis. It ellipsises now.

The polish audit grew two more rules and still reports zero findings: every
interactive control must show a focus ring when focused (accepting a ring drawn
on a child, as the stepper does on its circle), and no text may be clipped
without `text-overflow: ellipsis`.

### Batches 26-45 — radii, tab order, hover parity, and a correction I owed the design system

| Batch | Rule | Result |
|---|---|---|
| 26-35 | one corner per depth: 8px surfaces, 6px controls, 4px chips | 9 cards had drifted to 9/10/12 (Modal Arrival, Command Palette, Photo Compare, Flip Card, Tilt Card, Card Lift, Glow Follow, Toast Countdown) and 47 inline radii sat at 7/9/10 — all normalised. `Logo Box` keeps 24 on purpose: it is an app-icon tile, not a surface, and the gate names it as an exception. |
| 36-40 | tab order follows the eye | Six rendered-card rule added to the audit: rank focusable controls by position, count how many move against that order in the DOM. **0 findings.** |
| 41-45 | hover parity | `scripts/check-hover-focus.py` walks the library CSS for a `:hover` that reveals a descendant with no `:focus-within`/`:focus-visible` counterpart. **0 real findings** (the one hit is the command trigger's `.tl-open` class, which is the loader's own state). |

**The correction:** batch 3 mapped `#141413` and `#e8e6dc` onto other tokens,
but both are documented in DESIGN.md's brand set — the page dark and the "lighter
than secondary" grey the loaders stroke with. Six uses (the Logo Box stroke,
three loader colours, a scene's moon, `--tl-light`) were restored, both values
are back in the token gate as documented roles, and the gate now spells out which
values are roles and which are drift.

New gates in `npm test`: `check-grid.js`, `check-radius.js`, `check-tokens.js`.

### Batches 46-55 — driven by two installed skills

Installed into `~/.agents/skills` (provenance in each folder's SKILL.md):
`better-interface`, `better-layout`, `better-ui`, `better-colors`,
`better-accessibility`, `better-motion`, `interface-review` (jakubkrehel/skills)
and `motion-effects`, `motion-brief-writer` (charlie947/motion-graphics-skills).
They are rule sets with evidence bars, so each one turned into a measurement
rather than an opinion.

**46-50 — duration follows size** (better-motion's table: tooltip 150ms,
dropdown/menu 250ms, modal 350-450ms). Five loaders sat outside the bands and
their defaults, doc comments and demo cards moved together:

| loader | was | now |
|---|---|---|
| tooltip | 200ms | 150ms |
| dropdown | 320ms | 250ms |
| contextmenu | 140ms | 250ms |
| modal | 480ms | 420ms |
| bookmark (small toggle) | 320ms | 150ms |

**51-55 — scale and control chrome** (better-motion: a tooltip or dropdown
enters from 0.96/0.97, a panel from 0.98; better-layout: a control needs a
background shape, a border or an underline). Four entrances were shrinking from
too far (tooltip 0.86 and 0.9, context menu 0.94, toast 0.9) and are 0.96 now.
The audit gained a `control-chrome` rule, which found two real cases: pagination
numbers indistinguishable from the text beside them (they carry a 4% surface at
rest now) and breadcrumb crumbs dressed as plain text (they take the link colour
and underline on hover/focus).

The rule was refined three times before it stopped over-reporting — glyph
buttons, controls framed by their container, and WCAG's colour-only link
exception are all accepted — which is the point: a reviewer that cries wolf is
worse than none.

### Batches 56-75 — contrast, and the 24px bar

The craft audit now reads **every text node** in every rendered demo against
its real composited background, and measures hit areas at **24px**, the bar the
accessibility rules use. That raised the count from 0 to 14, and the triage
separated two failures that repeat across the library from demo states that are
not defects.

**The repeating failure: an accent used as a surface.** White label text on a
mid-tone accent fails every time — 2.78:1 on `#6a9bcc`, 2.66:1 on `#d97757`,
3.71:1 on `#e5484d`. It appeared in the banner (tone filled the whole bar), the
tooltip (the `color` option filled the bubble) and two library CSS rules that
had written `background: currentColor` in the same block as a `color`, so the
bubble painted its text in the colour of its own background — measured at a
clean 1.00:1.

The rule the library now follows: **an accent tints a surface and marks an
edge; it does not become the surface under text.** Banner and tooltip keep the
raised surface, take a 12-18% tint of the accent, and spend the accent on the
leading edge, the dot and the caret.

**The palette was missing two roles.** `#e5484d` fails as text on the raised
surface (3.96:1) and fails as a surface under white (3.71:1), so one red could
not do both jobs. `--tl-danger-text: #e88f8a` (readable) and
`--tl-danger-deep: #b8342f` (carries white at 5.58:1) were added to `base.css`
and to the token gate.

**Five more measured fixes:** Action List's meta line was muted over an accent
tint (3.86:1, now secondary at 5.78:1); the Flip Card stat and the avatar's
presence green were the status green on the raised surface (4.21:1, now the
light green at 7.38:1); nine controls sat between 20 and 23px (vote pair,
bulk-action buttons, share targets, swatches, deck-fan trigger) and are 24px
now — the swatch keeps its size option but can never render below the bar.

**Left alone, deliberately:** the avatar's dimmed initials are a state, not a
defect, and the tooltip that the sweep flagged measures 14.7:1 on its own
surface — the audit had sampled the wrapper.

Result: **0 findings across 119 rendered demos**, with the audit now sharper
than it was when it last reported zero.

### The accent becomes paper, and the taxonomy gets finer

**A monochrome accent, defined as a ramp.** The library shipped `#d97757` as
its accent — the same warm hue as its warning status. Two colours that close
together cannot both mean "attention", so the accent moved to the paper ramp:
`--tl-accent` `#faf9f5` as the solid fill, `--tl-accent-ink` `#141413` for text
on it (16.3:1), `--tl-accent-mark` `#e8e6dc` for dots and rules so a 5px dot
never outshines the label beside it, and `--tl-accent-soft` / `--tl-accent-rule`
for tints and hairlines. Orange kept its real job as `--tl-warn`.

Seventy fallbacks in the stylesheets followed the token, four "primary" labels
moved from a hardcoded `#0f0e0d` to the ink role, and the sweep found a class of
bug worth naming: library CSS reading `var(--pg-accent, #d97757)` — *the
playground's namespace*, with an orange fallback — in seven files. A component
stylesheet may only read `--tl-*`; that is now enforced by review and by the
token gate.

**The taxonomy split where its own rule said it should.** `catalog/groups.js`
holds the rule "if a group grows past ~25 styles, split it", and `surfaces` had
28. It became **Cards & Containers** (16) and **Media & Galleries** (12), and
`forms` (22, the next largest) became **Inputs & Fields** (12) and
**Selection & Controls** (10). Thirteen groups, the largest 16 rows, every
style in exactly one. The playground, the sidebar facets, the MCP server and
`check-groups.js` all read the same array, so the split landed everywhere at
once — including the two hand-written test fixtures that had to learn the new
labels.

**Site polish.** The playground chrome lost its last warm rule and wash (a
monochrome page cannot carry an orange hairline without reading as a warning),
elevation collapsed to three named recipes — `--pg-shadow-sticky`,
`--pg-shadow-panel`, and the existing `--pg-shadow` — and every group head in
the sidebar now sticks while its rows scroll past, which is the cheap version
of a breadcrumb now that there are thirteen of them.

**One copy bug, measured.** The hero's "N styles" counted the `static` marker
that blocks carry, so the page claimed 138 styles for a library of 137.

- Form primitives: DatePickerLoader + TextareaLoader shipped (audit P1 gaps); catalogue 331 cards / 154 styles; forms-verify 24/24.

## Audit-driven fix pass + taxonomy application + playground motion (this session)

`docs/COMPONENT-AUDIT.md` (the merged 2,851-line audit of all 166 styles and
~340 blocks) is now fully actioned. Three commits:

- **`dd34378` / `c297bd8` (earlier in session)** — fix passes 1 and 2:
  text/buttons/forms/controls/nav, then feedback/data/loaders/transitions/
  scenes and ~20 demo-config defects. Loaders' group-wide reduced-motion bug
  fixed (all six looping styles now paint a static resting frame). New tokens:
  `--tl-control-line`, `--tl-scrim`, `--tl-skeleton-*`, `--tl-tone-*`.
- **`ec61abd` — fix pass 3**: cards + media groups and the small leftovers —
  accordion reduced-motion height, radius-scale normalization (split 3px,
  chat/blurup/cellglide/elasticstack 9-12px, sharedtooltip 5px), speeddial pop
  elevation, dock `isRunning()` truthfulness, swipe/carousel/glowfollow/
  cursortrail/cursorcard blur+listener-leak cleanup, coverflow tab-reachable
  invisible slides, deckfan style-clobbering destroy, lightbox dead code +
  false doc claim + trap/listener teardown, tilt namespace + coarse-pointer
  guard, avatar live reduced-motion re-read, and the callback parity wins
  (like onChange, bookmark color, voting/sharebar durationMs, fab onOpen/
  onClose, sharebar onChange + href scheme allowlist, input onSettled, search
  onOpen/onClose, blurup onLoad/onError). STYLES-UI.md option tables updated.
- **`45b0cce` — taxonomy applied**: the consolidated move list landed in
  `catalog/groups.js` in one pass (17 style moves; marquee/scrollvelocity
  deliberately deferred as the audit's maintainer call) and 13 block category
  moves (Recording/Video Player/Finance registered in SCENE_SECTIONS;
  Countdown/CTA/Landing/Reviews emptied and removed). Cards re-stamped in
  place; every group stays above the three-style floor; 166 styles, 92 block
  categories.
- **`69278d8` — playground micro-motion pass** (from
  `docs/audit/PLAYGROUND-MOTION-PROMPT.md`): sidebar group collapse animates
  (height+opacity, AccordionLoader's treatment, `hidden` stays the a11y
  source of truth); every copy button swaps through IconSwapLoader (the
  redundant CSS pop keyframe removed); the filter's results line, empty state
  and search clear fade at `--pg-dur-fast`; the tab strip keeps its
  hand-rolled underline with the TabLoader divergence now documented as
  deliberate. Mobile drawer and Gap 5 (toast) untouched per the audit.

Deliberately NOT applied (recorded in the audit): breaking callback renames,
YAGNI feature gaps, block copy rewrites, `stepperinput` aria-live ordering and
`combobox` blur race (need real AT verification).

All gates green after each commit: smoke 231 files / 349 animations, audit
catalog, groups (13 groups, min floor held), tokens (60 roles), palette,
motion, grid, radius, bundle, react, browser gates (LEAK 0 / XSS 0 / ARIA 0 /
STRESS 23/23), registry (349 configs, 92 categories, 166 styles).

## Block supergroup layer — built (this session)

The 15-supergroup proposal from `docs/audit/BLOCKS-TAXONOMY-AUDIT.md` was
approved and shipped after a review pass corrected it (five unmapped
categories, wrong per-group sums, a mis-filed Comment Field, stale headline
numbers — see the audit doc's "Review findings").

- `catalog/block-groups.js` — the authored taxonomy: 15 supergroups, all 92
  block categories mapped exactly once, total 164 blocks. Same discipline as
  `catalog/groups.js`: grouping is authored here, never auto-generated.
- `scripts/check-block-groups.js` — the gate, in `npm test` after
  `check-groups.js`: fails on an unmapped category, a category in two
  supergroups, or a mapped name no config uses.
- Playground Blocks rail (`pg-groups.js`): one collapsible facet per
  supergroup with the category rows beneath — the styles sidebar's own
  pattern, so the collapse animation from the micro-motion pass applies for
  free. Category rows still filter by `cat:<name>`; the supergroup is the
  container, not a filter. A defensive "Other" facet catches any category
  the taxonomy does not know (unreachable while the gate is green).
- MCP server: `catalog.blockGroups` + `blockGroupOf` loaded from the repo
  (same never-a-copy rule); `traceloop_search`'s `group` filter accepts
  supergroup ids and labels (style groups keep precedence); unknown names
  are refused with both families listed; `traceloop_list_categories` nests
  categories under their supergroups with counts. `mcp/scripts/groups.ts`
  gained supergroup checks (id, label, casing, refusal message).
- AGENTS.md/CLAUDE.md updated: the blocks bullet now describes the
  supergroup layer and how to add a block category.

Verified in a browser: 15 facets render with correct labels/counts
(Authentication & Access 12, Commerce & Payments 17, Dashboards & Data 21,
…), 92 category rows + All blocks, collapse/expand animates and aria state
tracks. All gates green including the new BLOCK GROUPS gate; MCP smoke,
integration and group checks pass.

## Micro-animations batch — 12 new styles built (this session)

Part 1 audit: all 87 shipped style names in docs/MICRO-ANIMATIONS.md
verified in the catalog; 6 styles (shake, countup, shuffle, speeddial,
swap, zoom) had source, exports and types but NO demo card — ruled an
oversight and fixed with six real cards (commit 4dbc0e8).

Part 2: the 13 candidates resolved one at a time, `npm test` green after
each (binding rule held): successcheck (603a581), confetti (48dc254),
readmore (45cefc7), hoveractions (b094a5e), draghandle (07d9cfa),
waveform (882e4a1), videoscrubber (1fbb687), masonry (68ed52d),
passwordstrength (09c2e6a), rangeslider (cb69cf8), colorpicker (118f57e),
signaturepad (f80f493). `loadmore` dropped: datascroller already covers
it (infinite list + skeleton tail + sentinel). Four starred candidates
were verified against their named siblings before building; all four
confirmed as genuinely new instruments.

Catalog now 178 styles in 13 groups (text 11, buttons 15, forms 24,
controls 12, nav 9, feedback 21, overlays 14, cards 16, media 12, data
12, loaders 13, transitions 7, scenes 12), 367 cards. Every style: ES5
IIFE sibling file, own CSS in the build order, traceloop.js export +
styles map, index.d.ts types, React adapter, pg-data GLOBALS, index.html
script+css, demo card with real options, README API row, STYLES-UI.md
section, motion classification, reduced-motion handling. Gate catches
along the way (all fixed, never by editing the gate): two duplicate card
names (the block catalog already owned "Video Scrubber" and "Password
Strength"), a magic-wait debounce (masonry, now rAF), a JS duration
false positive (videoscrubber's media `total` option), one grid fix.
docs/MICRO-ANIMATIONS.md flipped to shipped; ROADMAP notes the batch is
closed.
