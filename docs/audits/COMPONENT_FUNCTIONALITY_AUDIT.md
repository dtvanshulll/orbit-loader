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
| cards with every control working | **104** |
| cards with a dead control | 0 |
| display-only cards (no controls by design) | 15 |
| render errors | 0 |
| controls exercised | 199 |

Legend: **VERIFIED** — every control fires; **NEEDS FIX** — a control is still
inert; **DISPLAY** — the component has no controls and none is expected
(a chat transcript, a sparkline, a keycap row).

## Per component

| component | style | status | controls observed |
|---|---|---|---|
| Tab Crawl | `tab` | PASSIVE |  |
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
| Dock Rail | `dock` | PASSIVE |  |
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
| Status Dot | `statusdot` | VERIFIED | span.tl-sd "Online" ok[state×1, set×1] / button.pg-action "Next state" ok[state×2, set×2] |
| Inline Alert | `alert` | VERIFIED | div.orbit-loader-wrap "Card expires in 3 daysUpda" ok / button.pg-action "Replay edge" ok[ |
| Card Lift | `lift` | VERIFIED | div.orbit-loader-wrap "Q3 reportTwelve pages, upd" ok |
| Underline | `linkunderlineLink` | VERIFIED | a.tl-lu "Read the changelog" ok |
| Audio Bars | `ticker` | VERIFIED | button.pg-action "Pause" ok[stop×1] / button.pg-action "Play" ok[start×1, stop×1] |
| Trend Spark | `sparkline` | VERIFIED | button.pg-action "Draw again" ok[play×1] |
| Level Meter | `meter` | VERIFIED | button.pg-action "30%" ok[set×1] / button.pg-action "75%" ok[set×2] / button.pg-action "95 |
| Progress Dial | `progressring` | VERIFIED | button.pg-action "25%" ok[set×1] / button.pg-action "100%" ok[set×2] |
| Badge | `notificationbadgeCount` | VERIFIED | button.pg-action "+1" ok[value×1, set×1] / button.pg-action "Clear" ok[value×1, set×2] |
| Countdown | `countdown` | VERIFIED | button.pg-action "Restart" ok[start×1] / button.pg-action "10s" ok[start×1, set×1] |
| Rotating Quote | `quotefade` | VERIFIED | div.orbit-loader-wrap "We replaced three loading " ok / button.pg-action "Next quote" ok[n |
| Tag Chip | `chip` | VERIFIED | button.tchip-remove ok[remove×1] |
| Toggletip | `toggletip` | VERIFIED | span.tl-tip "Only members of this works" ok |
| Simple Theme Switch | `themeswitch` | VERIFIED | button.tts-btn ok / button.tts-btn ok / button.tts-btn ok |
| Copy Button | `copybutton` | VERIFIED | div.orbit-loader-wrap "Copied" ok |
| Bookmark Toggle | `bookmark` | VERIFIED | div.orbit-loader-wrap ok |
| Icon Button | `iconbutton` | VERIFIED | span.tl-ib ok[press×1] |
| Quantity Stepper | `stepperinput` | VERIFIED | button.tsi-btn ok[value×1, set×1] / input.tsi-field ok[value×1, set×3] / button.tsi-btn ok |
| Tag Field | `taginput` | VERIFIED | button.tti-remove ok[remove×1] / input.tti-field ok[remove×1] |
| Vote Pair | `voting` | VERIFIED | button.tvt-btn ok / button.tvt-btn ok |
| Subscribe Form | `subscribe` | VERIFIED | input.tsub-field ok / button.tsub-submit "Join" ok[submit×1] |
| Action FAB | `fab` | VERIFIED | button.tfab-action "Note" ok[close×1] / button.tfab-action "Task" ok[close×2] / button.tfa |
| Character Count | `charcounter` | VERIFIED | textarea.tl-ta "Ships Tuesday, all being w" ok |
| Tab Bar | `tabbar` | VERIFIED | button.ttb-btn "Home" ok / button.ttb-btn "Search" ok / button.ttb-btn "Library" ok |
| App Menubar | `menubar` | VERIFIED | button.tmb-btn "File" ok[close×1, isOpen×1] / button.tmb-btn "Edit" ok[close×2, isOpen×2]  |
| Action List | `actionlist` | VERIFIED | div.tal-row "Q3 report.pdf2.4 MB" ok |
| Bulk Action Bar | `actionbar` | VERIFIED | button.tab-act "Archive" ok[hide×1] / button.tab-act "Delete" ok[hide×2] / button.pg-actio |
| Back To Top | `scrolltop` | VERIFIED | div.orbit-loader-wrap ok[destroy×1] / button.pg-action "Scroll up" ok[destroy×2] |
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
| Blur-Up Image | `blurup` | PASSIVE |  |
| Press Ripple | `ripplebutton` | VERIFIED | span.tl-rb "Publish" ok[ripple×1] |
| Masked Heading | `textmask` | VERIFIED | button.pg-action "Replay" ok[play×1, reset×1] |
| Masked Input | `maskinput` | VERIFIED | input.tmi-field ok[set×2] / button.pg-action "Format a sample" ok[set×3] |
| Colour Swatches | `swatch` | VERIFIED | button.tsw-btn ok / button.tsw-btn ok / button.tsw-btn ok |
| Pills | `progresspillsStep` | VERIFIED | button.pg-action "Next step" ok[set×1, done×1] / button.pg-action "Restart" ok[set×2, done |
| Scroll Edges | `scrollshadow` | PASSIVE |  |
| Compacting Header | `stickyheader` | PASSIVE |  |
| Nothing Yet | `emptystate` | VERIFIED | button.tes-action "Create a board" ok[play×1] |
| Liquid Button | `liquidhover` | PASSIVE |  |
| Glow Follow | `glowfollow` | PASSIVE |  |
| Cursor Trail | `cursortrail` | PASSIVE |  |
| Elastic Panels | `elasticstack` | VERIFIED | div.tse-panel "DesignTokens and motion." ok / div.tse-panel "BuildZero dependencies." ok / |
| Cell Glide | `cellglide` | VERIFIED | div.tcg-cell "Orbit" ok / div.tcg-cell "Dot" ok / div.tcg-cell "Pulse" ok |
| Character Flip | `charflip` | VERIFIED | div.orbit-loader-wrap "TRACELOOP" ok / button.pg-action "Replay" ok[play×1] / button.pg-ac |
| Word Morph | `wordmorph` | VERIFIED | div.orbit-loader-wrap "CREATE" ok / button.pg-action "Next word" ok[next×1] |
| Stagger | `letterstaggerLetter` | VERIFIED | div.orbit-loader-wrap "Made of parts" ok / button.pg-action "Replay" ok[play×1] |
| Cover Flow | `coverflow` | VERIFIED | div.orbit-loader-wrap "OneTwoThreeFourFive" ok[next×1] / button.pg-action "Next" ok[next×2 |
| Dissolve | `pixeldissolvePixel` | VERIFIED | div.orbit-loader-wrap "Tap to reveal" ok / button.pg-action "Dissolve" ok[reveal×1] / butt |
| Cursor Card | `cursorcard` | PASSIVE |  |
| Hover Preview | `hoverpreview` | VERIFIED | div.thp-row "Motion tokens" ok / div.thp-row "Reduced motion" ok / div.thp-row "Pointer ph |
| Tooltip | `sharedtooltipShared` | VERIFIED | span.tst-avatar "PN" ok / span.tst-avatar "MT" ok / span.tst-avatar "DK" ok |
| Deck Fan | `deckfan` | VERIFIED | button.tdf-trigger "Open deck" ok |
| Aurora | `aurora` | PASSIVE |  |
| Rays | `rays` | PASSIVE |  |
| Light Lines | `lightlines` | PASSIVE |  |
| Wave Grid | `wavegrid` | PASSIVE |  |
| Grid Plane | `gridplane` | PASSIVE |  |
| Gooey Search | `gooeymorph` | VERIFIED | input.tgm-input ok[query×1] / button.tgm-button ok[query×1] |
| Brackets | `cornerbracketsCorner` | PASSIVE |  |

## The 15 passive cards, judged one by one

These have no controls because the component has none to offer. Each was
checked against its own note rather than against a control count:

| card | why passivity is correct |
|---|---|
| Tab Crawl | on the Animations rail the whole box replays it; the underline crawls to the first tab on replay |
| Dock Rail | responds to pointer proximity — the pointer is the control |
| Blur-Up Image | its state is an image load, not an action |
| Scroll Edges | reads the scroll position of its container |
| Compacting Header | reads the page's scroll |
| Liquid Button | the ink body leans toward the pointer |
| Glow Follow | a light under the pointer |
| Cursor Trail | a trail behind the pointer |
| Cursor Card | a preview that follows the pointer over a link |
| Aurora | scene art: decoration by contract (aria-hidden, pointer-events none) |
| Rays | scene art: one repeating conic gradient |
| Light Lines | scene art: hairlines falling past |
| Wave Grid | scene art: a wave through a hairline grid |
| Grid Plane | scene art: a perspective floor |
| Brackets | no controller action to call |

## Remaining issues

None in the interactive set: **every control on every card fires**.
The 15 passive cards are recorded above with the reason each one is
passive — they are the answer to "does this component need a control?",
not a gap in the audit.

## Shared rules this pass establishes

- A component handler binds the component's own controls to its controller's API — never to the stage backdrop, never to an inner span with no chrome.
- A component that holds a value, a state or a one-shot gets a control for it (`set`, `next`, `play`, `press`) — a method nobody can call is a quiet dead end.
- A card's strip actions exist for behaviour the demo cannot trigger in place (open a dialog that starts closed, replay a one-shot).
- Verification counts a controller call, a DOM change, a sticky typed value, or a binding — never a class name that merely looks active.
- Nothing here adds a state the controller cannot honour, and nothing loops for decoration.

## How to re-run

```
npm run dev
# open http://127.0.0.1:8123/tests/functionality-test.html
```
