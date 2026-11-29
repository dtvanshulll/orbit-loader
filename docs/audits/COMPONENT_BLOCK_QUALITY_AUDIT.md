# Component & block quality audit

Audit of every Component and Block against
[`docs/design/MOTION_AND_COMPONENT_QUALITY_RULES.md`](../design/MOTION_AND_COMPONENT_QUALITY_RULES.md).
The table is generated from the live configs (`scripts/gen-quality-tracker.js`),
so it cannot drift from the catalog.

## What was wrong

**35 of 108 blocks (32%) led with a looping circular style** — 24 `orbit`,
9 `pulse`, 2 `chase` — nearly all of them as decoration: an orbit crawling along a
table row, a pulse ringing a calendar cell, an orbit circling an empty-state icon.
Components were already clean (0%), so the bias lived in how blocks were authored,
not in the loaders.

Measured before: 32% of Components+Blocks. Budget: 10%.
After: **5 of 135 (4%)**, every survivor
with a written reason.

## Root cause, and what stops it coming back

1. **No classification existed.** Nothing forced an author to say what motion was
   *for*, so "add an orbit" was as cheap as "leave it static". Every config now
   declares `motion: static | micro | state | functional | showcase`, and `npm test`
   fails without a valid one.
2. **No budget existed.** `scripts/audit-catalog.js` now fails the build when looping
   circular styles exceed 10% of Components+Blocks, or when two items in one category
   share the same looping motif.
3. **No written rule existed.** `docs/design/MOTION_AND_COMPONENT_QUALITY_RULES.md` is
   now the source of truth, with pre-build and pre-ship checklists; AGENTS.md carries
   the short version so an agent that never opens it still hits the rule.
4. **"Static" was not a legal state.** There was no way to say "this block is finished
   UI"; now `style: "static"` with `parts: []` is a first-class classification the
   audit and the registry both understand, and the code panel explains it instead of
   emitting an empty import statement.

## Corrections applied

- **30 blocks converted to static UI** (`Remove motion`): the decorative crawl or ring
  was deleted and each note rewritten to describe what the block actually is.
- **Content repaired where removal exposed a wireframe**: Kanban Board now shows real
  tickets with counts that match what is on screen instead of grey placeholder bars.
- **5 kept with a reason** (`Keep (justified)`): Rec Indicator, Pricing Popular,
  Burst Confirm, Handwritten Annotation, Hero Flourish.
- **Components needed no conversions** — none led with a looping motif. The two that
  carry a shine (Pricing Popular, Icon Buttons) use it as a one-shot attention state.

## Motion classes after the audit

| Section | Class | Items |
|---|---|---|
| Animations | functional | 14 |
| Animations | micro | 23 |
| Animations | showcase | 43 |
| Animations | state | 49 |
| Blocks | functional | 21 |
| Blocks | micro | 28 |
| Blocks | showcase | 11 |
| Blocks | state | 17 |
| Blocks | static | 31 |
| Components | functional | 3 |
| Components | micro | 12 |
| Components | showcase | 1 |
| Components | state | 10 |
| Components | static | 1 |

## Per-item table

| Component/Block | Section | Category | Primary style | Motion class | Pulse/Orbit lead | Decision | Status |
|---|---|---|---|---|---|---|---|
| Search Bar | Components | — | search | micro | no | Keep | verified |
| Modal Arrival | Components | — | modal | state | no | Keep | verified |
| Accordion Reveal | Components | — | accordion | state | no | Keep | verified |
| Checkout Steps | Components | — | stepper | functional | no | Keep | verified |
| Save Hint | Components | — | tooltip | state | no | Keep | verified |
| Order Tracker | Components | — | timeline | functional | no | Keep | verified |
| Command Palette | Components | — | command | state | no | Keep | verified |
| Settings Toggle | Components | — | switch | micro | no | Keep | verified |
| Task Checkbox | Components | — | checkbox | micro | no | Keep | verified |
| Plan Radio | Components | — | radio | micro | no | Keep | verified |
| Volume Slider | Components | — | slider | functional | no | Keep | verified |
| Marker Sweep | Components | — | highlight | showcase | no | Keep | verified |
| Photo Compare | Components | — | compare | static | no | Remove motion | verified |
| Update Banner | Components | — | banner | state | no | Keep | verified |
| Drawer Panel | Components | — | drawer | state | no | Keep | verified |
| Dropdown Menu | Components | — | dropdown | state | no | Keep | verified |
| Input Focus | Components | — | input | micro | no | Keep | verified |
| Flip Card | Components | — | flip | state | no | Keep | verified |
| Like Button | Components | — | like | state | no | Keep | verified |
| Avatar Presence | Components | — | avatar | micro | no | Keep | verified |
| Avatar Group | Components | — | avatar | micro | no | Keep | verified |
| Pager | Components | — | pagination | micro | no | Keep | verified |
| Shine Badge | Components | — | shimmer | micro | no | Keep | verified |
| Star Rating | Components | — | rating | micro | no | Keep | verified |
| Tilt Card | Components | — | tilt | micro | no | Keep | verified |
| OTP Verify | Components | — | otp | state | no | Keep | verified |
| Typewriter Line | Components | — | typewriter | micro | no | Keep | verified |
| Social Login | Blocks | Authentication | button | micro | no | Keep | verified |
| Forgot Password | Blocks | Authentication | input | micro | no | Keep | verified |
| File Upload | Blocks | Upload | progress | functional | no | Keep | verified |
| Chat Conversation | Blocks | Chat | typing | showcase | no | Keep | verified |
| Onboarding Checklist | Blocks | Checklist | static | static | no | Remove motion | verified |
| Sparkline Stat | Blocks | Chart Card | progress | functional | no | Keep | verified |
| Rec Indicator | Blocks | Audio Player | pulse | functional | yes | Keep (justified) | verified |
| Handwritten Annotation | Blocks | Annotation | orbit | showcase | yes | Keep (justified) | verified |
| Burst Confirm | Blocks | Confirmation | orbit | showcase | yes | Keep (justified) | verified |
| Price Strike | Blocks | Pricing | static | static | no | Remove motion | verified |
| Live Counter | Blocks | Chart Card | countup | showcase | no | Keep | verified |
| Invalid Field | Blocks | Form | shake | micro | no | Keep | verified |
| Milestone Counter | Blocks | Chart Card | countup | showcase | no | Keep | verified |
| Rough Chart | Blocks | Chart Card | progress | functional | no | Keep | verified |
| Save Spinner | Blocks | Form | button | micro | no | Keep | verified |
| Task Queue | Blocks | List | shuffle | showcase | no | Keep | verified |
| Race Standings | Blocks | List | shuffle | showcase | no | Keep | verified |
| Search Suggestions | Blocks | Search | input | micro | no | Keep | verified |
| Rating Stars | Blocks | Rating | static | static | no | Remove motion | verified |
| Download Manager | Blocks | Download | progress | functional | no | Keep | verified |
| Notification Bell | Blocks | Banners & Toasts | shake | micro | no | Keep | verified |
| Checkout Stepper | Blocks | Checkout | swap | state | no | Keep | verified |
| Follow Button | Blocks | Social | button | micro | no | Keep | verified |
| Stats Row | Blocks | Chart Card | countup | showcase | no | Keep | verified |
| Storage Gauge | Blocks | Chart Card | progress | functional | no | Keep | verified |
| Poll Results | Blocks | Poll | progress | functional | no | Keep | verified |
| Add to Cart | Blocks | Checkout | button | micro | no | Keep | verified |
| Theme Switch | Blocks | Settings | swap | state | no | Keep | verified |
| Video Scrubber | Blocks | Audio Player | progress | functional | no | Keep | verified |
| Gallery Zoom | Blocks | Gallery | zoom | showcase | no | Keep | verified |
| Compose Dial | Blocks | Application Shell | speeddial | static | no | Remove motion | verified |
| Deal Countdown | Blocks | Countdown | toast | state | no | Keep | verified |
| Feature List | Blocks | Feature Grid | static | static | no | Remove motion | verified |
| Release Banner | Blocks | Banners & Toasts | toast | state | no | Keep | verified |
| Footer Rule | Blocks | Footer | static | static | no | Remove motion | verified |
| Usage Table | Blocks | Data Table | progress | functional | no | Keep | verified |
| Plan Compare | Blocks | Pricing | static | static | no | Remove motion | verified |
| Team Presence | Blocks | Team | static | static | no | Remove motion | verified |
| Video Testimonial | Blocks | Testimonial | static | static | no | Remove motion | verified |
| Hero CTA | Blocks | Hero | button | micro | no | Keep | verified |
| Footer Language | Blocks | Footer | dropdown | state | no | Keep | verified |
| Review Highlight | Blocks | Reviews | static | static | no | Remove motion | verified |
| Sidebar Active | Blocks | Sidebar | static | static | no | Remove motion | verified |
| Dashboard Mini | Blocks | Dashboard | progress | functional | no | Keep | verified |
| Revenue Chart | Blocks | Chart Card | progress | functional | no | Keep | verified |
| Kanban Board | Blocks | Kanban | static | static | no | Remove motion | verified |
| Month Calendar | Blocks | Calendar | static | static | no | Remove motion | verified |
| Gallery Focus | Blocks | Gallery | static | static | no | Remove motion | verified |
| Bento Live | Blocks | Bento | static | static | no | Remove motion | verified |
| Cart Summary | Blocks | Shopping Cart | progress | functional | no | Keep | verified |
| Checkout Pay | Blocks | Checkout | input | micro | no | Keep | verified |
| Product Sale | Blocks | Product Card | static | static | no | Remove motion | verified |
| Signup Steps | Blocks | Authentication | input | micro | no | Keep | verified |
| About Story | Blocks | About | static | static | no | Remove motion | verified |
| Vertical Stepper | Blocks | Stepper | static | static | no | Remove motion | verified |
| Dots Stepper | Blocks | Stepper | static | static | no | Remove motion | verified |
| Setup Progress | Blocks | Stepper | progress | functional | no | Keep | verified |
| Inbox Unread | Blocks | Inbox | static | static | no | Remove motion | verified |
| Issue Tracker | Blocks | Issue List | progress | functional | no | Keep | verified |
| Profile Settings | Blocks | Settings | input | micro | no | Keep | verified |
| Notification Toggles | Blocks | Settings | static | static | no | Remove motion | verified |
| Order Tracking | Blocks | Order History | progress | functional | no | Keep | verified |
| Integrations Grid | Blocks | Integrations | static | static | no | Remove motion | verified |
| Activity Timeline | Blocks | Activity | static | static | no | Remove motion | verified |
| File Uploads | Blocks | File Manager | progress | functional | no | Keep | verified |
| Empty State | Blocks | Empty State | static | static | no | Remove motion | verified |
| Search Results | Blocks | Search | search | micro | no | Keep | verified |
| Now Playing | Blocks | Audio Player | progress | functional | no | Keep | verified |
| Contact Form | Blocks | Contact | input | micro | no | Keep | verified |
| Notification Stack | Blocks | Banners & Toasts | toast | state | no | Keep | verified |
| Undo Toast | Blocks | Banners & Toasts | toast | state | no | Keep | verified |
| Navbar Search | Blocks | Navbar | search | micro | no | Keep | verified |
| Navbar Account | Blocks | Navbar | dropdown | state | no | Keep | verified |
| Sidebar Icons | Blocks | Sidebar | static | static | no | Remove motion | verified |
| Settings Sidebar | Blocks | Sidebar | accordion | state | no | Keep | verified |
| Button Loading | Blocks | Button | button | micro | no | Keep | verified |
| Icon Buttons | Blocks | Button | shimmer | micro | no | Keep | verified |
| Breadcrumb Trail | Blocks | Breadcrumbs | static | static | no | Remove motion | verified |
| Pagination | Blocks | Pagination | static | static | no | Remove motion | verified |
| Navbar Tabs | Blocks | Navbar | tab | state | no | Keep | verified |
| Sidebar Badges | Blocks | Sidebar | static | static | no | Remove motion | verified |
| Destructive Button | Blocks | Button | button | micro | no | Keep | verified |
| Sortable Table | Blocks | Data Table | static | static | no | Remove motion | verified |
| Donut Chart | Blocks | Chart Card | progress | functional | no | Keep | verified |
| Bar Chart | Blocks | Chart Card | progress | functional | no | Keep | verified |
| Empty Search | Blocks | Empty State | static | static | no | Remove motion | verified |
| Login Form | Blocks | Authentication | input | micro | no | Keep | verified |
| Signup Fields | Blocks | Authentication | input | micro | no | Keep | verified |
| Card Field | Blocks | Checkout | input | micro | no | Keep | verified |
| OTP Code | Blocks | Authentication | input | micro | no | Keep | verified |
| Comment Field | Blocks | Contact | input | micro | no | Keep | verified |
| Auth Card Flip | Blocks | Authentication | swap | state | no | Keep | verified |
| App Download | Blocks | Download | button | micro | no | Keep | verified |
| Wizard Steps | Blocks | Authentication | swap | state | no | Keep | verified |
| Settings Flip | Blocks | Authentication | swap | state | no | Keep | verified |
| Navbar Active | Blocks | Navbar | tab | state | no | Keep | verified |
| Hero Flourish | Blocks | Hero | orbit | showcase | yes | Keep (justified) | verified |
| Login Field | Blocks | Authentication | input | micro | no | Keep | verified |
| Stat Ring | Blocks | Stats | progress | functional | no | Keep | verified |
| FAQ Reveal | Blocks | FAQ | accordion | state | no | Keep | verified |
| Feedback Typing | Blocks | Feedback | typing | showcase | no | Keep | verified |
| Cookie Consent | Blocks | Banners & Toasts | toast | state | no | Keep | verified |
| CTA Fill | Blocks | CTA | button | micro | no | Keep | verified |
| Pricing Popular | Blocks | Pricing | pulse | micro | yes | Keep (justified) | verified |
| Newsletter Field | Blocks | Newsletter | input | micro | no | Keep | verified |
| Testimonial Quote | Blocks | Testimonial | static | static | no | Remove motion | verified |
| App Shell Drawer | Blocks | Application Shell | drawer | state | no | Keep | verified |
| Leaderboard Top | Blocks | Leaderboard | progress | functional | no | Keep | verified |

## Performance (measured in the browser)

Scrolling the whole Blocks section, sampling every third card and summing the
running animations on every live card at each stop:

| | before | after |
|---|---|---|
| peak concurrent running animations | 34 | 24 |
| average per stop | 5 | 3 |
| blocks with any motion at rest | most | 5 justified loopers |

- Before: 32% of blocks carried a perpetual loop, so scrolling the Blocks
  section ran a ring or a crawl on nearly every card near the viewport.
- After: a converted block runs **zero animations at rest** — verified in the browser on
  Breadcrumb Trail, Pagination, Sortable Table, Kanban Board, Empty State, Footer Rule and
  Rating Stars (`running=0` on each).
- The playground already deactivates offscreen cards (Phase 24), so the idle cost of the
  blocks catalog is now markup only.
- **The input caret was perpetual.** Every resting filled field blinked a caret forever
  (34 of the pre-fix peak came from three signup/login blocks). A caret only belongs on a
  field being typed into, so `input.css` now paints it only under `.is-typing` /
  `.is-active`, and the loader sets `is-typing` for exactly as long as characters arrive
  and clears it on blur, success and reset. A resting field shows its value with no
  blinking bar.

## Visual sweep (all 108 blocks)

Scrolled every block, measured the rendered box against its stage and looked for
content escaping it:

- Remaining hits are **not** visual defects: they are the loaders' own overlay
  SVGs (accordion edge, drawer edge), which are `opacity: 0` at rest and clipped
  by their host on purpose.
- One real improvement came out of the sweep: an overlay SVG that had not been
  measured yet floated at its static position (below the content) instead of the
  top-left, so the injected frames are now anchored (`top: 0; left: 0`) in
  `accordion.css` and `drawer.css`.
- **Kanban Board** was the one card that read as a wireframe: grey placeholder
  bars and a count that disagreed with the visible cards. It now shows real
  ticket titles, labels and counts that match what is on screen, and its column
  heights no longer overflow the box.

## Added during the audit window

- **KbdLoader** (component, `micro`) — the research backlog's next gap: a shortcut as
  real `<kbd>` caps that drop onto their own edge while held, then stay perfectly still.
  Classification rule applied: a shortcut's motion is a press state, never a loop.

- **CarouselLoader** (component, `state`) — drag with release-velocity snapping,
  arrows, dots and keyboard; classified `state` because it only moves when the
  user moves it (no autoplay by default, by policy).

## Honest limitations

- This pass covers classification, decorative-motion removal and the worst content gaps.
  It is not a typography/layout redesign of all 108 blocks: some static blocks still show
  placeholder-style bars where real copy would be better (logged for the next batch).
- FPS was not profiled with devtools. The performance claim here is measured as the
  *count of running animations*, not as frame timing.
