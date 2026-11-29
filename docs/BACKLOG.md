# Backlog — status register

The component wave is IMPLEMENTED (with corrections below); block candidates
from this list shipped in harvest batches 5-6; infrastructure items are done.
Remaining research items stay open.

## Status

- Components: 5 of the 15 candidates already existed in the catalogue
  (CoachmarkLoader = tour, SplitLoader = splitter, TagInputLoader = tags
  input, MeterLoader = meter group, TreeViewLoader = tree) — the list was
  written before a proper catalogue check; the catalogue-first rule exists
  for exactly this. The other 10 are IMPLEMENTED: FloatingPanelLoader,
  EditableLoader, KnobLoader, MentionLoader, SplitButtonLoader,
  PickListLoader, CascadeLoader, LightboxLoader, DataScrollerLoader,
  TerminalLoader — plus TerminalLoader added as a tenth from the same study.
- Blocks: all 7 distinctive candidates shipped in harvest batches 5-6
  (forum thread, lesson plan, order complete, customers, event page, week
  schedule, styleguide). bs6 micro-pattern mining remains open.
- Infrastructure: bundle-size gate DONE, shared rAF ticker DONE,
  traceloop_get_docs DONE (structured per-style API + motion + demos),
  React adapter mount gate DONE (tests/react-gate.js in npm test).

## Open

- Mine the 96 landing index.html pages for further hero/section variants
  (only 7 sections harvested so far).
- juice-shop deeper mining beyond delivery/export patterns.
- Material study follow-up for Solid3D glass (screen-space refraction).

## Components (new styles, one file each in `src/styles/`)

High value — real-world patterns nothing in the catalogue covers:

- **Tour** (mantine `Tour`) — guided step-by-step overlay that walks a page,
  spotlighting one element at a time. Pairs with our tooltip/drawer styles.
- **Splitter** (mantine, chakra, primereact all ship one) — draggable pane
  divider with a drawn edge while dragging. A genuinely interactive component
  the catalogue lacks.
- **Floating panel** (mantine `FloatingWindow`, chakra `floating-panel`) —
  draggable, focusable panel; would reuse the dock/drag maths.
- **Editable text** (chakra `editable`) — click-to-edit in place, pencil-draw
  affordance on hover.
- **Tags input** (mantine/chakra `TagsInput`) — chips that form and dissolve
  as you type; our chip + input styles are the pieces.
- **Knob** (primereact) — radial drag control; distinct from the slider.
- **Mention / autocomplete trigger** (primereact `mention`) — input that
  opens a suggestion card at the caret.
- **ScrollTop** (primereact) — appears after scroll, draws its ring as it
  fills; natural home for the progress style's ring variant.
- **Meter group** (primereact `metergroup`) — segmented horizontal/vertical
  meter with a legend; distinct from the existing gauges by being
  multi-segment labelled.
- **Transfer / pick list** (primereact `picklist`, `orderlist`) — two-panel
  move-between lists with drawn connectors on move.
- **Tree view** (mantine `Tree`, chakra `tree-view`) — indented nodes with
  draw-in connectors on expand.
- **Cascade select** (mantine `Cascader`, primereact `cascadeselect`) —
  stacked selects where each choice draws the next.
- **Split button** (primereact) — action + caret that opens a menu.
- **Lightbox gallery** (primereact `galleria`) — full-screen viewer with
  thumbs; our zoom/focus styles are the motion vocabulary.
- **Data scroller** (primereact) — infinite list with a skeleton tail; pairs
  with the skeleton style.

Lower priority / overlap risk to check first: toolbar, action bar, spoiler,
inplace, blockui, confirm dialog, multi-state checkbox, terminal.

## Blocks (new scene cards)

Sources already on disk, not yet mined:

- **Forum thread** — roundtable/thread.html: original post, quoted replies,
  vote counts, reply composer.
- **Lesson plan** — syllabus/lesson.html: objectives, materials, timed steps.
- **Event page** — summit-conf/index.html: date/venue hero, speaker grid,
  agenda, ticket tiers.
- **Events listing** — stonebridge/whats-on.html: dated cards with category
  filters.
- **Order complete** — threshold/thanks.html: confirmation with next steps
  and receipt summary.
- **Component gallery page** — stratos/components.html: a page whose content
  IS a component catalogue (meta, but a real pattern for docs sites).
- **Customers table** — northstar/customers.html: accounts with health and
  MRR (check against Data Grid Controls first).
- **bs6-dialogs / bs6-tables / bs6-navigation** — pattern-gallery pages;
  mine for micro-patterns rather than whole blocks.

## Infrastructure

- **Bundle-size gate** (see OPTIMISATIONS.md #12) before more styles land.
- **Shared rAF ticker** (OPTIMISATIONS.md #1) before any style that adds a
  per-frame canvas loop.
- **MCP `traceloop_get_docs` per-style pages** — STYLES-MOTION sections as
  structured output.
- **React adapter smoke test in CI** — tests/react-test.jsx exists but is not
  in the gate set.

## Research

- 35 MIT repos cloned and inspected; 27 rejected at licence audit. To reach a
  60-code-source target: mine `juice-shop` (83 pages, app UI patterns),
  the 96 landing `index.html` pages in ColorlibHQ/bootstrap-templates
  (hero/feature/testimonial variants), and add new seeds only with a verified
  LICENSE file at HEAD — the six no-licence rejections stand.
- Material study follow-up for Solid3D: stylised glass scored 3/5 in external
  review; a screen-space refraction approximation is the known gap.
