# Component Audit — 2026-11

Produced by running the registered protocol (`docs/rules/CODEBASE-AUDIT.md`)
against the source, with every number taken from a command rather than a
memory. Raw facts: `node scripts/component-audit.js` (`scripts/component-audit.js`,
read-only). Verification set: `npm test` (8 gates), the browser harnesses
(`groups`, `discovery`, `mobile-groups`, `tune-interaction`, `click-target`,
`theme`, `polish-audit`) and `mcp/npm test`.

## A. Executive summary

| measure | value |
|---|---|
| styles (components/animations/blocks schemes) | **137** |
| demo cards | **264** |
| functional groups (taxonomy) | **13** |
| block categories | **56** |
| dedicated CSS parts | **130** |
| stylesheets with a colour of their own | **0** (palette centralised) |
| styles with a doc header, `create()` and `wrap()` | **137 / 137** |
| styles with `destroy()` and `isRunning()` | **137 / 137** |
| styles honouring reduced motion (JS or CSS) | **137 / 137** |
| styles typed and wrapped for React | **137 / 137** |
| styles with a dedicated test page | **52 / 137** (38 %) |
| styles over the 400-line ceiling | **2** (`stepper`, `pathwipe`, both 401) |
| documented options (count of `(default …)` entries) | **824** |

Maturity: the **catalogue is feature-complete against its own roadmap** and every
gate is green; the weakest axis is *per-style test coverage*, not missing
components.

## B. Architecture

Vanilla ES5 IIFE styles on `window`, one file per style, `create()` for elements
that render themselves and `wrap()` for containers; a single generated
stylesheet (`dist/traceloop.css`, 130 parts, tokens first); an ESM entry
(`src/traceloop.js`) and a thin React adapter (`react/index.js`, one component
per style); MCP server in `mcp/` with its own `package.json`; **no runtime
dependencies**. Colours resolve from `src/css/base.css` (46 roles), mirrored to
`src/palette.js` by `scripts/gen-palette.js` and proven identical by
`scripts/check-palette.js`.

## C. Inventory by group (measured)

| group | styles | cards | dedicated tests |
|---|---|---|---|
| Text & Typography | 12 | 15 | 3 |
| Buttons & Actions | 11 | 20 | 3 |
| Inputs & Fields | 12 | 27 | 3 |
| Selection & Controls | 10 | 10 | 7 |
| Navigation | 10 | 12 | 2 |
| Feedback & Status | 14 | 43 | 3 |
| Overlays | 10 | 13 | 3 |
| Cards & Containers | 16 | 19 | 6 |
| Media & Galleries | 12 | 13 | 5 |
| Data & Lists | 8 | 8 | 3 |
| Loaders | 10 | 38 | 9 |
| Transitions | 7 | 11 | 5 |
| Backgrounds & Effects | 5 | 5 | 0 |

Motion budget, declared per card: `micro` 63, `state` 76, `functional` 38,
`showcase` 55, `static` 32. Looping-circular styles stay inside the 10 %
Components+Blocks ceiling enforced by `docs/design/MOTION_AND_COMPONENT_QUALITY_RULES.md`.

## D. Category coverage

Every group has at least three styles (the gate's floor), every style has at
least one demo card, and every group is reachable from the sidebar. Coverage is
even except for **Backgrounds & Effects**, the only group whose styles have no
dedicated test page (they are decoration by contract: `aria-hidden`,
`pointer-events: none`, CSS-only).

## E. Quality issues found

| severity | finding | reference |
|---|---|---|
| High | one rule covered two different things: a demo stage that is *the animation* and a demo stage that *contains a component*, so a component's empty backdrop started it too | `playground/js/pg-interact.js` — **fixed**: an animation's whole box replays it (pointer anywhere, Enter/Space when focused, announced as a button), while a component's press binds its resolved control and its backdrop is inert (`tests/click-target-test.html`, 14/14) |
| Medium | `stepper` and `pathwipe` loaders are 401 lines, one past the ceiling rule | `src/styles/stepper-loader.js`, `src/styles/pathwipe-loader.js` |
| Medium | 85 of 137 styles have no dedicated test page; coverage is concentrated in loaders and controls | `tests/` |
| Low | the OTP cell showed focus only through a JS-added class, invisible to a keyboard user's own ring | `src/css/otp.css` — **fixed**: `:focus-within` draws it |
| Low | nine `--tl-*` roles were read by components but only defined as their own fallbacks | `src/css/base.css` — **fixed**: all defined, gate extended |

No broken style, no missing `destroy()`, no style without reduced-motion
handling, no off-palette colour left in the library.

Component demos were still painted in the retired orange accent while the
library's own CSS had moved to paper. 42 demo accents and one wash now follow
the accent; scenes keep their warmth (that orange is the picture) and the
Terracotta swatch keeps its named colour, because there it is the subject.

## F. Missing components

Nothing from the roadmap is missing. What is missing is **finish**, in one
place:

- a test page for the 85 styles that have none (priority: the 16 in Cards &
  Containers and 12 in Media & Galleries, which have none outside six);
- the two over-ceiling loaders split by responsibility.

## G. Priorities

1. **Essential** — test pages for untested interactive styles (controls,
   overlays); they are the ones a consumer can break with a click.
2. **Important** — split `stepper`/`pathwipe`; the ceiling exists because 400
   lines is where a file stops being reviewable.
3. **Advanced** — scene test pages (static assertions only: `aria-hidden`,
   no pointer events, no layout shift).
4. **Specialized** — none identified.

## H. Recommended order

Tests for interactive styles → the two file splits → scene assertions. Tests
first because a refactor without them is a guess; the splits second because they
are contained; scenes last because their contract is already enforced by CSS.

## I. Progress tracker

Use §C as the checklist: group, styles, cards and test count per row. A group is
"done" when every style in it has a test page and every card passes the craft
audit; today that is Loaders and Selection & Controls.

## J. Recommended next category

**None.** The next work is not a category — it is the test gap in §F, starting
with the overlay styles (`modal`, `drawer`, `contextmenu`, `command`,
`coachmark`, `cookiebar`), because they manage focus, Escape handling and
teardown, which is exactly where a regression is expensive and invisible.

## K. Limitations

- Harnesses render **119 of 264 cards**; below-the-fold cards are exercised by
  `npm test`'s static checks, not by a live browser pass.
- The 375 px layout check runs in a same-origin iframe, not a real mobile
  viewport.
- `pages` such as `scene` artwork were verified for contract compliance (no
  pointer events, `aria-hidden`) but not visually, one by one.
- Reduced motion is proven *declared* everywhere (source grep plus CSS media
  query), not observed frame by frame in a browser.
