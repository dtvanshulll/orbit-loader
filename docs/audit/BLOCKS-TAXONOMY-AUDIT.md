# Blocks Taxonomy Audit — grouping gaps across styles, blocks, and animations

Answers: what's grouped, what isn't, what's scattered, and what's missing.
Checked 2026-12-02 against the current repo state.

## Styles (166): fully grouped, no gap here

`catalog/groups.js` is the single taxonomy for every style, and
`scripts/check-groups.js` fails the build if a style is ungrouped, in two
groups, or in a group below 3 members. Running it confirms (counts current
as of the 2026-12-02 taxonomy application, `45b0cce`):

```
GROUPS OK — 166 styles in 13 groups (text:10, buttons:14, forms:21,
controls:11, nav:9, feedback:19, overlays:14, cards:16, media:9, data:11,
loaders:13, transitions:7, scenes:12)
```

**No style is ungrouped.** The "scattered" feeling is not coming from
styles — it's coming from blocks (below).

## Animation demo configs: inherit their style's group

Every `animations/*.js` demo config carries a `style:` key that maps
straight back into the style taxonomy via `scripts/annotate-groups.js`'s
stamping — these are not separately grouped and don't need to be; they're
grouped by construction. Nothing to fix here either.

## Blocks (164 of 349 configs across 26 `scenes-*.js` files): genuinely scattered

Blocks use a free-form `category:` string with **no supergroup layer above
it at all** — unlike styles, there is no `catalog/groups.js`-equivalent
file for blocks. Current state, **re-verified against the live catalog
after the 2026-12-02 block-category moves (`45b0cce`) plus the Comment
Field re-file** — the figures first written here counted differently:

- **164 blocks carry a `category`** (of 349 total configs; the rest are
  style demos, grouped by construction). The earlier "~340 blocks" figure
  counted all configs, not blocks.
- **92 distinct category strings** (was 93 before the moves: three new —
  Recording, Video Player, Finance — replaced four emptied ones).
- **64 of those 92 categories contain exactly one block.** A category with
  one member isn't really a category — it's an unsorted item wearing a
  label.
- The playground's own Blocks rail (per `playground/js/pg-dest.js` and
  `CLAUDE.md`'s binding rule: "the Blocks rail lists those categories as
  plain rows under 'All blocks'") currently has to render all 93 of these
  as flat, equally-weighted rows — a visitor sees "About", "Activity",
  "Annotation", "Article" before they see "Authentication" (10 blocks) or
  "Pricing" (6 blocks), because the rail has no higher-level structure to
  sort by weight or theme.

This is the concrete answer to "scattered": **blocks have categories, but
no groups of categories**, so a 10-member category and a 1-member category
read as equally important rows in the nav.

## Proposed supergroup layer — APPROVED AND APPLIED 2026-12-02

Built as  + BLOCK GROUPS OK — 92 categories in 15 supergroups, 92 of 92 mapped, every block covered (auth-access:12, commerce:17, dashboards:21, forms-feedback:14, nav-shell:15, marketing:8, social-proof:8, messaging:6, content-media:7, status-system:7, search-discovery:4, settings-account:8, scheduling:6, files-uploads:4, utility-misc:27) (in
`npm test`), the playground Blocks rail (one collapsible facet per
supergroup via pg-groups.js's shared facet()), and MCP support
(`traceloop_search`'s `group` filter accepts supergroup ids/labels;
`traceloop_list_categories` nests categories under their supergroups).
The corrected mapping below is what shipped, verbatim.

---
### Original proposal (kept for the record)

This is a *proposal*, not an edit — `catalog/groups.js`'s own header says
grouping must be deliberately authored in one place, and blocks currently
have no equivalent file to edit safely in bulk without a maintainer
decision. If this direction is approved, it should become a new
`catalog/block-groups.js` following the same pattern (one file, consumed
by the playground's Blocks rail and the MCP server, enforced by a
`check-block-groups.js` gate mirroring `check-groups.js`).

### Review findings — the proposal verified against the live catalog

Applying the mapping below mechanically exposed four problems, all cheap
to fix in the proposal before any code is written:

1. **Five categories were unmapped** (8 blocks would have had no
   supergroup): `Dashboard` (1), `List` (2 — Task Queue, Race Standings),
   `FAQ` (2), `Contact` (1 — after the re-file below), `Privacy` (1).
   Natural homes: Dashboard and List → **Dashboards & Data**; FAQ and
   Contact → **Marketing & Landing**; Privacy → **Utility & Misc**
   (Legal is already there).
2. **"Contact" held a mis-filed block**: "Comment Field" is a comment
   composer, not a contact surface — re-filed to **"Feedback"**
   (`scenes-9.js`, same mis-file class as the moves already applied in
   `45b0cce`). "Contact" is now just the Contact Form and maps cleanly.
3. **Several per-group sums in the first draft were wrong**
   (Authentication 13→12, Navigation & Shell 14→15, Status 6→7). The
   corrected sums below include the five formerly-unmapped categories in
   their natural homes. Total: 164 — every block covered exactly once:

   | Supergroup | Blocks |
   |---|---|
   | Utility & Misc | 27 |
   | Dashboards & Data | 21 |
   | Commerce & Payments | 17 |
   | Navigation & Shell | 15 |
   | Forms & Feedback Collection | 14 |
   | Authentication & Access | 12 |
   | Social Proof & Community | 8 |
   | Settings & Account | 8 |
   | Marketing & Landing | 8 |
   | Content & Media | 7 |
   | Status & System States | 7 |
   | Messaging & Communication | 6 |
   | Scheduling & Events | 6 |
   | Search & Discovery | 4 |
   | Files & Uploads | 4 |

4. **Utility & Misc is heavy**: 27 blocks (16% of the categorized blocks)
   in one catch-all. Still far more navigable than 64 unsorted singleton
   rows, but a maintainer may want to split it (e.g. operational vs
   meta/docs) when authoring `catalog/block-groups.js` rather than
   inherit it.

### The 15 supergroups (corrected membership, every category mapped)

1. **Authentication & Access** (12) — Authentication, Onboarding, Security
2. **Commerce & Payments** (17) — Pricing, Checkout, Shopping Cart, Billing, Order History, Product, Product Card
3. **Dashboards & Data** (21) — Chart Card, Data Table, Stats, Reports, Leaderboard, Dashboard, List
4. **Forms & Feedback Collection** (14) — Form, Stepper, Checklist, Poll, Rating, Feedback
5. **Navigation & Shell** (15) — Navbar, Sidebar, Breadcrumbs, Pagination, Menu, Application Shell, Footer
6. **Marketing & Landing** (8) — Hero, Feature Grid, Bento, FAQ, Contact
7. **Social Proof & Community** (8) — Testimonial, Social Proof, Social, Team, Case Study
8. **Messaging & Communication** (6) — Chat, Inbox, Forum, AI Assistant, Annotation
9. **Content & Media** (7) — Gallery, Media, Video Player, Audio Player, Music, Article
10. **Status & System States** (7) — Empty State, Error Pages, Status, Confirmation, Changelog
11. **Search & Discovery** (4) — Search, Listings, Maps
12. **Settings & Account** (8) — Settings, Profile, Customers, Contacts, Integrations
13. **Scheduling & Events** (6) — Calendar, Schedule, Booking, Events, Programme
14. **Files & Uploads** (4) — Upload, File Manager, Download
15. **Utility & Misc** (27) — Developer, Styleguide, Legal, Privacy, Help, Jobs,
    Fundraising, Newsletter, Kanban, Issue List, Recording, Detail Page,
    Activity, About, Education, Services, Finance, Wallet, Banners &
    Toasts, Button

This turns 93 flat rows into 15 collapsible sections (mirroring the
existing styles sidebar's "collapsible header per group with style rows
beneath" pattern from `pg-groups.js`) — the same fix already applied to
styles, just not yet to blocks.

## Near-duplicate / inconsistent category names to reconcile first

Independent of the supergroup question, these should be fixed regardless:

- **"Error Pages"** (2 blocks) — checked: both occurrences use the exact
  same string; no singular/plural split exists. No fix needed.
- **"Button"** (3 blocks) — read all three configs (`Button Loading`,
  `Icon Buttons`, `Destructive Button`): each is a single control plus a
  caption hint, not a composed surface. They are style demos wearing a
  block category. Moving them (e.g. into a "Buttons & Actions" block
  category, or back to the style side) is a maintainer judgment call —
  flagged, not applied.
- **"Pricing" / "Checkout" / "Billing"** — checked: correctly
  differentiated. "Billing" holds the invoice document (a paper artifact,
  deliberately not a checkout flow); "Checkout" holds the pay/confirm
  flows. No block is in the wrong one of the three.

## New animations we lack

See `docs/MICRO-ANIMATIONS.md` for the full cross-checked list. Summary:
**13 candidate new styles** identified after checking all 98 common
micro-animation patterns against the existing 166-style catalog —
`successcheck`, `confetti`, `passwordstrength`, `draghandle`,
`colorpicker`, `signaturepad`, `rangeslider`, `hoveractions`,
`videoscrubber`, `waveform`, `masonry`, `readmore`, `loadmore`. Several are
marked for a quick verification read of a named existing sibling's options
first, since they may already be covered by an option rather than needing
a whole new style (see that doc for which ones and why).

## Recommendation

1. ~~Fix the near-duplicate-naming risks first~~ — done: Error Pages
   verified consistent (2/2 exact string), Pricing/Checkout/Billing
   verified correctly differentiated (Billing holds the invoice document,
   Checkout the pay flows), Comment Field re-filed out of Contact. The
   three "Button" blocks remain a maintainer judgment call (flagged
   above, not moved).
2. Decide whether the 15-supergroup proposal is wanted before anyone
   builds `catalog/block-groups.js` + its check script + the Blocks rail
   wiring — this is a real structural addition (new file, new gate, two
   consumers to update: playground rail + MCP server), not a quick fix,
   so it deserves an explicit go/no-go rather than being built
   speculatively. The review findings above make the proposal
   decision-ready: the corrected mapping covers all 92 categories
   exactly once.
3. The 13 new-style candidates in `docs/MICRO-ANIMATIONS.md` are
   independent of the above and can be prioritized separately (roadmap
   items, one at a time, per this project's "one component at a time"
   standing rule).
