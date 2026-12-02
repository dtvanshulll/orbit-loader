## Blocks batch C (scenes-12.js – scenes-16.js)

### Task Queue — category: "List" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`showcase`). Questionable honesty: the note frames this as a real feature ("a priority queue that reshuffles when you click it"), but the config drives it with `intervalMs: 2800` — an auto-cycling interval, not a click handler. Either the note is wrong about the trigger, or the classification should be `functional` (it demonstrates real re-prioritization, not decoration).
- **Grouping (category):** "List" is sensible and shared correctly with Race Standings.
- **Consistency:** Mock copy ("Fix drawer edge flash", "Docs pass on STYLES-UI", "Ship the counter style", "Playground filter fade") is TraceLoop's own internal backlog, not a generic product's task queue. It reads as the library demoing itself rather than a believable third-party UI. `CARD` uses an ad-hoc `box-shadow:0 2px 8px rgba(0,0,0,0.22)` instead of one of the three `--tl-shadow-*` tokens — violates the binding elevation rule.
- **Improvements:** 1) Swap the backlog items for a generic build-queue product (e.g. "Rebuild search index", "Rotate signing keys") so the block doesn't double as internal dogfooding. 2) Replace the ad-hoc shadow with `--tl-shadow-soft`. 3) Reconcile the note's "click it" claim with the actual trigger mechanism.
- **Gaps:** No empty/complete state shown (what the queue looks like with 0 items or after all P0s clear).

### Race Standings — category: "List" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`showcase`), same auto-interval-vs-"click" mismatch as Task Queue.
- **Grouping (category):** Consistent with Task Queue under "List".
- **Consistency:** Names ("K. Virtanen", "M. Okafor", "J. Alvarez", "T. Lindqvist") and gaps ("+0.412", "+0.877") read as plausible racing data — no issues. Same ad-hoc `CARD` box-shadow issue as every scenes-12 block.
- **Improvements:** Use the shared `--tl-shadow-*` token instead of the local `SHADOW` constant (applies to the whole file, not just this card).
- **Gaps:** None significant; this one is close to finished.

### Search Suggestions — category: "Search" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`micro`), but the field auto-loops a simulated typing animation (`durationMs:300, restMs:1800`) with no real trigger — that's closer to `showcase` (demoing the style) than `micro` (a small reaction to a real user action).
- **Grouping (category):** "Search" is sensible, no sibling to compare against.
- **Consistency:** File names ("drawer-loader.js", "dot-loader.js", "docs/drawer.md") are again TraceLoop's own source tree, not a generic file-search result set — same dogfooding tell as Task Queue. No hype words, no stray box-shadow in this card (uses the shared `CARD`, same elevation-token issue as the whole file).
- **Improvements:** 1) Replace the search results with generic filenames unrelated to this repo. 2) Reclassify motion as `showcase` if the loop has no real trigger, or make the field respond to an actual click/focus if `micro` is intended.
- **Gaps:** No "no results" or loading state shown for a search UI, which is a common state worth demonstrating.

### Rating Stars — category: "Rating" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`static`), honest — `parts: []`, nothing animates. A good example of the "static is a valid, complete design" rule.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Rate this trace" / "4.8 · 2,314 ratings" — plausible, no placeholder junk. Card uses the ad-hoc `CARD` shadow (file-wide issue).
- **Improvements:** Minor only — the card is thin content (one label, stars, one stat line); could add a short "what you rated" or a submit affordance to read as a finished rating widget rather than a static display.
- **Gaps:** No indication of whether 4.8 is the user's own rating or an aggregate; no call to action.

### Download Manager — category: "Download" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`functional`), honest — three real states (done/filling/queued) driven by `progress`.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "traceloop-2.0.zip", "playground-assets.zip", "examples-bundle.zip" are the project's own release artifacts, not generic downloads — same dogfooding pattern as other scenes-12 blocks. Ad-hoc `CARD` shadow issue again.
- **Improvements:** 1) Use generic filenames (e.g. "quarterly-report.pdf", "team-photos.zip") so the block reads as a real product feature rather than a TraceLoop self-demo. 2) Token-ize the shadow.
- **Gaps:** No file size or transfer speed shown, which real download managers almost always surface.

### Notification Bell — category: "Banners & Toasts" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`micro`), reasonably honest for a one-shot bell-judder-on-arrival pattern, even though the demo loop repeats every 2.4s for preview purposes.
- **Grouping (category):** "Banners & Toasts" is a stretch for a bell/badge icon with no banner or toast present — this reads more like a "Notification" affordance than a banner/toast. Worth checking against other banner/toast blocks for a closer fit, or splitting a narrower category.
- **Consistency:** "New activity" / "3 mentions since yesterday" — generic and plausible, no issues. Ad-hoc `CARD` shadow again.
- **Improvements:** 1) Reconsider the category — this is a bell/badge notification affordance, not a banner or toast. 2) Token-ize the shadow.
- **Gaps:** None major; this is a tight, finished-looking component.

### Checkout Stepper — category: "Checkout" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`state`), honest — three real states (cart/payment/confirmation) via `swap`.
- **Grouping (category):** "Checkout" is correct and consistent with Add to Cart in scenes-13.js.
- **Consistency:** "TraceLoop license $49" is self-referential (dogfooding), but less egregious than other examples since it's a plausible line item. "Team seats × 3" priced at "$0" is a real data inconsistency — either this should show an actual seat price or say "included", not a bare $0, which reads like an unfinished placeholder. Card total "$49.00" is internally consistent only because the $0 line contributes nothing. Ad-hoc shadow issue again.
- **Improvements:** 1) Fix "$0" — give the Team seats line a real price or relabel it "included". 2) Swap "TraceLoop license" for a generic product name to avoid the dogfooding pattern.
- **Gaps:** No order-number or email confirmation detail on the "Order confirmed" panel beyond "receipt sent to your inbox" — fine for this scale, but a real checkout usually also shows an order ID.

### Follow Button — category: "Social" (animations/scenes-12.js)
- **Start/End (motion field):** Present (`micro`), honest — one-shot fill + check-draw.
- **Grouping (category):** "Social" is sensible and standalone.
- **Consistency:** Avatar "TV" and handle "traceloop" / "animation library" is self-referential (the library following itself), continuing the dogfooding pattern seen across scenes-12.js. Ad-hoc shadow issue again.
- **Improvements:** Use a generic account name/avatar instead of "traceloop" so the block reads as a real social UI rather than the library's own account card.
- **Gaps:** None significant — tight and otherwise complete.

### Stats Row — category: "Chart Card" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`showcase`), reasonable for a count-up-on-load dashboard row.
- **Grouping (category):** Mislabeled — this card contains zero charts, only three plain numbers. "Chart Card" should be reserved for cards that actually chart something (compare Report Page's line chart or Environment Monitor's sparklines). This is closer to "Stats", the category already used by Environment Monitor in scenes-16.js — a clear near-duplicate/merge candidate.
- **Consistency:** "Traces" 12,840 / "Styles" 23 / "Stars" 3,141 are TraceLoop's own GitHub-style metrics (stars, styles) — dogfooding again, and oddly specific to this library rather than a generic product dashboard. Ad-hoc `CARD` shadow (this file also defines its own un-tokenized `SHADOW`).
- **Improvements:** 1) Recategorize to "Stats" and consolidate with Environment Monitor's category. 2) Replace "Styles"/"Stars" with generic KPI labels (e.g. "Users", "Revenue", "Uptime"). 3) Token-ize the shadow.
- **Gaps:** None structural; the three-stat layout itself is clean.

### Storage Gauge — category: "Chart Card" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`functional`), honest — gauge fill + count-up together represent one real value.
- **Grouping (category):** A semicircle gauge is a reasonable fit for "Chart Card" (unlike Stats Row above).
- **Consistency:** "72% of 50 GB used" is plausible and generic. Ad-hoc shadow issue (file-wide).
- **Improvements:** Token-ize the shadow; otherwise fine.
- **Gaps:** No label for what is using the storage (files vs. backups vs. media) — a real storage gauge usually breaks this down, even briefly.

### Poll Results — category: "Poll" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`functional`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Which style next?" with options "Page morph" and "Scroll reveals" are TraceLoop's own roadmap/animation-style names, not a generic poll topic — dogfooding again. "1,204 votes · closes Friday" is plausible phrasing. Ad-hoc shadow issue.
- **Improvements:** Replace the poll topic with a generic product decision (e.g. "Which feature next?" with generic option names) so the block isn't legible as TraceLoop's own internal roadmap vote.
- **Gaps:** None structural.

### Add to Cart — category: "Checkout" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`micro`), honest — one fill + one count-up tied to a single purchase action.
- **Grouping (category):** Correct, consistent with Checkout Stepper in scenes-12.js.
- **Consistency:** "TraceLoop Pro $49.00 · one-time" — again self-referential, but at least consistent with the $49 figure used in Checkout Stepper (a small positive for cross-block consistency). Ad-hoc shadow issue.
- **Improvements:** Generic product name would remove the last dogfooding instance in this pair; otherwise solid.
- **Gaps:** None significant.

### Theme Switch — category: "Settings" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`state`), honest — two real states (dark/light) via `swap`.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Dark mode / on since 8:04 pm", "Light mode / easier on daylight" — plausible, no issues. Ad-hoc shadow issue.
- **Improvements:** Token-ize the shadow; otherwise a clean, finished-reading component.
- **Gaps:** None significant.

### Video Scrubber — category: "Audio Player" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`functional`), honest for the playhead-crawl behavior.
- **Grouping (category):** Mislabeled. The content is explicitly a video ("traceloop-in-90s.mp4", a play triangle, named video chapters) but filed under "Audio Player". This should be its own "Video Player" category or merged into whatever video category exists elsewhere in the catalog — filing a video scrubber under Audio is the kind of category drift the project's taxonomy rules exist to prevent.
- **Consistency:** "traceloop-in-90s.mp4" with chapters "intro", "the FLIP trick", "outro" is self-referential marketing copy for the library itself — dogfooding again, and also oddly promotional ("the FLIP trick") for what's meant to read as a generic UI block. Ad-hoc shadow issue.
- **Improvements:** 1) Recategorize to a video-specific category, not "Audio Player". 2) Replace the filename/chapters with a generic video (e.g. a product demo or tutorial unrelated to TraceLoop).
- **Gaps:** No volume/playback-rate controls, but that's a reasonable omission for this scale of demo.

### Gallery Zoom — category: "Gallery" (animations/scenes-13.js)
- **Start/End (motion field):** Present (`showcase`), reasonable for a self-looping lightbox demo.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Trip photos" / "Click the photo to zoom it" — generic and fine, no hype words, no exclamation marks. However the thumbnail itself carries an explicit ad-hoc `box-shadow:0 2px 8px rgba(0,0,0,0.3)` — a second, file-local violation of the three-token elevation rule distinct from the shared `CARD` shadow.
- **Improvements:** 1) Replace the thumbnail's inline shadow with `--tl-shadow-soft` (or `-pop`, since it floats above the layout). 2) The caption/body text column is thin (three skeleton bars + one line) — add a real caption sentence so it reads as a populated gallery rather than a loading skeleton.
- **Gaps:** The right column looks like a loading skeleton (plain gray bars) rather than finished content — unclear if that's intentional placeholder or an actual gap.

### Compose Dial — category: "Application Shell" (animations/scenes-13.js)
- **Start/End (motion field):** Present but dishonest: `motion: "static"` directly contradicts the block's own note — "The trigger fans its actions out upward with staggered scale-in; closing reverses the stagger." A fanning, staggered scale-in/out is real motion, not a static design. This should be `state` (menu open/closed) or `micro`, not `static`. This is exactly the kind of missing-or-wrong classification the binding rule is meant to catch.
- **Grouping (category):** "Application Shell" is a reasonable catch-all for a dial docked in a host shell, standalone.
- **Consistency:** "Draft tools live behind the dial" is vague placeholder-style copy rather than real UI text — it describes the demo to the viewer instead of being in-product copy. Ad-hoc shadow issue (file-wide `CARD`).
- **Improvements:** 1) Fix the motion classification to `state`. 2) Replace "Draft tools live behind the dial" with real host content (e.g. an actual draft list or empty-state message) instead of meta-commentary. 3) Token-ize the shadow.
- **Gaps:** The host "page" behind the dial is just one line of gray text — too thin to read as a real application shell; needs some actual shell content (nav, list, or content area) around the dial.

### Not Found Page — category: "Error Pages" (animations/scenes-14.js)
- **Start/End (motion field):** Present (`static`), honest — `parts: []`, nothing animates, matches the file's stated intent.
- **Grouping (category):** Sensible, shared correctly with Maintenance Page.
- **Consistency:** "That route is not in this library." reads naturally; "Browse the catalogue" / "Go back" are concrete, non-generic CTAs. No hype words, no exclamation marks, no gradient text. No box-shadow at all in this file — correctly avoids the elevation-token issue seen in scenes-12/13.
- **Improvements:** No issues found.
- **Gaps:** None — this is a complete, finished error page.

### Maintenance Page — category: "Error Pages" (animations/scenes-14.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Consistent with Not Found Page.
- **Consistency:** "We are moving the database to a new host. Nothing is lost — the queue is paused, not dropped." reads like real, confident status copy. Timestamps (14:02/14:25 UTC) and "Affects: Dashboard, API" are concrete, not placeholder.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Invoice Document — category: "Billing" (animations/scenes-14.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Northwind Studio, 18 Kiln Lane, Leeds LS1 4AB" is a plausible UK address. However, the numbers do not reconcile: line items are £480.00 + £120.00 + £90.00 = **£690.00**, but the Subtotal shown is **£780.00** (a £90 discrepancy), and the 20% VAT of £156.00 is calculated against £780, not against the actual £690 line-item sum. This is a real math bug in the mock data, not just a style nit — anyone scrutinizing the invoice would notice it doesn't add up.
- **Improvements:** 1) Fix the subtotal to £690.00 (and VAT to £138.00, total £828.00), or add a fourth line item worth £90 so the displayed £780 subtotal is earned. 2) Otherwise this is a strong, print-appropriate layout.
- **Gaps:** The math inconsistency above is the only real gap; structurally the invoice is complete (billed-to block, line items, subtotal/tax/total, paid stamp).

### Changelog Entry — category: "Changelog" (animations/scenes-14.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Entries ("Order history groups by month and keeps its scroll position.", "The command palette ranks recently used commands first.", "Table headers no longer drift by a pixel on resize.", "Toasts stop animating while the tab is hidden.") are specific and plausible, not generic lorem. No hype words.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### API Keys Panel — category: "Developer" (animations/scenes-14.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Masked keys (`tl_live_••••4f2a`, `tl_test_••••91c7`), realistic last-used timestamps ("2h ago", "6d ago") and scope labels ("read-only", "read-write") read like a real developer settings page.
- **Improvements:** No issues found.
- **Gaps:** None significant — reveal/copy affordances are both present and labeled for accessibility (`aria-label`).

### Pricing Calculator — category: "Pricing" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest — this is a usage-driven recompute shown as a finished static snapshot, not an animation.
- **Grouping (category):** Sensible, consistent with Pricing Matrix (same file) under one "Pricing" category rather than splitting into "Pricing" and "Checkout".
- **Consistency:** Plan names (Starter/Team/Business) and prices (£29/£79/£219) are consistent with Pricing Matrix's table, a nice cross-block continuity. Copy is plain and factual, no hype words.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Pricing Matrix — category: "Pricing" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Consistent with Pricing Calculator.
- **Consistency:** Feature rows (Seats, Guest seats, Release notes, Audit log, SSO/SAML) are concrete and plausible SaaS features; the highlighted middle "Team" column is consistent with the recommended plan in Pricing Calculator.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Onboarding Stages — category: "Onboarding" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest — no parts, no motion.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** The heading ("Set up your workspace") promises a software-setup checklist, but the actual rows ("Offer signed", "Laptop ordered", "First day", "First week") are HR/employee-onboarding items, not workspace-configuration steps. The title and content describe two different onboarding flows — a real content mismatch, not just a style nit.
- **Improvements:** 1) Either retitle to something like "New hire onboarding" to match the HR-flavored checklist, or replace the checklist items with actual workspace-setup steps (connect data source, invite team, configure billing) to match the "Set up your workspace" title.
- **Gaps:** None beyond the title/content mismatch above.

### Service Status — category: "Status" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "90-day uptime 99.98%" header is consistent with the per-service figures (100.00%, 99.95%, 99.90%) once averaged loosely; legend (ok/degraded/outage) is clear and uses tokenized grays, not ad-hoc colors.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Booking Slots — category: "Booking" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Verified the calendar math — "November 2026" with "Wed 18" selected is in fact a Wednesday, and "Mon 16" is in fact a Monday, so the date strip is calendar-accurate, not just plausible-looking. Struck-through unavailable slots ("10:30", "13:00") read as a real, finished state.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Article with Contents — category: "Article" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`functional`), honest — the single reading-progress bar is the one motion on the page, exactly matching the file's stated intent ("the one thing worth knowing").
- **Grouping (category):** Sensible, standalone.
- **Consistency:** The prose ("The Nationwide went first, in the February...") reads like real, specific journalism, not generic filler. No hype words, no exclamation marks.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Author Profile — category: "Profile" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** "Mara Kell", bio, and byline numbers (148 pieces, 12 awards, since 2014) are plausible. The listed article "The town that bought its own high street · 12 Nov" correctly cross-references the Article with Contents block in the same file — good, deliberate continuity rather than an accident.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Data Grid Controls — category: "Data Table" (animations/scenes-15.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Row "0142 · Northwind Studio · £936.00 · paid" correctly cross-references the Invoice Document block's own invoice number and total in the same file — another deliberate, good continuity touch. Other rows (Kite Labs £480.00, Sable & Co £1,240.00, Vertice £310.00, Acme £76.00) are plausible and varied.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Help Center — category: "Help" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** FAQ content ("How do I invite my team?", "Can I export my data?", "How do I switch to dark mode?") is generic SaaS copy, which is fine on its own, but it sits in the same file as Notification Center, Location Finder, Environment Monitor and Report Page, which are all explicitly farm/agriculture-domain content (per the file's own header comment, harvested from an "acreage" template). Mixing a generic SaaS help page with four farm-domain blocks in one file reads as an inconsistent fictional product across sibling blocks.
- **Improvements:** Either give this block (and Team Directory) a farm-domain flavor to match its siblings, or note in the file header that the batch intentionally mixes domains per-block — right now it reads as an oversight rather than a choice.
- **Gaps:** None beyond the domain mismatch above.

### Notification Center — category: "Inbox" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Names (Isaac Hughes, Zoe Ito, Noah Sato, Gabriel Walsh, Wen Kowalski) and content ("Top field drilled with winter wheat", "Vet visit for the dairy herd", "Tractor 2 back from service", "Grain sold: 120 tonnes of barley", "Soil samples sent to the lab") are specific and plausible for a farm-management product — good realism within its own domain.
- **Improvements:** No issues found within this block; see Help Center's note on cross-block domain consistency.
- **Gaps:** None significant.

### Team Directory — category: "Team" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible, standalone.
- **Consistency:** Names and roles (Maya Chen/Admin/invited, Zoe Larsen/Manager/active, Omar Jensen/Analyst/active, Sofia Morris/Support/active) are plausible generic-SaaS content — but, like Help Center, this breaks domain with the farm-themed siblings in the same file (Notification Center, Location Finder, Environment Monitor, Report Page).
- **Improvements:** Same as Help Center — align the domain with the rest of the file, or treat domain-mixing as an explicit, stated choice.
- **Gaps:** None beyond the domain mismatch.

### Location Finder — category: "Maps" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** "Maps" is a reasonable, distinct function (geo visualization) even as a single-use category — no merge needed.
- **Consistency:** Field names ("Top field", "Long meadow", "River field", "Hill paddock") and figures (295/1,471/1,354/409) are internally consistent between the schematic map labels and the "By area" bar list, and match the farm domain of Environment Monitor and Report Page in the same file.
- **Improvements:** No issues found.
- **Gaps:** None significant.

### Environment Monitor — category: "Stats" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest — sparklines and readings are shown as fixed, not animated.
- **Grouping (category):** "Stats" is the better home for simple metric tiles; see Stats Row (scenes-13.js, filed under "Chart Card") for a near-duplicate that should probably move here instead.
- **Consistency:** Readings ("88.6" soil, "52.0" soil, "18 mm" rain, "14.2°" air temp) with matched status dots (Healthy/Watch) and sparklines read as real telemetry, consistent with the farm domain of Location Finder and Report Page in the same file.
- **Improvements:** No issues found in this block.
- **Gaps:** None significant.

### Report Page — category: "Reports" (animations/scenes-16.js)
- **Start/End (motion field):** Present (`static`), honest.
- **Grouping (category):** Sensible as a distinct, full-page "Reports" category separate from the smaller "Chart Card"/"Stats" component categories — a report page bundling KPIs, a trend chart and a breakdown is a different scope than a single stat tile, so this is not a duplicate despite surface overlap.
- **Consistency:** "Harvest report" with crop breakdown ("Winter wheat · 62 ha · £38,200", "Spring barley · 41 ha · £19,400", "Oilseed rape · 18 ha · £4,100") is consistent with the farm domain established by Location Finder, Environment Monitor and Notification Center. KPI deltas (+8.9%, +8.8%, +4.7%, +1.9%) are plausible and varied rather than repeated placeholder numbers.
- **Improvements:** No issues found.
- **Gaps:** None significant — this is one of the most complete blocks in the batch.
