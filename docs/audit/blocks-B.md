## Blocks batch B (scenes-7.js – scenes-11.js)

Note on scope: every object in these five files carries a `category` field,
so all 39 are audited below as "blocks" per the brief, even though most are
single-component demos (navbar, button, field) rather than fully composed
page sections (dashboard, pricing page). All 39 declare a `motion:` field —
no missing classifications found in this batch. All five files share one
systemic issue repeated on every block: `styleCss: CARD` resolves to
`box-shadow: 0 2px 8px rgba(0,0,0,0.22)` via a literal `SHADOW` constant, not
one of the three binding elevation tokens (`--tl-shadow-soft/pop/modal`). That
is noted once here rather than repeated 39 times, but it is a real violation
on every card in this batch.

### animations/scenes-7.js

### Navbar Search — category: "Navbar" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "micro"` present and honest — the search field widening is a small affordance, not a loop.
- **Grouping:** "Navbar" is sensible and matches the category used by "Navbar Account" (scenes-7) and "Navbar Tabs" (scenes-8).
- **Consistency:** Copy ("TraceLoop", "Styles", "Docs", placeholder "Search docs") is clean — no hype, no placeholder junk. Uses the ad-hoc `SHADOW` constant rather than a `--tl-shadow-*` token (file-wide issue, see above).
- **Improvements:** 1) Only two nav links ("Styles", "Docs") makes the bar read thin — add a third (e.g. "Playground") for a more realistic nav. 2) No right-aligned account/avatar element alongside search, so the bar feels like a toolbar strip, not a full navbar. 3) Add an active-link state so one of the two links reads as "current page".
- **Gaps:** No current-page indicator on the nav links.

### Navbar Account — category: "Navbar" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "state"` present and honest — opening a dropdown is a state change.
- **Grouping:** "Navbar" consistent with siblings.
- **Consistency:** Items `["Profile", "Settings", "API keys", "Sign out"]` and trigger label `"mara.l"` are plausible, no junk data.
- **Improvements:** 1) The trigger is a bare username string with no avatar glyph/initials — add a small avatar circle for realism. 2) Add a divider before "Sign out", the standard pattern for destructive/exit items in account menus. 3) Box height (196) for a 4-item menu plus navbar feels arbitrary; tighten to match actual rendered menu height.
- **Gaps:** No email/plan line under the username at the top of the menu (common in real account dropdowns).

### Sidebar Icons — category: "Sidebar" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correctly and honestly declared; this is the valid "static is a complete design" case.
- **Grouping:** "Sidebar" consistent with "Settings Sidebar" (scenes-7) and "Sidebar Badges" (scenes-8).
- **Consistency:** Project list "traceloop<br>playground<br>docs<br>examples" is plausible, no junk.
- **Improvements:** 1) The "Projects" list is plain text with no per-item icon — add a small file/folder glyph per row for density and hierarchy. 2) No user avatar anchoring the bottom of the rail (only a gear icon) — common real sidebar pattern. 3) Note claims "tooltips on hover" but nothing in the static markup demonstrates a tooltip; fine given `motion: static`, but the note oversells the interactivity.
- **Gaps:** No collapse/expand affordance and no active-page indication beyond the rail icon's background tint.

### Settings Sidebar — category: "Sidebar" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "state"` present and honest — accordion expand is a state change.
- **Grouping:** "Sidebar" consistent.
- **Consistency:** "Members · 8", "Domains · 3", "Usage limits" are plausible, real-sounding mock data.
- **Improvements:** 1) "Profile" sits as a flat row with no chevron while "Workspace" is collapsible — the two items look visually similar but behave differently with no visual cue distinguishing a leaf link from a group header. 2) No current-page highlight anywhere in the panel. 3) Add a second group (e.g. "Billing") so the accordion pattern reads as a real multi-section settings nav rather than one lone expandable item.
- **Gaps:** No issues beyond the above; otherwise a reasonably complete composition.

### Button Loading — category: "Button" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Button" consistent with "Destructive Button", "Icon Buttons", "Save Spinner".
- **Consistency:** The caption `"fills, then confirms"` is a demo/teaching label describing the animation to the viewer, not real interface copy — this is exactly what reads as an animation showcase rather than a composed UI block.
- **Improvements:** 1) Remove the meta caption and replace with real content (e.g. a "Last saved" timestamp) or drop it entirely. 2) The button floats alone in the card with no surrounding form — pair it with one or two mock fields above so "Save changes" has something to save. 3) Add a secondary "Cancel" button beside it for a realistic form action row.
- **Gaps:** No form around the button — currently reads as a component showcase, which the project's own binding rule calls broken.

### Icon Buttons — category: "Button" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "micro"` present; reasonably honest for an attention/shine affordance.
- **Grouping:** "Button" consistent.
- **Consistency:** No copy issues (icon-only toolbar); no labels to evaluate for hype/junk.
- **Improvements:** 1) Four icon buttons with no labels or context — add a header (e.g. "Document actions") so the toolbar reads as part of a real surface. 2) The shimmering "live" button is the gear/settings icon with no stated reason it's drawing attention — pick an icon whose attention state makes semantic sense (e.g. a bell with an unread badge). 3) Group related actions with a divider rather than one undifferentiated row.
- **Gaps:** Icon-only buttons have no visible labels or tooltips, a real accessibility/clarity gap for a shippable toolbar.

### Breadcrumb Trail — category: "Breadcrumbs" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correct and honest.
- **Grouping:** "Breadcrumbs" (plural) is the only plural-form category in this batch, inconsistent with sibling singular categories like "Pagination" and "Pricing" — minor naming-style drift worth normalizing.
- **Consistency:** The trail is `Home > Library > "Orbit loader"` — "Orbit loader" is the library's own former/internal component name bleeding into the mock data, rather than a generic realistic page title (e.g. "Documentation › Components › Button"). This undercuts the "real UI" illusion the audit is checking for.
- **Improvements:** 1) Replace "Orbit loader" with a generic, unrelated page name. 2) Rename the category to "Breadcrumb" (singular) to match sibling naming. 3) Consider a 4th level for a more realistic deep path.
- **Gaps:** None beyond the above.

### Pagination — category: "Pagination" (animations/scenes-7.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correct and honest.
- **Grouping:** "Pagination" sensible, singular, consistent.
- **Consistency:** Page numbers 1, 2, 3, …, 8 — plausible, no junk values.
- **Improvements:** 1) No "Page 2 of 8" or result-count text accompanying the pager — add one for completeness. 2) The pager floats alone with no table/list above it; it would read better as the footer of the "Sortable Table" block's composition. 3) Verify the active circle's white-on-dark-grey contrast against the polish-audit contrast gate.
- **Gaps:** No surrounding list/table context — reads as an isolated component rather than part of a page.

### animations/scenes-8.js

### Navbar Tabs — category: "Navbar" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "state"` present and honest — underline crawling to the clicked tab is a state change.
- **Grouping:** "Navbar" consistent with the two scenes-7 navbar blocks.
- **Consistency:** Labels "Styles", "Docs", "Blog" are clean, no issues.
- **Improvements:** 1) Tabs-only navbar with no search or account area is thinner than the other two navbar demos; consider a variant combining tabs with an account avatar. 2) The 170px width for 3 tabs including "Blog" is tight — verify no wrapping/overflow. 3) None else major.
- **Gaps:** None beyond the above.

### Sidebar Badges — category: "Sidebar" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correct.
- **Grouping:** "Sidebar" consistent.
- **Consistency:** "Overview", "Deployments" (3), "Members", "Usage" (12), "Settings" — plausible real-sounding nav items and counts.
- **Improvements:** 1) Rows have no icons, unlike "Sidebar Icons" (scenes-7) — add a leading icon per row for visual hierarchy and consistency with sibling sidebar blocks. 2) No workspace header above the list, unlike "Settings Sidebar"'s "Settings" title — add one for composition consistency across the Sidebar category. 3) "Settings" sits in the flow with no divider separating it from the primary nav items, though it's conventionally demoted to the bottom.
- **Gaps:** Text-only rows read thin for a nav rail; missing icons is the main gap.

### Destructive Button — category: "Button" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "micro"` present and reasonably honest.
- **Grouping:** "Button" consistent.
- **Consistency:** Caption `"border traces, then holds"` is, again, a meta/demo-explaining label rather than real interface copy (same pattern flagged in "Button Loading").
- **Improvements:** 1) Remove the meta caption; a real destructive-action card needs a warning line like "This can't be undone", which is entirely absent here — the single biggest realism gap on this card. 2) Pair "Delete workspace" with a "Cancel" button, the standard pairing for destructive confirmations. 3) Consider framing this inside a modal/dialog context rather than a bare floating button.
- **Gaps:** Missing the standard warning copy for a destructive action — a "Delete workspace" button with zero warning text undersells the stakes of the action.

### Sortable Table — category: "Data Table" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correct.
- **Grouping:** "Data Table" is sensible and Title Case consistent with other multi-word categories ("Chart Card", "Empty State", "Audio Player").
- **Consistency:** File rows ("intro.pdf" 2.4 MB, "demo-loop.mp4" 18.1 MB, "shapes.svg" 41 KB, "README.md" 9 KB) are plausible and real-looking; "demo-loop.mp4" at 18.1 MB reappears identically in "File Upload" (scenes-11), a nice bit of continuity rather than an inconsistency.
- **Improvements:** 1) Only two columns (File, Size) — add a third (e.g. "Modified") for a more realistic data table. 2) No row-count footer ("4 of 128 files") to suggest the table is paginated, despite a separate "Pagination" block existing in the catalog. 3) No hover/selection state implied anywhere.
- **Gaps:** Thin two-column, four-row schema for a "Data Table" category entry.

### Donut Chart — category: "Chart Card" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "functional"` present and honest — the ring fills to communicate real data.
- **Grouping:** "Chart Card" consistent with "Bar Chart", "Sparkline Stat", "Live Counter", "Milestone Counter", "Rough Chart".
- **Consistency:** Legend values "Video 52%", "Docs 31%", "Other 17%" sum to 100%, but the center label reads `"68%"` — a number that matches neither any single legend item nor an obvious total. This is a genuine data inconsistency, not a style nit.
- **Improvements:** 1) Fix the center label so it's either consistent with the legend (e.g. remove it, since the legend already sums to 100%) or clearly labeled as a separate metric (e.g. "68% of quota used"). 2) Add a chart title (e.g. "Storage by type") — nothing currently identifies what the donut measures. 3) Add absolute units (GB) to the legend, not just percentages.
- **Gaps:** The unexplained, inconsistent "68%" center figure is a real defect worth fixing before this reads as a finished chart card.

### Bar Chart — category: "Chart Card" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "functional"` present and honest.
- **Grouping:** "Chart Card" consistent.
- **Consistency:** "Deploys per day" / "This week" with Mon–Fri values up to 0.95 — plausible, no junk numbers.
- **Improvements:** 1) Two bars are both labeled "T" (Tue and Thu) with nothing distinguishing them beyond position — minor ambiguity. 2) No value labels on the bars themselves (viewers only see relative height, not actual deploy counts) — add a small number atop each bar. 3) No baseline/gridline value shown.
- **Gaps:** Missing numeric labels on bars is the main content gap for a card meant to communicate real counts.

### Empty Search — category: "Empty State" (animations/scenes-8.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` declared, but the note claims "the query echoed back and a clear action" — neither is present in the markup (no echoed search term, no action button), so the note overstates what the config actually delivers.
- **Grouping:** "Empty State" sensible, unique.
- **Consistency:** Copy "No matches" / "Nothing in the library matches that query. Try a style name or a category." is clean, realistic, no hype or exclamation marks.
- **Improvements:** 1) The `.tl-mag` span (56×56, meant to hold a magnifier icon) is empty — no inline SVG and no loader part targets it, so nothing renders there; insert a real inline SVG icon. 2) Add a "Clear search" or "Browse all" button, since the note promises "a clear action" that doesn't exist in the HTML. 3) Echo the actual searched term (e.g. "No matches for \"orbit\"") to match the note's claim.
- **Gaps:** Two real gaps: the icon placeholder renders empty, and the note's claims (echoed query, clear action) aren't backed by the markup.

### animations/scenes-9.js

### Login Form — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Authentication" consistent with the rest of the auth family in this file.
- **Consistency:** Copy is clean; "Sign in" / "Sign up" labels, no hype, no exclamation marks.
- **Improvements:** 1) No "Forgot password?" link near the password field — a standard login element, notably missing given the catalog has a dedicated "Forgot Password" block elsewhere. 2) No "remember me" checkbox. 3) Consider echoing the social-login pattern used in "Social Login" (scenes-10) for a more complete picture, or leave minimal if intentionally a focused demo.
- **Gaps:** Missing "Forgot password?" link is the clearest gap for a form that otherwise looks finished.

### Signup Fields — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Authentication" consistent.
- **Consistency:** "Mara Lindqvist" / "mara@acme.co" — plausible, and the same persona recurs consistently across "Auth Card Flip", "Settings Flip", and "Wizard Steps" (good continuity). Copy "Free while you build — no card required." is clean, no hype, no exclamation.
- **Improvements:** 1) No password field on a signup form is a significant realism gap — users expect to set a password at signup. 2) No terms/privacy checkbox. 3) No visible submit button — the box ends on a caption line with no CTA.
- **Gaps:** Missing password field and missing submit button; this reads as a two-field teaser rather than a complete signup form.

### Card Field — category: "Checkout" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Checkout" sensible and distinct from "Authentication"/"Form".
- **Consistency:** Card number "4242 4242 4242 4242" is the well-known Stripe test-card pattern — a recognizable placeholder rather than genuinely novel-looking mock data, worth swapping for a generic-looking fake number so it doesn't read as literally copied test fixture data.
- **Improvements:** 1) Add a cardholder-name field, standard on real checkout card forms. 2) "MM / YY" and "CVC" never show filled sample values while the card-number field animates in a full value — an inconsistent mix of filled vs. permanently-empty field states in the same card. 3) No "Pay" CTA button — the field floats with no final action.
- **Gaps:** Expiry/CVC permanently showing placeholder labels while the card number types out a real value is the clearest internal inconsistency.

### OTP Code — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Authentication" consistent.
- **Consistency:** "Sent to hi@traceloop.dev" reuses the same mock domain as "Forgot Password" and "Social Login" — good continuity, no junk data.
- **Improvements:** 1) No "Didn't get a code? Resend" link, a standard OTP element. 2) No countdown/expiry timer for the code. 3) None else major.
- **Gaps:** Missing resend-code affordance.

### Comment Field — category: "Contact" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Contact" is a poor fit — this is a comment/chat composer, not a contact-the-company form. It overlaps conceptually with the "Chat" category used by "Chat Conversation" (scenes-11); these should likely share a category or this one should be renamed (e.g. "Comments").
- **Consistency:** The typed value is `"Beautiful trace!"` — this has an exclamation mark in interface text, a direct violation of the binding "No exclamation marks in interface text" rule.
- **Improvements:** 1) Rename/regroup the category away from "Contact" toward something like "Comments" or merge with "Chat". 2) Remove the exclamation mark: "Beautiful trace." 3) Add context above the field (whose post/thread this is) — currently an isolated input + send button with no surrounding thread.
- **Gaps:** No thread/post context; isolated composer reads as a component, not a composed block.

### Auth Card Flip — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "state"` present and honest — a real state swap between two complete panels.
- **Grouping:** "Authentication" consistent.
- **Consistency:** "Trusted by 40,000 builders" is a plausible, realistic social-proof stat (not "123,456"-style junk). "mara@acme.co" / "Acme Inc" persona reused consistently.
- **Improvements:** 1) Could add a password-strength hint on the signup side. 2) None else major.
- **Gaps:** No issues found — this is one of the more complete, well-composed blocks in the batch (header, fields, CTA, caption on both faces).

### App Download — category: "Download" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "micro"` is declared, but the note itself says "the primary store button fills while it 'downloads'" — that's a determinate progress/state communication, which fits the project's own "functional" bucket (as used by "File Upload", "Donut Chart", "Bar Chart") better than "micro". Likely misclassified.
- **Grouping:** "Download" is a reasonable standalone category.
- **Consistency:** "TraceLoop", "4.9 · 2.1k ratings · 18 MB" are plausible app-store-style stats, no hype, no junk.
- **Improvements:** 1) Reclassify `motion` to `"functional"` to match how similar progress-communicating blocks are tagged elsewhere. 2) Generic gradient square stands in for an app icon — a distinguishing icon would help. 3) None else major.
- **Gaps:** Motion-classification mismatch is the main issue; content is otherwise solid.

### Wizard Steps — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "state"` present and honest.
- **Grouping:** "Authentication" is a reasonable home for an onboarding wizard alongside Signup.
- **Consistency:** "hi@traceloop.dev", "Acme Studio" — plausible and consistent with the file's established brand/persona continuity.
- **Improvements:** 1) No back button across the three steps — only forward "Continue", which limits realism for a multi-step flow. 2) Only two real input steps before "done" is a fairly thin wizard. 3) Step dots carry no per-step label beyond the single live caption text.
- **Gaps:** Missing back-navigation is the clearest gap.

### Settings Flip — category: "Authentication" (animations/scenes-9.js)
- **Start/End (motion field):** `motion: "state"` present and honest.
- **Grouping:** Mis-grouped — this block swaps between a settings-toggle panel and a profile panel; it has nothing to do with authentication (no login/signup/credential flow). It should be its own "Settings" or "Account" category rather than filed under "Authentication", which otherwise consistently means login/signup/OTP/password-reset elsewhere in this same file.
- **Consistency:** "Mara Lindqvist" / "mara@acme.co" persona reused consistently; "12 projects / 4.9 rating / 2024 joined" stats are plausible.
- **Improvements:** 1) Recategorize to "Settings" rather than "Authentication". 2) The Profile face has an "Edit profile" CTA but the Settings face has no equivalent save/confirm action — asymmetric CTA parity between the two swapped states. 3) None else major.
- **Gaps:** Missing a save/confirm action on the Settings face to match the Profile face's "Edit profile" button.

### animations/scenes-10.js

### Social Login — category: "Authentication" (animations/scenes-10.js)
- **Start/End (motion field):** `motion: "micro"` present and honest.
- **Grouping:** "Authentication" consistent.
- **Consistency:** Copy is clean — no hype, no exclamation; "hi@traceloop.dev" continuity with the rest of the auth family.
- **Improvements:** 1) Pairing "GitHub" with "Email link" as the two top OAuth-style buttons is an odd mismatch — real social-login rows usually pair two genuine OAuth providers (e.g. GitHub + Google) and keep magic-link/email as the separate section below, which this card already has. 2) The top "Email link" button and the bottom email field + "Log in" button both represent email-based auth paths in the same card, which is a confusing duplication. 3) Swap "Email link" for a second real provider like Google.
- **Gaps:** Overlapping/duplicate email-based CTAs is the clearest structural issue.

### Forgot Password — category: "Authentication" (animations/scenes-10.js)
- **Start/End (motion field):** `motion: "micro"` present and reasonably honest.
- **Grouping:** "Authentication" consistent.
- **Consistency:** "hi@traceloop.dev", "Send reset link", "Link expires in 30 minutes" — all clean, plausible, no issues.
- **Improvements:** 1) No "Back to log in" link, the standard companion element on a password-reset screen. 2) Could show a sent-confirmation state as a secondary demo, though a single-state card is acceptable scope. 3) None else major.
- **Gaps:** Missing "Back to log in" link.

### animations/scenes-11.js

### File Upload — category: "Upload" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "functional"` present and honest.
- **Grouping:** "Upload" sensible, singular, consistent with "Checkout"/"Download".
- **Consistency:** "demo-loop.mp4", "18.1 MB · uploading", "70%" — plausible and consistent with the identical filename/size used in "Sortable Table" (scenes-8), a nice continuity touch.
- **Improvements:** 1) No cancel/pause control on the in-progress upload row — a standard dropzone affordance that's missing. 2) Only one file is shown mid-upload with no completed-file history above it, which would read more like a real file manager. 3) None else major.
- **Gaps:** Missing cancel affordance on the active upload.

### Chat Conversation — category: "Chat" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "showcase"` is declared, but a live typing indicator communicates real conversational state (someone is typing right now) — that fits the project's own "functional" or "state" bucket better than "showcase", which is reserved for when the animation itself is the point. Likely misclassified.
- **Grouping:** "Chat" sensible, standalone.
- **Consistency:** "Hey — did the new trace land?" / "Just pushed it. The drawer edge draws now." / "Pulling it — one sec" are realistic, in-voice, no hype, no exclamation marks.
- **Improvements:** 1) Reconsider the motion classification to "functional" or "state". 2) Add sender avatars/initials to the bubbles — currently relies solely on alignment/color to distinguish speakers. 3) None else major; the copy itself is a highlight of this batch.
- **Gaps:** No avatars/sender identification beyond bubble side and color.

### Onboarding Checklist — category: "Checklist" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — technically valid (no loader is attached), but the third row's element carries class `tl-check-live`, a name that implies it should animate, which it never will under this config — a naming leftover that signals unfinished intent even though the classification itself is honest.
- **Grouping:** "Checklist" sensible, unique.
- **Consistency:** "Create your account" (done), "Install the CLI" (done), "Invite your team" (todo) are plausible; "2 of 4" progress count is consistent with four rows.
- **Improvements:** 1) The third ("live") row renders icon-only with **no text label at all** — fix by giving it a real label like "Connect your first project"; right now it looks broken rather than intentional. 2) Rename or repurpose the `tl-check-live` class since nothing ever animates it under `motion: static`. 3) Add a primary CTA ("Continue setup") under the list to make it actionable.
- **Gaps:** The third row's missing text label is a genuine content bug, not a style choice.

### Sparkline Stat — category: "Chart Card" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "functional"` present and honest.
- **Grouping:** "Chart Card" consistent.
- **Consistency:** "Traces drawn" / "12,480" / "+18%" — plausible, no junk numbers, no hype.
- **Improvements:** 1) No comparison-period label (e.g. "vs last week") for the "+18%" figure. 2) No axis/date labels on the sparkline (acceptable at this compact size). 3) None else major.
- **Gaps:** Missing comparison-period context for the percentage change.

### Rec Indicator — category: "Audio Player" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "functional"` present and reasonably honest (the pulsing dot communicates live recording state).
- **Grouping:** Mis-grouped — this is a passive "REC + timer" status badge with no playback controls (no play/pause, scrubber, waveform), so filing it under "Audio Player" is misleading; it should be something like "Recording Indicator" or a general status/badge category.
- **Consistency:** "REC" / "00:34" — clean, plausible, no issues.
- **Improvements:** 1) Recategorize away from "Audio Player". 2) Add a stop/pause control if it's meant to represent part of a recorder UI, or make clear it's purely a status badge. 3) Add a mic icon or waveform for visual context beyond the bare dot + text.
- **Gaps:** The category/content mismatch (no player controls under "Audio Player") is the main issue.

### Handwritten Annotation — category: "Annotation" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "showcase"` present and honest — the drawing effect is explicitly the feature here.
- **Grouping:** "Annotation" unique and reasonable.
- **Consistency:** "Ship the trace loop before Friday — the launch demo needs it." / "reviewed · 2 comments" — realistic, in-voice sprint-note copy, no hype, no exclamation marks.
- **Improvements:** 1) No author/avatar attached despite "2 comments" implying a collaborative context — add a small attribution. 2) Consider a separate due-date chip for scannability. 3) None else major.
- **Gaps:** Missing author attribution; otherwise a well-composed, creative block.

### Burst Confirm — category: "Confirmation" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "showcase"` present and honest — a one-shot celebratory moment, which the note itself frames as "done, loudly".
- **Grouping:** "Confirmation" is a new single-use category for what is really a payment-success moment; it overlaps with "Checkout" (used by "Card Field") and could reasonably merge into it rather than spawning a one-block category.
- **Consistency:** "Payment confirmed" / "$49.00 · just now" / "receipt sent" — concrete, plausible, no hype, no exclamation.
- **Improvements:** 1) Consider merging the category into "Checkout". 2) Add a "View receipt" action — currently just a passive caption with no affordance. 3) Note that this is the third block in this file using a pulse-ring motif (alongside "Rec Indicator" and "Milestone Counter"'s dot) — each use is arguably justified by context, but worth a second look against the binding "never reach for pulse/orbit/glow as the answer" guidance.
- **Gaps:** No "view receipt" action.

### Price Strike — category: "Pricing" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "static"`, `parts: []` — correctly and honestly declared; a clean example of the "static is a valid, complete design" rule, with the note explicitly stating "no motion; the typography does the selling."
- **Grouping:** "Pricing" reasonable, though note it sits alongside "Checkout" (Card Field) and "Confirmation" (Burst Confirm) as three separate single-block commerce categories that could arguably consolidate.
- **Consistency:** "$99" struck / "$49" / "launch week" badge — concrete numbers, no hype, no junk.
- **Improvements:** 1) Add a product/plan name above the prices (e.g. "Pro plan") — right now it's just numbers floating with no context. 2) Add a CTA button ("Upgrade now" / "Buy") — a pricing moment with no action is incomplete. 3) Consider a time-bound reason for the badge (e.g. "ends in 3 days") rather than the static "launch week" label alone.
- **Gaps:** Missing product name and CTA button — this is a price snippet, not a complete pricing block.

### Live Counter — category: "Chart Card" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "showcase"` present and reasonably honest for a count-up effect.
- **Grouping:** "Chart Card" consistent, though this is a near-duplicate composition of "Sparkline Stat" (label + big number + trend line) — worth differentiating the two or merging.
- **Consistency:** "Requests today" with a starting "0" — the countup `parts` entry has no `value` target field (unlike "Milestone Counter", which declares `value: 10000`), so the number this counts up to is undeclared in config, a likely omission rather than a deliberate default.
- **Improvements:** 1) Add an explicit `value` option to the countup part, matching "Milestone Counter"'s pattern. 2) Add a trend caption like "Sparkline Stat"'s "+18%" for consistency within the Chart Card family. 3) Differentiate the composition from "Sparkline Stat" so the two don't read as the same block twice.
- **Gaps:** Missing `value` target on the countup part is a likely config bug, and the near-duplicate layout versus "Sparkline Stat" raises a consolidation question.

### Invalid Field — category: "Form" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "micro"` present and honest — shake plus underline is a feedback micro-interaction.
- **Grouping:** "Form" is a reasonable generic bucket, distinct from the domain-specific "Authentication"/"Checkout" categories.
- **Consistency:** Value "hi@traceloop" (missing ".com") paired with caption "Missing a domain — add .com" is a deliberate, realistic, well-constructed error state — no issues found.
- **Improvements:** 1) Consider showing the field within a bit more form context (other fields above/below) since it's currently isolated. 2) None else major.
- **Gaps:** No issues found.

### Milestone Counter — category: "Chart Card" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "showcase"` present and honest.
- **Grouping:** "Chart Card" consistent, but this is the third near-identical "label + big number + small accent" composition in the category alongside "Live Counter" and "Sparkline Stat" — worth differentiating.
- **Consistency:** "Stars on GitHub" / `value: 10000` / "crossed 10k this morning" — concrete, plausible, no hype, no exclamation.
- **Improvements:** 1) Differentiate from "Live Counter"/"Sparkline Stat" (e.g. add a comparison bar or sparkline specific to stars) to avoid three near-duplicate Chart Card entries. 2) The pulsing "mile-dot" next to the counter has no caption explaining what it signifies (a live update ping?) — clarify or remove. 3) None else major.
- **Gaps:** Unclear semantic purpose of the pulsing dot.

### Rough Chart — category: "Chart Card" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "functional"` present and honest.
- **Grouping:** "Chart Card" consistent.
- **Consistency:** Header reads "Weekly traces" but only four days (Mon–Thu) are shown — a "weekly" chart covering just over half the week is a real content/accuracy inconsistency (compare "Bar Chart" in scenes-8, correctly scoped Mon–Fri under the header "This week").
- **Improvements:** 1) Either extend to all 7 days or relabel the header to match the shown range (e.g. "Early-week traces"). 2) Add value labels on the hand-drawn bars. 3) None else major.
- **Gaps:** The "Weekly" header not matching the 4-day data is a factual inconsistency worth fixing.

### Save Spinner — category: "Form" (animations/scenes-11.js)
- **Start/End (motion field):** `motion: "micro"` present and reasonably honest.
- **Grouping:** "Form" consistent with "Invalid Field".
- **Consistency:** Label "Saving…" is clean, no hype, no exclamation.
- **Improvements:** 1) The button floats alone with no form fields around it — the same isolation issue flagged on "Button Loading"; pair it with at least one or two fields so "Saving…" has visible content behind it. 2) Add a secondary "Cancel" action. 3) None else major.
- **Gaps:** No surrounding form context — reads as a component showcase rather than a composed block.
