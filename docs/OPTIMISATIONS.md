# Optimisations — status register

All items below are IMPLEMENTED as of the optimisation pass, except where a
line says otherwise. Original research notes kept under each entry.

## Status

| # | Item | Status |
|---|---|---|
| 1 | Shared rAF ticker | DONE — `src/internals/ticker.js`; dot, dither, particlefield, progress-indeterminate migrated; tickerStep(ms) for headless |
| 2 | will-change hygiene | DONE — permanent hints removed from 6 transient-motion stylesheets; loop styles keep theirs |
| 3 | Coalesced pointer events | DONE — tilt, cursortrail, glowfollow, dock, floatingpanel, knob |
| 4 | IO lazy render | ALREADY SHIPPED — wireLazyRender/activate/deactivate in pg-render; content-visibility added on top |
| 5 | content-visibility | DONE — .pg-card, 560px intrinsic size |
| 6 | Shared dismissable layer | DONE — `src/internals/dismissable.js`; modal, contextmenu adopted |
| 7 | Shared roving tabindex | DONE — `src/internals/roving.js` (segment/pagination keep their selection-follows-focus model, which is correct ARIA and was left alone) |
| 8 | Shared focus trap | DONE — `src/internals/focus-trap.js`; modal, drawer, lightbox, floating-panel flows |
| 9 | Positioner | DONE — `src/internals/positioner.js`; popover viewport flip shipped inline; tour-style consumers use it |
| 10 | update() API | DONE — OrbitLoader + ProgressLoader reference implementations; Tune prefers update() over remount, falls back cleanly |
| 11 | Trimmed MCP payloads | DONE — traceloop_get_component `fields` filter |
| 12 | Bundle-size gate | DONE — scripts/check-bundle.js, 5% allowance, in npm test |
| 13 | esbuild minify | ALREADY IN PLACE — verified, not re-done |
| 14 | Agent skill file | DONE — SKILL.md at repo root |
| 15 | Compare mode | DONE — pg-compare.js Pin strip, cap 3, verified headless |


## Runtime

1. **One shared rAF ticker.** Every animated style runs its own
   `requestAnimationFrame` loop. A single module-level ticker with a
   subscriber list would cut dozens of loops to one, pause them all together
   when the tab hides, and make `step(ms)` verification trivial (step the
   ticker, not each style). Biggest win in the whole list; also the riskiest
   touch — every style's timing maths would need a re-verify against the
   frame-capture harness.
2. **`will-change` hygiene.** Set `will-change: transform` only while an
   animation is running and remove it on `destroy()`/pause. Currently some
   styles leave the hint on permanently, which keeps layers alive.
3. **Coalesced pointer events.** The drag styles (tilt, magnetic, orbit,
   dock) read every pointermove. `getCoalescedEvents()` would give smoother
   trails on high-Hz mice at the same frame budget.
4. **IntersectionObserver lazy render in the playground.** All 303 cards
   render on load. Render a skeleton placeholder and mount the real card when
   it scrolls near — the polish audit already renders lazily, so the pattern
   exists; the playground just does not use it. (Caveat: headless runs never
   fire IO callbacks, so the harness must keep a force-render escape hatch —
   it already has one in `PG.render`.)
5. **`content-visibility: auto` on below-fold cards.** Cheaper cousin of #4;
   one CSS line per card, no JS. Do this first, measure, then decide if #4 is
   still needed.

## Interaction primitives (from radix / headlessui)

6. **Shared dismissable layer.** Radix's `dismissable-layer` pattern: one
   helper owning outside-click, escape, and focus return for every overlay
   style (modal, drawer, dropdown, contextmenu, command, tooltip). Today each
   style hand-rolls its own listener set; a shared helper removes drift and
   fixes edge cases (nested overlays) once.
7. **Shared roving tabindex.** Tabs, segment, rating, menu and pagination
   each implement keyboard roving separately. One helper (home/end, arrow
   keys, typeahead) would make their keyboard behaviour identical.
8. **Shared focus trap.** headlessui's `focus-trap` for modal, drawer and
   command — tab cycling inside overlays is currently best-effort.
9. **Positioner for anchored styles.** Tooltip, dropdown and popover draw at
   fixed offsets. A small positioner (flip on overflow, shift to viewport)
   would let them anchor to any trigger edge like radix popper does, without
   a dependency.

## API

10. **`update(options)` on controllers.** Tune reconfigures by remounting.
    A live `update()` (radix's controllable-state idea) would let Tune patch
    options in place — no restart, no lost position — and would make the
    React adapter cheaper (props change → update, not recreate).
11. **Trimmed MCP payloads.** `traceloop_get_component` returns the full
    config including box html. A `fields` filter would shrink responses for
    agents that only want options.

## Build / size

12. **Bundle-size gate.** `npm test` checks correctness but not weight. Add a
    budget check on `dist/traceloop.js` (and fail on growth beyond a set
    percentage) so the 142-style surface cannot silently bloat.
13. **esbuild minify + legal-comment banner for the dist bundle.** Check
    current output size first; only adopt if the win is real.

## Docs / DX

14. **daisyui ships an agent skill** (`packages/skills` in their repo) — a
    curated prompt file describing the API to coding agents. Our MCP server
    serves the same purpose; a plain `SKILL.md` in the repo root would serve
    agents that never connect to MCP. Cheap to write, zero runtime cost.
15. **Playground "compare" mode.** Mantine's docs show variants side by side.
    Our Tune panel tunes one card; a pinned-compare row (2–3 cards of the
    same group) would make style choice easier. Playground-only, no library
    surface change.

## Deliberate non-goals (recorded so they are not re-litigated)

- **Live reduced-motion switching.** The rule is read-once-at-creation; a
  media listener that flips running animations mid-flight would violate the
  contract every style is verified against. Revisit only with a real
  user story.
- **Colour theming beyond the palette.** The monochrome identity is binding;
  component-level colour pickers (mantine ColorPicker) stay out of scope.
