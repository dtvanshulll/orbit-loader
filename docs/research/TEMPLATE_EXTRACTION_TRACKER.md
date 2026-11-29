# Template extraction tracker

Status of everything harvested from the six MIT-licensed repositories
(`mergers` of technique only — no source was copied; see
`TEMPLATE_COMPONENT_HARVEST.md` for the file-level citations).

Statuses: DISCOVERED → INSPECTED → APPROVED / REJECTED → IMPLEMENTED → TESTED.

| Component/Technique | Source | Licence | Status | Integration location | Test status |
|---|---|---|---|---|---|
| Velocity marquee | magicui `scroll-based-velocity.tsx` | MIT | TESTED | `src/styles/scrollvelocity-loader.js`, group `loaders` | `npm test` + `tests/harvest-verify.html` |
| Ordered dither field | magicui `dither.tsx` | MIT | TESTED | `src/styles/dither-loader.js`, group `scenes` | `npm test` + `tests/harvest-verify.html` |
| Scroll text illumination | magicui `text-reveal.tsx` | MIT | TESTED | `src/styles/textilluminate-loader.js`, group `text` | `npm test` + `tests/harvest-verify.html` |
| Rotating particle field | magicui `floating-3d-particles.tsx` | MIT | TESTED | `src/styles/particlefield-loader.js`, group `scenes` | `npm test` + `tests/harvest-verify.html` |
| Progressive blur | magicui + motion-primitives | MIT | REJECTED after approval | — | duplicates the edge fades in `playground/css/base.css` |
| Per-word diagonal reveal | magicui `dia-text-reveal.tsx` | MIT | REJECTED | — | `letterstagger` covers it |
| Split text with blur | motion-primitives `text-effect.tsx` | MIT | REJECTED | — | `letterstagger` |
| Text roll | motion-primitives `text-roll.tsx` | MIT | REJECTED | — | `textrotate`, `charflip` |
| Text scramble | motion-primitives `text-scramble.tsx` | MIT | REJECTED | — | `shuffle` |
| Text shimmer wave | motion-primitives `text-shimmer-wave.tsx` | MIT | REJECTED | — | `shimmer`, `highlight` |
| Number ticker | magicui `number-ticker.tsx` | MIT | REJECTED | — | `countup` |
| Morphing dialog / popover | motion-primitives | MIT | REJECTED | — | `sharedtooltip`, `zoom`, `popover` |
| Dock | magicui + motion-primitives | MIT | REJECTED | — | `dock` |
| Magnetic | motion-primitives `magnetic.tsx` | MIT | REJECTED | — | `magnetic` |
| Image comparison | motion-primitives | MIT | REJECTED | — | `compare` |
| Spotlight / glow follow | motion-primitives | MIT | REJECTED | — | `glowfollow`, `cursorcard` |
| Magic card | magicui `magic-card.tsx` | MIT | REJECTED | — | `cornerbrackets` |
| Custom cursor | magicui `pointer.tsx`, `smooth-cursor.tsx` | MIT | REJECTED | — | `cursortrail` |
| Progressive blur | motion-primitives | MIT | REJECTED | — | see above |
| Dot / grid patterns | magicui ×3 | MIT | REJECTED | — | `gridplane`, `wavegrid` |
| Light rays / aurora | magicui | MIT | REJECTED | — | `rays`, `aurora` |
| Beams / border trail | magicui + motion-primitives | MIT | REJECTED | — | `beams`, `cornerbrackets` |
| Shine sweep | magicui `shine-border.tsx` | MIT | REJECTED | — | `shimmer`, `ripplebutton` |
| Pixelated image | magicui `pixel-image.tsx` | MIT | REJECTED | — | `pixeldissolve` |
| Star field | sanidhyy `canvas/stars.tsx` | MIT | REJECTED | — | `particlefield` covers a point cloud |
| 3D key light | red1-for-hek `utils/lighting.ts` | MIT | REJECTED (code) | — | three.js rig; the rim idea is in the hero's depth shading |
| Camera on scroll | fireship demo | none | REJECTED (reference only) | — | already in `playground/js/pg-hero-3d.js` |
| GSAP split text | red1-for-hek `utils/splitText.ts` | MIT | REJECTED (code) | — | `letterstagger` |
| Intro mask reveal | red1-for-hek `utils/initialFX.ts` | MIT | REJECTED | — | `reveal`, `pathwipe` |
| Section reveal | ladunjexa sections | MIT | REJECTED | — | `reveal` |
| Magnifier lens | magicui `lens.tsx` | MIT | DISCOVERED (deferred) | candidate for `media` | — |
| Confetti burst | magicui `confetti.tsx` | MIT | DISCOVERED (deferred) | candidate for `feedback` | needs a celebration contract |
| Animated list | magicui `animated-list.tsx` | MIT | DISCOVERED (deferred) | candidate for `data` | `sortable` covers reorder only |
| Dot-shell globe | magicui `globe.tsx` | MIT | DISCOVERED (deferred) | candidate for `scenes` | needs a world outline asset |
| Noise texture / grain | magicui `noise-texture.tsx` | MIT | DISCOVERED (deferred) | candidate for `scenes` | needs a grain contract |

## Licence handling

All six repositories are MIT and their `LICENSE*` file was read directly. No
file, no excerpt and no asset was copied: each entry above describes a
*behaviour* that was then written from scratch in TraceLoop's own ES5 IIFE
architecture, with our option names, our reduced-motion handling and our
palette. That is why no copyright notice is carried in `src/` — there is no
reused expression to attribute. The repositories are clones under `.tmp/`
(gitignored) and are never part of the package or the build.

## Findings while verifying

Four defects surfaced only once these styles were rendered and measured, not
while they were read:

1. **Dither dots were drawn in the page's own ink.** `#141413` dots on a
   `#141413` card is a blank rectangle — the same class of bug as the shimmer's
   white band on a white card. The loader now reads the surface luminance and
   draws the *opposite* end of the ramp. Verified frames: 19,719 px visible on a
   dark card, 22,940 on paper.
2. **The particle field drew clipped arcs and read hollow.** Perspective was
   spreading near points past the box edge (scale 0.34 of the short side) and a
   surface-only sphere projects to a ring. The default is now a solid ball with
   a scale of 0.26; the radial coverage went from 16/16/13/5% (flat) to
   43/37/15/1% (a ball with a core).
3. **The particle ramp inverted on light surfaces** — the nearest points took
   the brightness that was meant to contrast with a dark ground and vanished
   into paper. The ramp now runs away from whichever ground it is on.
4. **`traceloop_list_styles` truncated silently** — 15 of 141 styles in a
   25,000-character reply, with nothing saying so. The reply now opens with a
   compact index of every style id (141) and states how many detail sections it
   left out; `mcp/scripts/smoke.ts` asserts the index holds the full library.
5. **The playground never loaded the new loader scripts.** Every other gate
   passed — loader file, css, entry, docs, taxonomy — and the catalogue still
   threw `Cannot read properties of undefined (reading 'create')` for each new
   card, because `playground/index.html` has its own `<script>` list and
   `render()` reaches the style through `window[GLOBALS[style]]`.
   `tests/playground-registry.js` now fails when a style in the GLOBALS table
   has no matching script tag, so a style cannot ship unloaded again.
