# Component Audit — 2026-11-30 (second pass)

Produced by the registered protocol (`docs/rules/CODEBASE-AUDIT.md`) after the
optimisation + component programme. Every number below comes from a command:
`node scripts/component-audit.js`, the ten `npm test` gates, the browser
harnesses (polish, functionality), targeted headless probes
(`tests/audit-probe2.html`), and a tag-overlap duplicate scan over the
animation registry. Audit-only — no source was changed while producing it.

## A. Executive summary

| measure | value |
|---|---|
| demo cards | **329** (264 at the last audit) |
| styles | **152** (137 at the last audit) |
| functional groups | **13** |
| block categories | **90** |
| documented options | **898** |
| doc header + `create()` + `wrap()` | **152 / 152** |
| `destroy()` + truthful `isRunning()` | **152 / 152** |
| reduced motion: JS read at creation | 109 / 152 |
| reduced motion: CSS-only collapse | 43 / 152 — **10 of these have none at all** (finding M1) |
| typed (d.ts) + React adapter | 151 / 152 — `solid3d` missing both (finding L1) |
| dedicated test pages | 52 / 152 (34 %) |
| source files over the 400-line ceiling | 3 styles at exactly 401 (`stepper`, `progress`, `pathwipe`) |
| gates | **10 / 10 green** (incl. the new BUNDLE and REACT gates) |
| npm test | SMOKE 214 files / 329 animations · AUDIT · GROUPS 152-in-13 · TOKENS 46 roles / 174 files · PALETTE · GRID 329 · RADIUS 329 · BUNDLE 457K/457K/462K/182K · REACT · REGISTRY 329/90/152 |
| browser harnesses | FUNCTION 109 pass / 5 dead (all five explained below) · POLISH 329 cards / 2 findings · TUNE 20/20 · MCP smoke+integration+groups pass |

Maturity: the catalogue remains feature-complete against its own roadmap; the
new work (ten styles, four internals, ticker, MCP docs tool) is integrated and
gated. The weak axes are unchanged — per-style test coverage — plus a new one:
**demo-card wiring for the newest components** (findings H1, H2).

## B. Architecture (unchanged, verified)

Vanilla ES5 IIFE styles on `window`, one file per style, `create()`/`wrap()`;
one generated stylesheet (`dist/traceloop.css`, 145 parts, tokens first, no hex
outside `base.css` — enforced); ESM entry + thin React adapter; MCP server in
`mcp/` (5 tools, structured outputs); **no runtime dependencies**. New since
the last audit: `src/internals/` (ticker, roving, focus-trap, dismissable,
positioner — ES5 IIFEs, loaded by the entry), `update(options)` on Orbit and
Progress, `traceloop_get_docs`, the bundle-size gate, the React mount gate,
and the compare strip.

## C. Inventory (measured, by group)

| group | styles | cards |
|---|---|---|
| Text & Typography | 13 | 24 |
| Buttons & Actions | 12 | 25 |
| Inputs & Fields | 15 | 36 |
| Selection & Controls | 11 | 15 |
| Navigation | 10 | 13 |
| Feedback & Status | 14 | 21 |
| Overlays | 11 | 18 |
| Cards & Containers | 16 | 24 |
| Media & Galleries | 13 | 20 |
| Data & Lists | 11 | 17 |
| Loaders | 11 | 14 |
| Transitions | 7 | 10 |
| Backgrounds & Effects | 8 | 10 |
| **blocks (90 categories)** | — | 152 |

Per-style integrity (machine-checked): doc header, `create`, `wrap`,
`destroy`, `isRunning`, motion classification, entry export, CSS part or
documented exemption — all 152/152 except the items listed in E.

## D. Category coverage

All 13 groups meet the three-style minimum; the taxonomy gate fails otherwise.
Coverage against the studied ecosystems (mantine, chakra-ui, radix, primereact,
nuxt/ui, daisyui — see docs/BACKLOG.md): every core category is present. The
verified gaps are in F.

## E. Findings (severity-ordered, with evidence)

**H1 — Data Scroller demo has no `loadMore` (High, demo config).**
`button.tlds-more "Load more"` is dead on the playground: `load()` returns
immediately when `options.loadMore` is not a function
(`src/styles/datascroller-loader.js:87`). Probe: click → DOM identical. The
component is correct; the demo never wired the callback, so the card teaches
nothing. Fix: give the demo a `loadMore` that returns a next page.

**H2 — Split Button main action is invisible (Medium, demo + component).**
`button.tlsb-main "Export"` click calls `options.onAction(null)`
(`splitbutton-loader.js:100`); the demo provides no `onAction`, and the CSS has
`:focus-visible` but **no `:active` press feedback**. A primary action that
neither acts nor shows being pressed fails the "motion communicates state"
rule on both ends. Fix: fall back to opening the actions menu when no
`onAction` is configured, add `:active` states, and let the demo pass a
visible action.

**M1 — Ten styles skip the reduced-motion read (Medium).**
The library convention (like, switch, checkbox, otp) is: read
`matchMedia("(prefers-reduced-motion: reduce)")` once at creation, add a
`*-no-anim` class. These ten have transitions but neither the JS read nor a CSS
collapse: `actionlist`, `attachment`, `copybutton`, `cursorcard`, `dropzone`,
`glowfollow`, `hoverpreview`, `scrollshadow`, `statusdot`, `stepperinput`.
Verified per-file (transition lines listed in the audit log); the other 33
CSS-only styles collapse correctly. All ten transitions are micro state
feedback (120–220 ms), so severity is Medium, not High — but the policy says
the read is never left blank.

**M2 — Two tap targets under minimum (Medium, polish audit).**
`Editable Text :: span.tled-text 286×23` and `Lightbox :: button.tllb-thumb
16×29`. Both are the new styles' primary controls. Fix: pad to ≥24 px in the
short axis.

**L1 — `solid3d` is untyped and unadapted (Low, decision needed).**
The WebGL style has no `src/index.d.ts` entry and no React component. Either
add both (canvas mount is straightforward) or record it as a documented
exception in README's API table.

**L2 — `scripts/component-audit.js` CSS heuristic is prefix-blind (Low,
tooling).** It looks for `.splitbutton-` but the new styles use contracted
prefixes (`tlsb-`, `tlfp-`, `tlds-`), so it false-reports three styles as
having no CSS part. Their parts exist and ship (verified in
`dist/traceloop.css`). Fix the heuristic to read each style's actual class
prefix.

**L3 — Functionality-harness blind spots (Low, tooling).** The five "dead"
reports decompose under probing as: pointer-only controls it cannot drive
(Knob drag — keyboard works, 62→64 on ArrowUp; Floating Panel drag bar),
a portal-mounted viewer it cannot see (Lightbox mounts into `doc.body` —
correct for a fullscreen viewer), a teardown slower than its 260 ms window
(Floating Panel `close()` → panel gone at 1800 ms), and the H1 no-op. The
harness should learn: keyboard drive for `role="slider"`, document-level diff
for portal components, and a longer settle window for destroy-on-finish.

**L4 — Three files at the 401-line ceiling (Low).** `stepper`, `progress`,
`pathwipe` — one line over; trim or split by responsibility.

**Duplicates scan (Phase 4).** Tag-overlap analysis over all 329 cards found
13 pairs sharing ≥4 tags; after inspection all are defensible distinctions,
matching the standing "err toward near-duplicates, document the overlap"
decision: banner/toast (page-level vs overlay), toaststack/toast (stack vs
single), progressring/progress (ring vs path), orbit/progress (indeterminate
spinner vs determinate), page/route (transition vs content lifecycle),
magnetic/liquidhover (spring-follow vs hover morph), plus scene-vs-component
shares that are not duplicates. No merge candidates.

## F. Missing components (verified absent)

Checked against `src/styles/` and the full animation registry before listing:

| component | priority | rationale |
|---|---|---|
| **DatePicker** | 1 — Essential | core form control; calendar exists only as scene blocks (Month Calendar, Event Calendar), no reusable style |
| **Textarea** | 1 — Essential | the only missing primitive input; autosize + validation shake vocabulary already exist to reuse |
| **Table / DataGrid** | 2 — Important | tables exist only as scene blocks; a column-sort/row-select component style is a genuine gap (`sortable` covers drag-reorder, not tabular data) |
| **TimePicker** | 2 — Important | pairs with DatePicker; stepper/knob vocabulary applies |
| **Resizable panels** | 3 — Advanced | `split` trades panels, it does not resize them; distinct interaction |
| **ColorPicker** | 4 — Specialized | niche; `swatch` covers display, not picking |

Everything else suggested by the ecosystems study already exists under a
different name (tour=coachmark, splitter=split, tags=taginput, tree=treeview,
transfer=picklist, meter, breadcrumb, chip, sparkline, badge=notificationbadge,
command palette, combobox, mention, dropzone, …).

## G. Development priority roadmap

- [x] all 152 existing styles (verified this pass)
- [!] `stepper`, `progress`, `pathwipe` — 401-line trim
- [!] ten styles from M1 — reduced-motion read
- [!] `editable`, `lightbox` — tap targets (M2)
- [!] `splitbutton` — menu fallback + `:active` (H2)
- [!] datascroller demo — `loadMore` (H1)
- [x] DatePicker (P1) — shipped as DatePickerLoader
- [x] Textarea (P1) — shipped as TextareaLoader
- [ ] Table / DataGrid (P2)
- [ ] TimePicker (P2)
- [ ] Resizable panels (P3)
- [ ] ColorPicker (P4)

## H. Recommended development order

Repairs before additions: H1 → H2 → M1 → M2 → L4 (all small, all gate-verifiable),
then DatePicker → Textarea (completes the form family), then Table → TimePicker,
then the advanced/specialized pair. Forms first because Inputs & Fields is the
largest group (15) and the two gaps are primitives every consumer expects.

## I. Progress tracker

Maintained in `docs/DEVELOPMENT_PROGRESS.md` and the harvest master tracker;
this audit's findings are the delta to apply. The catalogue-first rule
(BACKLOG items must be checked against the catalogue before building) caught
five already-existing candidates last wave and stays binding.

## J. Recommended next category

**Finish the form family: DatePicker + Textarea** (Inputs & Fields).
Why next: the group is the library's largest and these are its only missing
primitives; both can reuse existing vocabulary (stepper for day cells,
shake-loader for validation, floatingpanel for the popover surface — the
positioner internal finally gets its real consumer). Complexity: DatePicker is
the highest of the remaining set (grid layout, keyboard roving, month
traversal); Textarea is small. Exclude: date-*range* picking, timezones, and
locale formatting — scope creep for a motion library; the style animates the
surface, it is not a full calendar engine.

## K. Audit limitations

- Headless Chrome cannot resize the viewport and starves rAF; loop styles were
  verified through `step(ms)`/`tickerStep(ms)` paths, not painted frames.
- IntersectionObserver never fires under `--dump-dom`; DataScroller's
  scroll-activation path is unverified headless (the manual More button is the
  always-works path — and is exactly what H1 broke).
- First-WebGL-canvas-only compositing: Solid3D verified via its own
  `tests/gl-verify.html`, not the shared polish audit.
- The tag-overlap duplicate scan reads config tags; styles without tags in any
  card were not compared.
- 52/152 dedicated test pages: the rest rely on the shared harnesses and gates;
  per-style coverage remains the library's weakest axis (unchanged since the
  first audit).
