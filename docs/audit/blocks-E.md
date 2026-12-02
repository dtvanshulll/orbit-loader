## Blocks batch E (scenes-22.js – scenes-26.js)

### Logo Strip — category: "Social Proof" (animations/scenes-22.js)
- **Start/End (motion field):** Declares `motion: "static"` with `parts: []`. Honest — nothing animates.
- **Grouping (category):** "Social Proof" is a sensible, non-duplicate category. It is distinct from the existing "Social" category (scenes-12.js "Follow Button", which is a social-action micro-interaction, not trust logos) and from "Testimonial"/"Reviews" (scenes.js/scenes-2.js). No merge needed.
- **Consistency:** Company names ("Northwind", "Kestrel", "Meridian", "Ledgerline", "Ironworks", "Haven", "Cartway") are plausible invented brands, not placeholder junk. "Trusted by teams at" / "+ 40 more" — no hype words, no exclamation marks, no trailing periods on short strings.
- **Improvements:** 1) The marks are generic icon+wordmark chips rather than distinct logo silhouettes — leaning harder into varied letterforms/shapes per brand would sell "real companies" more than uniform icon treatment. 2) The "+ 40 more" tile has the same visual weight as the real entries; de-emphasizing it (smaller text, dashed border already helps, could also drop the icon slot) would read more like a tally than a ninth logo.
- **Gaps:** No issues found.

### Process Stepper — category: "Landing" (animations/scenes-22.js)
- **Start/End (motion field):** Declares `motion: "static"`, matches the frozen step-progress illustration. Honest.
- **Grouping (category):** Flag — the catalog already has a dedicated "Stepper" category (scenes-4.js: "Vertical Stepper" and two others, same `style: "static"` pattern of filled vs. unfilled steps). This block is the same concept with marketing copy attached; filing it under the catch-all "Landing" instead of "Stepper" is an inconsistency worth reconciling — either recategorize to "Stepper" or document why a landing-page process stepper is deliberately kept separate from the generic Stepper category.
- **Consistency:** Copy ("Enquiry & visit", "Buildability review", "Tender submitted", "Mobilisation", "Handover") and the three supporting paragraphs read like real construction-tendering language. No hype words, no exclamation marks.
- **Improvements:** 1) Recategorize per Grouping above. 2) The three supporting paragraphs sit in a flat 3-column row below the 5-step bar with no visual tie to which step(s) they explain — align each paragraph under its corresponding step(s) so the relationship reads at a glance instead of requiring the reader to infer it.
- **Gaps:** Steps 4 and 5 ("Mobilisation", "Handover") get no supporting copy at all, while steps 1–3 each get a paragraph — the block stops explaining itself halfway through its own stepper.

### Company Stats — category: "Landing" (animations/scenes-22.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest — four static figures, nothing animates.
- **Grouping (category):** Flag — duplicate of the existing "Stats" category (scenes.js, scenes-16.js). Recommend "Stats" instead of "Landing" so this block is discoverable alongside its siblings.
- **Consistency:** "38 Years trading", "£42m Turnover 2026", "210 People", "92% Repeat clients" — specific, plausible figures, no placeholder junk ("123,456" etc.), no hype words.
- **Improvements:** 1) Recategorize per Grouping above. 2) Four bare numbers with no trend/comparison (e.g. a small delta vs. last year) read thinner than a finished credibility band — even one qualifier ("up from 180 last year") would add realism. 3) Vertical dividers only run between the middle three cells (first and last cells have no outer rule), making the band read slightly asymmetric — worth evening out.
- **Gaps:** No issues found beyond the above.

### Split Hero — category: "Landing" (animations/scenes-22.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** Flag — duplicate of the existing "Hero" category (scenes.js, scenes-2.js). Recommend "Hero" instead of "Landing".
- **Consistency:** "The odd jobs you've been putting off", trust pills ("Fully insured", "Fixed-price quotes", "5-year guarantee"), CTA "Get a quote" — plausible trade-business voice, no hype words, no exclamation marks.
- **Improvements:** 1) Recategorize per Grouping above. 2) The postcode field shows only placeholder text with a trailing ellipsis ("Your postcode…"), which reads like a loading indicator rather than an empty input — style it as a clearly labeled field instead. 3) The block is named "Split Hero" but the markup is a single stacked column with no second half (image/illustration panel) — either add the split layout the name promises or rename the block.
- **Gaps:** The "split" the name promises is not present in the composition — a mismatch between name and what is actually shown.

### FAQ Section — category: "Landing" (animations/scenes-23.js)
- **Start/End (motion field):** Declares `motion: "static"`. The two collapsed rows showing bare "+" with no visible answer is a valid frozen resting state for a static accordion illustration, not a broken animation.
- **Grouping (category):** Flag — the catalog already has an "FAQ" category (scenes.js: "FAQ Reveal"). This block should be "FAQ", not "Landing" — as filed it is effectively an undiscoverable duplicate of an existing category.
- **Consistency:** "Five or ten minutes early is plenty…", "you will see suits, walking gear and pyjama bottoms on the same row, and nobody is counting" — specific, warm, plausible voice; no hype words, no exclamation marks, no placeholder junk.
- **Improvements:** 1) Recategorize per Grouping above. 2) The open/closed rows use bare "−"/"+" glyphs with no chevron or other affordance cue — fine as static art, but a chevron would read more immediately as "expandable" to a reader scanning the catalog.
- **Gaps:** No issues found beyond the above.

### Split Breakdown — category: "Landing" (animations/scenes-23.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest — bars are drawn at fixed widths, nothing animates.
- **Grouping (category):** No existing sibling category fits well ("Landing" is a broad catch-all here). This is a financial-transparency/annual-report component; a more specific category ("Finance" or reuse of "Stats", since the content is literally percentage figures) would serve it better than lumping it in with hero/stepper content under "Landing".
- **Consistency:** Copy and line items ("Staff & ministry" 41%, "Pantry & Wednesday Table" 24%, "Building & heating" 18%, "Given away" 12%") read as a specific, plausible charity/church annual report — no hype, no placeholder junk. However, the four percentages sum to 95%, not 100%, while the headline reads "Where every pound went last year" — the arithmetic doesn't actually account for every pound.
- **Improvements:** 1) Fix the percentages to sum to 100%, or add a fifth "Other"/"Reserves" line for the missing 5% so the headline's claim is literally true. 2) Recategorize per Grouping above.
- **Gaps:** The stated headline promise ("every pound") is undercut by the missing 5%.

### Services Band — category: "Services" (animations/scenes-23.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Services" is a new, sensible category with no existing overlap (distinct from "Feature Grid" and "Product"). No action needed; noting it is currently a singleton category.
- **Consistency:** "Strategy & transformation", "Service design", "Delivery leadership", "Research" with duration ranges ("6–12 weeks" through "3–9 months") and specific copy ("We start by testing whether the thing you have decided to do is the right thing") — plausible consulting content, no hype, no exclamation marks.
- **Improvements:** No issues found; the self-deprecating intro line ("Nobody has ever needed all four at once, whatever the proposal said") is a good realism touch.
- **Gaps:** No issues found.

### Delivery Choice — category: "Checkout" (animations/scenes-24.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Checkout" matches extensive existing usage (scenes-4.js, scenes-9.js, scenes-12.js, scenes-13.js) — consistent.
- **Consistency:** "Priya Raman", "14 Mill Lane, Hebden Bridge, HX7 6EZ", "07700 900118" (the Ofcom-reserved fictional UK mobile prefix — the correct choice for mock phone numbers), prices "£3.90"/"£8.50"/"£46.00" — all specific and plausible. No hype, no exclamation.
- **Improvements:** No issues found — the disabled "Collection" row gives an honest, specific reason ("Not available for this postcode") rather than just greying out.
- **Gaps:** No issues found.

### Data Export Request — category: "Privacy" (animations/scenes-24.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Privacy" is a new singleton category, sensible and distinct from "Legal" (scenes-18.js) and "Security"/"Authentication" — no merge needed.
- **Consistency:** "We will send everything we hold about your account to your verified email. Requests are processed within 30 days, usually much sooner." — specific, no hype, no exclamation. However the captcha challenge code is rendered as `<span style='...text-decoration:line-through'>7H4K9</span>` — the code itself is struck through, which visually reads as cancelled/invalid rather than an active challenge to retype.
- **Improvements:** 1) Remove the `text-decoration:line-through` on the "7H4K9" code span — a captcha code should never look crossed out. 2) The dev-facing `note` field has a typo ("...and thecaptcha where the law requires it" — missing space) — minor, but worth a cleanup pass.
- **Gaps:** The line-through styling bug above is the main gap; otherwise the format states (JSON available, PDF/Excel "coming soon") are handled honestly.

### Digital Wallet — category: "Wallet" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Wallet" is a new singleton category, sensible and distinct from "Billing" (scenes-14.js).
- **Consistency:** "Balance £42.50", add-money default "£25.00", quick amounts "+£10"/"+£25"/"+£100", "Between £5 and £500 per deposit." — specific and plausible, no hype, no placeholder junk.
- **Improvements:** 1) The "+£100" quick-amount chip is rendered muted/disabled-looking (`color:#45423a`) with no visible reason given, unlike the Delivery Choice block's labeled disabled row — either give it a reason or remove the disabled treatment, since an unexplained disabled control reads as a bug. 2) "Try the crypto wallet →" sits top-right, disconnected from the balance/deposit flow it's switching away from — a segmented control or tab next to "Digital wallet" would read as an intentional mode switch rather than an afterthought link.
- **Gaps:** Only the "has balance" state is shown — no zero-balance or pending-deposit state is considered.

### Passkeys Manager — category: "Security" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Security" is distinct from "Authentication" (used elsewhere for login/lock screens) and has no existing duplicate — sensible split between "signing in" and "managing credentials."
- **Consistency:** "Google Password Manager" (Added 12 Aug 2026), "1Password" (Added 3 Mar 2026), "Unknown provider" with a truncated hex id ("d345…53aa", Added 27 Jan 2026) — specific, realistic, and the "unresolvable provider" edge case is a nice, honest touch rather than guessing. No hype, no exclamation.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Lock Screen — category: "Authentication" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Authentication" matches extensive existing usage (scenes-4.js, scenes-9.js, scenes-10.js, scenes.js) — consistent.
- **Consistency:** "Ada Okafor", "ada@studio.co · locked 14 min ago", "Three attempts before the session ends." — specific, plausible, no hype, no exclamation, no trailing period on the short "Unlock" button label.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

### Chain of Thought — category: "AI Assistant" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. One step is shown with a frozen "running" spinner glyph and the label "running" — since `parts: []` and nothing actually animates, this is a static illustration of an in-progress state, which is a valid static design per the binding rule, not a mislabeled animation.
- **Grouping (category):** "AI Assistant" is a new singleton category, sensible and distinct from "Chat" (scenes-11.js).
- **Consistency:** "Read the build log for dpl_8Kx2", "Searched the web for next.js image cache key", "Searched the code for cacheKey", and the final answer ("The cache key was missing the locale segment, so every locale wrote over the same entry...") — realistic, specific engineering content, no hype words, no exclamation marks.
- **Improvements:** 1) The frozen "running" row relies entirely on the "running" mono label for its meaning since the spinner icon itself doesn't move in a static mock — fine as-is, but if this block is ever wired up for real, the running-step treatment (icon + label) should be revisited so it doesn't look identical to a finished step at a glance.
- **Gaps:** No issues found.

### Questionnaire — category: "Form" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Form" matches existing usage (scenes-11.js, scenes-18.js) — consistent.
- **Consistency:** "What should the weekly digest lead with?" with options "Progress against last week", "Decisions made", "Risks and blockers" — specific, plausible workplace-survey content, no hype, no exclamation.
- **Improvements:** 1) The progress bar shows 40% fill at "Question 2 of 5" — ambiguous whether progress tracks completed questions (would be 20% before starting Q2) or current position (40% if Q2 counts as in-progress). Pick one convention explicitly so the bar reads correctly either way.
- **Gaps:** No issues found beyond the above.

### Password Strength — category: "Form" (animations/scenes-25.js)
- **Start/End (motion field):** Declares `motion: "static"`. Honest.
- **Grouping (category):** "Form" matches existing usage — consistent.
- **Consistency:** Password "harbour-light_9" is a believable, non-cliché example (avoids "password123"); the "3 of 4 rules met" / "Strong" verdict, 3-of-4-filled meter, and the specific unmet rule ("Not used on another site") are all internally consistent.
- **Improvements:** No issues found.
- **Gaps:** No issues found.

---

**animations/scenes-26.js:** This file's three entries ("Cube Field", "Wire Globe", "Depth Stack") have no `category` field — they declare `group: "scenes"` and `motion: "showcase"` instead, marking them as pure animation/scene showcases (page-background WebGL and CSS-3D effects), not composed UI blocks. Per the audit's own scope ("block configs — objects with a `category` field"), none of the three qualify as blocks, so no block-level audit entries apply to this file.
