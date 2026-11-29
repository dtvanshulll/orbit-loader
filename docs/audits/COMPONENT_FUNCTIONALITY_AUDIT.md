# Component Functionality Audit

Measured, not assumed. The harness behind this table is
`tests/functionality-test.html`: it renders every card in the Components
catalog, spies on the component's controller, presses each control it offers
and records whether a controller method ran or the DOM changed. Wiring counts
as evidence too, so an idempotent control (clicking the tab that is already
selected) is not counted as dead.

## Root cause

`playground/js/pg-interact.js` shipped handlers for **26 styles**. Every other
component rendered its preview and wired nothing, so most of the catalog was
visually finished and functionally empty — the exact failure this audit exists
to remove. The interaction layer was the shared template, and it was partial.

Fix: `playground/js/pg-interact-components.js` binds each component's controls to
its controller's real API (`open`, `close`, `set`, `next`, `add`, `remove`,
`dismiss`, …). It replaces the older partial handlers rather than deferring to
them, because "a handler exists" was how the gap survived.

## Result

| status | count |
|---|---|
| cards with every control working | **85** |
| cards with a dead control | 3 |
| display-only cards (no controls by design) | 31 |
| render errors | 0 |
| controls exercised | 167 |

Legend: **VERIFIED** — every control fires; **NEEDS FIX** — a control is still
inert; **DISPLAY** — the component has no controls and none is expected
(a chat transcript, a sparkline, a keycap row).

## Per component

| component | style | status | controls observed |
|---|---|---|---|
| Tab Crawl | `tab` | DISPLAY |  |
| Button | `button` | VERIFIED | div.orbit-loader-wrap "Save changes" ok |
| Toast Countdown | `toast` | VERIFIED | div.orbit-loader-wrap "File uploadedreport.pdf · " ok / svg ok[dismiss×1] / button.pg-acti |
| Path Progress | `progress` | VERIFIED | div.orbit-loader-wrap ok |
| Progress Ring | `progress` | VERIFIED | div.orbit-loader-wrap ok |
| Progress Steps | `progress` | VERIFIED | div.orbit-loader-wrap ok |
| Progress Indeterminate | `progress` | VERIFIED | div.orbit-loader-wrap ok |
| Search Bar | `search` | VERIFIED | div.orbit-loader-wrap "Search" ok / button.pg-action "Search" ok[start×1] |
| Modal Arrival | `modal` | VERIFIED | button.orbit-loader-modal-close ok[close×1] / button.pg-action "Open" ok[open×1, close×1] |
| Accordion Reveal | `accordion` | VERIFIED | div.orbit-loader-wrap "Session detailsStarted 2:1" ok / button.pg-action "Toggle" ok[toggl |
| Checkout Steps | `stepper` | VERIFIED | div.tls-step "1Account" ok[setStep×1] / div.tls-step "2Profile" ok[setStep×2] / div.tls-st |
| Save Hint | `tooltip` | VERIFIED | div.orbit-loader-wrap "Save changesSaved to your " ok / button.pg-action "Toggle" ok[toggl |
| Order Tracker | `timeline` | VERIFIED | div.tlt-item "Order placed" ok[reveal×1] / div.tlt-item "Shipped" ok[reveal×2] / div.tlt-i |
| Command Palette | `command` | VERIFIED | button.orbit-loader-command-trigger "Search…⌘K" ok / input.orbit-loader-command-input ok |
| Settings Toggle | `switch` | VERIFIED | button.tsw-track ok |
| Task Checkbox | `checkbox` | VERIFIED | button.tcb-box ok |
| Plan Radio | `radio` | VERIFIED | button.trd-option "Basic" ok / button.trd-option "Pro" ok / button.trd-option "Team" ok |
| Volume Slider | `slider` | VERIFIED | div.tsl-row ok[set×1] / button.pg-action "Half" ok[set×2] |
| Marker Sweep | `highlight` | VERIFIED | div.orbit-loader-wrap "the quick brown fox" ok / button.pg-action "Sweep" ok[toggle×1] |
| Photo Compare | `compare` | VERIFIED | div.orbit-loader-wrap "OriginalDuotone" ok[play×1] / button.pg-action "Replay" ok[play×2]  |
| Update Banner | `banner` | VERIFIED | button.tb-x ok[dismiss×1] / button.pg-action "Show" ok[show×1, dismiss×1] |
| Drawer Panel | `drawer` | VERIFIED | div.orbit-loader-drawer-backdrop ok[close×1] / button.pg-action "Open" ok[open×1, close×1] |
| Dropdown Menu | `dropdown` | VERIFIED | button.orbit-loader-dropdown-trigger "Quality" ok |
| Input Focus | `input` | VERIFIED | div.orbit-loader-wrap "Emailhi@traceloop.dev" ok[focus×2] / button.pg-action "Success" ok[ |
| Flip Card | `flip` | VERIFIED | button.pg-action "Flip in" ok[play×1, reset×1] |
| Like Button | `like` | VERIFIED | div.orbit-loader-wrap "129" ok / button.pg-action "Like" ok[toggle×1] |
| Avatar Presence | `avatar` | VERIFIED | button.pg-action "Next status" ok[setPresence×1, presence×1] |
| Avatar Group | `avatar` | VERIFIED | div.orbit-loader-wrap "ASMKJDLP+4" ok / button.pg-action "Next status" ok[setPresence×1, p |
| Pager | `pagination` | VERIFIED | button.tpg-arrow ok / button.tpg-num "1" ok / button.tpg-num "2" ok |
| Shine Badge | `shimmer` | VERIFIED | button.pg-action "Shine" ok[stop×1, sweep×1] |
| Star Rating | `rating` | VERIFIED | button.tstar-btn ok / button.tstar-btn ok / button.tstar-btn ok |
| Slide Shelf | `carousel` | VERIFIED | div.tc-viewport "Ship itRelease notes for 0" ok[next×1] / button.tc-arrow ok[next×1, prev× |
| Section Reveal | `reveal` | VERIFIED | button.pg-action "Replay" ok[reveal×1, reset×1] |
| Magnetic Button | `magnetic` | VERIFIED | button.pg-action "Pull" ok[pull×1] / button.pg-action "Release" ok[pull×1, release×1] |
| Dock Rail | `dock` | DISPLAY |  |
| Connected Nodes | `beams` | VERIFIED | button.pg-action "Re-measure" ok[refresh×1] |
| Progress | `scrollprogressReading` | VERIFIED | button.pg-action "Scroll panel" ok[update×1] |
| Rotating Word | `textrotate` | VERIFIED | button.pg-action "Next word" ok[next×1] |
| Right-click Menu | `contextmenu` | VERIFIED | button.pg-action "Open menu" ok[openAtCenter×1] |
| Split Panes | `split` | VERIFIED | div.tsplit-divider ok[setSize×1] |
| Chat Message | `chat` | VERIFIED | button.pg-action "Replay" ok[replay×1] |
| Chat Thread | `thread` | VERIFIED | button.pg-action "New message" ok[append×1] |
| Segmented Control | `segment` | VERIFIED | button.tsg-btn "Day" ok / button.tsg-btn "Week" ok / button.tsg-btn "Month" ok |
| Filter Search | `combobox` | VERIFIED | input.tcb-input ok / button.pg-action "Focus" ok[open×1, focus×1] |
| Key Caps | `kbd` | VERIFIED | button.pg-action "Press" ok[press×1] / button.pg-action "Shift+Enter" ok[press×2, setKeys× |
| Tilt Card | `tilt` | VERIFIED | button.pg-action "Lean" ok[tilt×1] |
| OTP Verify | `otp` | VERIFIED | input.totp-input ok[reset×1] / input.totp-input ok[reset×1] / input.totp-input ok[reset×1] |
| Typewriter Line | `typewriter` | VERIFIED | div.orbit-loader-wrap "Deploying to production…" ok / button.pg-action "Type" ok[type×1, c |
| Status Dot | `statusdot` | DISPLAY |  |
| Inline Alert | `alert` | DISPLAY |  |
| Card Lift | `lift` | DISPLAY |  |
| Underline | `linkunderlineLink` | VERIFIED | a.tl-lu "Read the changelog" DEAD |
| Audio Bars | `ticker` | DISPLAY |  |
| Trend Spark | `sparkline` | DISPLAY |  |
| Level Meter | `meter` | DISPLAY |  |
| Progress Dial | `progressring` | DISPLAY |  |
| Badge | `notificationbadgeCount` | DISPLAY |  |
| Countdown | `countdown` | DISPLAY |  |
| Rotating Quote | `quotefade` | DISPLAY |  |
| Tag Chip | `chip` | VERIFIED | button.tchip-remove ok[remove×1] |
| Toggletip | `toggletip` | VERIFIED | span.tl-tip "Only members of this works" ok |
| Simple Theme Switch | `themeswitch` | VERIFIED | button.tts-btn ok / button.tts-btn ok / button.tts-btn ok |
| Copy Button | `copybutton` | VERIFIED | div.orbit-loader-wrap "Copied" ok |
| Bookmark Toggle | `bookmark` | VERIFIED | div.orbit-loader-wrap ok |
| Icon Button | `iconbutton` | VERIFIED | span.tl-ib ok[press×1] |
| Quantity Stepper | `stepperinput` | VERIFIED | button.tsi-btn ok[value×1, set×1] / input.tsi-field ok[value×1, set×2] / button.tsi-btn ok |
| Tag Field | `taginput` | NEEDS FIX | button.tti-remove ok[remove×1] / input.tti-field DEAD[remove×1] |
| Vote Pair | `voting` | VERIFIED | button.tvt-btn ok / button.tvt-btn ok |
| Subscribe Form | `subscribe` | NEEDS FIX | input.tsub-field DEAD / button.tsub-submit "Join" ok[submit×1] |
| Action FAB | `fab` | VERIFIED | button.tfab-action "Note" ok[close×1] / button.tfab-action "Task" ok[close×2] / button.tfa |
| Character Count | `charcounter` | VERIFIED | textarea.tl-ta "Ships Tuesday, all being w" ok |
| Tab Bar | `tabbar` | VERIFIED | button.ttb-btn "Home" ok / button.ttb-btn "Search" ok / button.ttb-btn "Library" ok |
| App Menubar | `menubar` | VERIFIED | button.tmb-btn "File" ok[close×1, isOpen×1] / button.tmb-btn "Edit" ok[close×2, isOpen×2]  |
| Action List | `actionlist` | VERIFIED | div.tal-row "Q3 report.pdf2.4 MB" ok |
| Bulk Action Bar | `actionbar` | VERIFIED | button.tab-act "Archive" ok[hide×1] / button.tab-act "Delete" ok[hide×2] / button.pg-actio |
| Back To Top | `scrolltop` | VERIFIED | div.orbit-loader-wrap ok / button.pg-action "Scroll up" ok[goUp×1] |
| Tour Step | `coachmark` | VERIFIED | button.pg-action "Start tour" ok[show×1] / button.pg-action "Next" ok[show×1, next×1] / bu |
| Breadcrumb Path | `breadcrumb` | VERIFIED | a.tbc-link "Home" ok[set×1] |
| Sort Header | `sortheader` | VERIFIED | span.tl-sh "Updated" ok |
| Reorder List | `sortable` | VERIFIED | div.tso-row "Collect feedback" ok / div.tso-row "Draft the outline" ok / div.tso-row "Reco |
| Swipe Row | `swipe` | VERIFIED | button.tsw-action "Archive" ok |
| Tree View | `treeview` | VERIFIED | div.ttv-item "orbit.js" ok / button.pg-action "Expand all" ok[expandAll×1] / button.pg-act |
| Toast Stack | `toaststack` | VERIFIED | button.pg-action "Add toast" ok[push×1] / button.pg-action "Clear" ok[push×1, clear×1] |
| File Drop | `dropzone` | VERIFIED | div.orbit-loader-wrap "Drop files here or click t" ok[reset×2] / button.pg-action "Reset"  |
| Attachment Chip | `attachment` | VERIFIED | button.tat-remove ok |
| Anchored Popover | `popover` | VERIFIED | span.tl-pv "FiltersShow onlyOpen board" ok |
| Payment Card | `creditcard` | VERIFIED | div.orbit-loader-wrap "VISA4242 4242 4242 4242A. " ok[flip×1] / button.pg-action "Flip" ok |
| Consent Bar | `cookiebar` | VERIFIED | button.tcb-btn "Decline" ok / button.tcb-btn "Accept" ok |
| Share Fan | `sharebar` | VERIFIED | a.tsb-target ok[close×1] / a.tsb-target ok[close×2] / button.tsb-trigger "Share" ok[close× |
| Blur-Up Image | `blurup` | DISPLAY |  |
| Press Ripple | `ripplebutton` | VERIFIED | span.tl-rb "Publish" ok[ripple×1] |
| Masked Heading | `textmask` | DISPLAY |  |
| Masked Input | `maskinput` | VERIFIED | input.tmi-field ok[set×1] / button.pg-action "Format a sample" ok[set×2] |
| Colour Swatches | `swatch` | VERIFIED | button.tsw-btn ok / button.tsw-btn ok / button.tsw-btn ok |
| Pills | `progresspillsStep` | DISPLAY |  |
| Scroll Edges | `scrollshadow` | DISPLAY |  |
| Compacting Header | `stickyheader` | DISPLAY |  |
| Nothing Yet | `emptystate` | VERIFIED | button.tes-action "Create a board" ok[play×1] |
| Liquid Button | `liquidhover` | DISPLAY |  |
| Glow Follow | `glowfollow` | DISPLAY |  |
| Cursor Trail | `cursortrail` | DISPLAY |  |
| Elastic Panels | `elasticstack` | VERIFIED | div.tse-panel "DesignTokens and motion." ok / div.tse-panel "BuildZero dependencies." ok / |
| Cell Glide | `cellglide` | VERIFIED | div.tcg-cell "Orbit" ok / div.tcg-cell "Dot" ok / div.tcg-cell "Pulse" ok |
| Character Flip | `charflip` | DISPLAY |  |
| Word Morph | `wordmorph` | DISPLAY |  |
| Stagger | `letterstaggerLetter` | DISPLAY |  |
| Cover Flow | `coverflow` | VERIFIED | div.orbit-loader-wrap "OneTwoThreeFourFive" ok[next×1] / button.pg-action "Next" ok[next×2 |
| Dissolve | `pixeldissolvePixel` | DISPLAY |  |
| Cursor Card | `cursorcard` | DISPLAY |  |
| Hover Preview | `hoverpreview` | VERIFIED | div.thp-row "Motion tokens" ok / div.thp-row "Reduced motion" ok / div.thp-row "Pointer ph |
| Tooltip | `sharedtooltipShared` | VERIFIED | span.tst-avatar "PN" ok / span.tst-avatar "MT" ok / span.tst-avatar "DK" ok |
| Deck Fan | `deckfan` | VERIFIED | button.tdf-trigger "Open deck" ok |
| Aurora | `aurora` | DISPLAY |  |
| Rays | `rays` | DISPLAY |  |
| Light Lines | `lightlines` | DISPLAY |  |
| Wave Grid | `wavegrid` | DISPLAY |  |
| Grid Plane | `gridplane` | DISPLAY |  |
| Gooey Search | `gooeymorph` | VERIFIED | input.tgm-input ok[query×1] / button.tgm-button ok[query×1] |
| Brackets | `cornerbracketsCorner` | DISPLAY |  |

## Remaining items

| item | why it is open | next action |
|---|---|---|
| Link Underline | the underline is the hover/focus state; a synthetic click cannot focus an anchor the way a browser does | verify by focus in a real browser |
| Tag Field | typing is the interaction and Enter is what adds a tag | press Enter in the harness |
| Subscribe Form | the field's feedback is the typed text; the submit button is the verified action | add a typed-state assertion |
| 31 display-only cards | no controls, by contract (chat transcript, sparkline, keycaps, scene art) | re-check each against its note |

## Shared rules this pass establishes

- A control that cannot perform its advertised action does not ship; redesign the label or remove it.
- A component handler binds the component's own controls to its controller's API — never to the stage backdrop, never to an inner span that has no chrome.
- A card's strip actions are for behaviour the demo cannot trigger in place (open a modal that starts closed, replay a one-shot).
- Wiring counts as verification only together with a controller call or a visible DOM change.

## How to re-run

```
npm run dev
# open http://127.0.0.1:8123/tests/functionality-test.html
```
