## Blocks batch D (scenes-17.js – scenes-21.js)

### Top Content — category: "Media" (animations/scenes-17.js)
- **Start/End (motion field):** Present. `motion: "static"`, `parts: []`. Honest — nothing in the config animates.
- **Grouping (category):** "Media" is sensible for a ranked episode/download table; title-cased consistently with siblings.
- **Consistency:** Episode titles ("Why we eat together", "The last bakery in town", "Cooking with grandma") and download counts (77,262 / 65,625 / 62,812 / 61,662 / 60,900) read as real data, descending and plausible. No hype words, no exclamation marks, no gradient/glow, no ad-hoc box-shadow (uses the shared `CARD` border token).
- **Improvements:** 1) The right-hand "Top 5 this week" list only shows 3 rows despite the label — either rename to "Top 3" or add the missing two rows so the heading matches the content. 2) The all-time table and the weekly list have no visual separation of rank beyond numerals; a thin left accent on #1 would reinforce "ranked by the only number that matters" from the note.
- **Gaps:** No empty/loading state implied (acceptable for a static showcase), but there's no indication of a time range for "all-time" (e.g., "since launch 2019") which would make the all-time claim concrete.

### Cohort Retention — category: "Data Table" (animations/scenes-17.js)
- **Start/End (motion field):** Present and honest (`static`, `parts: []`).
- **Grouping (category):** "Data Table" is generic but accurate for a retention heatmap; distinct enough from "Customers" (scenes-20, a status/health table) and "Contacts" (scenes-18, a people directory) to not be a true duplicate.
- **Consistency:** Cohort sizes (412, 448, 391, 502, 467) and retention percentages decay plausibly month over month per cohort. The ragged "—" cells for cohorts too young to have a data point is a nice realistic touch. No hype words, no gradients, borders only.
- **Improvements:** 1) The "7d / 30d / 90d" toggle only has "30d" styled as selected — fine for a static shot, but the note/tags don't mention this control at all, worth a line in `note` since it's a real interactive affordance being depicted. 2) Add a one-line legend for what the greyscale intensity means (e.g., "darker = higher retention") since the heat scale is the whole point of the block and isn't labeled anywhere in the UI itself.
- **Gaps:** No row for the current/incomplete cohort that would still be accruing M0 only — the table stops at "Jun" with 3 data points; a partial just-started cohort row would make the "triangle" shape read clearly.

### Product Detail — category: "Product" (animations/scenes-17.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Product" is correct and standard for a PDP.
- **Consistency:** "Ridge copper kettle" at $148, cross-sells (Bowls $38, Carafe $54, Board $132) are plausible and distinct prices. "In stock — ships tomorrow" is concrete, not vague. No hype words, no trailing period issues (the status line correctly has none).
- **Improvements:** 1) The three thumbnail swatches say "Front / Handle / In use" as plain text, same as the main image placeholder box which also just shows the product name as text — consider differentiating the primary image treatment (e.g., a subtle inset) so the gallery doesn't read as three identical grey boxes. 2) The disclosure rows ("What's in the box", "Care and cleaning", "Returns") all show a bare "+" with no indication which, if any, is open — fine as static, but one could be shown expanded with a line of real content to prove the pattern works, rather than three identical closed rows.
- **Gaps:** No review count/rating signal anywhere on a PDP, which is a fairly standard trust element; also no quantity selector next to "Add to cart".

### Programme Overview — category: "Programme" (animations/scenes-17.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Programme" is reasonable for a course/school offering page; no obvious sibling overlap in this batch.
- **Consistency:** "Sixth Form", ages 16–18, class size 12, 90 per year, 24 subjects, subject list (Mathematics, Physics, Chemistry, History, Art & Design, Spanish) — all plausible and specific. No hype words, no stray punctuation issues.
- **Improvements:** 1) The three stat columns (Class size / Per year / Subjects) don't visually hint at how they relate — "class size 12" and "per year 90" imply ~7.5 classes, which isn't quite self-evident; a caption under the stat row clarifying the relationship would help the block read as considered rather than three disconnected numbers. 2) Subject offer grid has 6 chips in a 3-column layout leaving an even grid, but with 24 subjects claimed, showing only 6 undercuts the "24 subjects" stat — add a "+18 more" chip or similar to reconcile the two numbers.
- **Gaps:** No call to action (apply/enquire) anywhere on the page, unusual for a programme marketing page whose whole job is conversion.

### Case Study — category: "Case Study" (animations/scenes-17.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Case Study" is correct, standard naming for agency/portfolio work.
- **Consistency:** Copy is specific and non-hype ("Two thirds of revenue now came from a subscription platform their surveyors had built for themselves"); results (2.4×, −38%, 61%) and the closing line naming the real baseline (44%) are a strong, concrete, non-generic design. No issues found.
- **Improvements:** 1) The client/project name "Fieldstone brand system" never appears again after the hero label — the problem/results text never names the client, which is good for genericness but means the block doesn't actually demonstrate it's about "Fieldstone" specifically; consider threading the name once into body copy. 2) No visible client logo/wordmark anywhere, unusual for a case study hero even as a placeholder block.
- **Gaps:** No date or project duration ("over 6 months in 2026") beyond "first six months" implied inside a results stat — a dateline would anchor it as a real case rather than evergreen marketing copy.

### Record Detail — category: "Detail Page" (animations/scenes-18.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Detail Page" is sensible and generically named to match other admin-style categories like "Form" in the same file.
- **Consistency:** "Winter wheat", "harvested" status chip, key facts (136 hectares, 801 tonnes, $401/tonne, drilled 23 Sep) are concrete and consistent with each other (136 ha at typical wheat yield roughly supports ~800 t). Related fields ("top field", "long meadow", "river field") read as real farm field names. No issues found.
- **Improvements:** 1) The tab strip shows "Trend / History / Notes" but only "Trend" has content below it; since this is meant to show a tabbed panel pattern, it's a bit thin to only ever show one tab's content — acceptable for a static shot but the "History" and "Notes" labels do no work. 2) "harvested" chip uses the generic `CHIP` styling identical to tag chips used elsewhere (e.g., menu dietary tags) — a status chip arguably deserves a distinct visual treatment (e.g., a colored dot) to read as state rather than as a label/tag.
- **Gaps:** None significant — the block is a complete, shippable detail-page composition.

### Record Form — category: "Form" (animations/scenes-18.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Form" is fine and generic, consistent with sibling "Detail Page" naming style.
- **Consistency:** Field values are a mix of real-looking copy and a design smell: the "Crop" field for a page titled "New crop" is pre-filled with "Winter wheat ▾" (the exact same crop as the "Record Detail" block elsewhere in this same file), and "Field" is pre-filled with "Top field ▾". A brand-new, empty record form defaulting to fully-chosen values undercuts the "New crop" framing — it reads like an edit form mislabeled as new. "Hectares" and "Expected tonnes" show a greyed "0" which could be misread as an actually-entered zero rather than an empty/placeholder state.
- **Improvements:** 1) Either relabel the page "Edit crop" (since it already has selections) or make the two dropdowns show an unselected placeholder like "Select crop ▾" to match "New". 2) Replace the grey "0" in numeric fields with lighter placeholder text such as "e.g. 40" so it can't be mistaken for an entered value. 3) Add inline validation affordance (e.g., a required-field marker) since this is meant to represent a real admin form, not just a static layout.
- **Gaps:** No error or helper-text state shown anywhere in the form, and no visible required/optional distinction between the three fields.

### Contract Document — category: "Legal" (animations/scenes-18.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Legal" is clear and appropriately narrow.
- **Consistency:** Terms are specific and plausible (120 tonnes milling barley, £182/tonne, 14-day payment, November delivery, 16% moisture cap), party names ("Ivory Logistics", "Hillside Farm") and a contract ID ("S-1047") all read as real. No hype words, no stray punctuation. No issues found.
- **Improvements:** 1) Only two of presumably more numbered clauses are legible before the box's fixed height would cut off further content — worth confirming the box height (400px) comfortably fits all 4 clauses plus the signature block without implied clipping, since the clauses have no visible scroll affordance. 2) "Print" and "Download" are both at the very top with no visual hierarchy between them, yet realistically "Download" (PDF) would be the primary action and "Print" secondary — the current styling already does this (solid vs outline) so this is a minor note of praise rather than a problem.
- **Gaps:** No signature date fields next to the signature lines, and no contract status (e.g., "awaiting signature" / "signed") shown, which a real contract page would typically surface.

### Event Calendar — category: "Calendar" (animations/scenes-18.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Calendar" is correct for a month grid. Worth noting for taxonomy hygiene: this batch also has "Schedule" (Week Schedule, scenes-21) and "Events" (Event Page, scenes-21) — three different categories all in the general "things that happen on dates" space. Each is a genuinely different composition (month grid vs. day-by-day agenda vs. a conference landing page), so this is not a true duplicate, but it's worth confirming the taxonomy doc explains the distinction so future contributors don't add a fourth near-synonym category.
- **Consistency:** "September 2026" with specific, varied events ("15:00 Market", "Soil lab", "Vet 09:30", "Drill top", "Rain read") and a closing summary line ("3 events this week · next: Vet 09:30, Mon 7") that actually agrees with the grid content above it. No hype words, no stray punctuation, dashed/solid border variation for past vs. weekend days is a nice realistic touch.
- **Improvements:** 1) The calendar only renders 20 of ~30 days (the grid stops at day 20) — for a "month" view this reads as truncated/cut off rather than intentional; either show a full month or make clear via the box height that this is a partial/scrollable view. 2) No day-of-week highlight for "today" distinct from the event-bearing days — day 7 is bolded as "today" but also happens to have an event, so the two states (today vs. has-event) are visually conflated.
- **Gaps:** No way to tell which year's September this is relative to "today" (is Sept 2026 upcoming or past relative to the viewer), and no indication of multi-event days (every day shown has at most one event chip).

### Contact Directory — category: "Contacts" (animations/scenes-18.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Contacts" is fine and reads distinctly from "Customers" (scenes-20) — contacts are individual people across companies with sales-pipeline status (customer/lead/churned), while Customers Table is account-level SaaS health. Justified as separate categories.
- **Consistency:** Names (Priya Raman, Tomas Okafor, Mira Voss, Jonas Weber), titles (Head of Ops, Procurement, Studio Manager, Founder) and companies (Northwind Logistics, Kite Labs, Sable & Co, Vertice) are plausible and, notably, these same company names reappear in the Customers Table block (scenes-20) — a good cross-block consistency touch showing a shared mock universe. No placeholder/lorem data, no hype words.
- **Improvements:** 1) "4 of 12 people shown" combined with an empty "Filter contacts…" input is a slightly confusing pairing — if no filter is active, the count should read "4 of 12" only if there's a default filter (e.g., "favorites"); otherwise it should say "4 of 4" or show all 12. Worth clarifying which is intended. 2) Status chips (customer / lead / churned) share the exact same neutral chip styling as the dietary tags and badges used in unrelated blocks — a status-specific color/tone (even within the muted palette, e.g., a subtly different border weight) would help "churned" read as a warning rather than equal-weight metadata.
- **Gaps:** No sort/pagination control despite "4 of 12" implying more rows exist off-screen.

### Property Listing — category: "Listings" (animations/scenes-19.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Listings" is reasonable and generic enough to cover real estate without overlapping other categories in this audit batch.
- **Consistency:** "Mill House", Mill Lane, Hebden Bridge; 4 bed / 2 bath / 1,840 sq ft; £625,000 guide price; agent "Pennine & Co" — all specific, plausible UK property copy. No hype words, no issues.
- **Improvements:** 1) "6 slots" for viewings with no indication of which dates/times those are is a slightly thin stat — even one example slot would make "Book a viewing" feel actionable rather than abstract. 2) Tenure/EPC/council-tax chips are lowercase ("freehold", "epc c", "council tax e") while every other chip elsewhere in the catalog (dietary tags, status chips) is also lowercase via the shared uppercase-via-CSS `CHIP` token — consistent, no actual issue, noted only because at a glance "epc c" reads oddly without the lowercase-to-uppercase transform context; verify the chip's `text-transform:uppercase` is actually applied at render (the token includes it, so this should be fine).
- **Gaps:** No photo count / gallery affordance beyond a single static image box, unusual for a listing where multiple photos are typically the primary content.

### Job Posting — category: "Jobs" (animations/scenes-19.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Jobs" is clear and standard.
- **Consistency:** Role ("Senior Frontend Engineer"), team size ("fourth engineer... team of 4"), salary band (£78–96k), applicant count (9) are specific and consistent with each other (team=4 engineers matches the "fourth engineer" framing). No hype words — note praises itself on this ("respects the reader"). **Found a real bug**: in the stats list, the label is `<span style='...'> Applicants</span>` — a leading space before "Applicants" (line 105 of scenes-19.js) that will render as a stray leading gap, inconsistent with "Team" and "Posted" which have no such space.
- **Improvements:** 1) Fix the leading-space typo on the "Applicants" label. 2) The bulleted "What you would actually do" list and the "Process" section are both plain paragraphs/lists with identical weight — the salary card on the right already does the hierarchy work, but within the left column there's no visual distinction between the role pitch and the responsibilities list (same font size throughout), worth a touch more differentiation (e.g., slightly smaller body text for the process paragraph since it's secondary to the responsibilities).
- **Gaps:** No location detail beyond "London / remote" shorthand, and no close/application-deadline date despite "Posted 3 days ago" being tracked.

### Tracklist Release — category: "Music" (animations/scenes-19.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Music" is clear and appropriately scoped.
- **Consistency:** Album "Low Pressure System", label "Chapel Recordings", 2026, track titles ("Sluice", "Ferry, Last Light", "Standing Water", "The Long Field", "Chapel Breathing") and real-looking durations (4:12–6:04) are evocative and specific, not generic. Pricing (LP £24, CD £11, digital £8) is realistic and correctly ordered by format cost. No issues found.
- **Improvements:** 1) The sleeve art placeholder just repeats the album title as text, identical pattern to Product Detail's main image box — fine individually, but worth varying the placeholder treatment catalog-wide so blocks don't all look like the same grey box with text. 2) No play/preview affordance on the tracklist (no play icon per row) despite this being a strong, expected convention for a release page with full track data already present.
- **Gaps:** No format availability/stock state (e.g., "LP — only 40 left" or "sold out") which real pre-order pages commonly show to create urgency without resorting to hype language.

### Menu Page — category: "Menu" (animations/scenes-19.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Menu" is correct and clear.
- **Consistency:** Dish names and prices (Focaccia £5, Castelvetrano olives £4, Anchovies on brown bread £6, Braised lamb shoulder £19, Field mushrooms on toast £14) are plausible, varied, and the italic notes under dishes ("Baked at eleven and again at six", "From Cornwall, buttered...") are genuinely specific, not filler. Dietary tags (vg, gf) are appropriately applied only where relevant. No issues found.
- **Improvements:** 1) Only the starters section has per-dish italic notes on 2 of 3 items; the mains section has a note on only 1 of 2 — inconsistent coverage could read as unfinished rather than intentional variation; either give every dish a note or make the absence clearly intentional (e.g., only "chef's choice" dishes get notes). 2) "Menu & wine list" is the heading, but no wine content appears anywhere in the block — the heading overpromises relative to the content shown.
- **Gaps:** No section for wine despite the heading naming it, and no indication of courses beyond "Snacks & starters" / "Mains" (no desserts, which most restaurant menus include).

### Donation Appeal — category: "Fundraising" (animations/scenes-19.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Fundraising" is clear, though "Donation Appeal" as a block name inside a "Fundraising" category reads slightly redundant with potential future donation-related blocks; acceptable as-is with only one block in the category today.
- **Consistency:** Shelter history (opened 2019, 12 camp beds → 18 proper beds, caseworker attached), gift pricing framed in beds/nights (£40/night, £280/week) rather than vague amounts, and progress (£13,600 of £20,000, 214 gifts) are all specific and mutually consistent (£13,600 / £40 ≈ 340 bed-nights, which is plausible against 214 gifts if some gifts are recurring/larger). No hype words, no issues found.
- **Improvements:** 1) The progress bar shows 68% width but the numbers (£13,600 / £20,000) are actually 68% exactly — good, this checks out; no fix needed, flagged only to confirm the math was done correctly (it was). 2) "Other amount" as a selectable pill has no visible input affordance (no "£" prefix or text field), reading as a dead button rather than a functional custom-amount option.
- **Gaps:** No deadline for "this winter's target" (e.g., "by 1 December"), which is normally the single most persuasive fact on a time-bound appeal.

### Forum Thread — category: "Forum" (animations/scenes-20.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Forum" is correct and clear.
- **Consistency:** Technical question ("why does text-wrap: balance do nothing here?") and the two replies are genuinely technically correct and specific (line-count ceiling, computed max-width in ch units overriding it) — a real, well-informed exchange rather than generic placeholder dialogue. Names reused consistently from other blocks (Priya Raman, Tomas Okafor, Mira Voss also appear in Contact Directory/Customers). No hype words, no issues found.
- **Improvements:** 1) The vote count (148) sits alone with no up/down affordance or indication of the asker's own vote state — as a static shot this is fine, but the note claims "votes attached to the post" which is true structurally but the control itself (arrows) isn't shown, only the number. 2) "6 replies" is stated in the metadata line but only 2 replies are rendered — for a static composition this is reasonable (a preview), but consider a "View 4 more replies" affordance so the discrepancy reads as intentional truncation rather than a miscount.
- **Gaps:** No reply composer text input shown, just a "Reply" button with a rules line — acceptable but there's no character count/code-fence hint beyond the one line of prose despite code being central to the topic.

### Lesson Plan — category: "Education" (animations/scenes-20.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Education" is clear and appropriately broad for a single lesson page (vs. the narrower "Programme" category in scenes-17 for a whole school offering — the two are correctly differentiated by scope).
- **Consistency:** Course breadcrumb ("Typography for Interfaces · Module 01 · Lesson 3"), duration (17 minutes), timestamped sections (00:00 Rhythm, 05:40 Colour, 11:15 Texture) and the "Try this now" exercise are all specific and mutually consistent (durations between sections are plausible for a 17-minute lesson). No hype words; note explicitly calls out the player as "an admitted placeholder," which is an honest, deliberate design choice rather than an oversight. No issues found.
- **Improvements:** 1) Only "Rhythm" is styled as the active/current section (bold, ink color) while "Colour" and "Texture" are muted — this is good, but there's no completed/checked state for sections already watched, which a real lesson page usually tracks. 2) The "Free sample" tag sits inline with duration/date text with no visual distinction (e.g., a chip), making it easy to miss as a meaningful access-level signal.
- **Gaps:** No progress indicator (e.g., "2 of 9 lessons in this module") despite the breadcrumb establishing a module/lesson structure that implies more lessons exist.

### Order Complete — category: "Confirmation" (animations/scenes-20.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Confirmation" is clear and standard.
- **Consistency:** Waitlist position (1,401), weekly intake rate (~80/week → "roughly a fortnight"), and referral mechanics (5 places per referral, 10 referrals to jump this week) are internally consistent arithmetic, which the note explicitly praises as "stated as arithmetic, not a nag" — good. However, the heading **"You are on the list."** carries a trailing period on a short, headline-style UI string, which runs against the project's binding rule "no trailing periods on short strings." Everything else (button labels, chip text) correctly avoids this.
- **Improvements:** 1) Remove the trailing period from "You are on the list" to comply with the house copy rule. 2) The referral link "traceloop.dev/r/PRIYA-401" hardcodes a specific person's name into a generic confirmation page — fine as a mock example, but worth confirming elsewhere in the catalog that "PRIYA" isn't meant to represent *the current viewer* (which would be a privacy-flavored inconsistency); if it's just flavor text, consider a less name-specific code to avoid implying personalization that isn't real.
- **Gaps:** No visible "what happens next" timeline beyond the single paragraph (e.g., no explicit date), and no social-share affordance for the referral link beyond "Copy" (no direct share-to-X/email icons), which most referral-driven confirmation pages include.

### Customers Table — category: "Customers" (animations/scenes-20.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Customers" is clear; correctly distinguished from "Contacts" (scenes-18) — see note under Contact Directory above.
- **Consistency:** Account names reused consistently from Contact Directory (Northwind Logistics, Kite Labs, Sable & Co, Vertice), plans (Business/Team/Starter) correlate sensibly with MRR (£249/£79/£219/£29 — note Sable & Co on "Business" at £219 is slightly below Northwind's £249 on the same plan, which is realistic seat-based variance rather than an error), and health scores (92/74/58/31) descend with the stated "sorted by health" order. No hype words, no issues found.
- **Improvements:** 1) The footnote "Health blends logins, invoice age and support tone — the formula is documented" is a nice touch of realism, but there's no visible status column (e.g., "healthy / at risk / churn risk") to match the health bar — the note for this block promises "a status that agrees with the bar" but no actual status text/badge is rendered per row, only the numeric bar. This is the one place the config doesn't deliver what its own note claims. 2) Add a status chip per row (e.g., "at risk" for Vertice at 31) to fulfill the note's stated intent.
- **Gaps:** Per the note's own promise, the "status that agrees with the bar" is missing — this is the most concrete gap in this batch: the feature described in the note isn't actually in the HTML.

### Event Page — category: "Events" (animations/scenes-21.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Events" is clear; see the Calendar/Schedule/Events note above for the three-way split across this batch — justified as distinct compositions.
- **Consistency:** "Summit Twenty-Seven", 14–16 May 2027, Piece Hall Halifax, stats (3 days / 42 speakers / 1,200 capped / 11 years) and speaker cards (Ama Kwesi — "Design systems at scale"; Rosa Lindt — "The maintenance year") are specific and plausible. Pricing (£340 Standard, £580 Workshop) is realistic and tiered sensibly. No hype words despite being a conference ("summit") — note explicitly calls out avoiding "tiers of nonsense." No issues found.
- **Improvements:** 1) Only 2 of 42 claimed speakers are shown with no "+40 more" affordance, which is fine for a preview but could use a one-line indicator (e.g., "+ 40 more speakers") so the 42 stat isn't contradicted by a 2-person list the way the Programme Overview's subject count was. 2) Both ticket tiers say "Buy" with no distinction in button copy — "Buy Standard" / "Buy Workshop" or similar would be marginally clearer when tiers are side by side.
- **Gaps:** No venue capacity sell-through indicator (e.g., "620 of 1,200 sold") despite "1,200 capped" being presented as a selling point — pairing it with actual sales progress (similar to the Donation Appeal's progress bar) would make the scarcity real rather than asserted.

### Week Schedule — category: "Schedule" (animations/scenes-21.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Schedule" is clear; see the Calendar/Schedule/Events note above.
- **Consistency:** Day sections (Sunday, Tuesday) with named events ("Sunday Morning", "Sunday Evening", "Community Pantry", "Bereavement Café"), specific times (10.30am, 6.00pm, 9.00am, 2.00pm) and honest, understated descriptions ("Ends on time because the buses do", "Tea, no agenda") read as genuinely written copy for a real community organization, not template filler. No hype words, no issues found.
- **Improvements:** 1) Only Sunday and Tuesday are shown out of a "whole week" heading claim — reasonable as a preview, but a faint row for the skipped days (Mon/Wed–Sat) even as "—" or collapsed headers would better support the "whole week" framing the heading makes. 2) Duration chips (75 min, 45 min, 2 hrs, 90 min) use two different units/formats inconsistently (minutes vs. "hrs") — standardizing to one unit style (e.g., always "h min" or always minutes) would tighten the polish.
- **Gaps:** No day-of-week indicator for "today" (unlike Event Calendar which does highlight today), so there's no way to tell where "now" sits in this week view.

### Styleguide Page — category: "Styleguide" (animations/scenes-21.js)
- **Start/End (motion field):** Present, honest (`static`).
- **Grouping (category):** "Styleguide" is clear and correctly scoped as its own category rather than folded into "Components" generically.
- **Consistency:** Button variants (Primary/Secondary/Ghost), badges (new/beta/deprecated), a realistic alert ("Deploy queued. The next window is Sunday 02:00 UTC.") and chips (filter ×, status: live ×) are all plausible, real-sounding reference content rather than "Lorem" placeholders. No hype words, no issues found.
- **Improvements:** 1) The left-rail "On this page" nav lists "Buttons / Badges / Alerts / Chips" matching the four sections shown — good — but "Buttons" is marked active/current while the viewport shows all four sections simultaneously (not just Buttons), which is a slight logical inconsistency for a page meant to represent scroll-spy navigation; either show just the Buttons section with the nav active state matching, or remove the active-state styling if this is meant to represent the full page at rest. 2) Add one more variant per row (e.g., a disabled button state) to make each "row of its own variants" claim in the note feel more complete — currently each section shows only the default/success-path variants with no edge-case states (disabled, error, loading).
- **Gaps:** No code-snippet affordance (e.g., a small "view code" link per component), which is a near-universal convention on styleguide/documentation pages and would reinforce this as a docs tool rather than a visual sample sheet.
