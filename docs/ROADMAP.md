# TraceLoop — roadmap

Not built yet. Ideas here are things that fit the library's purpose, not a
promise of when they land — pick one up when a real use case needs it,
rather than building ahead of need. TraceLoop is a general-purpose UI
component, animation and block library; loaders are one category in it.

## Recently shipped (for orientation — details in docs/DEVELOPMENT_PROGRESS.md)

- Looping loaders: orbit, dot (+ghost trail), ripple, pulse, chase,
  typing, handshake, **skeleton shimmer** (the content-is-coming state).
- One-shot transitions: tab, page, button, toast, progress, route,
  path-wipe, swap, count-up, shake, shuffle.
- Interactive components: search, modal, accordion, drawer, dropdown,
  input, stepper, tooltip, timeline, command palette, **checkbox,
  radio group, slider**, switch, highlight, zoom, speed dial, banner,
  **compare**, **like**.
- Looping additions: **skeleton shimmer**, **marquee/ticker**.
- Composed blocks (57 categories), the React adapter, the MCP server
  (`mcp/`), and the interaction-first playground.

## Genuine gaps (scraping-informed — see docs/COMPONENT-GAPS.md)

- **Flip-in-place entrance** — a 3D flip reveal (SwapLoader trades
  panels; nothing flips a single element in place).
- **Animated beams between nodes** — a crawling segment between two
  connected elements (integration diagrams, flow charts). Note: a beam
  drawn along a single path would duplicate DotLoader's `trail`
  option, so this only makes sense as a *component* that links two
  arbitrary DOM nodes.
- **Dock magnification** — macOS-style dock with neighbor-aware
  springy scaling. Worth doing for the interaction quality.
- **Confetti burst** — would be the first true particle system; only
  with a concrete use case (the checkout success block is a candidate).

## Shipped from this list

- **Marquee/ticker** (`marquee`), **compare image slider** (`compare`),
  **like/heart burst** (`like`), **typewriter** (`typewriter`),
  **skeleton shimmer** (`skeleton`).

## More loader variants (sibling modules, not branches)

Per the "adding a new style" note in `README.md`, each new style is its
own file in `src/styles/` with its own `create()`, never a branch inside
an existing module. Configuration axes (bar-vs-dot typing wave, vertical
shake) belong to the existing style's options, not new files.

## More shape generators

Add-only, in `src/shapes/`, each a pure function returning a `d` string:

- `hexagon(size)`, `pill(width, height)` — more outline presets.
- `roundedSquareAsymmetric(size, radii)` — independently-radiused corners,
  for logos that aren't uniformly rounded.

## More glyph coverage

`shapes.letter()`/`shapes.text()` ship A-Z, 0-9 and space as hand-drawn
single-stroke skeletons. Add-only, if a use case shows up:

- Lowercase letters and punctuation (`!`, `?`, `.`).
- Per-glyph widths (currently monospaced at `0.6 · size` on purpose, so
  `text()` needs no metrics).
- `letterOutline` for whole words (`textOutline`) — the per-stroke
  outline offsetting already exists; composing it across a string with
  overlapping-stroke cleanup is the missing piece.
- A text-along-a-curve variant (letters placed along an arc instead of a
  baseline).

## Packaging — shipped, two items open

Shipped: npm package `traceloop` with a minimal esbuild build step
(`npm run build` → `dist/`), no runtime dependencies, shipping the
exact same source files as an ESM bundle + a UMD build for `<script>`
tags + a React adapter (`traceloop/react`) + a hand-written
`index.d.ts`. The source files remain vanilla and script-tag friendly;
the build only bundles, it doesn't rewrite.

Still open:

- Actually `npm publish` once the GitHub rename lands.
- CI: build + smoke-test `dist/` on push.

## Component patterns still open

- Notification-badge count pop as a standalone micro-component (bell
  and toast patterns exist as blocks; the badge itself is not a style).
- Skeleton-to-content swap composition (SkeletonLoader stops, real
  content crossfades in) — a documented recipe rather than a new style.

**Framework wrappers:** the React adapter ships in-package
(`traceloop/react`, one component per style — see README). Further
framework-specific wrapper packages (a Vue directive, a Svelte store,
etc.) remain explicitly not planned: any framework can call
`create()`/`wrap()` directly inside its own lifecycle hooks
(`onMounted`, `$effect`, ...) with no wrapper needed; maintaining one
wrapper per framework is a maintenance cost this library doesn't need
to take on.

## Other ideas worth revisiting if a real need comes up

- **Pause-on-hidden-tab.** `Element.animate()` already pauses
  automatically when the tab is backgrounded (browser-native behavior,
  no extra code needed) — noting this here so nobody re-adds a
  `visibilitychange` listener to "fix" something that isn't broken.
- **A `<style>`-free mode** for Shadow DOM consumers, where the styles
  would need to be imported as a constructable stylesheet rather than a
  global `<link>`. Only worth doing once a Shadow DOM consumer exists.
- **Direction auto-detection** so `direction: "reverse"` isn't needed for
  paths drawn counter-clockwise — low priority, since it's one option the
  caller can just set correctly once.

## GL context loss

The WebGL styles (Solid3D, CubeField, WireGlobe) do not yet listen for
`webglcontextlost` / `webglcontextrestored`. Today a lost context means a
frozen frame — acceptable for a backdrop, wrong for an interactive style.
Wanted: on loss, stop the draw loop and swap in a static fallback (a
resting frame rendered to a 2D canvas or a plain CSS surface); on restore,
rebuild buffers and resume. Discovered while adopting the resilience rules
from the awwwards-quality skill.

## Closed: the micro-animations batch (2026-12-02)

The 13 candidate styles flagged by `docs/MICRO-ANIMATIONS.md` are resolved:
twelve were built (successcheck, confetti, passwordstrength, draghandle,
colorpicker, signaturepad, rangeslider, hoveractions, videoscrubber,
waveform, masonry, readmore — one commit each, `npm test` green after
every style) and `loadmore` was dropped on verification (datascroller
already is an infinite list with a skeleton tail and a sentinel). The
catalog stands at 178 styles; the checklist covers ~99% of the standard
micro-interaction patterns. No open micro-animation candidates remain.
