# Component gap inventory — scraped from other motion libraries

Scraped with Scrapling (HTTP fetchers; names only, no code copied —
every gap gets an original TraceLoop implementation). Sources:

- animate.css 4.1.1 — 94 keyframe names (compiled CSS, `@keyframes`)
- hover.css — 105 effect class names (`.hvr-*`)
- SpinKit — spinner class inventory (tobiasahlin.com/spinkit)
- MUI transitions — Collapse, Fade, Grow, Slide, Zoom (docs page)

## Classification against TraceLoop's 32 styles

Motion-pattern classification, not name matching. ✓ = already covered
by an existing style (possibly under a different name); ✗ = genuine gap.

### Attention seekers (animate.css)
- pulse ✓ (PulseLoader), shake/headShake/shakeX/shakeY ✓ (ShakeLoader —
  horizontal wobble; vertical is configuration, not a new style)
- rubberBand, wobble, jello, swing, tada, hinge, flash, heartBeat ✗ —
  rotation/skew/opacity/scale-beat variants of "attention". Per the
  no-duplicates rule these are NOT new styles; wobble-family could be a
  ShakeLoader axis if a concrete use case asks.

### Entrances/exits (animate.css, MUI transitions)
- fadeIn/fadeOut ✓ (route/page opacity phases)
- slideIn/Out ✓ (PageLoader slide, RouteLoader slide, DrawerLoader)
- zoomIn/Out ✓ (ZoomLoader, Grow ≈ SpeedDialLoader stagger)
- collapse/expand ✓ (AccordionLoader)
- bounceIn/Out, flipIn/Out, rotateIn/Out, rollIn/Out, backIn/Out,
  lightSpeed, hinge, jackInTheBox ✗ — 3D/rotation entrance family.
  SwapLoader flips panels (rotateY trade) but there is no flip-in-place
  entrance. Candidate: a FlipLoader (3D card flip reveal) if a use case
  asks. ROADMAP item.

### Hover micro-interactions (hover.css)
- grow/shrink/pulse/float/buzz/wobble families — CSS one-liners on
  hover states, no path motion; poor fit for TraceLoop's identity. The
  useful few (underline-from-left, sweep-to-*) are covered by
  HighlightLoader / ButtonLoader trace. Not recommended.

### Spinners (SpinKit)
- rotating plane ≈ OrbitLoader; chasing dots ✓ ChaseLoader; circle ✓
  OrbitLoader ring; bouncing ball ✓ DotLoader; double-bounce/pulse ✓
  PulseLoader; fading-circle ✓ RippleLoader/Radar
- wave (5 scaling bars) — a bar-variant of TypingLoader; configuration
  axis, not a new style (could add `bars` option if asked)
- cube-grid, folding-cube, wandering-cube ✗ — geometric block loaders;
  fit is weak (not path-driven). ROADMAP item at best.

## Genuine gaps worth building (chosen)

1. **Skeleton shimmer** — THE missing loading pattern: gray placeholder
   blocks with a sweeping highlight band. Ambient/looping. Highest
   real-world value; nothing in the 32 covers it.
   → `SkeletonLoader` (this session)
2. **Typewriter text reveal** — sequential letter reveal with a caret;
   distinct from ShuffleLoader (scramble) — reveal-in-order vs
   settle-from-noise. → ROADMAP next
3. **Like/heart burst** — a heart path pops and a ring radiates on
   like; path-drawn, one-shot feedback. → ROADMAP next

## Not copied, deliberately

Every implementation is original: TraceLoop's ES5 IIFE architecture,
create()/wrap() API, reduced-motion handling and DESIGN.md tokens.
Scraped material was used only as an inventory of what the ecosystem
offers, never as source code.
