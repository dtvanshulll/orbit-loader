# AUTONOMOUS_WORK_LOG — TraceLoop overnight session

## Current phase
Phase E complete (Checkbox + Radio + Slider shipped). Final gates
re-run + final report.

## Phase E complete
- CheckboxLoader: 34/34 harness, playground-verified, docs updated.
- RadioLoader: 41/41 harness, playground-verified (ring draw, dot
  overshoot, arrows + roving tabindex), docs updated.
- SliderLoader: 43/43 harness, playground-verified (click/drag,
  fill crawl retarget, keys), docs updated.
- Found + fixed a real pre-existing bug: react/index.js never
  imported SwitchLoader — dist/react.js threw on load. Fixed and
  verified.
- MCP: parseLoaderDoc now understands `(required)` options; smoke +
  integration green; README gained an MCP section.
- npm pack --dry-run clean (81 files, no mcp/ leakage).

## Baseline (start of session)
- Branch `main`, 83 changed/untracked files (intentional, pre-existing
  user WIP shares files — never commit/push).
- npm test: SMOKE OK 162 animations / REGISTRY OK 57 categories, 29 styles.
- Build: esbuild, 4 bundles + CSS — green.
- Harnesses: all PASS (stepper 43/43, timeline 39/39, swap, banner 27/27,
  switch 33/33, tooltip 37/37, command 37/37, highlight 25/25, zoom
  24/24, speeddial 30/30, components, regression, dist).
- MCP work: none existing. MCP Builder skill found at
  ~/.agents/skills/synced/*/mcp-builder/ (SKILL.md + reference/ + scripts/).

## Decisions made
- MCP server lives in `mcp/` with its OWN package.json — the library's
  "no runtime dependencies" rule is untouched; the server is tooling.
- Library expansion targets genuinely missing form controls that fit the
  path-drawn identity: Checkbox (done), Radio (next).

## Tests run
- npm test green (163 configs, 30 styles after checkbox).
- mcp: npm run build, npm run smoke, scripts/integration.ts 8/8.
- tests/checkbox-test.html 34/34.

## Resume instructions
Read this file, check git status, run npm test, continue from
"Current phase". One component at a time through the quality gate.

## Phase C complete (MCP server)
- `mcp/` stdio server, 4 tools + resource + prompt; build (tsc) green.
- Fixed Windows `repoRoot()` bug (fileURLToPath) — catalog loads 162 cards,
  33 styles.
- Rewrote `parseLoaderDoc` to handle banner + options-table comment blocks
  with continuation lines; orbit parses 12 options, 1495-char description.
- Documented toast `variant`/`enter`/`ringSize` in the loader header (were
  undocumented).
- Catalog resource: slim index (name/style/category/destination), halving
  item count until under the limit — never truncates mid-JSON.
- Search: additive ranking with strong-hit requirement (>=40 on
  name/style/category/tag; note-only never qualifies).
- `npm run smoke` PASS; new `scripts/integration.ts` 8/8 PASS (dropdown
  findable, toggle/switch, register synonym -> auth, announcement ->
  banners, Checkout Steps docs, Login Form example, limit contract,
  short-query error contract).

## Phase B complete
Batch: Command Palette, Stepper, Input, Toast Countdown, Dropdown, Modal.
Findings fixed:
- dropdown-loader: aria-haspopup/expanded, listbox/option roles,
  aria-selected, ArrowUp/Down/Home/End row walking, Enter/Space select,
  Escape close, is-active row style.
- modal-loader: backdrop click dismisses the open dialog.
- toast demo: dead X button wired via data-dismiss convention
  (pg-interact-handlers toast handler).
- input.css: value span clips long text (ellipsis), never spills.
- stepper.css: focus-visible ring on the step circle.
Verified in browser; harnesses green (components PASS etc.).

## Session: full program continuation (user directive: mobile, MCP page,
## identity, research, caching, naming, audits)

### Identity correction — done
- AGENTS.md + CLAUDE.md: general-purpose UI library identity + new
  "Component discovery for AI agents" section (search-by-use-case rules).
- README intro/positioning, PRD vision, package.json description,
  playground hero/kicker/about/SEO meta/title — all de-loader-centric;
  loaders framed as one category.
- docs/ROADMAP.md rewritten truthfully (was titled "OrbitLoader",
  listed shipped styles as unbuilt, claimed skeletons were removed).

### MCP frontend page — done (playground/mcp.html + css/mcp.css + js/mcp-page.js)
- Full docs page: intro, capabilities, install steps, 4-client config
  tabs (Claude Desktop / Claude Code / free-pi / generic), the real
  4 tools + resource + prompt with verified descriptions, agent flow
  example, 5-item troubleshooting, security notes, compatibility.
- Interactions verified in browser: tabs switch + arrow-key roving,
  copy buttons, FAQ expand. Zero overflow at 320/360/375/390/430/768/
  1280 after two fixes (grid min-width, inline-code overflow-wrap).
- Linked from playground About actions + footer nav.

### Automated catalog audit — done (scripts/audit-catalog.js, in npm test)
- Cross-checks loader file+banner, css coverage (own or grouped file),
  build-css order, GLOBALS, traceloop.js import/export, README table,
  STYLES docs section, duplicate card names, scene categories, tags.
- Found + fixed: ShakeLoader had NO docs section (added to STYLES-UI).

### Duplicate consolidation — 3 removed (found by the audit)
- scenes-2 "Checkout Stepper" (orbit mock; real StepperLoader demo exists)
- scenes-7 "Command Palette" (search-mock; real CommandLoader demo exists;
  orphaned SEARCH icon + cmdRow helper removed too)
- scenes-13 "Update Banner" (duplicate of the components.js banner demo)
- SCENE_SECTIONS: removed the emptied "Command" category.
- Counts: 166 -> 163 cards, 57 -> 56 categories.

### Mobile audit + fixes (320/360/375/390/430/768/1280)
- FIXED: mobile homepage navigation was dead — body.pg-intro hid the
  sidebar entirely, so the hamburger opened nothing and dest tabs were
  hidden. Drawer now opens over the intro (dest.css).
- FIXED: search focus-breathe gave an 85px (then 41px) input on phones.
  While focused, the wordmark steps aside (:has selector) and the
  search takes the row — 183px usable at 375px; blur restores.
- IMPROVED: touch targets — .pg-action and tune inputs grow on
  (pointer: coarse) devices.
- Verified: no horizontal overflow at any tested width; blocks render
  108 cards at 375px with zero overflow; tablet 768 keeps the drawer
  closed; desktop unchanged.

### Obsolete-files audit — nothing to remove
- examples/ (index.html + ui-transitions.html): both live, both linked
  from README's Try-it section.
- Root PNGs + tests/react-test.b4.js: intentional gitignored local
  artifacts (documented in .gitignore; tabs-test.html consumes the
  .b4 bundle). Not clutter.
- All markdown-referenced paths verified to exist (link check clean).

### Caching & performance — done
- MCP catalog: was memoized per process (claim "never stale" was
  inaccurate); now invalidated by an mtime stamp over animations/ +
  src/styles/ — a resident server rebuilds after repo changes, 1-2
  stats per request. Smoke + integration re-run green.
- Caching story documented in docs/ARCHITECTURE.md (browser static
  assets, MCP memoization+invalidation, and what is deliberately NOT
  cached: per-card tune state, search results).
- Bundle sizes healthy: ~150 kB minified JS per target, 43 kB CSS.

### Research — done (docs/research/UI_INSPIRATION.md)
- Scrapled inventories: React Bits, Magic UI, Aceternity, motion.dev.
- Adopted: spring-adjacent overshoot easing (already in RadioLoader);
  state-trio lesson (empty/loading/error) as an audit item.
- New ideas logged with priorities: marquee (high), compare slider
  (high), typewriter (high, on roadmap), confetti/beams/dock (medium),
  cursor trails + particle backgrounds rejected as off-identity.

### Final gate status (all green)
- npm test: SMOKE OK 163 animations / AUDIT OK / REGISTRY OK 56 cats.
- Build: esbuild 4 bundles + 30-part CSS.
- Harnesses: all PASS (incl. components PASS, regression FIX VERIFY
  PASS after the interact fixes; full 31-harness sweep earlier today).
- MCP: build + smoke + integration 8/8.
- Browser: MCP page verified (tabs/copy/FAQ, 7 widths, screenshots);
  playground swept (163 cards, no console errors); interactions sampled.

## Resume instructions
Read this file top to bottom. Baseline: 163 cards / 56 categories /
33 styles in-registry, 38 style files. Nothing committed — preserve
the uncommitted tree. Next valuable tasks (in docs/ROADMAP.md):
1. TypewriterLoader (high, gap #2 in COMPONENT-GAPS.md).
2. Marquee style or block (research log, high).
3. Compare-slider component (research log, high).
Then re-run: npm test, npm run build (rebuild dist!), all harnesses,
mcp smoke+integration. Dev server: npx http-server -p 8123 -s -c-1
(kill stale PIDs holding 8123 first — taskkill //F //PID <pid>).

### Scrapling MCP tool availability limitation
- `free-pi-cli mcp list` shows ScraplingServer connected with 17 tools,
  but tool_search finds no matching tools in this session — the MCP
  tools aren't surfaced to the agent directly (likely needs a session
  restart or /mcp reconnect to pick them up).
- Workaround: use Scrapling's Python API directly (verified working:
  `from scrapling.fetchers import Fetcher; Fetcher.get(url)` returns
  a Response with .html_content, .css() etc.).
- For JS-heavy sites, use StealthyFetcher.fetch(url, headless=True,
  network_idle=True) — verified working after `patchright install
  chromium` completed the browser download.

## Phase E continued — TypewriterLoader shipped
- Gap #2 from docs/COMPONENT-GAPS.md implemented end to end
  (source + css + all registrations + playground card + interact
  handler + harness 27/27 + docs). Counts now 164 cards / 38 style
  files / 34 in-registry styles.
- Playground cache-busting added (`?v=` stamps + no-cache meta) after
  repeated stale-cache confusion.
- All gates green: npm test (SMOKE/AUDIT/REGISTRY), build, harnesses
  (typewriter 27/27, components PASS, regression PASS, swap PASS,
  dist OK), MCP smoke + integration.

## Next actions (resume here)
1. Marquee/ticker style or block (roadmap: high).
2. Compare-slider component (image before/after, drag — roadmap: high).
3. Like/heart burst feedback style (roadmap: medium).

## Session — Marqueе / Compare / Like (3 new styles, all gates green)

Shipped three styles end to end (source + css + every registration +
card + handler + harness + README/STYLES docs):

1. **MarqueeLoader** (`marquee`) — the ticker. Two copies of the
   caller's children travel exactly one copy-width per cycle, so the
   wrap is seamless; edges masked. Harness 27/27.
2. **CompareLoader** (`compare`) — before/after comparison. Divider
   draws in while the value sweeps, then drag or arrow keys. Harness
   33/33. Two real bugs found: `place()` clobbered the sweep target,
   and the entrance used rAF (which doesn't fire before first paint,
   so a component created during page load sat at 0 while isRunning()
   stayed true). One 16ms timer now drives both draw and sweep.
3. **LikeLoader** (`like`) — like button: outline draws, heart fills
   with overshoot, particles burst, count bumps; unlike is quiet.
   role="button" + truthful aria-pressed. Harness 46/46.

Also: every `tests/*.html` now sends no-cache meta (a stale cached
loader had been producing phantom harness failures); full harness sweep
run afterwards — 37 pages, all green (a few need 6–10s, they are not
broken). Gates: SMOKE 67 files / AUDIT 167 cards, 41 styles / REGISTRY
167 configs, 56 categories. Counts now 167 cards, 41 styles, 22
component animations.

Next candidates (ROADMAP): flip-in-place entrance, beams as a
node-to-node component (a single-path beam would duplicate DotLoader's
`trail`), dock magnification, confetti (needs a real use case).
Nothing committed.

## Session — Docs destination, home MCP band, Phase 24 health audit

**Docs destination** (About → Docs). The playground's fourth tab is now
a real docs page: sticky sidebar built from the same markdown the repo
ships (`docs/STYLES.md`, `docs/STYLES-UI.md`), a tiny markdown reader in
`playground/js/docs-page.js`, option tables, "See it live" buttons that
jump to the filtered catalog, IntersectionObserver scroll-spy, and a
mobile collapse toggle. `about` still resolves from the old hash.

**Home page MCP band** — a two-column panel under the overview: what the
server enables, a real `mcp.json` snippet, and a Copy button that is
wired independently of the heavy catalog init and never claims success
when the clipboard is blocked (says "Press Ctrl+C" instead).

**Phase 24 audit** — all 168 cards probed (`tests/audit-probe.js`) and
driven through lifecycle scenarios (`tests/audit-scenarios.js`). Four
root causes found and fixed:
1. The interaction gate ignored the destination → the entire Transitions
   section was frozen (9 cards). Gate is now destination-scoped.
2. `TimelineLoader.revealed` was documented but unimplemented → tracker
   rows invisible at rest. Implemented (silent initial paint) + 7 harness
   checks (timeline 39 → 46).
3. Flip/typewriter/countup were gated to nothing; new `ARRIVAL` set
   makes them play on arrival and hold.
4. Modal Arrival had no resting content → now ships a real dialog.
Verified: Tune/Reset/replay, destination switches, scroll away+back,
resize, reduced motion (168/168 keep a valid static state), 375px.
Tracker: `docs/audits/ANIMATION_HEALTH.md`.

Gates: SMOKE 68 files / AUDIT 168 cards, 42 styles / REGISTRY 168
configs, 56 categories; every harness passes; build 35 CSS parts.
Nothing committed.

STILL OPEN: the "60 more components from Scrapling" expansion — the
inventory pass has not been run yet.

## Quality recovery: motion policy and block repairs

Problem: 35 of 108 blocks (32%) led with a looping circular style — 24 orbit,
9 pulse, 2 chase — almost all decorative. Components were already clean (0%).

Root-cause fixes, not symptoms:
1. Classification (`motion:` on every config) — enforced by audit + registry.
2. Budget — looping circular styles capped at 10% of Components+Blocks, and no
   two items in one category may share a looping motif.
3. Written policy — `docs/design/MOTION_AND_COMPONENT_QUALITY_RULES.md`, with
   the short binding version in AGENTS.md/CLAUDE.md.
4. "Static" became a first-class state instead of an impossible one.

Result: 30 blocks converted to static (notes rewritten so cards stay truthful),
5 kept with stated reasons (Rec Indicator, Pricing Popular, Burst Confirm,
Handwritten Annotation, Hero Flourish). Looping-primary surfaces 32% → 4%.
Verified in the browser: converted blocks run 0 animations at rest; scrolling
the Blocks section peaked at 24 running animations (was 34) with an average of
3. Also fixed a perpetual input caret (only fields being typed into blink now).

Gates: `npm test` SMOKE 77 files / 175 animations, AUDIT 175 cards, REGISTRY OK;
harnesses components PASS, feedback PASS, timeline 46, typewriter 27, otp 39,
avatar 34, pagination 36, shimmer 26, rating 33, tilt 22, like 46, compare 33,
marquee 27, skeleton 26, dist OK. Nothing committed.

## KbdLoader (next research gap, as a Component)

The scraping inventory's remaining "medium" gap after Rating/Tilt: no key cap
anywhere in the library, though command and tooltip blocks all imply shortcuts.
Built as a component (`create`/`wrap` are the same call), not an animation:
caps are real `<kbd>` elements grouped under an "Keyboard shortcut: Command K"
label, and the only motion is a press — the cap travels onto its own bottom
edge and returns. `listen: true` takes the real keystroke and requires the
exact modifier set. Harness 33/33 covers the caps, legends, combo
normalisation, sizes/variants, setKeys rebuild, strict matching, preventDefault,
listener removal on destroy, reduced motion, and that caps always return up.

The playground card ships `listen: false` on purpose: a global Cmd+K listener in
a demo page would swallow the browser's own shortcut, so the card's strip
presses the caps instead (harness covers the real-keystroke path).

Gates: `npm test` SMOKE 78 files / 176 animations, AUDIT 176 cards / 49 styles,
REGISTRY OK (45 styles). Nothing committed.

Caught by the dist gate, not by review: the new export was first written as
`export const KbdLoader = global.KbdLoader;`, which is a free `global` reference
in the ESM bundle and made `dist/traceloop.esm.js` throw on load (dist-test went
blank). Fixed to the file's own pattern (`typeof window !== "undefined" ? ...`).
Worth remembering: only the dist page proves the bundle evaluates.

## Card Code/Tune tabs, and a Loaders & Motion docs section

The card used to hide its tuning controls behind a bottom "Tune" button. They
are now one of two tabs beside the demo (Code default, Tune second), with a
sliding underline that is *measured* rather than guessed: `pg-tabs.js` reads
the active tab's offset and width, re-measures on `ResizeObserver`, on the
font-loading promise, and retries for a bounded number of frames because a
card is built detached and has zero width until it is inserted.

What stayed true: the demo never remounts, the controller is the same object
across a switch, tuning still updates both the stage and the Usage snippet,
Reset still restores the options and now keeps you on the tab you were using,
and a card with no options says so instead of inventing controls.

Docs gained a real guide (`docs/STYLES-MOTION.md`) wired as a third source:
Components → Loaders & Motion → Loaders (per-style), with icons and
collapsible groups. Every default in the guide was read out of the per-style
reference, not remembered.

Verified in the browser: default Code tab, ink 69.48px at x=0 and 69.48px at
x=71.48 on Tune, `aria-selected`/panel visibility correct, Arrow keys move
selection and focus, tuning changes the snippet, Reset restores it, 0 console
errors, no `.pg-tune` anywhere, 7 doc sections, 9 tables, 60 sidebar links all
resolving.

Also shipped the next backlog style, `CarouselLoader` (drag + velocity snap,
arrows, dots, keyboard), card "Slide Shelf", harness 31/31 — which caught a
real infinite loop in the adopt-children path (`el.firstChild` was pushed but
never removed).

Gates: `npm test` SMOKE 79 files / 177 animations, AUDIT 177 cards / 50 styles,
REGISTRY OK (46 styles); kbd 33/33, carousel 31/31, components PASS, dist OK,
react mounted. Nothing committed.

## Scraping backlog: seven components, all shipped

Closed the remaining gap table (`docs/research/UI_INSPIRATION.md`) as real
components rather than demos: RevealLoader, MagneticLoader, DockLoader,
BeamsLoader, ScrollProgressLoader, TextRotateLoader, ComboboxLoader. Each has
a card, an interact action where it has an API for one, a harness, a README
row and a `docs/STYLES-UI.md` section.

Three design decisions worth remembering:

1. **Beams only makes sense node-to-node.** Measuring both elements and
   building the quadratic path is what distinguishes it from `DotLoader`; a
   hardcoded `d` would break on the first resize.
2. **Scroll progress is a listener, not a loop.** Passive scroll + one rAF,
   and `isRunning()` is false the moment the page is still — the honest claim.
3. **A card may mount on a slot.** Added `cfg.mount` to `pg-render.js` (and to
   the snippet) so ScrollProgress binds the bar above the panel, TextRotate the
   word inside the sentence, and Magnetic the button inside its stage.

Harness findings: four harness bugs (measuring an entrance on its first frame,
a regex that matched the `3` in `translate3d`, an interval fighting the manual
`next()`, and a deleted re-arm line) — all in the tests, none in the loaders.
Combobox, dock, beams and scroll progress passed first time.

Gates: `npm test` SMOKE 86 files / 184 animations, AUDIT 184 cards / 57 styles,
REGISTRY OK (53 styles). Harnesses green: reveal 13, magnetic 11, dock 10,
beams 11, scrollprogress 16, textrotate 14, combobox 22 (plus everything
shipped earlier). Nothing committed.

## Five composition components + a third scraping pass

Shipped the gap list's top five as real components, each through the full gate
(source, CSS, build order, entry export, globals, section, destination, HTML,
type hints, React adapter, card, interact action, harness, README row,
STYLES-UI section):

  segment     26/26   segmented control, measured indicator, radiogroup
  contextmenu 20/20   menu at the pointer, clamped, keyboard walkable
  split       21/21   resizable panes, divider is a real separator control
  chat        21/21   one message row with initials, presence, meta
  thread      16/16   transcript that follows only when you were at the bottom

Two real bugs the harnesses and the browser caught:
- `thread` opened on the OLDEST message, so "sticky" was false from the first
  frame; it now opens at the bottom (`startAtBottom`, default true).
- `follow()` measured `scrollHeight` before the appended node had been laid
  out, leaving the transcript one line short of the bottom; it measures twice.
- (harness-only) a `var out` shadowed the failure list in chat-test.

Scraping pass 3 (`scripts/research_scrape.py 5`, 15/15 ok): Primer, Polaris,
Atlassian, Carbon, Fluent 2, Material 3, GOV.UK, Geist, Radix Themes, Nuxt UI,
PrimeVue, Ariakit, Park UI, Base UI docs, MDN ARIA roles. Result: **the
component vocabulary is closed.** Four names were new to all 61 earlier
sources and three of them are page headings. Adopted ideas: Primer's Action
List (a real catalog gap), Polaris Index Table, and GOV.UK's SkipLink +
ErrorSummary as a11y blocks. No new motion primitive — three independent
passes now agree on that.

Gates: SMOKE 92 files / 189 animations, AUDIT 189 cards / 62 styles,
REGISTRY OK (58 styles). Nothing committed.

## The 50-component expansion (four waves, complete)

Fifty new sibling styles shipped in one session, in waves of 11 / 12 / 12 / 15,
each wired through every registration point the repo has: `src/styles/*.js`,
`src/css/*.css`, `scripts/build-css.js`, `src/traceloop.js` (imports, named
exports, styles map), `src/index.d.ts`, `react/index.js`, `playground/index.html`,
`playground/js/pg-data.js` (globals + container flags), `pg-sections.js`,
`pg-dest.js`, one card in `animations/components.js`, a README row and a
`docs/STYLES-UI.md` section. Two automation scripts do the mechanical part:
`scripts/wire.py` (one line per new style) and the `cards-docs-wave*.py` writers.

Verification: four harnesses, 210 assertions, all passing in headless Chrome
through `--dump-dom` (the agent-browser daemon became unreachable mid-session and
was replaced with direct Chrome headless runs — see the note below).

Bugs found and fixed: the toast stack's trim loop (renderer crash), the
scroll-to-top initial tab order, and a false `isRunning()` on a finished filled
animation.

Note: **agent-browser's daemon stopped responding** (`os error 10060` on every
command, even after clearing `~/.agent-browser/default.pid`). Verification moved
to `chrome.exe --headless=new --dump-dom`, which reads the harness title and log
directly. Worth checking the daemon before the next browser-based phase.

## Pass 7 research + the pointer-physics wave

Scraped **Vengeance UI** with Scrapling: the landing page, the 80-component
catalogue and all 80 component pages (`scripts/research_vengeance.py`, a
`Fetcher` loop with 0.4 s spacing; 80/80 ok, `.audit/research/vengeance/inventory.json`).
`scripts/gen-vengeance-report.js` turns that into
`docs/research/VENGEANCE_INVENTORY.md` — 80 components, 9 families, verdicts by
motion pattern: **7 built, 20 covered, 5 partial, 12 blocks, 21 backlog, 15
refused** (WebGL/3D/character art).

Built from it, the five pointer-physics styles the catalogue lacked:

| Style | The pattern | Verified |
|---|---|---|
| `liquidhover` | an ink body inside the button that leans toward the pointer, springs back on leave | 8 assertions |
| `glowfollow` | a radial light under the pointer, driven by two custom properties | 4 |
| `cursortrail` | a tile trail lagging behind the pointer, one rAF per frame | 5 |
| `elasticstack` | panels that trade width with the one under the pointer, hover *and* focus | 8 |
| `cellglide` | one highlight gliding behind the hovered grid cell, both axes measured | 10 |

`tests/pointer-kit-test.html` — **35/35**. Totals now **244 cards, 117 styles,
113 registered, 110 CSS parts**.

Bugs the harness caught: Chrome normalises `translate(0,0)` to
`translate(0px, 0px)` (assertion fixed, not the code); the first Scrapling
attempt failed 80/80 on `css_first`, which does not exist on the 0.5.x
`Response` — `page.css("h1")[0]` is the API.

**The lesson from this pass:** TraceLoop was strong on *timeline* motion
(entrances, loops, state changes) and thin on *pointer physics*. Five styles
closed the cheapest part of that gap; 21 patterns remain catalogued in
`docs/research/VENGEANCE_INVENTORY.md`, and the refusal list (15) matters as
much as the backlog — a zero-dependency WAAPI library should keep refusing
shaders rather than faking them.

## Batch 7 — engines and platform APIs (16/16) + `flipmove`

Scraped the layer *under* the libraries (Lenis, Embla, Floating UI, AutoAnimate,
Swup, Barba.js, View Transitions Chrome + MDN, Web Animations API MDN,
scroll-driven animations, react-spring, d3-transition, ScrollReveal, Locomotive,
Shoelace, Web Awesome). Two URLs had moved: Lenis now lives at `lenis.dev`,
Shoelace at `shoelace.style`; Embla's docs path 404s, the root works.

Three findings:
1. **FLIP is the list-transition gap** — we animated lists arriving and rows
   being dragged, never a list *changing*. Built `flipmove` (245th card,
   118th style), harness `tests/flipmove-test.html` 10/10.
2. **Scroll-driven CSS is native** — `animation-timeline: scroll()` supersedes
   the scroll listener behind `scrollprogress` / `stickyheader` / `scrollshadow`.
   Documented as an upgrade path in `docs/STYLES-MOTION.md`, not re-implemented.
3. **View Transitions are native** — same treatment for `route` / `page`.

Bug found: `isRunning()` on `flipmove` read `playState`, which is unreliable once
an animation has finished with `fill: none` and been detached. Replaced with a
counted `flight` counter incremented per animation and decremented in
`onfinish`/`oncancel`. **Rule: a boolean derived from animation state is only
sound while the animation object is still attached — count instead.**

## The whole backlog, built in one pass (19 styles)

Every item the Vengeance pass and batch 7 left in the backlog, shipped:

| Group | Styles |
|---|---|
| text | `charflip`, `wordmorph`, `letterstagger`, `kinetictext` |
| 3D / carousel | `coverflow` (perspective, cylinder, diagonal behind one style) |
| pointer & reveal | `pixeldissolve`, `cursorcard`, `hoverpreview`, `sharedtooltip`, `deckfan` |
| scenes (new category) | `aurora`, `rays`, `lightlines`, `wavegrid`, `gridplane` |
| surface & scroll | `gooeymorph`, `cornerbrackets`, `scattersettle`, `stackcards` |

`tests/backlog-kit-test.html` — **67/67**. Totals: **264 cards, 137 styles,
133 registered, 130 CSS parts**.

Three bugs the harness caught:
- **letterstagger counted spaces as units** — a space has nothing to rise, so
  every whitespace glyph became an invisible animated span.
- **cursorcard with `delay: 0` still used a timer**, so the card appeared a
  frame late; a zero delay must reveal synchronously.
- the stackcards harness assumed three children and the box had four (a spacer),
  which is the *loader being right* — it adopts every child.

**Design note that emerged:** the scene styles needed a rule of their own, so
they were written as decoration by contract — `aria-hidden`,
`pointer-events: none`, `contain: strict`, CSS animations only, and
`isRunning()` false when the element leaves the document or motion is reduced.
That is the difference between a background and a component, and it is now the
pattern for the category.
- Component taxonomy landed in `catalog/groups.js` (11 groups, 137 styles) with a
  `npm test` gate, a category dropdown on the catalog, MCP `group` filtering and
  search integration; Tune panel de-generated (hint removed, ruled group heads,
  one control height); docs/motion guide and agent rules documented.
- Deep audit of the category pass found and fixed: nested-`<svg>` category icons
  (never painted), 27px menu rows, an empty state that ignored the category
  axis, no roving tabindex / Home / End, ArrowUp-from-nowhere, listener stacking
  on rebuild, labels through `innerHTML`, non-boolean `groupMatch`; MCP `group`
  now takes an id or a label and refuses an unknown one with the real list.
  New gates: `tests/groups-test.html` (41), `tests/discovery-test.html` (23),
  `tests/mobile-groups-test.html` (20), `mcp/scripts/groups.ts`, plus
  `check-mcp-page.js` in `npm test`.
- Grouping corrected to live in the sidebar (collapsible group headers + an All
  row, one rail per destination); removed the in-page category dropdown, fixed
  the stale `PG.groups.mount()` call that aborted init, and derived destination
  from the taxonomy on both the playground and the MCP server.

