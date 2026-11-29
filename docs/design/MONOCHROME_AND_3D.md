# Monochrome identity and the 3D hero

Two changes landed together: the site became strictly monochrome (black,
charcoal, grey, white) and the hero gained a controllable depth scene. This
document records the research behind the scene, the architecture chosen, what
the monochrome pass actually changed, and what was verified how.

## 1. Research

Query set: `three.js portfolio 3d`, `react three fiber website`, `creative
developer portfolio threejs`, `webgl shader experiment`, `gsap scrolltrigger
three`, `3d landing page threejs`, `immersive website three` — **77 repositories
returned**, then filtered (dashboards, admin panels, CRM, analytics and Bootstrap
templates excluded by description) and the top candidates inspected through the
GitHub API: dependency list, entry files, licence and last push.
Raw data: `.audit/3d-research.json` (script: `scripts/research-3d.py`).

| repository | stars | licence | deps | stack observed |
|---|---:|---|---:|---|
| fireship-io/threejs-scroll-animation-demo | 1683 | none | 1 | three, scroll-driven camera |
| adrianhajdin/threejs-portfolio | 1039 | none | 15 | three + R3F + GSAP + vite |
| ladunjexa/reactjs18-3d-portfolio | 792 | **MIT** | 11 | three + R3F + framer + vite |
| adrianhajdin/3d-portfolio | 659 | none | 13 | three + R3F + GSAP + vite |
| 0xFloyd/Portfolio_2020 | 618 | none | 7 | three + ammo.js physics |
| codebucks27/Next.js-Creative-Portfolio-Website | 401 | **MIT** | 13 | next + R3F + framer |
| sanidhyy/3d-portfolio | 301 | **MIT** | 16 | three + R3F + framer |
| red1-for-hek/portfolio-website | 202 | **MIT** | 19 | next + R3F + GSAP + lenis |
| Sancho-soft/3D-PORTFOLIO-WEBSITE | 0 | none | 2 | three + R3F + GSAP |
| tahmid-ahmed/guillaume-zhu-my-portfolio-v3 | 0 | none | 5 | three + R3F + GSAP + lenis |

Scored on the brief's table (visual, 3D, animation quality, animation control,
interaction, code quality, customisability, performance, mobile, TraceLoop
compatibility, licence): the MIT trio (ladunjexa, codebucks27, sanidhyy) lead on
code quality and licence clarity; `red1-for-hek` leads on animation control
(GSAP timelines, Lenis) but carries 19 dependencies. None scores well on
*TraceLoop compatibility* — every one is a React/Next application, and this
repository is a zero-dependency library whose only site is a static playground.

## 2. Decision: take the techniques, not the framework

Four options were on the table: adapt a template, integrate its components, use
several as references, or build the scene from the best techniques.

Chosen: **build, using the techniques**. Reasons, in order of weight:

1. **Zero dependencies is the product.** The library ships with none; the
   playground is a dev surface. Adding Next + R3F + GSAP + Lenis (13–19
   packages, a bundler, a build step, ~150 KB gzipped before content) to draw one
   object would put a framework between the catalogue and its own demo.
2. **Licence risk.** Four of the five starting points carry **no licence**, so
   they cannot be adapted at all — only read.
3. **The techniques are small.** Camera perspective, depth-sorted edges,
   pointer easing and scroll parallax are ~200 lines of canvas 2D. The value in
   those repositories is composition and timing, not framework magic.
4. **Control is a requirement** (Phase 10). A bespoke scene exposes its
   parameters directly; a template's parameters are buried in React state.

## 3. What was built

`playground/js/pg-hero-3d.js` — a dependency-free scene:

- **Geometry**: a normalised icosahedron whose edges are derived at runtime from
  the shortest vertex distance (no edge table to drift), plus a 220-point cloud
  sampled from a *seeded* PRNG so the hero is identical on every load.
- **Camera**: a real perspective projection (`fov`, camera distance from the
  `depth` parameter) and a rotation pipeline (yaw/pitch, pointer easing, scroll
  tilt).
- **Depth shading**: near edges read white, far edges fall to charcoal; the same
  rule drives the point radii. That is how the scene stays legible in a palette
  with no hue to lean on.
- **Layers**: atmosphere (radial falloff), the solid (edges + cloud), one
  elliptical ring for spatial structure, and the anchor dot.
- **Runtime controls** through `PG.heroScene`: `setSpeed`, `setDensity`,
  `setDepth`, `setPointer`, `pause`, `resume`, `reset`, `isRunning`, `destroy`.
  The hero's row exposes Pause, Density, Depth and Reset — each button changes one
  parameter, and `aria-pressed` reflects the pause state.
- **Cost control**: DPR capped at 2; `requestAnimationFrame` paused by an
  `IntersectionObserver` when the hero leaves the viewport and by
  `visibilitychange` when the tab is hidden; `destroy()` removes every listener.
- **Reduced motion**: `prefers-reduced-motion: reduce` draws exactly one static
  frame and never starts the loop.

## 4. Monochrome pass

The palette was already paper-on-charcoal, but effects from the coloured era
survived. The pass (script: `scripts/monochrome-pass.py`) did four things:

| finding | before | after |
|---|---|---|
| shimmer band | `rgba(255,255,255,0.55 → 0.85 → 0.55)` with `screen` | wide soft falloff peaking at `0.20`, still `screen` — a reflection, not a bar |
| live-raised shadow | orange `rgba(217,119,87,0.55)` | white `rgba(250,249,245,0.28)` |
| status tokens | warn/danger/success/info carried hue | greys of the **same perceived luminance**, so contrast survived the change |
| demo accents (scenes, components) | 13 chromatic hexes + 27 chromatic `rgba()` triples | warm greys matched by luminance; *roles* kept, values neutralised |

Faint layers were raised so the depth system reads:

| layer | before | after |
|---|---|---|
| page grid | 1.6 % white | 3.0 % |
| card inset texture | 3 % | 5 % |
| footer texture | 1.5 % / 3 % | 3.5 % / 5 % |
| tab hover wash | 3 % | 6 % |
| hero scene edges / points | 0.06–0.34 / 0.10–0.55 alpha | 0.10–0.50 / 0.14–0.70 |

The six-layer depth model used: base (near-black page), atmosphere (radial
falloff + fine grid), surface (charcoal cards), structure (hairlines, borders,
the scene's ring), interactive (hover/focus/selection), lighting (shimmer,
reflections, the scene itself).

Because status roles now resolve to greys, the library keeps its semantics as
*tokens* a consumer can repoint (`--tl-warn`, `--tl-danger`, `--tl-green`,
`--tl-blue`) while the default theme stays monochrome. A role that vanished
could not be re-enabled; a role that resolves to grey can.

## 5. Verification

Measured, not assumed:

| check | result |
|---|---|
| `npm test` (8 gates) | passes — SMOKE, AUDIT, GROUPS, TOKENS, PALETTE, GRID, RADIUS, REGISTRY |
| craft audit (`tests/polish-audit-test.html`) | **0 findings** across 264 cards / 119 rendered, after the colour sweep |
| functionality harness | 104 cards behave / 0 dead / 15 passive |
| click-target | 14/14 |
| theme override | 8/8 |
| sidebar / discovery / mobile / tune | 33/33 · 18/18 · 18/18 · 20/20 |
| hero screenshot | monochrome, object visible, no colour anywhere on the page |
| components screenshot | no chromatic element in header, sidebar, cards or code panels |

**Not verified:** the shimmer and marker sweeps are one-shot animations; the
screenshots caught them between passes, so their *visibility at the moment of
sweep* was confirmed by option value and CSS, not by a frame capture. The scene's
frame rate on low-end mobile hardware was not measured — only that it pauses off
screen and honours reduced motion.

## 6. Files

- `playground/js/pg-hero-3d.js` — the scene and its control row.
- `playground/css/hero.css` — scene box, atmosphere falloff, control row.
- `playground/index.html` — scene host, control row, script tag.
- `src/css/shimmer.css` — band and live-raised shadow.
- `src/css/base.css` — status roles resolved to the monochrome ramp.
- `animations/*.js` — demo colours matched by luminance.
- `scripts/monochrome-pass.py`, `scripts/research-3d.py`, `scripts/component-audit.js`.
- `scripts/check-tokens.js` — the grey ramp is an allowed palette.
