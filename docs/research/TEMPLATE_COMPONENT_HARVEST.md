# Template component harvest

What we took from six open-source creative sites: their **techniques**, cited to
the file that implements them, and what TraceLoop did with each. Nothing here
was copied — TraceLoop is vanilla ES5 with no runtime dependencies, so a React
hook or a GLSL shader is a description of a behaviour, not a component we can
import. See `TEMPLATE_EXTRACTION_TRACKER.md` for the status of each entry.

## Repositories

Shallow clones under `.tmp/template-research/` (gitignored, never shipped).
Licences read from each repository's own file, not from GitHub's badge.

| Repository | Stars | Licence | File | Read |
|---|---|---|---|---|
| `magicuidesign/magicui` | — | MIT | `LICENSE.md` | registry of 80+ effects, the richest source |
| `ibelick/motion-primitives` | — | MIT | `LICENCE.md` | the same ideas with simpler, more portable internals |
| `ladunjexa/reactjs18-3d-portfolio` | 792 | MIT | `LICENSE` | Three.js hero, section reveals |
| `sanidhyy/3d-portfolio` | 301 | MIT | `LICENSE.md` | star field, earth, scroll-linked camera |
| `codebucks27/Next.js-Creative-Portfolio-Website` | 401 | MIT | `LICENSE.md` | Framer Motion marquee, sticky masthead |
| `red1-for-hek/portfolio-website` | 202 | MIT | `LICENSE` | GSAP split text, character key light |

**Reference only, not retrieved:** `fireship-io/threejs-scroll-animation-demo`
(1683★), `adrianhajdin/threejs-portfolio` (1039★), `adrianhajdin/3d-portfolio`
(659★), `0xFloyd/Portfolio_2020` (618★), `mohitvirli/mohitvirli.github.io`
(406★). None declares a licence, so no code and no technique detail was taken
from them beyond the general observation that they scroll a camera through a
scene — which TraceLoop already does in `playground/js/pg-hero-3d.js`.

## A. Animations

| Technique | Source file | How it works | TraceLoop |
|---|---|---|---|
| Velocity marquee | `magicui/…/scroll-based-velocity.tsx` | one motion value accumulates `baseVelocity + velocityFactor`; the factor is the smoothed scroll velocity clamped to ±5; the track wraps modulo its own width and re-measures with a `ResizeObserver` to decide how many copies are needed | **taken** → `ScrollVelocityLoader` |
| Scroll-linked text illumination | `magicui/…/text-reveal.tsx` | each word is a span; `useTransform` over the scroll range maps progress to per-word opacity so the sentence lights up as it passes the viewport centre | **taken** → `TextIlluminateLoader` |
| Per-word diagonal reveal | `magicui/…/dia-text-reveal.tsx` | words are split, then each enters on a per-word `x/y` offset from a diamond origin with a stagger | rejected — `letterstagger` + `TextIlluminateLoader` cover the ground |
| Split text with blur | `motion-primitives/…/text-effect.tsx` | split into words or chars, stagger `y` + `blur(8px→0)` | rejected — `letterstagger` already ships this |
| Text roll on hover | `motion-primitives/…/text-roll.tsx` | two stacked copies of each glyph, `translateY` swap | rejected — `textrotate`/`charflip` |
| Text scramble | `motion-primitives/…/text-scramble.tsx` | glyphs cycle from a charset, settle left to right | rejected — `shuffle` |
| Text shimmer wave | `motion-primitives/…/text-shimmer-wave.tsx` | background-clip text with a travelling gradient band | rejected — `shimmer` + `highlight` |
| GSAP split text + stagger | `red1-for-hek/…/utils/splitText.ts` | manual word/char splitting into spans with index attributes | rejected as code (GSAP), technique is `letterstagger` |
| Intro mask reveal | `red1-for-hek/…/utils/initialFX.ts` | clip-path wipe over the masthead on load | rejected — `reveal`, `pathwipe` |
| Scroll-triggered section reveal | `ladunjexa/…/components/sections/*.tsx` | `useInView` + y-offset, per-section | rejected — `reveal`, `scrolprogress` |
| Number ticker | `magicui/…/number-ticker.tsx` | digit columns translate per place value | rejected — `countup` already rolls digits |

## B. Components

| Technique | Source file | How it works | TraceLoop |
|---|---|---|---|
| Magnifier lens | `magicui/…/lens.tsx` | a circular clip over a background image whose `background-position` is offset by the pointer, plus a ring | **deferred** — good fit for `media`, needs an image surface in the demo |
| Confetti burst | `magicui/…/confetti.tsx` | a canvas particle burst from the pointer, gravity + drag | **deferred** — monochrome-safe but needs a celebration contract first |
| Animated list | `magicui/…/animated-list.tsx` | items enter/exit with height + opacity, siblings shift | **deferred** — `sortable` covers reordering, not add/remove |
| Morphing dialog | `motion-primitives/…/morphing-dialog.tsx` | the trigger's rect becomes the dialog's start rect (FLIP) | rejected — `sharedtooltip` and `zoom` do this |
| Morphing popover | `motion-primitives/…/morphing-popover.tsx` | same FLIP from a button to a panel | rejected — `popover` + `zoom` |
| Dock | `magicui/…/dock.tsx`, `motion-primitives/…/dock.tsx` | distance from the pointer scales each item | rejected — `dock` |
| Magnetic | `motion-primitives/…/magnetic.tsx` | pointer offset × strength, spring return | rejected — `magnetic` |
| Toolbar expandable | `motion-primitives/…/toolbar-expandable.tsx` | width animates between two measured states | rejected — `menubar`, `fab` |
| Image comparison | `motion-primitives/…/image-comparison.tsx` | a draggable divider reveals two layers | rejected — `compare` |
| Spotlight / glow follow | `motion-primitives/…/spotlight.tsx`, `…/glow-effect.tsx` | a radial gradient positioned by the pointer | rejected — `glowfollow`, `cursorcard` |
| Magic card | `magicui/…/magic-card.tsx` | pointer-tracked gradient border with a mask | rejected — `cornerbrackets`, `glowfollow` |
| Custom pointer | `magicui/…/pointer.tsx`, `…/smooth-cursor.tsx` | an element eased toward the pointer | rejected — `cursortrail`, `cursorcard` |
| Progressive blur | `magicui/…/progressive-blur.tsx`, `motion-primitives/…/progressive-blur.tsx` | stacked masked `blur()` layers at an edge | **taken** → `ProgressiveBlurLoader` |

## C. Visual effects

| Technique | Source file | How it works | TraceLoop |
|---|---|---|---|
| Ordered dither field | `magicui/…/dither.tsx` | a procedural light field is sampled per cell and compared against a 2×2/4×4/8×8 Bayer matrix; the result is 1-bit dots. Ships as GLSL over WebGL | **taken, re-implemented on canvas 2D** → `DitherFieldLoader` |
| Noise texture / grain | `magicui/…/noise-texture.tsx` | an SVG feTurbulence overlay at low opacity | **deferred** — our CSS already carries a card texture; a style would need a real grain contract |
| Dot / grid patterns | `magicui/…/dot-pattern.tsx`, `…/interactive-grid-pattern.tsx`, `…/flickering-grid.tsx` | repeating background plus a pointer-lit mask | rejected — `gridplane`, `wavegrid` |
| Light rays / aurora | `magicui/…/light-rays.tsx`, `…/aurora-text.tsx` | radial beams from a point | rejected — `rays`, `aurora` |
| Beams / border trail | `magicui/…/border-beam.tsx`, `motion-primitives/…/border-trail.tsx` | a conic gradient travelling along a border via offset-path | rejected — `beams`, `cornerbrackets` |
| Shine sweep | `magicui/…/shine-border.tsx`, `…/shiny-button.tsx` | a rotated white band crossing a surface | rejected — `shimmer`, `ripplebutton` |
| Pixelated image | `magicui/…/pixel-image.tsx` | the image is drawn in tiles that resolve | rejected — `pixeldissolve` |

## D. 3D & canvas

| Technique | Source file | How it works | TraceLoop |
|---|---|---|---|
| Rotating particle field | `magicui/…/floating-3d-particles.tsx` | points on a sphere, rotated by time, projected with a perspective divide, radius and alpha by depth | **taken, independently written** → `ParticleFieldLoader` (the projection and the depth shading were already proven in `pg-hero-3d.js`; this makes them a reusable style) |
| Star field | `sanidhyy/…/components/canvas/stars.tsx` | R3F points with a generated buffer | rejected — `beams`, `ParticleFieldLoader` |
| Earth / globe | `sanidhyy/…/components/canvas/earth.tsx`, `magicui/…/globe.tsx` | textured sphere or lat/long dot shell | **deferred** — a dot-shell globe is a real gap, but needs a world outline asset |
| 3D key light | `red1-for-hek/…/Character/utils/lighting.ts` | three-point rig with a rim light | rejected as code (three.js); the rim-light idea is in the hero's depth shading |
| Camera on scroll | `fireship-io/threejs-scroll-animation-demo` (reference only) | camera z lerped to scroll | rejected — already in `pg-hero-3d.js` |

## What was actually built

Four styles, each a sibling module in our own architecture with
`create()`/`wrap()`/`destroy()`/`isRunning()`, reduced motion read once, and a
monochrome palette read from `src/palette.js`:

1. **`ScrollVelocityLoader`** (`src/styles/scrollvelocity-loader.js`) — a marquee
   whose speed is coupled to scroll velocity, direction-aware, self-measuring.
2. **`DitherFieldLoader`** (`src/styles/dither-loader.js`) — an ordered-dither
   light field on canvas 2D. Monochrome by construction: a cell is either the
   ink dot or the ground.
3. **`TextIlluminateLoader`** (`src/styles/textilluminate-loader.js`) — a
   sentence whose words light up as it crosses the viewport.
4. **`ParticleFieldLoader`** (`src/styles/particlefield-loader.js`) — a rotating
   point cloud with depth shading and pointer parallax.

`ProgressiveBlurLoader` was chosen in the table above and then dropped: a stack
of masked blurs is a surface treatment, and `--pg-*` already carries the two
edge fades it would have duplicated.
