---
name: traceloop
description: Build UI with TraceLoop, a dependency-free component, animation and block library. Use when writing code that imports traceloop, when animating an interface (loaders, transitions, attention), or when an agent asks for loading states, components or full UI blocks without a framework.
---

# TraceLoop agent guide

TraceLoop is a **dependency-free** UI library: looping loaders, skeleton
states, one-shot UI transitions, interactive components (inputs, menus,
dialogs, steppers, command palettes…) and composed real-world blocks
(navbars, auth cards, dashboards, pricing, checkout). Import and go — you
never assemble internals.

## Install and load

```html
<script src="https://unpkg.com/traceloop/dist/traceloop.umd.js"></script>
<link rel="stylesheet" href="https://unpkg.com/traceloop/dist/traceloop.css">
```

or `npm i traceloop` + `import { OrbitLoader, ButtonLoader } from "traceloop"`.
React: `import { OrbitLoader } from "traceloop/react"` — one component per
style, same options as props.

## The two calls

Every style is one of two shapes:

- **Path-based** — `Style.create(pathEl, options)` animates an SVG path you
  supply (a `d` string), and `Style.wrap(container, options)` builds its own
  SVG inside the container.
- **Container-based** — `Style.create(container, options)` and
  `wrap(container, options)` are the same call; the style owns the DOM it
  draws (pulse, ripple, typing, toast, banner, most components).

Both return a controller: `{ start, stop, destroy, isRunning, … }`. Call
`destroy()` when you remove the element — it unwinds every listener, timer
and injected node.

## Picking a style

Search by what it *does*, not by name:

- loading state → OrbitLoader, DotLoader, PulseLoader, SkeletonLoader,
  ShimmerLoader, ProgressLoader
- action feedback → ButtonLoader, TabLoader, PageLoader, ToastLoader
- notification → ToastLoader, BannerLoader
- navigation motion → TabLoader, DrawerLoader, RouteLoader
- form → InputLoader, CheckboxLoader, SwitchLoader, StepperLoader
- whole blocks → the scene styles (dashboard, pricing, checkout, auth…)

Reduced motion is respected automatically: every style reads
`prefers-reduced-motion` once at creation and collapses to a calm state.

## Ground rules

- One accent per component; the library is monochrome by design — pass
  `color` for the one thing that should stand out.
- Motion must earn its place: state changes and feedback animate; decoration
  does not.
- Verify what you build: every animated style exposes `step(ms)` where rAF is
  starved (headless, hidden tabs), so a scene that cannot be stepped cannot
  be verified.

## Full catalogue

142 styles across 13 functional groups. The MCP server
(`traceloop_list_styles`, `traceloop_search`, `traceloop_get_component`,
`traceloop_get_docs`) reads this repository directly if you have it
connected; otherwise browse `playground/` or read `docs/STYLES.md` and
`docs/STYLES-UI.md`.
