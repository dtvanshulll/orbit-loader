## Blocks batch A (scenes.js – scenes-6.js)

### Note on non-block entries in scenes.js
`Dither Field` and `Particle Field` (end of `animations/scenes.js`) have no `category` field — they carry `group: "scenes"` instead, which is the convention for looping-style demos, not blocks. Per `docs/ARCHITECTURE.md`/CLAUDE.md, "a block carries its own `category`"; these two entries sit in the blocks file (scenes.js) without one, so they are not audited as blocks below. Flag: either give them a real `category` (if they are meant to read as a block, e.g. a decorative hero/background block) or move them out of scenes.js into a looping-style animation config file where they belong.

---

### Navbar Active — category: "Navbar" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "state"`. Honest — the underline crawl is a real navigation state change.
- **Grouping (category):** "Navbar" is sensible and title-cased; no sibling to compare against but the name is unambiguous.
- **Consistency:** Copy ("Acme", "Product", "Docs", "Pricing", "Blog") is plausible placeholder-brand text, no hype words, no stray punctuation. Uses the shared `CARD` token (border, radius 8, `SHADOW` token), consistent with other cards.
- **Improvements:** 1) The logo is a plain colored square — a simple monogram or two-letter wordmark glyph would read more like a real brand than an abstract swatch. 2) No active/hover state shown for other nav items (e.g. a subtle color for non-active items already exists, good) — consider adding a secondary action (e.g. "Sign in" button) at the far right so the bar reads as a full navbar, not just a tab strip.
- **Gaps:** The bar has no CTA/account area on the right, which most real navbars have; currently it is just logo + tabs.

### Hero Flourish — category: "Hero" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "showcase"`. Honestly labeled (it is a decorative, infinitely-looping flourish), but the classification itself is a problem: the binding rule says motion is not a default and "never reach for pulse/orbit/glow as the answer" — an orbit trace animating forever under a headline, with no state or feedback purpose, is exactly the ambient decoration the rule warns against. The note literally says "tracing itself beneath it, forever."
- **Grouping (category):** "Hero" is correct and consistent with the other Hero block ("Hero CTA" in scenes-2.js).
- **Consistency:** Copy ("Ship interfaces that move", "Nineteen path-driven styles. Zero dependencies.") is clean, no hype words, no gradient text. "New · v2.0" badge is a reasonable real-world pattern.
- **Improvements:** 1) Replace the infinite ambient flourish with a one-shot entrance (trace in once, then rest) so the hero reads as a finished composition rather than a looping animation showcase — this is the single biggest offender for "block that reads as an animation showcase" in this batch. 2) If motion must stay, tie it to something real (e.g. only animate once on page load, or when the badge/CTA is hovered).
- **Gaps:** No CTA button in a hero block is a real gap — every other hero-type composition in this project (Hero CTA) has one; this one only has a headline and subcopy.

### Login Field — category: "Authentication" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Honest for a field-focus/type-in micro-interaction.
- **Grouping (category):** "Authentication" matches the sibling "Signup Steps" block (scenes-4.js) — consistent category naming.
- **Consistency:** Copy is fine ("Welcome back", "Sign in"); email value `hi@studio.co` is a plausible stylized dev-tool email, not junk.
- **Improvements:** 1) Add a "Forgot password?" link and/or a secondary "Create account" link — a real login card is rarely just two fields and a button. 2) The password field shows static bullets with no label visible at rest — add a small "Password" label area matching the email field's labeled-field pattern for consistency.
- **Gaps:** No error state, no "remember me", no social-login row — acceptable for a minimal card, but the card currently reads thin for a "real, shippable" login block.

### Stat Ring — category: "Stats" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — the ring literally plots a real metric value.
- **Grouping (category):** "Stats" is sensible and plain.
- **Consistency:** Data is plausible ("Weekly active", "12,480", "8.2% vs last week"). No issues.
- **Improvements:** 1) A single stat tile in isolation reads thin — pairing it with one more related stat (e.g. a smaller secondary number) would read more like a real dashboard panel. 2) Consider a comparison baseline label ("vs last week") is already present — good, keep as reference pattern for other stat blocks.
- **Gaps:** No issues found beyond general thinness of a single-stat card.

### FAQ Reveal — category: "FAQ" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "state"`. Honest for an accordion expand.
- **Grouping (category):** "FAQ" is correct and plain.
- **Consistency:** Copy is fine, no hype words ("Does it work without a bundler?", "Yes — every style is a plain script tag."). No trailing-period issue since these are full sentences, not short labels.
- **Improvements:** 1) Bug: `parts` includes a second entry targeting `.tl-acc2`, but the markup only has one element with class `tl-acc` — the second question block in the HTML has no `tl-acc2` class at all, so that part targets nothing and will silently no-op. Either add the class to the second row's container or remove the dead part. 2) Add a third question so "Support" reads like a real FAQ section rather than two rows.
- **Gaps:** The orphaned `.tl-acc2` part is a real defect — the second FAQ row currently cannot expand/collapse even though the config implies it should.

### Feedback Typing — category: "Feedback" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "showcase"`. Debatable — a "someone is typing" indicator is a real state signal (agent is composing a reply), which argues for `"state"` rather than `"showcase"`; showcase is meant for animation-style demos, not a legitimate chat affordance.
- **Grouping (category):** "Feedback" is a little vague for what is really a support-chat/chat-widget composition; consider "Chat" or "Support Chat" as a more precise category, since "Feedback" elsewhere in UI taxonomies usually means ratings/surveys, not live chat.
- **Consistency:** Copy is natural ("Hey — does the trail option work on letters too?", "Write a message…"). Avatar uses a gradient background swatch (`linear-gradient(135deg,#939290,#989795)`) — this is a muted-tone avatar placeholder, not a "gradient text/glow" violation, so it's fine under the unslop rule (which targets gradient text and colored glows specifically).
- **Improvements:** 1) Reclassify motion to `"state"` to be honest about what's being communicated. 2) The header shows "now" as a timestamp but the message bubble has no timestamp — add one for consistency with other chat-style patterns (Inbox Unread uses "9:41", "8:02" etc.).
- **Gaps:** No issues beyond the motion label.

### Cookie Consent — category: "Banners & Toasts" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct for a drop-in/auto-dismiss banner.
- **Grouping (category):** "Banners & Toasts" is consistent with "Release Banner", "Notification Stack", "Undo Toast" elsewhere — good, consistent taxonomy.
- **Consistency:** Copy is plain and real ("We value your privacy", "Cookies help us serve the demo. No tracking, no ads — just preferences."), no hype words, correct punctuation.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### CTA Fill — category: "CTA" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable for a button-press preview.
- **Grouping (category):** "CTA" as a standalone category is a bit generic next to "Hero CTA" (categorized under "Hero" instead of "CTA") — two different CTA-button compositions land in two different categories. Consider whether this one should also be "Hero" or "Pricing" (it's a pricing-card action) rather than a bare "CTA" bucket, since "Pricing Popular" and "Plan Compare" already exist as the Pricing category and this card is visually a pricing card.
- **Consistency:** Copy fine ("Pro", "$12/mo", "Unlimited paths · React adapter", "Start free trial"). No issues.
- **Improvements:** 1) Move this into "Pricing" category to sit beside "Pricing Popular"/"Plan Compare" rather than a one-off "CTA" bucket. 2) "Popular" label floats top-right with no visual badge styling (just text) — inconsistent with "Pricing Popular," which gives it a pill badge; align the two pricing-card treatments.
- **Gaps:** No issues found beyond the category placement.

### Pricing Popular — category: "Pricing" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Honest for a breathing shimmer accent.
- **Grouping (category):** "Pricing" correct, consistent with "Plan Compare" (scenes-2.js).
- **Consistency:** Copy fine, no hype words. Shimmer badge is a sheen sweep, not a colored glow — acceptable per the unslop rule.
- **Improvements:** 1) As noted above, align treatment of the "Popular" badge with "CTA Fill"'s pricing card so the two don't look like different products. 2) "Choose Pro" button has no visual weight difference from a plain secondary button despite being the card's primary action — consider a filled/accent treatment to match "CTA Fill"'s primary button style.
- **Gaps:** No issues found.

### Newsletter Field — category: "Newsletter" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Fine.
- **Grouping (category):** "Newsletter" is clear and standalone; fine as its own category.
- **Consistency:** Copy good ("Ship better interfaces", "One email a month on motion, paths and perf. No noise."), email value `dev@studio.co` plausible, not junk.
- **Improvements:** No issues found.
- **Gaps:** No privacy/consent microcopy (e.g. "No spam, unsubscribe anytime") — a minor realism gap for a newsletter capture block, but not required.

### Testimonial Quote — category: "Testimonial" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. This is the valid "static is a complete design" case the rules call out explicitly — good example.
- **Grouping (category):** "Testimonial" — see cross-file note under "Review Highlight" (scenes-2.js) and "Video Testimonial" (scenes-2.js): three blocks now split across "Testimonial" and "Reviews" categories for near-identical content (quote + avatar + attribution). Consider consolidating "Reviews" into "Testimonial" or clearly differentiating by use case (aggregate rating vs. single quote).
- **Consistency:** Copy good, attribution "Mara Lindqvist · Design lead, Fjord" reads like a real person/company, no hype words.
- **Improvements:** No issues found for this block in isolation.
- **Gaps:** No issues found.

### App Shell Drawer — category: "Application Shell" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct for a sidebar-drawer open transition.
- **Grouping (category):** "Application Shell" is reasonable, if a little formal; consistent enough as a standalone category for a full-shell composition.
- **Consistency:** Copy and mock data plausible ("Overview · 4 projects synced", "18 passing", "api-gateway · healthy", "queue-worker · draining") — good realistic ops copy, no hype words.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Leaderboard Top — category: "Leaderboard" (animations/scenes.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — static standing bars, not a demo loop, per its own note.
- **Grouping (category):** "Leaderboard" is clear and standalone.
- **Consistency:** Usernames ("mara.l", "t.omkar", "j.wu") and scores ("9,420", "7,880", "6,130") are plausible, not placeholder junk.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

---

### Deal Countdown — category: "Countdown" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "state"`. Honest for a draining ring.
- **Grouping (category):** "Countdown" is a one-off category for what is structurally a sale banner — nearly identical in shape/purpose to the "Banners & Toasts" group ("Release Banner", "Cookie Consent", "Notification Stack", "Undo Toast"). This looks like it should be merged into "Banners & Toasts" rather than creating a singleton "Countdown" category.
- **Consistency:** Copy fine ("Black Friday · 40% off everything", "View deals"), no hype words, no trailing-period issues.
- **Improvements:** 1) Merge into "Banners & Toasts" category for consistency with the taxonomy used elsewhere. 2) "Black Friday" ties the demo to a specific real-world date; a generic "Flash sale" or similar would age better as a perpetual playground demo.
- **Gaps:** No issues found beyond the category.

### Feature List — category: "Feature Grid" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []` — correctly reasoned in the note ("a feature list is read, not watched").
- **Grouping (category):** "Feature Grid" is clear and standalone.
- **Consistency:** Copy good ("Path-native — Motion follows your shape", "Nineteen styles — Looping, transitions and scenes", "MIT licensed — Free for commercial work"), no hype words.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Release Banner — category: "Banners & Toasts" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct.
- **Grouping (category):** Consistent with the rest of the Banners & Toasts group.
- **Consistency:** Copy good ("v2.0 — drawers & dropdowns", "Drawer — slide and draw entrance", "Dropdown — placement: top option", "Typing dots — bubble anchoring fix") — realistic changelog language, no hype words.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Footer Rule — category: "Footer" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct — explicitly reasoned as "a border, not an animation."
- **Grouping (category):** "Footer" consistent with "Footer Language" (same file).
- **Consistency:** Copy fine ("Path-native loading and transition motion.", "© 2026 TraceLoop · MIT"). Link columns ("Styles/Docs/GitHub", "License/Changelog/Releases") are plausible, not lorem.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Usage Table — category: "Data Table" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct for progress bars plotting real values.
- **Grouping (category):** "Data Table" is clear and standalone.
- **Consistency:** Project names ("Atlas", "Beacon", "Cinder", "Delta") and statuses ("Building", "Review", "Queued") read like plausible internal project codenames, not junk data. The "Overall" row (56%) is roughly the mean of 42/68/91/24 (56.25) — consistent math, good attention to detail.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Plan Compare — category: "Pricing" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("no orbiting dots").
- **Grouping (category):** "Pricing" consistent with "Pricing Popular" and (see above) arguably "CTA Fill".
- **Consistency:** Copy fine, no hype words. Price figures ($0/$12) match the other Pricing blocks — good cross-block consistency.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Team Presence — category: "Team" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned.
- **Grouping (category):** "Team" standalone, clear.
- **Consistency:** Names "Mara Lindqvist" / "Tom Okafor" with roles "Design lead" / "Engineering" are plausible, not junk.
- **Improvements:** Only two team members in a roster reads thin — adding a third member would make the "roster" framing feel more real, though not required.
- **Gaps:** No status/last-seen info despite the note promising "status dot and last-seen" framing — the block only shows a colored dot with no last-seen label, so the note slightly overpromises what's rendered.

### Video Testimonial — category: "Testimonial" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct, consistent with "Testimonial Quote."
- **Grouping (category):** See cross-file note under "Testimonial Quote" — three near-identical testimonial-shaped blocks ("Testimonial Quote," "Video Testimonial," "Review Highlight") span two category names ("Testimonial" and "Reviews"). Recommend consolidating.
- **Consistency:** Copy good ("We shipped our rebrand with TraceLoop underlines everywhere."), attribution "Ana Duarte · 2:14" plausible.
- **Improvements:** No issues found beyond the category overlap.
- **Gaps:** No issues found.

### Hero CTA — category: "Hero" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Correct — button fill previews a press, a real feedback use case.
- **Grouping (category):** "Hero" consistent with "Hero Flourish."
- **Consistency:** Copy good ("Now in beta", "Motion that follows your product's lines", "Drop a path, get an animation. No keyframes, no library lock-in.", "Start tracing", "Docs") — no hype words, no gradient text.
- **Improvements:** No issues found — this is one of the stronger hero compositions in the batch (clear hierarchy: eyebrow, headline, subcopy, two actions).
- **Gaps:** No issues found.

### Footer Language — category: "Footer" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct for a dropdown opening.
- **Grouping (category):** Consistent with "Footer Rule."
- **Consistency:** Copy good, link columns plausible ("PRODUCT/Styles/Playground", "COMPANY/About/License", "CONNECT/GitHub/X"), language options realistic ("English", "Deutsch", "Français", "日本語").
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Review Highlight — category: "Reviews" (animations/scenes-2.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("the stars carry the emphasis").
- **Grouping (category):** "Reviews" overlaps heavily with "Testimonial" — both are a star/quote/avatar-attribution card. The quote text here ("The only loader library where the animation follows our logo instead of sitting next to it.") and attribution ("Mara Lindqvist") are even reused verbatim from "Testimonial Quote," reinforcing that these are the same content type under two category names. Recommend merging "Reviews" into "Testimonial" (or renaming one to clearly mean "aggregate rating summary" vs. "single quote").
- **Consistency:** Copy good, "2,314 reviews" and "4.9" rating plausible, no hype words.
- **Improvements:** Differentiate from "Testimonial Quote" with distinct copy (currently identical pull-quote text reused across two blocks reads as duplicated content rather than two deliberate compositions).
- **Gaps:** No issues found beyond the category/content duplication.

---

### Sidebar Active — category: "Sidebar" (animations/scenes-3.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned.
- **Grouping (category):** "Sidebar" standalone, clear.
- **Consistency:** Copy plausible ("Overview", "Deployments", "Members", "Settings", "api-gateway — deployed 2m ago", "4 synced", "2 building"), username "mara.l" consistent with "Leaderboard Top."
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Dashboard Mini — category: "Dashboard" (animations/scenes-3.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Reasonable for a data line plotting real numbers.
- **Grouping (category):** "Dashboard" standalone, clear.
- **Consistency:** Data plausible ("MRR $12.4k +8%", "Users 1,284 +3%"). No hype words.
- **Improvements:** 1) The block declares top-level `style: "progress"` but its only `parts` entry actually uses `style: "orbit"` for `.tl-chart` — the declared style and the real animation style disagree, which will mislead anything reading the top-level `style` field (search/filter/playground grouping) about what this block actually animates. Align the top-level `style` to `"orbit"` or document why it differs. 2) Same defect appears in "Revenue Chart" below — fix both together.
- **Gaps:** No issues found beyond the style-field mismatch.

### Revenue Chart — category: "Chart Card" (animations/scenes-3.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Reasonable.
- **Grouping (category):** "Chart Card" is a reasonable, distinct category from "Dashboard."
- **Consistency:** The `note` field contains a mojibake character: `"A chart card whose data line plots itself � the guide is the rest of the series"` — the em dash was corrupted into a replacement character (`�`) during a prior edit/encoding pass. This is a visible defect if the note is ever surfaced in the UI. Data otherwise plausible ("$48,240", "12.4%", "Mon/Wed/Fri/Sun").
- **Improvements:** 1) Fix the corrupted character in the note (should be an em dash `—`, matching the style used throughout the rest of the file). 2) Same top-level `style: "progress"` vs. actual `parts[0].style: "orbit"` mismatch as "Dashboard Mini" — fix both together.
- **Gaps:** The mojibake note and the style-field mismatch are the two defects here.

### Kanban Board — category: "Kanban" (animations/scenes-3.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("density and alignment carry it").
- **Grouping (category):** "Kanban" standalone, clear.
- **Consistency:** Ticket titles ("Bulk import CSV", "Drawer focus trap", "Empty-state copy", "Design tokens", "Checkout step", "Auth panel swap", "Command palette", "Release notes") are all plausible, specific-sounding engineering tickets — good realism, no placeholder junk.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Month Calendar — category: "Calendar" (animations/scenes-3.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("static, like every real calendar").
- **Grouping (category):** "Calendar" standalone, clear.
- **Consistency:** No hype words, no junk data. "October 2026" is a specific month/year — minor realism nit: relative to the current date context this project is operating in (December 2026), October 2026 is already in the past, which is a slightly odd default for a demo meant to look "current."
- **Improvements:** Consider a relative/evergreen month label, or at least keep it updated to a current or future month so the demo doesn't read as stale.
- **Gaps:** No issues found beyond the dated month label.

---

### Gallery Focus — category: "Gallery" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** "Gallery" standalone, clear.
- **Consistency:** "Studio shots", "24 items" plausible. Gradient tiles are explicitly documented file-header policy ("photo-shaped content uses gradient placeholders") standing in for photography, not a gradient-text/glow violation.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Bento Live — category: "Bento" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("emphasised by size and a live label, not by a pulsing ring").
- **Grouping (category):** "Bento" standalone, clear.
- **Consistency:** Copy good ("Everything ships as one file", "Flat, script-tag friendly, no import graph to learn.", "19 styles", "0 dependencies"), no hype words.
- **Improvements:** The markup includes a `class='tl-live'` hook with `position:relative` on the "Live" indicator dot, implying it was wired for an animated part at some point, but `parts` is empty and no part references it. This is a harmless but dead selector — either remove the unused class/positioning or confirm it's intentionally static and drop the leftover hook attributes.
- **Gaps:** No issues found beyond the unused class.

### Cart Summary — category: "Shopping Cart" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — the shipping meter holds a real value.
- **Grouping (category):** "Shopping Cart" standalone, clear, and correctly distinct from "Checkout" (the next block).
- **Consistency:** Data plausible and internally consistent: "Trace Tee 1 × $32" + "Path Mug 2 × $18" = $32 + $36 = $68.00, matching the displayed subtotal — good arithmetic care, no junk data.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Checkout Pay — category: "Checkout" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable.
- **Grouping (category):** "Checkout" is correctly distinct from "Shopping Cart" and matches the amount ($68.00) carried over from "Cart Summary" — good cross-block continuity.
- **Consistency:** The card number used is `"4242 4242 4242 4242"` — this is the universally recognized Stripe test-mode card number, not a plausible-looking real card number (real-looking fake numbers vary their digits; this one is instantly recognizable as a dev placeholder to anyone who has touched payments code). It's a borderline case of "mock data that doesn't look real" even though it's a well-known convention rather than "asdf"/lorem-style junk.
- **Improvements:** Swap in a varied-looking fake card number (still obviously fictional, e.g. a non-Luhn-valid sequence with mixed digits) so the card reads as a real card on a real checkout screen rather than "visibly a Stripe test fixture."
- **Gaps:** No issues found beyond the card number choice.

### Product Sale — category: "Product Card" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** "Product Card" standalone, clear.
- **Consistency:** "Trace Tee", "$32" vs. struck-through "$40", "In stock", "Add to cart" — all plausible, consistent with "Trace Tee" pricing used in "Cart Summary" ($32 there too) — good cross-block consistency.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Signup Steps — category: "Authentication" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable.
- **Grouping (category):** "Authentication" consistent with "Login Field."
- **Consistency:** Copy fine, email `dev@studio.co` reused from "Newsletter Field" — consistent dev-persona email across blocks, not junk.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### About Story — category: "About" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** "About" standalone, clear.
- **Consistency:** Copy is strong and specific, no hype words: "We kept rebuilding the same loading spinners per project. So we built the thing that builds them — once, around real paths.", "One person, one MIT file, no roadmap committee." Stats ("19 styles", "0 deps", "MIT forever") match figures used elsewhere (Bento Live: "19 styles"/"0 dependencies").
- **Improvements:** No issues found — this is one of the best-written copy blocks in the batch.
- **Gaps:** No issues found.

### Vertical Stepper — category: "Stepper" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned.
- **Grouping (category):** "Stepper" consistent with "Dots Stepper" and "Setup Progress."
- **Consistency:** "Ship release", "Step 2 of 4", steps "Build/Test/Deploy/Announce" — plausible, concrete.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Dots Stepper — category: "Stepper" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** Consistent with sibling Stepper blocks.
- **Consistency:** "Profile setup", "2 of 5", steps "Account/Profile/Photo/Prefs/Done" — plausible onboarding flow.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Setup Progress — category: "Stepper" (animations/scenes-4.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — bar holds a real completion value.
- **Grouping (category):** Consistent with sibling Stepper blocks.
- **Consistency:** "Complete your workspace", "3 of 4 done", steps "Invite/Import/Connect/Launch" — plausible onboarding checklist copy.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

---

### Inbox Unread — category: "Inbox" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned.
- **Grouping (category):** "Inbox" standalone, clear.
- **Consistency:** Copy excellent, realistic dev-tool inbox content: "Deploy finished — trace-loop ran 42 checks — all green", "Weekly digest — Your repo activity at a glance", "Invoice paid — Stripe — $29.00 settled". No hype words.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Issue Tracker — category: "Issue List" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — the bar holds a fixed real completion percentage.
- **Grouping (category):** "Issue List" is a reasonable, distinct category name (not duplicating "Kanban Board," which is a different structural pattern).
- **Consistency:** Issue titles ("Path clipping rounds wrong on curves", "Add reduced-motion collapse to drawer", "Docs: document the to option", "Ship the playground filter") are specific and plausible, with sensible tags (bug/feat/docs). "62% done" matches the bar's `to: 0.62` value.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Profile Settings — category: "Settings" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable.
- **Grouping (category):** "Settings" consistent with "Notification Toggles."
- **Consistency:** "D. Van Schull" and "traceloop.dev" are plausible-looking values, no junk.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Notification Toggles — category: "Settings" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** Consistent with "Profile Settings."
- **Consistency:** Labels ("Deployment events", "Weekly digest", "Mentions only", "Product updates") are plausible and specific.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Order Tracking — category: "Order History" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — the route bar holds a fixed real progress value.
- **Grouping (category):** "Order History" standalone, clear.
- **Consistency:** "Order #1042", "In transit", "Arriving Thursday — 2 items, signature not required.", "Picked up Mon 9:14", "Out for delivery Thu 8:02" — all plausible, concrete shipment copy.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Integrations Grid — category: "Integrations" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correctly reasoned ("not a spinning ring").
- **Grouping (category):** "Integrations" standalone, clear.
- **Consistency:** Real, recognizable tool names used appropriately as generic UI mockup content (Stripe, GitHub, Slack, Figma, Vercel, Notion) with plain "Connected"/"Connect" status labels — no hype words.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Activity Timeline — category: "Activity" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** "Activity" standalone, clear.
- **Consistency:** "v2.3.0 tagged", "PR #88 merged — grain-spanner · 8:44", "Issue #91 opened — reduced-motion · 8:01", "Release published — npm · 7:38" — specific, plausible dev-activity copy.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### File Uploads — category: "File Manager" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correct — the bar holds a real aggregate progress value.
- **Grouping (category):** "File Manager" standalone, clear.
- **Consistency:** File names and sizes plausible ("traceloop.zip", "4.2 MB"; "assets/", "128 items"; "demo-cut.mp4", "18.7 MB"; "brand-kit.pdf", "1.1 MB"), summary "3 of 4 complete · 24 MB total" reads as a reasonable approximate total given the folder entry has no fixed size.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Empty State — category: "Empty State" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "static"`, `parts: []`. Correct.
- **Grouping (category):** "Empty State" standalone, clear.
- **Consistency:** "No projects yet", "Create your first project to start tracing paths.", "New project" — plain, no hype words, no exclamation marks.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Search Results — category: "Search" (animations/scenes-5.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable for a search-field-widen interaction.
- **Grouping (category):** "Search" standalone, clear.
- **Consistency:** Result rows ("wrap(container, options)", "create(pathEl, options)", "DotLoader") are realistic API-doc-search content, no junk. However, the header label says "6 results" while only 3 result rows are rendered — the count and the visible content disagree.
- **Improvements:** Fix the mismatch: either change the label to "3 results" or add three more result rows so the count is truthful.
- **Gaps:** The "6 results" vs. 3-rows discrepancy is the defect — a shippable UI block shouldn't contradict its own count.

---

### Now Playing — category: "Audio Player" (animations/scenes-6.js)
- **Start/End (motion field):** Present, `motion: "functional"`. Correctly reasoned ("determinate, like real playback").
- **Grouping (category):** "Audio Player" standalone, clear.
- **Consistency:** "Pathwork", "TraceLoop FM · Ambient loops", "1:24"/"3:40" — plausible track/station naming, no junk, matches the `to: 0.38` value roughly (1:24 of 3:40 ≈ 38%) — good numeric consistency.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Contact Form — category: "Contact" (animations/scenes-6.js)
- **Start/End (motion field):** Present, `motion: "micro"`. Reasonable.
- **Grouping (category):** "Contact" standalone, clear.
- **Consistency:** "Ada Lovelace" / "ada@analytical.dev" is a nice plausible-but-themed placeholder identity, not junk.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Notification Stack — category: "Banners & Toasts" (animations/scenes-6.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct.
- **Grouping (category):** Consistent with the rest of the Banners & Toasts group.
- **Consistency:** "Deploy complete", "Mara commented" — plausible, consistent with "Mara Lindqvist"/"mara.l" persona used across other blocks.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Undo Toast — category: "Banners & Toasts" (animations/scenes-6.js)
- **Start/End (motion field):** Present, `motion: "state"`. Correct.
- **Grouping (category):** Consistent with the rest of the Banners & Toasts group.
- **Consistency:** "File moved to Archive", "Undo" — plain, correct, no issues.
- **Improvements:** No issues found.
- **Gaps:** No issues found.
