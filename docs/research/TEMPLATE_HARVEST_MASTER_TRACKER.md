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
