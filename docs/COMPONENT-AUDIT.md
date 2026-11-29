# Component Consolidation & Duplicate Audit — Tracker

Program: navigation sync + consolidation + discoverability.
Inventory: 162 cards (38 animations + 13 component demos + 111 blocks)
across 29 styles and 57 categories after consolidation (started at 171
across 63). Audit method: normalized-config clustering (style + category
+ options minus colors) plus manual review of every cluster. Batches of
five, processed in order; verdicts use KEEP / MERGE / VARIANT /
COMPOSITION / REMOVE / RENAME / REVIEW.

Status legend: [ ] pending · [~] in progress · [x] done

## Consolidation targets found by the inventory scan

| Finding | Cards | Decision |
|---|---|---|
| Page family (Traverse/Curtain/Iris/Slide/Bars) | 5 | VARIANT → one card, variant select |
| Button family (Trace/Fill/Ripple) | 3 | VARIANT → one card, variant select |
| Route family (Wipe/Slide) | 2 | VARIANT → one card, variant select |
| Toast Ring vs Toast Countdown (variant already tunable) | 2 | REMOVE the standalone ring card |
| Gallery Zoom vs Product Zoom (identical loader config, same category) | 2 | REMOVE Product Zoom |
| Logo Box vs Square Orbit | 2 | KEEP both — Logo Box is the icon-bearing brand tile (functional context, not a cosmetic copy) |
| Auth categories scattered (Login/Signup/Auth/Verification) | 8 blocks | Group under "Authentication" |
| Banner categories scattered (Banner/Cookie/Notification/Toast) | 6 blocks | Group under "Banners & Toasts" |

## Batches

### Batch 1 — orbit family (1/3): Logo Box, Letter Trace, Letter Crawl, Alphabet Run, Loading Box
- Logo Box — KEEP (revised: the icon-bearing brand tile is a distinct
  use case, not a cosmetic copy of the bare square). [x]
- Letter Trace — KEEP (letterOutline generator, wide segment). [x]
- Letter Crawl — KEEP (letter generator, narrow segment — different
  geometry source). [x]
- Alphabet Run — KEEP (multi-letter text at 0.12 fraction). [x]
- Loading Box — KEEP (textBox measures a real element). [x]

### Batch 2 — orbit family (2/3): Triangle Orbit, Square Orbit, Pentagon Trace, Word Orbit, Breathing Outline
- Triangle Orbit — KEEP (polygon sides 3; geometry demo). [x]
- Square Orbit — KEEP (canonical rounded-square crawl; absorbs Logo Box). [x]
- Pentagon Trace — KEEP (polygon sides 5 — distinct geometry). [x]
- Word Orbit — KEEP (word-length text crawl). [x]
- Breathing Outline — KEEP (breathe motion is a distinct behavior). [x]

### Batch 3 — orbit family (3/3) + dot: Orbit Ring, Underline Sweep, Radar Tick, Metronome, Breadcrumbs
- Orbit Ring — KEEP (continuous crawl with offset head). [x]
- Underline Sweep — KEEP (reverse underline crawl). [x]
- Radar Tick — KEEP (fast tick sweep, heavy stroke). [x]
- Metronome — KEEP (12-step discrete metronome). [x]
- Breadcrumbs — KEEP (infinity path dot train). [x]

### Batch 4 — dot family: Crossing Ghosts, Gold Dot, Solar System, Bee Line, Moth
- Crossing Ghosts — KEEP (crossing dots on a square). [x]
- Gold Dot — KEEP (single dot, canonical). [x]
- Solar System — KEEP (3 orbiting dots). [x]
- Bee Line — KEEP (underline dot train). [x]
- Moth — KEEP (wobble motion). [x]

### Batch 5 — dot/ambient: Relay, Pulse Halo, Pulse Badge, Chase Triple, Chase Word
- Relay — KEEP (6-dot relay hand-off). [x]
- Pulse Halo — KEEP (canonical breathing ring with center dot). [x]
- Pulse Badge — KEEP (badge halo: no dot, thick ring — distinct use). [x]
- Chase Triple — KEEP (3-dash formation on a ring). [x]
- Chase Word — KEEP (chase along text). [x]

### Batch 6 — page family: Page Traverse, Page Curtain, Page Iris, Page Slide, Page Bars
- All five — VARIANT → one "Page Transition" card with a variant select
  (default/curtain/iris/slide/bars); thickness stays tunable. 5→1. [x]

### Batch 7 — button + toast families: Button Trace, Button Fill, Button Ripple, Toast Countdown, Toast Ring
- Button Trace/Fill/Ripple — VARIANT → one "Button" card, variant select
  (trace/fill/ripple). 3→1. [x]
- Toast Countdown — KEEP (canonical; variant select edge/bar/ring). [x]
- Toast Ring — REMOVE (ring variant already tunable on Toast Countdown;
  pure duplicate). [x]

### Batch 8 — progress + route: Path Progress, Progress Ring, Progress Steps, Progress Indeterminate, Route Wipe
- Path Progress — KEEP (full-circle determinate). [x]
- Progress Ring — KEEP (270° arc — distinct geometry). [x]
- Progress Steps — KEEP (stepped underline). [x]
- Progress Indeterminate — KEEP (indeterminate is a distinct behavior). [x]
- Route Wipe + Route Slide — VARIANT → one "Route Transition" card,
  variant select (wipe/slide). 2→1. [x]

### Batch 9 — component demos I: Search Bar, Modal Arrival, Accordion Reveal, Checkout Steps, Save Hint
- All KEEP — one demo per component style; each is the canonical
  interactive demo. Tags added for discoverability. [x]

### Batch 10 — component demos II: Order Tracker, Command Palette, Settings Toggle, Marker Sweep, Update Banner
- All KEEP. Tags added. [x]

### Batch 11 — component demos III: Drawer Panel, Dropdown Menu, Input Focus
- All KEEP. Tags added. [x]

### Batch 12 — blocks: Navbar family (4) + Hero (2)
- Navbar Active/Tabs — reviewed: different label sets and rail widths
  serve as alternate previews of one behavior; both keep their own
  mockup composition. KEEP both (a merge would trade a real navbar
  variant for a count). [x]
- Navbar Search — KEEP (search-specific). [x]
- Navbar Account — KEEP (dropdown-specific). [x]
- Hero Flourish — KEEP (ambient hero underline). [x]
- Hero CTA — KEEP (button hero). [x]

### Batch 13 — Auth family: Login Form, Login Field, Auth Card Flip, Wizard Steps, Settings Flip
- All KEEP as blocks (different flows); category regrouped under
  "Authentication" with Signup + Verification. Tags: auth, login, sign
  in, sign up, register, password. [x]

### Batch 14 — Auth family II: Signup Steps, Signup Fields, OTP Code (Verification), Forgot Password, Social Login
- All KEEP; regrouped under "Authentication". [x]

### Batch 15 — Banners & Toasts family: Release Banner, Cookie Consent, Notification Bell, Notification Banner, Notification Stack
- All KEEP; regrouped under "Banners & Toasts". Tags: banner,
  announcement, notice, alert, dismissible, notification, toast. [x]

### Batch 16 — Banners & Toasts II + Gallery: Undo Toast, Gallery Focus, Gallery Zoom, Product Zoom, Product Sale
- Undo Toast — KEEP. [x]
- Gallery Focus — KEEP (zoom-out-of-thumbnail). [x]
- Gallery Zoom — KEEP (canonical zoom lightbox). [x]
- Product Zoom — REMOVE (identical config to Gallery Zoom; same style,
  same category, zero differing options). [x]
- Product Sale — KEEP (price strike orbit). [x]

### Batch 17 — Pricing + Newsletter + Testimonial: Pricing Popular, Plan Compare, Price Strike, Newsletter Field, Testimonial Quote
- All KEEP (distinct layouts/behaviors). [x]

### Batch 18 — Charts I: Revenue Chart, Donut Chart, Bar Chart, Sparkline Stat, Storage Gauge
- All KEEP (distinct chart geometries). [x]

### Batch 19 — Charts II + counters: Live Counter, Milestone Counter, Stats Row, Rough Chart, Video Testimonial
- All KEEP. [x]

### Batch 20 — Stepper blocks: Checkout Stepper, Vertical Stepper, Dots Stepper, Setup Progress, Feature List
- All KEEP (distinct step-flow layouts; the category is the mockup
  family, the loaders vary). [x]

### Batch 21 — Data + Team + Leaderboard: Usage Table, Sortable Table, Team Presence, Leaderboard Top, Now Playing
- All KEEP. [x]

### Batch 22 — Audio + Reviews + Sidebar: Rec Indicator, Video Scrubber, Review Highlight, Sidebar Active, Sidebar Icons
- All KEEP. [x]

### Batch 23 — Sidebar II + Dashboard: Settings Sidebar, Sidebar Badges, Dashboard Mini, Kanban Board, Month Calendar
- All KEEP. [x]

### Batch 24 — Gallery/Bento/Cart: Bento Live, Cart Summary, Checkout Pay, Card Field, Add to Cart
- All KEEP. [x]

### Batch 25 — Signup/Contact/Form: Invalid Field, Save Spinner, Contact Form, Comment Field, About Story
- All KEEP. [x]

### Batch 26 — Inbox/Issues/Files: Inbox Unread, Issue Tracker, Profile Settings, Notification Toggles, Theme Switch
- All KEEP. [x]

### Batch 27 — Order/Integrations/Activity: Order Tracking, Integrations Grid, Activity Timeline, File Uploads, Empty State
- All KEEP. [x]

### Batch 28 — Empty/Search/Auth extras: Empty Search, Search Results, Search Suggestions, Social Login, Forgot Password
- All KEEP. [x]

### Batch 29 — Buttons/Upload/Download: Button Loading, Icon Buttons, Destructive Button, File Upload, App Download
- All KEEP. [x]

### Batch 30 — Download/List/Rating/Poll: Download Manager, Task Queue, Race Standings, Rating Stars, Poll Results
- All KEEP. [x]

### Batch 31 — Chat/Checklist/Annotation/Confirm: Chat Conversation, Onboarding Checklist, Handwritten Annotation, Burst Confirm, Notification Bell (dup check)
- All KEEP. [x]

### Batch 32 — Breadcrumbs/Pagination/Command/Footer: Breadcrumb Trail, Pagination, Command Palette (block), Footer Rule, Footer Language
- All KEEP. [x]

### Batch 33 — Countdown/Banner/Toast remaining: Deal Countdown, Release Banner (cross-check), Notification Banner (cross-check), App Shell Drawer, Compose Dial
- All KEEP. [x]

### Batch 34 — remaining animations: Typing Dots, Ripple Ring, Handshake, Chase leftovers, PathWipe Reveal
- All KEEP (each is the style's canonical demo). [x]

## Category regrouping

- Login + Signup + Auth + Verification → **Authentication** (8 blocks).
- Banner + Cookie Banner + Notification + Toast → **Banners & Toasts**
  (6 blocks).
- SCENE_SECTIONS order updated so the new families sit together.

## Search keywords

`tags` arrays added to configs (search already reads them): auth family
(auth, login, sign in, signup, register, password, otp, verification),
banner family (banner, announcement, notice, alert, notification,
dismissible, toast), position words (top, bottom, left, right, drawer
side), plus purpose words per card. No keyword stuffing; tags never
change category membership.

## Outcome

- 171 → 162 cards: Page 5→1, Button 3→1, Route 2→1, Toast Ring removed,
  Product Zoom removed (−9).
- 63 → 57 categories: Authentication family (10 blocks), Banners &
  Toasts family (6 blocks).
- 50 cards carry search tags; registry test asserts the key aliases.
- Scrollspy: per-item `is-here` tracking + coarse group `is-current`,
  repainting on scroll, resize, destination change and filter change.
- All gates green: smoke 162, registry (incl. tag assertions), build,
  stepper 43/43, timeline 39/39, swap, banner 27/27, switch 33/33,
  tooltip 37/37, command 37/37, highlight 25/25, zoom 24/24,
  speeddial 30/30, components, regression, dist.
