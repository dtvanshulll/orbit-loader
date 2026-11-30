# Template harvest — master tracker

Batch 1 of the multi-source harvest: licence verification **before** any
download, then source inspection, then implementation into TraceLoop's own
architecture. No repository is committed; everything lives under
`.tmp/template-harvest/` (gitignored).

Method note: every licence verdict below comes from the repository's own
`LICENSE*` file fetched at `HEAD`, not from GitHub's metadata badge. Where no
licence file exists the repository is rejected even when its badge claims MIT.

## 1. Licence audit — seeds (36 checked)

`MIT` = LICENSE file read and verified · `REJECTED` = no licence file, or a
licence that is not MIT.

| Repository | Licence file | Verdict |
|---|---|---|
| ixartz/SaaS-Boilerplate | LICENSE | **MIT** |
| wasp-lang/open-saas | LICENSE | **MIT** |
| saasfly/saasfly | LICENSE | **MIT** |
| nextjs/saas-starter | LICENSE | **MIT** |
| vercel/nextjs-subscription-payments | LICENSE | **MIT** |
| BuilderIO/mitosis | LICENSE | **MIT** |
| alan2207/bulletproof-react | LICENSE | **MIT** |
| t3-oss/create-t3-app | LICENSE | **MIT** |
| juice-shop/juice-shop | LICENSE | **MIT** |
| ant-design/ant-design-pro | LICENSE | **MIT** |
| PanJiaChen/vue-element-admin | LICENSE | **MIT** |
| coreui/coreui-free-react-admin-template | LICENSE | **MIT** |
| tabler/tabler | LICENSE | **MIT** |
| flatlogic/react-material-admin | LICENSE.txt | **MIT** |
| puikinsh/srtdash-admin-dashboard | LICENSE | **MIT** |
| mmrahmanbappi/100-free-admin-dashboards | LICENSE | **MIT** |
| ColorlibHQ/bootstrap-templates | LICENSE | **MIT** |
| shadcn-ui/ui | LICENSE.md | **MIT** |
| radix-ui/primitives | LICENSE | **MIT** |
| mantinedev/mantine | LICENSE | **MIT** |
| tailwindlabs/headlessui | LICENSE | **MIT** |
| saadeghi/daisyui | LICENSE | **MIT** |
| tanstack/table | LICENSE | **MIT** |
| payloadcms/payload | LICENSE.md | **MIT** |
| withastro/astro | LICENSE | **MIT** |
| immich-app/immich | LICENSE | **REJECTED** — AGPL-3.0 |
| outline/outline | LICENSE | **REJECTED** — Business Source Licence 1.1 |
| saleor/saleor | LICENSE | **REJECTED** — BSD-3-Clause, not MIT |
| medusajs/medusa | LICENSE | **REJECTED** — enterprise terms carve out commercial use |
| FlowiseAI/Flowise | LICENSE.md | **REJECTED** — mixed/partly proprietary |
| ColorlibHQ/sb-admin-2 | none | **REJECTED** — no licence file |
| adminlte/AdminLTE | none | **REJECTED** — no licence file |
| leerob/nextjs | none | **REJECTED** — no licence file |
| nextjs/nextjs-dashboard | none | **REJECTED** — no licence file |
| tremor-legacy/tremor | none | **REJECTED** — no licence file |
| vercel/commerce | none | **REJECTED** — no licence file |

**Result: 25 MIT verified, 11 rejected.** Rejections are recorded so nobody
re-checks them, and the six with no licence file are the important case: a
popular repository is not a licensed one.

## 2. Repositories downloaded and inspected (6)

| Repository | Clones | What it contains | Inspected |
|---|---|---|---|
| tabler/tabler | 111 MB | dashboard UI kit; 13 visual component pages (alert, button, carousel, collapse, dropdown, modal, offcanvas, popover, scrollspy, tab, toast, tooltip, switch-icon) | folder + page inventory |
| ColorlibHQ/bootstrap-templates | 71 MB | **147 HTML pages** across named templates (helm, stratos, cadence, northstar, keystone, atelier, roundtable, liftoff, commerce, ledgerline…) — landing sections, pricing, checkout, blog, lesson, job, case study | page inventory + `ledgerline/pricing.html` structure |
| puikinsh/srtdash-admin-dashboard | 9.9 MB | **56 pages** incl. 401/403/404/500, invoice, chat, file-manager, calendar, datatable, form | `404.html`, `invoice.html`, `index.html` structure |
| mmrahmanbappi/100-free-admin-dashboards | 102 MB | **3,473 HTML pages** across ~100 dashboards, 34 pages each (list/detail/form/settings/report) | folder inventory + `aperture/invoices-detail.html` structure |
| ixartz/SaaS-Boilerplate | 5.5 MB | React/Next SaaS starter: marketing sections, auth, dashboard shell (54 components) | file/component inventory |
| nextjs/saas-starter | 613 KB | Next.js SaaS starter: pricing, dashboard, teams, billing (23 components) | file/component inventory |

## 3. Components and patterns harvested

| Pattern | Source | TraceLoop decision | Where |
|---|---|---|---|
| Error state with an illustrated numeral and two exits | srtdash `404.html` | **implemented** | `Not Found Page` |
| Maintenance/503 page with status pill and timetable | srtdash `500.html`, `403.html` | **implemented** | `Maintenance Page` |
| Invoice document (line items, tax, paid stamp) | srtdash `invoice.html`, aperture `invoices-detail.html` | **implemented** | `Invoice Document` |
| Release note with a vertical spine | Colorlib templates' changelog sections | **implemented** | `Changelog Entry` |
| Secret rows: masked value, reveal, copy | dashboard settings pages (aperture, admitly) | **implemented** | `API Keys Panel` |
| Volume-based pricing calculator with a range slider | Colorlib `ledgerline/pricing.html` | deferred — needs a pricing-calculator contract | — |
| 100-dashboard list/detail/form triad | 100-free-admin-dashboards | deferred — our Data Table + Settings blocks already cover the triad | — |
| Tabler offcanvas and scrollspy patterns | tabler visual pages | rejected — `drawer` + `scrollprogress` already ship them | — |
| SaaS marketing hero/pricing/CTA stacks | SaaS-Boilerplate, saas-starter | rejected — 12 existing SaaS blocks cover these | — |

Every implementation is written from scratch against TraceLoop's palette, grid
and radii. Nothing is copied: the sources supplied composition and state
inventory only.

## 4. New categories created

`Error Pages`, `Billing`, `Changelog`, `Developer` — four block categories added
to `SCENE_SECTIONS`, taking the library to **60 categories**.

## 5. Verification

- `npm test` — 8/8 gates: SMOKE 274 configs, AUDIT 274 cards / 142 styles,
  GROUPS, TOKENS (153 files), PALETTE, GRID (274 boxes on the 4px grid),
  RADIUS, REGISTRY 274 configs / 60 categories.
- Craft audit — **0 findings / 274 cards**.
- Rendered-frame review of all five blocks. Three real defects found and fixed:
  1. **Invoice** — the totals block was clipped by the card's height; the Total
     row was invisible. Box grown 340 → 376, internal spacing tightened.
  2. **API Keys** — the metadata column collapsed to `1fr` and wrapped into
     orphaned fragments ("2h / ago", "created 3 / Sep"). Columns pinned to
     `minmax(0,1fr) 132px 62px 64px`, timestamps `nowrap`, metadata copy
     shortened so it cannot truncate at any width.
  3. **Block cards cannot style inner markup through `styleCss`** — that value
     is written to the box's `style` attribute, so a rule like
     `.tmq-item{…}` is dropped silently. Blocks in this batch use inline styles.
     (Older cards that rely on that pattern are now flagged — see §6.)

## 6. Flagged for later review

- `animations/looping.js` marquee card passes `styleCss: ".tmq-item{…}"`, which
  cannot apply. The item styling there is dead; a scan for other `styleCss`
  values containing `{` would catch the rest.
- Overlap watch: `Changelog Entry` vs the existing `Activity` / `Timeline` block
  — different enough (release notes vs events) but worth a look.

## 7. Deferred to batch 2

Pricing calculator, onboarding wizard, status page, booking slots, article with
sticky TOC, author profile, pricing comparison matrix, data-grid variant with
column controls. Sources for all of them are already on disk (bootstrap-templates
`ledgerline`, `stratos`; the 100-dashboard set).

## Batch 2 — committed (512872f)

Eight blocks from sources already on disk: Pricing Calculator + Pricing Matrix
(stratos/pricing.html), Onboarding Stages (crew/onboarding.html), Service
Status (lodgewise/room-status.html), Booking Slots, Article with Contents
(pressroom/article.html), Author Profile, Data Grid Controls. New categories:
Onboarding, Status, Booking, Article, Profile. 282 cards / 65 categories.

Defects caught on rendered frames: dead space under calculator + onboarding;
pricing-matrix highlight running past the last divider; article reading bar
drawn through the lede (part was anchored to the box — now its own 4px rail).
Wiring bug the new gate caught: the playground never loaded scenes-15.js —
the page's config list was a third hand-kept copy; registry gate now diffs the
page list against the animations directory.

## Batch 3 — committed

Eleven blocks: Help Center, Notification Center, Team Directory, Location
Finder (map + area table), Environment Monitor (sensor tiles + sparklines),
Report Page (acreage pages, 100-free-admin-dashboards); Top Content,
Cohort Retention, Product Detail, Programme Overview, Case Study (northstar,
commerce, northgate, northmark from ColorlibHQ/bootstrap-templates).
New categories: Help, Maps, Reports, Media, Product, Programme, Case Study.
293 cards / 72 categories.

Defects caught on rendered frames: help FAQ clipped (340→400 + trimmed
answer); team names wrapping (avatar 34→30, chip 8.5px, nowrap+ellipsis);
report + case-study bottoms clipped (400→424, 380→420); top-content side
titles wrapping (nowrap); cohort heat steps regraded for contrast
(#e8e6dc/#141413, #6d6c6a/#faf9f5, #45423a/#e8e6dc); dead space trimmed on
team/map/top-content/programme. Two suspected clippings (cohort bottom row,
top-content last row) were measured and are NOT clipped — vision misread
zoom artifacts; the measurement rule held.

Known overlap flagged, kept per err-toward-duplicates: Top Content vs
Leaderboard Top (page pattern vs card pattern).

## Batch 4 — committed

Ten blocks: Record Detail, Record Form, Contract Document, Event Calendar,
Contact Directory (acreage pages + cadence/contacts.html); Property Listing,
Job Posting, Tracklist Release, Menu Page, Donation Appeal (havenhomes,
shortlist, soundstage, tavola, openhands). New categories: Detail Page, Legal,
Contacts, Listings, Jobs, Music, Menu, Fundraising — 303 cards / 80 categories.

Defects caught on rendered frames: record-detail fact rows compressed
(gap 5→8 + line-height); dead space on detail + calendar; contacts meta
promised 12 rows while showing 4 (now "4 of 12 people shown"); property and
job rail labels wrapping (nowrap / 9px); donation caption splitting "214 /
gifts" (deliberate two-line). Donation progress fill suspected under-filled —
measured 82px of a ~120px rail = 68%, matches the config; vision misread.

Skipped as duplicates of existing blocks: season-plan (kanban exists),
applicants-by-country (Location Finder covers map+table), admissions-report
(Report Page), reviews pages (Review Highlight), orders (Order History),
revenue/dashboard/analytics (Chart Card), checkout (three checkout blocks),
vehicle/room/listing details (Product Detail), services (Feature Grid).

## Ideas pass over the component libraries — done

Studied the component inventories of mantine (100+ core components), chakra-ui
(~90), radix primitives (~40), headlessui (~25), primereact (~80), nuxt/ui
(~90) and daisyui. Findings split into two standing docs:

- docs/OPTIMISATIONS.md — runtime (shared rAF ticker, will-change hygiene,
  coalesced pointer events, lazy playground render), interaction primitives
  worth sharing (dismissable layer, roving tabindex, focus trap, positioner),
  API (update() in place of remount), build (bundle-size gate), DX (daisyui's
  agent-skill idea). Two deliberate non-goals recorded.
- docs/BACKLOG.md — 15 high-value component candidates (tour, splitter,
  floating panel, editable, tags input, knob, mention, scroll-top, meter
  group, pick list, tree, cascader, split button, lightbox, data scroller),
  8 block candidates from unmined pages, infrastructure and research next
  steps.

## Batch 5 — committed

Seven blocks: Forum Thread, Lesson Plan, Order Complete, Customers Table,
Event Page, Week Schedule, Styleguide Page (roundtable, syllabus, threshold,
northstar, summit-conf, stonebridge, stratos). New categories: Forum,
Education, Customers, Events, Schedule, Styleguide — 310 cards / 86 categories.

Frames caught: the customers health column ran tight to the right edge
(padding added); everything else clean on first render. Vision misread the
event-page ticket copy ("£11 three days" — actual text "all three days") and
several names; the configs are the source of truth and were checked directly.

The batch-5 sources complete the distinctive one-off patterns in the two big
template sets. Remaining unmined material: the 96 landing index pages (hero
and section variants), juice-shop's app patterns, and the docs sites.

## Batch 6 — committed

Seven landing-page sections: Logo Strip, Process Stepper, Company Stats,
Split Hero, FAQ Section, Split Breakdown, Services Band (atelier, bedrock,
fixwell, stonebridge, keystone). New categories: Social Proof, Landing,
Services — 317 cards / 89 categories.

Frames caught: dead space on four cards (heights trimmed) and the stepper's
inactive segments too close to the track (#2b2a26). The "only one segment
lit" claim was measured and dismissed — three light runs of 78px then two dim
runs of 80px, exactly as configured.

Overlaps flagged, kept: Company Stats vs Stats Row (landing band vs chart-card
framing); FAQ Section vs FAQ Reveal (section layout vs component).

## Batch 7 — committed (final batch of the run)

Two blocks from juice-shop: Delivery Choice (the checkout step between address
and payment — address restated in full, speeds as priced radio rows, an
unavailable option shown honestly) and Data Export Request (the GDPR page with
its real formats, its still-disabled ones shown disabled, and the challenge
where the law requires it). New category: Privacy — 319 cards / 90 categories.

Defects caught: the request button clipped by the box (332→356, then measured:
button ends 15px above the card border) and the box off the 4px grid (330 —
the grid gate caught it before any browser run).

## Run summary — all sources processed

- 63 seeds licence-audited from their own LICENSE files at HEAD: 36 MIT
  (all cloned and inventoried — 807 HTML pages), 7 other licences, 22 with no
  licence file (rejected, including six popular repos).
- Seven batches implemented: 4 + 8 + 11 + 10 + 7 + 7 + 2 = 49 new blocks and
  25 new categories. Catalogue now 319 cards, 90 block categories, 142 styles.
- Ideas pass over seven component libraries produced docs/OPTIMISATIONS.md
  (runtime, primitives, API, build, DX) and docs/BACKLOG.md (15 component
  candidates, 8 block candidates, infrastructure order of play).
- Every batch verified on rendered frames with a vision read; suspicious
  claims measured in pixels before being believed; three vision misreads were
  dismissed by measurement (cohort bottom row, top-content last row, stepper
  segments, donation bar fill).
- Gates green at every commit; the registry gate written mid-run caught two
  real drift bugs (scenes-15 never loaded; scenes-16/17 never loaded) and the
  token gate caught one off-palette hex.

## Optimisation + component programme — done

Both registers implemented:

- OPTIMISATIONS.md: all 15 items closed (one already shipped, one verified
  pre-existing). Shared rAF ticker with 4 styles migrated and seat-count
  verified; will-change hygiene on 6 stylesheets; coalesced pointer events on
  6 styles; four interaction internals (roving, focus-trap, dismissable,
  positioner) adopted by modal/drawer/contextmenu/popover; update() live
  retune on Orbit + Progress with Tune preferring it over remount (Tune
  harness 20/20); bundle-size gate in npm test; SKILL.md; MCP fields filter.
- BACKLOG.md: 10 new styles implemented and wired end to end (5 of the 15
  candidates already existed — coachmark/split/taginput/meter/treeview; the
  doc now says so). Plus traceloop_get_docs (structured per-style API +
  motion + demos) and the React mount gate in npm test.

Defects caught by gates and frames during this programme:
- ThreadLoader.append() with no argument had silently killed the entire
  functionality harness (pre-existing on clean HEAD) — fixed both sides,
  harness back to 104 pass / 0 dead / 0 error.
- SplitButton depended on the container's display; frames caught the caret
  stacked under the main button — layout moved into an inner row the style
  owns, measured sameRow/adjacent true.
- annotate-groups block detection only looked after the style line while
  scene cards declare category before it — one run from stamping all 79
  blocks; scans the whole card now.
- build-css order had the ten new parts triple-listed from a rerun; deduped
  (css back 215K -> 182K).
- Token gate refused invented role names in the new CSS until mapped to the
  real palette roles; bundle gate held +5% until the baseline was raised
  consciously for the ten new styles.

Final counts: 329 cards, 152 styles, 90 block categories, 145 CSS parts.
Gates: 10/10 green including the new bundle and React gates.

## Form-primitive wave — done

The audit's two P1 gaps shipped: DatePickerLoader (ARIA grid calendar,
roving tabindex, popover mode on the shared positioner, month-slide as the
one motion) and TextareaLoader (autosize between row bounds, live counter,
invalid shake with durable text). Catalogue: 331 cards, 154 styles.

Defects the verification caught on the way:
- The ten backlog styles were never in the `styles` export map — wire-backlog's
  map anchor pointed at a single-line form the map had already grown out of,
  and the replace failed silently. All twelve entries added; the gap class
  (silent string-replace failure) is the reason wiring scripts must assert
  their anchors, which wire-forms.py now does where it matters.
- The datepicker demo tripped the polish audit's clip check: the box's
  `display:flex` laid head/week/grid out in a ROW (the SplitButton lesson
  again) — the style now owns an inner `.tldp-panel` block. The audit itself
  also learned to excuse subtrees under a transformed ancestor (a card
  entrance animation mid-flight shifts every descendant's rect), and to
  surface runtime errors on its title instead of hanging on RUNNING.
- Nav buttons were flex-shrunk to 19px — `flex: 0 0 auto` pinned the 24px
  tap target.

Verification: forms-verify 24/24 (month nav, selection, keyboard, min/max,
popover open/Escape, autosize, counter, invalid, label wiring, destroy);
functionality 112 pass; polish audit 331 cards / 0 findings; 10/10 gates.

## Cross-cutting audit wave — done

Four audits the gate set did not cover, all machine-run:

- **Leak audit** (tests/leak-audit.html, runtime): patches listeners,
  timers and rAF, drives all 155 styles through create+destroy, then
  fast-forwards and measures what still fires. One real leak found and
  fixed — Popover left its document-level pointerdown attached after
  destroy (now removed). Element listeners on the detached tree are
  garbage-collected with it and are not leaks; the harness counts only
  window/document targets and post-destroy rAF/intervals. Final: 155
  driven, 0 leaks. Fifteen styles SKIP for want of consumer options
  (path elements, required arrays) — they are covered by the dedicated
  test pages instead.
- **Injection audit**: every innerHTML sink classified. Seven styles
  interpolated consumer DATA (labels, alt text, image URLs, icon paths,
  card fields) into markup unescaped — coverflow, deckfan, elasticstack,
  toaststack, tabbar, creditcard, sharebar — all now escape through a
  local helper. The trusted-markup options (route/thread/carousel HTML
  strings, tooltip/toggletip content, floatingpanel/popover html,
  datascroller rowHtml) stay by design and are documented as
  developer-provided. Runtime proof: tests/xss-verify.html drives all
  seven with a live payload — zero handler attributes injected, zero
  handlers fired, text renders escaped.
- **Dead-code audit**: 13 CSS selectors and 5 documented options nothing
  read. Real finds removed: the legacy .orbit-loader-band line, the
  picklist target hover rule, stickyheader's tsh-title block,
  textilluminate's tti-no-anim class (the JS collapses by early return),
  and five aspirational options that were documented but never
  implemented (actionbar durationMs, lift shadow+touch, otp solutions,
  toaststack tones) — the doc headers feed the MCP get_docs option list,
  so dead options were a false API surface. The remaining 9 selector
  hits are dynamic builds ("tts-" + tone) verified in source.
- **ARIA state audit** (tests/aria-verify.html): drives twelve
  stateful styles and checks the aria attribute agrees with the DOM
  state. Found Modal missing isOpen — every other overlay exposes it;
  added. Rating's single-checked-radio semantics verified as authored.
  Final: 12 pass / 0 fail.

Regression sweep after the fixes: 10/10 gates, functionality 112 pass,
polish audit 331 cards / 0 findings, forms 24/24, hero 19/19.

## Re-audit + removal — done

Every cloned repository was re-audited one by one against the full
catalogue (340 cards at the time, 93 categories, 157 styles — a 917-word
vocabulary of card names, tags, categories and style names) before its
clone was deleted. Method: a scripted inventory of each repo's HTML
pages, TSX and Vue components, diffed against the vocabulary; every
unmatched name triaged by hand against the catalogue and this file's
rejected/deferred lists.

Genuinely new patterns found and implemented (six blocks + one style):

| Harvest | Source | Where |
|---|---|---|
| Digital Wallet (Wallet) | juice-shop wallet + wallet-web3 | `scenes-25.js` |
| Passkeys Manager (Security) | juice-shop manage-passkeys | `scenes-25.js` |
| Lock Screen (Authentication) | srtdash screenlock + bootstrap 08-lock | `scenes-25.js` |
| Chain of Thought (AI Assistant) | shadcn-ui trace examples | `scenes-25.js` |
| Questionnaire (Form) | shadcn-ui questionnaire examples | `scenes-25.js` |
| Password Strength (Form) | bootstrap-templates 06-strength | `scenes-25.js` |
| RichTextLoader (style, forms) | vue-element-admin tinymce, payload lexical | `src/styles/richtext-loader.js` |

Verdicts that closed candidates without a card: Splitter → Split Panes;
dropzone → File Drop; FAB → Action FAB; spotlight → Command palette;
consent banner → Consent Bar; two-factor → OTP Verify; predictive
search → Search Suggestions; order tracking → Order Tracker;
blockquote → Testimonial Quote; careers → Job Posting; saasfly's
decorative effects (meteors, sparkles, glowing text) → rejected by the
motion policy. Markdown/JSON editors: deferred — the editor primitive
now exists; a dedicated markdown editor is a new request.

All 35 clones deleted from `.tmp/template-harvest/repositories/` after
their verdicts were recorded. The tracker, licence audit and batch
history above remain the permanent record. Catalogue after the
re-audit: 340 cards, 93 categories, 157 styles; npm test 14/14 gates
green at every harvest commit.
