# Playground Motion & Dogfooding Audit

Survey of the playground's own chrome (not the demo cards — those already run
real library code) for missing micro-interactions and page-transition
moments, and for places the playground hand-rolls behavior the library
already ships as a style. Scope: `playground/js/*.js`, `playground/css/*.css`.
Generated 2026-12-02 from a direct code survey (not a subagent pass).

## What already has motion (don't touch)

- **Hero**: cube-lattice 3D background (`pg-bg.js`), the self-drawing SVG
  rule under the headline, hero copy/install-pill rise-in — all one-shot,
  reduced-motion-safe.
- **Card reveal on scroll**: `.pg-cards.pg-reveal .pg-card` fades/rises via
  IntersectionObserver (`pg-mark.js`) — correct, don't duplicate with a
  second system.
- **Tab underline**: `pg-tabs.js` already *animates* (a measured sliding
  underline) — see the dogfooding gap below for why this is still a finding.
- **Filter results**: `pg-filter.js` line 52 already calls `.animate(...)`
  for a stagger.
- Two live library instances already run in the playground's own UI:
  `OrbitLoader.wrap` ×2, `DotLoader.wrap` ×2 (hero install panel + a demo
  elsewhere) — everything else in the chrome is hand-rolled.

## Gap 1 — Dogfooding: the tab strip reinvents TabLoader

`playground/js/pg-tabs.js` (158 lines) hand-builds a measured sliding
underline with its own rAF-free resize/keyboard logic. The library already
ships exactly this as `TabLoader` (`src/styles/tab-loader.js`) — "a tab
underline that crawls to the tab you clicked." The playground's own tab
strip (Code/Tune on every card, the header's section tabs) is running
custom code instead of the product. This is the single clearest
"the shop doesn't sell what it makes" gap in the whole site.

**Fix direction**: either swap `pg-tabs.js` to call `TabLoader.wrap()`
under the hood (if its API covers roving tabindex + ResizeObserver), or if
it genuinely can't (TabLoader may not support per-card dynamic re-registration),
document *why* in `pg-tabs.js`'s header comment so the divergence reads as
a deliberate decision, not an oversight.

## Gap 2 — Sidebar group collapse/expand is instant (no motion at all)

`playground/js/pg-groups.js` lines 116-121: `list.hidden = !open` — a
binary show/hide with zero transition. This is exactly what `AccordionLoader`
(`src/styles/accordion-loader.js`, group: cards) exists for — "a section
whose left edge draws as it expands." Right now every other accordion-shaped
UI in the demo catalog animates except the playground's own sidebar groups.

**Fix direction**: wire `AccordionLoader.wrap()` (or a lighter height/opacity
WAAPI transition matching its easing/duration tokens if the full style is
too heavy for a sidebar nav) onto the group toggle in `pg-groups.js`.

## Gap 3 — Copy-to-clipboard feedback is an instant icon swap

`playground/js/pg-snippet.js` lines 159-165 (`copy()`): `btn.innerHTML =
PG.ICON_CHECK` is a hard cut, no cross-fade — the same moment `IconSwapLoader`
(`src/styles/iconswap-loader.js`, group: buttons) was built for ("a play/pause
icon inside a button... both faces stay mounted to avoid reflow"). Every
copy button on every card (and the new hero install button) does this cut
dozens of times a session.

**Fix direction**: route the icon swap in `PG.copy()` through
`IconSwapLoader.wrap()`/`.swap()` instead of a raw `innerHTML` assignment.

## Gap 4 — Filter empty/results state has no transition

`playground/js/pg-filter.js`: `empty.hidden = !show` (line 306),
`results.hidden = !raw` (line 321), `clearBtn.hidden` toggles (lines 409,
496) — all instant. A short fade (120-180ms, per the project's own motion
budget for `state`-class changes) would read as responsive rather than
flickery, without needing a dedicated loader style — this one's a plain
CSS-transition fix, not a dogfooding opportunity.

## Gap 5 — No toast/banner anywhere in the chrome

The site has a working `ToastLoader` and `BannerLoader` in the catalog, but
the playground itself never surfaces one — not for "copied", not for a
filter error, not for anything. The copy-success state is currently
communicated only by the button's own icon+color change (fine on its own),
but a first-run or rare-path confirmation (e.g. "no results match those
filters") currently has no toast/banner path at all, just the inline empty
state in Gap 4.

**Fix direction**: this is optional/lower priority — don't invent a need
for a toast where the inline empty state already communicates the same
thing adequately. Only add one if a genuinely toast-shaped event surfaces
(e.g. a future "link copied" for direct-card links).

## Explicitly NOT a gap

`pg-nav.js`'s header comment states the mobile nav drawer deliberately has
"No backdrop drawer — the nav is chrome, not [a demoable component]" — this
is a documented decision, not an oversight. Do not wire `DrawerLoader` onto
it without separately confirming the project wants that changed; flag it as
a question in the implementation pass, don't silently add it.

There is no multi-page routing in the playground (`pg-dest.js` is scrollspy
over one page, not route swaps), so "page transition" in the traditional
SPA sense does not apply here — the four "destinations" are anchor jumps
within one document, not page loads. `RouteLoader`/`PageLoader` have no
natural home in this site's own chrome; they stay demo-only. Do not force
one in just to use the style.
