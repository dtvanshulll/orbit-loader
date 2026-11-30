# UI inspiration research log

Sources studied with Scrapling (HTTP + stealth browser fetches; names
and patterns only — never copied code). Each entry: what makes it
good, our equivalent, the gap, and a status. Statuses: NEW IDEA /
IMPROVE EXISTING / NEW VARIANT / NEW COMPOSITION / NOT NEEDED /
RESEARCH FURTHER.

## Sources

- React Bits — reactbits.dev (backgrounds & effect gallery)
- Magic UI — magicui.design/docs/components
- Aceternity UI — ui.aceternity.com/components
- Motion (motion.dev) docs — animation/transition primitives
- animate.css, hover.css, SpinKit, MUI transitions (see
  docs/COMPONENT-GAPS.md for that diff)

## Entries

### Marquee / ticker — Magic UI — SHIPPED (`marquee`)
An infinite horizontal scroll of content (logos, announcements).
Simple, ubiquitous, genuinely useful for blocks. Fits TraceLoop as a
looping style or a block recipe (CSS transform loop). Our gap: nothing
scrolls continuously except path crawls. Priority: high.

### Compare image slider — Aceternity — SHIPPED (`compare`)
A before/after image comparison with a draggable divider. Genuinely
useful interactive component; drag interaction we already do well
(SliderLoader). Path-drawn divider handle fits the identity.
Priority: high.

### Confetti burst — Magic UI — NEW IDEA (medium)
Celebratory particle burst on success. Our motion is path-centric;
a confetti style would be our first particle system — worth doing only
with a concrete use case (checkout success block exists as a target).

### Animated beams between nodes — Aceternity — NEW IDEA (medium)
SVG beams traveling between connected nodes (integration diagrams,
flow charts). Strong path-driven fit — literally a crawling segment
between two elements. Could compose with shapes. Priority: medium.

### Typewriter text — Motion Primitives — NEW IDEA (high, already roadmap)
Sequential letter reveal with a caret. Distinct from ShuffleLoader
(order vs scramble). Already in docs/ROADMAP.md via
docs/COMPONENT-GAPS.md. Priority: high.

### Terminal — Magic UI / Aceternity — NEW COMPOSITION (medium)
A typed command sequence in a terminal frame. Composition of TypingLoader
motion + InputLoader chrome as a block; no new style needed.

### Dock — Magic UI — NEW IDEA (medium)
macOS-style dock with magnification on hover. Interaction quality is
the lesson (springy, neighbor-aware scaling). Fit: a component style.
Priority: medium.

### Cursor trails (splash/pixel) — React Bits — RESEARCH FURTHER
Pointer-following effects. Weak path-driven fit; also heavy on
main-thread paint. Not planned.

### Particles / meteors / sparkles / aurora backgrounds — Magic UI, Aceternity, React Bits — NOT NEEDED (for now)
Decorative backgrounds; not path-driven, heavy, and off-identity.
The library's glow belongs to the loaders themselves (DESIGN.md).

### Lens / hover magnifier — Aceternity — NEW VARIANT (low)
Hover magnifier over an image. Our ZoomLoader is the shared-element
preview; a magnifier lens is a different interaction on the same
content. Only if a use case asks.

### Number ticker — Motion Primitives — NOT NEEDED
Covered by CountUpLoader (rolling-digit odometer).

### Timeline — Aceternity — NOT NEEDED
Covered by TimelineLoader (spine draws node to node).

### Tabs / carousels / navbars — Aceternity, Magic UI — NOT NEEDED
Covered (TabLoader + Tabs adapter; drawer/dropdown families; navbar
blocks). Carousel is the only adjacent gap — RESEARCH FURTHER if a
block needs one.

## Lessons adopted (cross-cutting)

- Spring-adjacent easing: our dot overshoot on RadioLoader
  (cubic-bezier(0.34, 1.56, 0.64, 1)) came from studying motion.dev's
  spring feel; use it wherever a state "lands".
- Empty/loading/error states: shadcn/MUI always ship all three; our
  blocks should too (audit item, not a new component).
- Side-by-side preview/code with internal scroll: already our layout;
  mobile stacking audited separately.

### Motion Primitives — motion-primitives.com/docs — component list
Scraped via sitemap + stealth fetch. Full component list with
classification against TraceLoop's styles:

**Covered already:**
- accordion ✓ (AccordionLoader), dialog ✓ (ModalLoader),
  disclosure ✓ (AccordionLoader), text-scramble ✓ (ShuffleLoader),
  animated-number ✓ (CountUpLoader), sliding-number ✓ (CountUpLoader)

**Genuine gaps worth building:**
- image-comparison — draggable before/after divider; pairs with our
  drag interaction (SliderLoader). NEW IDEA (high)
- scroll-progress — scroll-linked progress bar; NEW IDEA (medium)
- infinite-slider — continuous loop of cards; NEW IDEA (medium)
- dock — macOS-style magnifying dock; NEW IDEA (medium)
- magnetic — elements that follow the cursor; NEW IDEA (medium)
- tilt — 3D tilt on hover; NEW IDEA (medium)
- morphing-dialog / morphing-popover — shared-element morph; NEW IDEA
- text-effect / text-shimmer / text-loop / text-roll / spinning-text —
  text motion family; NEW IDEA (medium)
- border-trail / glow-effect / spotlight — decorative accents;
  NEW IDEA (low)
- progressive-blur — NEW IDEA (low)
- toolbar-dynamic / toolbar-expandable — NEW IDEA (low)
- transition-panel — NEW IDEA (medium)
- in-view / animated-group / animated-background — NEW IDEA (medium)
- cursor — NEW IDEA (low)

---

# Phase 33 — large-scale component research (46 sources)

Method: `scripts/research_scrape.py` fetches each source (Scrapling `Fetcher`,
or `StealthyFetcher` for JS-rendered catalogs), extracts headings, link labels
and page text, and stores one record per source in `.audit/research/batch-*.json`.
`scripts/research_summarize.py` then reduces that corpus to per-source inventories
and an ecosystem-consensus list (how many sources ship each item), so decisions are
based on what the ecosystem actually converges on rather than on memory.

**Inventory only.** We collect *what exists and how it behaves*, never paste
third-party implementation code into the library (see the standing rule in
AGENTS.md). Every implementation below is original TraceLoop code.

## Sources inspected (46 — 44 direct, 2 via a replacement URL)

Animated libraries: React Bits, Magic UI, Aceternity UI, Motion Primitives,
Animate UI, Animata, Hover.dev, Cult UI, Eldora UI, Kokonut UI, SmoothUI,
uiverse, Animista, Animate.css, Motion (motion.dev), GSAP.
Component systems: shadcn/ui, Radix UI, Base UI, Ark UI, Headless UI, HeroUI,
Mantine, MUI, Chakra UI, Ant Design, DaisyUI, Flowbite, Tremor, Origin UI,
21st.dev, shadcnblocks.
Blocks / inspiration: Framer, Webflow, Land-book, Awwwards, Godly, Dribbble,
Mobbin, Page Flows, Refero, SaaSFrame, Collect UI, UI Garage, Nicelydone,
One Page Love.

Inaccessible and replaced: `ark-ui.com/docs/overview/introduction` and
`tremor.so/docs/components` both 404 — replaced with the sites' roots
(`ark-ui.com`, `www.tremor.so`), which we did inspect.

## Ecosystem consensus (items shipping in 3+ sources)

tabs 15 · progress 14 · select 13 · **avatar 12** · checkbox 12 · button 11 ·
card 11 · skeleton 11 · popover 11 · badge 10 · drawer 10 · **pagination 10** ·
slider 10 · switch 10 · dialog 9 · alert 9 · tooltip 9 · input 8 · table 8 ·
textarea 8 · toggle 8 · **carousel 7** · modal 7 · spinner 7 · timeline 7 ·
**kbd 7** · separator 7 · toast 7 · **autocomplete 7** · breadcrumb 6 ·
calendar 6 · collapsible 6 · combobox 6 · **rating 6** · scroll area 6 ·
fieldset 6 · form 6 · marquee 5 · menubar 5 · navigation menu 5 · toolbar 5 ·
hover card 4 · toggle group 4 · date picker 4 · **beams 4** · dock 3 ·
empty state 3 · sheet 3 · meter 3 · speed dial 3.

TraceLoop already covers: tabs, progress, checkbox, button, card, skeleton,
drawer/sheet, slider, switch, dialog/modal, alert/banner, tooltip, input,
timeline, toast, marquee, speed dial, collapsible/accordion, dropdown/select,
command, stepper, tooltip, zoom, highlight, compare, like, flip.

## Batch 7 — engines and platform APIs, not more catalogues (16/16 ok)

`scripts/research_scrape.py 7` read the things that sit *under* every library
we had already inventoried: Lenis, Embla Carousel, Floating UI, AutoAnimate,
Swup, Barba.js, the View Transitions API (Chrome and MDN), the Web Animations
API guide (MDN), CSS scroll-driven animations, react-spring, d3-transition,
ScrollReveal, Locomotive Scroll, Shoelace and Web Awesome. Records:
`.audit/research/batch-7.json`. Two URLs had moved and were corrected (Lenis →
`lenis.dev`, Embla → its root, Shoelace → `shoelace.style`).

This pass was deliberately different: the previous six asked *what components
exist*, this one asked **what the platform and the engines already do**, so we
stop reimplementing it badly.

### The three findings that changed something

| Finding | Source | What it means for us | Action |
|---|---|---|---|
| **FLIP is the missing list transition** | AutoAnimate, d3-transition | we animate a list *arriving* (`reveal`) and a row being *dragged* (`sortable`), but never a list *changing* | **built** — `flipmove` |
| **Scroll-driven animations are native now** | scroll-driven-animations.style, MDN | our `scrollprogress`, `stickyheader` and `scrollshadow` all run a JS scroll listener + rAF; `animation-timeline: scroll()` does it with zero JS in current Chrome | **documented as an upgrade path**, not a new style |
| **View Transitions are native now** | Chrome docs, MDN | our `route` / `page` / `pathwipe` styles do in JS what `document.startViewTransition()` now does in the browser | **documented as the progressive-enhancement path** |

The scroll-driven demo page names exactly the patterns we own — reading
progress, shrinking header with shadow, scroll shadows, cover flow, stacking
cards, horizontal scroll section — which is a good sign: our catalogue matches
what the platform considers worth standardising.

### New names (small, real)

| Pattern | Where | Our status | Decision |
|---|---|---|---|
| Stacking cards on scroll | scroll-driven animations demos | none | backlog `stackcards` (CSS scroll-timeline) |
| Cover flow on scroll | same | none | confirms the `coverflow` backlog item |
| Horizontal scroll section | same | `carousel` covers drag, not scroll-linked | partial |
| Spring physics as a parameter | react-spring ("Why Springs?") | we hand-tune cubic-beziers | backlog: a `spring:` option on the pointer styles |
| Route prefetch + page transition lifecycle | Swup, Barba.js | `route` covers the transition, not the lifecycle | skip (an app concern) |
| Anchor positioning for tooltips | Floating UI | we position with CSS only | note: `anchor()` in CSS is the future path |

### What batch 7 confirms about the whole programme

Seven passes and 277 sources in, the answer has stopped changing: **the
vocabulary is closed, our catalogue matches the field, the remaining work is
pointer physics (21 patterns) and *using the platform* rather than re-deriving
it.** Batch 7 is the first pass that produced no new component *names* of any
consequence — only an architectural correction — which is what a mature
inventory looks like.

## Pass 7 — Vengeance UI, a marketing-page motion library (82 pages)

Scraped with Scrapling from `vengenceui.com`: the landing page, the
80-component catalogue and **all 80 component pages**
(`scripts/research_vengeance.py`, a `Fetcher` loop). Records:
`.audit/research/vengeance/` (`components.md`, `inventory.json` with every
component's family, description and prop names). Full coverage table:
[VENGEANCE_INVENTORY.md](VENGEANCE_INVENTORY.md). MIT licensed on
[GitHub](https://github.com/Ashutoshx7/VengeanceUI).

It is a **Framer Motion / GSAP / three.js** library for landing pages — 80
components in 14 families — so most of what it does is either a shader or a
full block. What it contributes is a set of **pointer- and scroll-driven motion
patterns** we genuinely do not have.

### New motion patterns (worth building)

| Pattern | Their name | Why it is new for us | Verdict |
|---|---|---|---|
| Cursor-following ink blob on a button | Liquid Button | we have `ripplebutton` (a wave) and `magnetic` (a pull), not a body that tracks the pointer | **build** — `liquidhover` |
| Radial glow that follows the pointer | Radial Glow Button, Spotlight Navbar | no glow-follows-pointer style exists | **build** — `glowfollow` |
| Per-character 3D flip | Flip Text | `textrotate` slides a whole word; this flips letters | **build** — `charflip` |
| Blur-morph between words | Morph Text | our word swap is a vertical slide (`textrotate`) and a scramble (`shuffle`); a blur crossfade is a third, distinct one | **build** — `wordmorph` |
| Per-letter staggered reveal | Stagger Text | `reveal` staggers elements, not letters inside a line | **build** — `letterstagger` |
| Pixel field dissolving from the tap point | Tap Reveal | no grid-cell dissolve anywhere in the catalogue | **build** — `pixeldissolve` |
| Cursor trail of tiles | Image Trail, Pixelated Image Trail | nothing follows the pointer with a trail | **build** — `cursortrail` |
| Highlight gliding behind the hovered grid cell | Highlight Grid | `segment`/`tabbar` slide an indicator between siblings; a 2D grid glide is different | **build** — `cellglide` |
| Preview card that follows the cursor over a link | Cursor Card, Folder Preview | no cursor-anchored preview; toggletip/popover anchor to the box | **build** — `cursorcard` |
| Horizontal elastic stack | Elastic Stack | `dock` magnifies icons; this expands panels in a row | **build** — `elasticstack` |
| Cards fanning out of a nav trigger | Verse Cards | `speeddial`/`fab` fan buttons, not a deck of cards | **build** — `deckfan` |
| 3D perspective carousel | Perspective / Cylinder / Diagonal Carousel | `carousel` is a flat drag shelf; the 3D ring is a new geometry | **build** — `coverflow` (perspective) |
| Typography as the loader | Kinetic Text Loader | our loaders are geometric; a text-based one is a new family | **build** — `kinetictext` |
| Blob morphing search control | Gooey Search | `search` expands a field; this morphs a shape | **build** — `gooeymorph` |
| Animated backgrounds (aurora, rays, light lines) | Backgrounds family | we have no *background scene* styles at all | **build 3** — `aurora`, `rays`, `lightlines` |
| Hover-revealed preview rows | Image Reveal List, Cursor Card | list rows that reveal an image on hover | **build** — covered by `cursorcard` + `reveal` |

That is **17 buildable patterns**, most of them small.

### Skip, and why

| Their component | Why we skip it |
|---|---|
| Liquid Metal, Ripple Displacement Slider, Scroll Dissolve, Twisting Ribbon, Liquid Ocean, Fluid Morph Background | WebGL/three.js shaders — a zero-dependency WAAPI library cannot ship them, and faking them in CSS looks cheap |
| Model Viewer, Solar System, Interactive Particles, 3D Books, Typing Keyboard | canvas/three.js scenes, not UI motion |
| Creepy Button (tracking eyes) | needs character art, which is not a motion primitive |
| Bento grids, Staggered Grid, Pricing Section/Tiers, Testimonials, Animated Footer, Notch/Mega-Menu Navbars, Search Modal, Share Sheet | full blocks built from pieces we already own (`menubar`, `command`, `actionlist`, `tabbar`, `sharebar`, `stepperinput`, `segment`); a block is a composition, not a new style |
| Interactive Keyboard | `kbd` already mirrors a key press; theirs mirrors every key |
| Logo Slider, Stacked Logos, Masked Avatars, Animated Tooltip, FAQ Accordion, Line Hover Link, Stats Counter, Animated Number, ASCII Glitch Ripple, Flip Fade Text | covered by `marquee`, `avatar` groups, `tooltip`/`toggletip`, `accordion`, `linkunderline`, `countup`, `shuffle` |

### What the pass confirms

Vengeance UI and TraceLoop are solving different problems: theirs is a
**landing-page component shelf** (Framer Motion, Tailwind, copy-paste, shaders,
blocks) and ours is a **dependency-free motion layer** a product UI can import.
Where the two overlap, we already match them. Where they go beyond us, it is
almost always either a shader (which we correctly refuse) or a **pointer-driven
pattern** — and that is the honest remaining gap: our catalogue is strong on
*timeline* motion (entrances, loops, state changes) and thin on *pointer
physics* (follow, trail, magnetic, elastic, 3D chemistry).

**Monitoring note:** the *category* of pointer-driven motion was the clearest
gap, and it is now partly closed — `liquidhover`, `glowfollow`, `cursortrail`,
`elasticstack` and `cellglide` shipped from this pass. Of the 80 components: 7
built, 20 already covered, 5 partial, 12 blocks we compose, 21 backlog, 15
refused (WebGL or 3D).

## Batch 6 — accessibility authorities, native systems, motion engines (13/15 ok)

`scripts/research_scrape.py 6` read Inclusive Components, the A11y Project,
WCAG 2.2 Quick Reference, Apple HIG, Material 2, Ionic, Flutter Material,
Anime.js, Rive, Theatre.js, the design-tokens spec, Observable Plot and
Storybook autodocs (React Native Paper and Lottie returned 404 and were
skipped). Records: `.audit/research/batch-6.json`.

This pass was not about widgets again — it was about the two things the
library can still get wrong: **accessibility discipline** and **native
vocabulary**. Findings:

| Name | Where | What it is | Our status | Decision |
|---|---|---|---|---|
| Chips | Material 2, Inclusive Components | tag/input/filter chips, with a remove action | none (badge only) | **add** (medium) — a chip with `onRemove` is a real gap |
| Bottom navigation | Material 2 | the mobile bar of 3–5 destinations | none | **add as a block** (low) — Navbar covers desktop only |
| Time picker | Material 2 | hour/minute selection | none | backlog (low); pairs with the date picker |
| Toggletip | Inclusive Components | a tooltip with interactive content, opened by a button | `TooltipLoader` is hover-only | **add as an option** (medium): `interactive: true` |
| Theme switcher | Inclusive Components | light / dark / auto with a travelling indicator | none | **add** (low) — composes `SegmentLoader` |
| Toggle buttons | Inclusive Components | a pressed/unpressed button, not a switch | partial (`segment` multiple) | covered by `SegmentLoader(multiple)` |
| Notifications / status messages | Inclusive Components, WCAG 2.2 (SC 4.1.3) | the live-region pattern for "saved", "3 new items" | `aria-live` used ad hoc | **adopt as a docs rule**: name the pattern in Accessibility |
| Design tokens format | tokens spec | the W3C file format for tokens | our tokens are CSS custom properties | reference only — no change |
| Motion engines (Anime.js, Rive, Theatre.js) | each docs | keyframe/timeline state machines, scrubbing | WAAPI + CSS is our layer | reference only — confirms no runtime dependency is needed |

What it adds up to: **three real additions** (chips, toggletip as an option,
theme switcher), one block (bottom navigation), and a documentation rule that
matters more than any of them — every animated state should announce itself
through a live region, not through motion alone. That last one is now the
first bullet of the Accessibility section's practical guidance.

## Batch 5 — the design systems big products ship with (15/15 ok)

`scripts/research_scrape.py 5` read Primer, Polaris, Atlassian, Carbon, Fluent 2,
Material 3, GOV.UK, Geist, Radix Themes, Nuxt UI, PrimeVue, Ariakit, Park UI,
Base UI docs and the MDN ARIA role reference. Records:
`.audit/research/batch-5.json`.

Verdict after three passes of 75+ sources: **the component vocabulary is
closed.** Batch 5 produced four names that 2+ of these systems share and the
first 61 sources never used — and three of those four are page headings
("navigation", "typography", "api reference"), not components. What is left to
learn from this tier is *pattern naming* and *accessibility discipline*, not
new widgets.

The genuinely new names, and what they are worth to us:

| Name | Where | What it is | Decision |
|---|---|---|---|
| ActionList / ActionMenu / ActionBar | Primer | a selectable row list, its menu, and the contextual bar above it | **adopt**: an Action List block is a real gap in the catalog |
| UnderlineNav | Primer | a navigation rail whose active item is an underline | already covered by `TabLoader` + sidebar blocks |
| SegmentedControl | Primer | — | **shipped** (`segment-loader.js`) |
| Autocomplete / SelectPanel / TextInputWithTokens | Primer | comboboxes and a token field | combobox shipped; **tokens field** is a new idea (low) |
| IndexTable | Polaris | a data table with selection and bulk actions | backlog (medium) as a *block*, not a loader |
| ContextualSaveBar | Polaris | save/discard bar pinned while a form is dirty | backlog (low) |
| CalloutCard | Polaris | a bordered promo card with one action | backlog (low) |
| ContainedList / StructuredList | Carbon | dense list primitives | backlog (low) |
| TaskList, SummaryList, ErrorSummary, Panel, SkipLink, CookieBanner | GOV.UK | patterns, not widgets | **adopt SkipLink + ErrorSummary** as documented blocks: they are the cheapest a11y win we are missing |
| AI Chat, Dashboard, Editor | Nuxt UI | page-level templates | out of scope for a style library |
| MDN ARIA role classes | MDN | widget / landmark / live-region / window / abstract roles | **adopt as a docs reference**: our Accessibility section should name the roles we use per style |

What this pass did **not** produce: a single new motion primitive. Three
independent scraping passes (61 + 66 + 15 sources) have now converged on that
answer, which is the strongest evidence yet that the animation layer is
finished and the remaining work is composition and documentation.

## Batch 4 — 15 more sources, and what they actually added

`scripts/research_scrape.py 4` read Component Gallery, UI Patterns, Preline,
Float UI, Meraki UI, HyperUI, Kibo UI, Once UI, Untitled UI, Tailwind Plus,
Vaul, Sonner, cmdk (13 ok, 2 dead URLs). Records: `.audit/research/batch-4.json`.

The honest result: **almost nothing new about motion**. The names in 2+ of the
new sources are the ones we already cover — breadcrumbs, pagination, tabs,
alerts, buttons, dropdowns, inputs, footers, modals, tables, skeletons,
tooltips, avatars, badges, checkboxes. That repetition is the finding: the
ecosystem has converged on one component vocabulary and we speak it.

What the first 46 sources never named, and these did:

| Name | Where | Our status | Decision |
|---|---|---|---|
| Tree view | Component Gallery, UI Patterns | missing | backlog (medium) |
| File upload / dropzone | Component Gallery, Preline | missing | backlog (medium) |
| Date input / datepicker | UI Patterns, Untitled UI | missing | backlog (medium) |
| Color picker | Preline, Untitled UI | missing | backlog (low) |
| Rich text editor | Component Gallery | missing | **skip** — not an animation surface |
| Empty state | Component Gallery | block (Empty State) | already shown |
| Quote / blockquote | Component Gallery | block (Testimonial Quote) | already shown |
| Video player chrome | HyperUI, Meraki | missing | backlog (low) |
| Skip link | Component Gallery | missing | adopt as an a11y block |
| Visually hidden | Component Gallery | missing | adopt as a CSS utility, not a component |
| Heading / typography | Component Gallery | partial (design tokens) | already handled in DESIGN.md |

## Full shadcn/ui inventory (66 components read)

A separate, complete pass over ui.shadcn.com — every component page, not just
the index — is written up in [SHADCN_INVENTORY.md](SHADCN_INVENTORY.md).
Result: 27 covered, 13 partial, 7 block-only, 15 missing, 4 not-applicable.
The missing set is composition, not motion: segmented controls, context menus,
chat surfaces, split panes, date pickers, application menubars.

| Gap | Evidence | Decision | Priority | Status |
|---|---|---|---|---|
| Button group / toggle group (segmented control) | shadcn `button-group`, `toggle-group`; 3 sources | add as a component | high | **shipped** — `segment-loader.js`, harness 26/26 |
| Context menu (right-click) | shadcn `context-menu`; DropdownLoader is click-only | add as a component | medium | **shipped** — `contextmenu-loader.js`, harness 20/20 |
| Chat surfaces (message, bubble, message-scroller) | shadcn `message`, `bubble`, `message-scroller`; Inbox block is a list | add as components | medium | **shipped** — `chat-loader.js` (21/21) + `thread-loader.js` (16/16) |
| Resizable split panes | shadcn `resizable`; no draggable divider anywhere | add as a component | medium | **shipped** — `split-loader.js`, harness 21/21 |
| Date picker | shadcn `date-picker`; only a static calendar block | add as a component | medium | backlog |
| Questionnaire / survey flow | shadcn `questionnaire`; Stepper block is static | compose from stepper + radio | low | backlog |
| Inline marker | shadcn `marker` | add | low | backlog |
| Reasoning / tool-call trace block | shadcn `trace` | add | low | backlog |
| Attachment chip with upload progress | shadcn `attachment` | add | low | backlog |

## Passes at a glance

| Pass | Sources | Records | What it was for |
|---|---|---|---|
| 1–3 | 46 catalogs | `batch-1..3.json` | the component vocabulary of the animated-UI ecosystem |
| deep | 22 detail pages + repos | `deep-*.json` | how the leaders implement (measurement, snapping, easing) |
| 4 | 15 pattern catalogs | `batch-4.json` | confirmation + the first genuinely new names |
| shadcn | 66 component pages | `shadcn/*.json` | a complete single-library inventory to test coverage |
| 5 | 15 big design systems | `batch-5.json` | do product teams ship something we lack? |
| 6 | 15 a11y/native/motion | `batch-6.json` | accessibility discipline and native vocabulary |
| 7 | 82 pages | `vengeance/inventory.json` | a Framer-Motion landing-page library: pointer-driven motion |
| 8 | 16 sources | `batch-7.json` | engines and platform APIs: FLIP, scroll-driven CSS, view transitions |

**Total: 277 sources read.** The conclusion after all of them is stable: the
component vocabulary is closed, the animation layer is ahead of the field, and
what remains is composition (chips, action list, index table, bottom nav),
accessibility discipline, and documentation.

## Gap table (what the consensus says we are missing)

| Source(s) | Category | Item | Technique worth taking | TraceLoop | Gap | Decision | Priority | Status |
|---|---|---|---|---|---|---|---|---|
| HeroUI, Radix, Base UI, Mantine, shadcn, Ant, Chakra, Headless UI, Flowbite, Ark, Origin UI, MUI | component | Avatar (+ group) | presence ring drawn as an SVG stroke; initials fallback; group overlap that fans out on hover | none | no avatar at all | **add** | high | **shipped** — `avatar-loader.js`, harness 34/34 |
| Mantine, shadcn, Base UI, Ark, HeroUI, Ant, Flowbite, Origin UI, SmoothUI, Animate UI | component | Pagination | indicator that travels between page numbers instead of jumping; path-drawn underline | tab loader only | no pager | **add** | high | **shipped** — `pagination-loader.js`, harness 36/36 |
| shadcn, HeroUI, Mantine, Animate UI, Animata, Hover.dev, Origin UI | component | Carousel | pointer-drag with snap + velocity, keyboard, no library | none | no carousel | **add** | high | **shipped** — `carousel-loader.js`, harness 31/31 |
| Mantine, Ant, DaisyUI, Flowbite, Origin UI, Ark | component | Rating | stars fill in sequence with a small overshoot; partial fill by stroke | none | no rating | add | medium | **shipped** — `rating-loader.js`, harness 33/33 |
| shadcn, Motion Primitives, Ant, Mantine, DaisyUI, Flowbite, Origin UI | component | Kbd | key cap with a press-state; used inside command/tooltip blocks | none | no key cap | add | medium | **shipped** — `kbd-loader.js`, harness 33/33; real `<kbd>` caps that drop onto their own edge, `listen:true` matches the exact modifier set |
| Magic UI, Animata, React Bits, Aceternity | component | Beams | a light traveling along a path between two nodes | dot/trail only | nothing that connects two elements | add (node-to-node component) | medium | **shipped** — `beams-loader.js` measures both nodes and builds the path; harness 11/11 |
| Motion Primitives, Magic UI, Hover.dev | interaction | Magnetic | element leans toward the pointer, springs back | none | no magnet | add | medium | **shipped** — `magnetic-loader.js`, harness 11/11 |
| Motion Primitives | interaction | Tilt | 3D tilt driven by pointer position with a clamped angle | flip (entrance only) | no pointer-driven tilt | add | medium | **shipped** — `tilt-loader.js`, harness 22/22 |
| Motion Primitives, Magic UI, Animate UI, Aceternity | animation | In-view reveal | entrance on first intersection, once, with stagger | none (playground-only) | no scroll reveal | add | high | **shipped** — `reveal-loader.js` (one shot, staggered, `once` off by opt-in); harness 13/13 |
| Motion Primitives | animation | Scroll progress | progress tied to scroll position, not time | progress (determinate) | no scroll-linked bar | add | medium | **shipped** — `scrollprogress-loader.js` (passive listener + one rAF); harness 16/16 |
| Magic UI, Motion Primitives, Eldora | component | Combobox / autocomplete | filtered listbox under an input, keyboard-first | dropdown + input | no filtering listbox | compose from existing (block) | medium | **shipped as a component** — `combobox-loader.js` (aria-activedescendant, arrows/Enter/Escape/Home/End); harness 22/22 |
| Magic UI, Animate UI, Dribbble | component | Text rotate / loop | one word swaps for another with vertical motion | shuffle, typewriter | no word-swap | add | low | **shipped** — `textrotate-loader.js` (slot measured from the widest word); harness 14/14 |
| Magic UI, Motion Primitives | component | Dock | neighbour-aware magnification with spring | none | no dock | add | low | **shipped** — `dock-loader.js`, harness 10/10 |
| Magic UI | animation | Confetti | particle burst on success | like burst (ring only) | no confetti | skip until a use case lands | low | rejected |
| Magic UI, Aceternity | background | Meteors, aurora, particles, dot field | canvas/WebGL ambience | none | decorative | skip — no path-driven fit, heavy paint | low | rejected |
| React Bits, Aceternity | interaction | Cursor trails, splash cursor | pointer-following paint | none | decorative, main-thread heavy | skip | low | rejected |
| Magic UI, Motion Primitives | effect | Progressive blur | layered blur masks at an edge | marquee mask | reusable as a utility | adopt inside marquee only | low | done |
| Magic UI (Shiny Text), uiverse, Hover.dev | animation | Shimmer / shine | a masked band travelling across a surface; silhouette never changes | pulse (ring) | no shine | **add** | high | **shipped** — `shimmer-loader.js`, harness 26/26; the Pricing Popular and Icon Buttons blocks now use it instead of a pulsing ring |
| GSAP, Motion | technique | Easing + stagger vocabulary | expo/back curves, staggered delays as data | own easing tokens | — | adopt curves in new styles | — | done |

## Techniques learned (and where they went)

- **Derived, not hardcoded, geometry.** The strongest libraries compute layout
  from measurement at runtime (`getBoundingClientRect`, `getTotalLength`) instead
  of shipping magic numbers. TraceLoop already did this for paths; the three new
  styles below extend it to cards and avatars.
- **Animate the seam, not the container.** A pager/tab reads as one gesture when
  a single indicator travels; the items themselves never animate position.
- **One overshoot, then hold.** A single `cubic-bezier(.34,1.56,.64,1)` settle
  beats multi-stage bounce sequences — adopted for the rating and avatar pops.
- **Velocity-aware snapping.** Drag interactions feel finished when release
  velocity decides the target index (the carousel below), not distance alone.
- **Respect reduced motion at creation.** Every inspected library either checks
  once at mount or not at all; checking once keeps controllers cheap and is what
  TraceLoop already does.

## Deep pass — detail pages and repositories (22 inspected)

The catalog pass tells you *what* exists; the deep pass reads the component pages,
their documented options and their source listings to learn *how* each is built.
Every page below returned 200 and was inspected (`scripts/research_deep.py`,
records in `.audit/research/deep-*.json`).

| Page inspected | What the implementation does | TraceLoop response |
|---|---|---|
| Magic UI — Marquee | duplicates the content once, animates the track by exactly one copy's width, exposes a `--duration` CSS variable, `reverse` and `pauseOnHover`, and fades both edges with gradient masks | already matched by `MarqueeLoader` (two copies, copy-width travel, mask, hover pause); `direction` covers `reverse`. Duration is derived from `speed`, which is more useful than a magic duration |
| Magic UI — Animated Beam | "an animated beam of light which travels along a path"; the demo measures several DOM nodes with refs and builds the connecting path at runtime | confirms beams only make sense as a node-to-node component (a single-path beam would duplicate `DotLoader`'s `trail`). Logged, not built |
| Magic UI — Number Ticker | spring-animated value with `startValue` and `decimalPlaces` | `CountUpLoader` already animates decimals/prefix/suffix; kept |
| Magic UI — Dock | magnification computed from each icon's distance to the pointer, spring-damped, `direction` | logged as a future style (interaction quality, not path motion) |
| Motion Primitives — Tilt | pointer position → clamped rotateX/rotateY, tuned by `springOptions` | logged (future style) |
| Motion Primitives — Magnetic | element leans toward the pointer inside an `actionArea`, spring return | logged (future style) |
| Motion Primitives — In view | one animation when the element enters the viewport, or when fully visible | logged — high value, and our playground's own IntersectionObserver could be offered as a style |
| Mantine — Pagination | `total` / `value` / `onChange` / `data` (custom labels), sibling windowing, plus a "Page 1 of 20" summary label | adopted: `PaginationLoader` uses `pages`/`current`/`onChange` and a `window` option for the same traversal |
| Mantine — Avatar | `src`, `name` (initials), `size`, `radius`, `allowedInitialsColors`; groups via `Avatar.Group` with `total` | adopted: initials + `size` + group `spill` (`+N`), with a presence ring instead of a colour list |
| Radix — Avatar | defers the fallback by `delayMs` so an image loading fast never flashes initials | logged as an idea (only relevant once images land) |
| HeroUI — Avatar | `status` values (online/offline/busy/away), `isBordered`, `showFallback` | adopted: `presence` = `online`/`busy`/`away`/`offline`, ring drawn as a stroke |
| shadcn — Carousel | delegates to Embla: drag with velocity snapping, `loop`, `align`, keyboard arrows, an imperative API handle | adopted the behaviour: drag + velocity snap + arrows + `loop`, implemented directly (no dependency) |
| Embla — carousel engine | the actual physics: pointer delta drives translate, release velocity picks the snap index | adopted as the snapping rule in `CarouselLoader` |
| React Bits / Motion Primitives / Magic UI / shadcn repos | MIT-licensed, component-per-file, copy-in registries | confirms our architecture (one file per style, no runtime deps) is the same shape; nothing copied |
| 21st.dev, uiverse, Hover.dev | community registries; overwhelmingly React+Tailwind copies of the above | inventory only — no new techniques beyond the sources above |

### Techniques taken from the deep pass

1. **Measure nodes, don't assume geometry** (beam, dock, tilt): every one of these
   reads live layout. `AvatarLoader`'s group overlap and `PaginationLoader`'s
   indicator are measured the same way.
2. **Velocity decides a drag's target** (Embla/shadcn): the carousel snaps by
   release velocity, not distance — the single biggest feel difference in any
   drag component.
3. **Status is data, not decoration** (HeroUI avatar): presence is an enum the
   component understands, so the ring and dot can never disagree.
4. **Windowing belongs to the pager** (Mantine): a pager with 40 pages must not
   render 40 buttons; `window` collapses the middle into an ellipsis.
5. **A fallback delay prevents a flash** (Radix): show the placeholder only after
   a short delay, so fast content never flickers. Noted for a future image avatar.

---

## Phase 33 — final report

**Sources explored:** 46 in the catalog pass (44 direct + 2 that 404'd and were
replaced with their site roots), plus 22 deep pages in the second pass
(15 component detail pages, 4 repositories, 2 engine docs, 1 registry) = **68
page/repo inspections**, every one returning 200 and parsed.

- Inspected successfully: 46 catalog pages, 22 deep pages — 68 total.
- Inaccessible: `ark-ui.com/docs/overview/introduction` and
  `tremor.so/docs/components` (both 404, replaced). Nothing else failed.
- Not useful enough to keep: Dribbble, Mobbin, Collect UI, UI Garage, One Page Love
  yielded layout inspiration only (no component technique we could adopt
  without copying a design); recorded, not mined further.

**Discovered:** 1,300+ named items across the 46 catalogs; reduced by the
consensus pass to the 50 names that ship in 3+ sources. Of those, TraceLoop
already covered 31.

**Added (this phase, all tested):**

| Style | File | Consensus | Harness |
|---|---|---|---|
| AvatarLoader (+ group) | `src/styles/avatar-loader.js` | 12 sources | 34/34 |
| PaginationLoader | `src/styles/pagination-loader.js` | 10 sources | 36/36 |
| ShimmerLoader | `src/styles/shimmer-loader.js` | 5 sources | 26/26 |

Cards: Avatar Presence, Avatar Group, Pager, Shine Badge (Components). Existing
blocks upgraded to use the new style: **Pricing Popular** and **Icon Buttons**
(shine + accent border + accent icon + one soft lift replacing a pulsing ring).

**Existing components improved:**
- `InputLoader`: the underline no longer leaves a dot when it retracts (root
  cause: a zero-length dash with round caps; it now slides a full-length dash's
  offset, so no frame can contain a zero-length dash), and a `value` now paints
  as the field's resting state instead of an empty box.
- `TimelineLoader`: `revealed` implemented (Phase 24).
- Blocks: FAQ Reveal's dead gap, Invalid Field's strikethrough-looking wavy
  line → a plain static text underline, Auth Card Flip's Sign up/Log in
  triggers (double-fire cancelled the swap).

**Duplicates avoided:** beams (would duplicate `DotLoader.trail` as a single
path — logged as a node-to-node component instead), number ticker (covered by
`CountUpLoader`), marquee (covered), text shimmer (covered by the new shine),
sheet (covered by drawer), meter (covered by progress).

**License:** every source read is MIT or public documentation. Nothing was
copied: each style above is original TraceLoop code written against the
technique, not the implementation. No attribution required beyond this record.

**Techniques learned:** measured geometry over magic numbers; velocity decides a
drag's snap; status as data, not decoration; windowing belongs to the pager;
one overshoot then hold.

**Tests performed:** `npm test` (SMOKE 71 files / AUDIT 172 cards, 45 styles /
REGISTRY 172 configs, 56 categories, 41 styles), full build (38 CSS parts), all
style harnesses green.

**Remaining opportunities (next batch):** rating, kbd, in-view reveal, scroll
progress, magnetic, tilt, dock, node-to-node beams, combobox composition, OTP
verification flow.

## 3D homepage templates — reference catalog (awesome-casestudy, 152 entries mined)

Scraped from luruke/awesome-casestudy (raw README via Scrapling). The
entries that are actually 3D HOMEPAGES — what pattern each proves, and
what our equivalent already has or would need. Inventory only; every
implementation stays original.

### The five structural patterns

1. **The object hero** — one signature 3D object centre-stage, type
   beside or over it, the object idle-animating so the page breathes.
   Proven by: Lusion (case study of Lusion, awwwards SOTM), Taotajima.jp
   (WebGL deconstruction), Akaru 2019 (codrops). Ours: the paths-in-space
   hero is exactly this pattern; the short-focal pass closed the depth
   gap. KEEP.
2. **The world** — the whole page is a navigable 3D scene; navigation
   IS the interface. Proven by: Bruno Simon's portfolio (medium case
   study). Ours: NOT NEEDED — a component library's home must stay a
   catalogue; a world hides the product.
3. **The data globe** — a globe/earth as the hero device carrying real
   data points. Proven by: Stripe's interactive globe (stripe.com/blog/globe).
   Ours: WireGlobeLoader is the primitive; a block recipe (globe +
   pinned stats) could compose it. NEW VARIANT, low priority.
4. **HTML-in-WebGL hybrid** — the DOM content itself projected into the
   3D scene; scroll moves the camera through real content. Proven by:
   Martin Laxenaire's portfolio 2021 (medium). Ours: RESEARCH FURTHER —
   the cost (a DOM-to-texture pipeline) outweighs a catalogue's needs.
5. **Scroll-driven camera through a scene** — the page's scroll moves
   the camera along a path; sections are stations. Proven by: Google
   Cloud Infrastructure experience (hellomonday), We Cargo (epic).
   Ours: the backdrop's scroll descent is a whisper of this. A full
   version would fight the catalogue. NOT NEEDED beyond the backdrop.

### Case studies worth reading for craft (not patterns)

- Prior Holdings / Orano Innovations — corporate 3D homepages that keep
  type legible over full-bleed scenes: the quiet-zone problem we just
  solved on the backdrop.
- Chang Liu Portfolio V4, Portfolio of Bruno Arizio — portfolio
  homepages where the 3D is ONE element in an otherwise editorial
  layout — the restraint our own home should keep.
- Netflix: Our Planet, Chile20 (Active Theory) — scene-to-section
  transitions; the scroll grammar.
- Journey's Sand Shader (Alan Zucconi) — shader craft reference for
  any future terrain/sand style.
