# TraceLoop

A dependency-free UI component, animation and block library, driven by real SVG paths.

[![npm](https://img.shields.io/npm/v/traceloop.svg)](https://www.npmjs.com/package/traceloop)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)

**TraceLoop** draws motion along any `<path>` you give it — a segment crawls your logo, a dot rides your underline, a toast drains along its own edge. Thirty-eight styles across the whole UI surface: eight looping loaders (plus skeleton-shimmer and marquee loading/feed states), nine one-shot transitions (tab switches, page loads, buttons, toasts, progress, panel swaps, route changes, attention shakes, path-wipe reveals), twenty-nine component animations (search bars, modals, accordions, drawers, dropdowns, inputs, steppers, tooltips, timelines, command palettes, checkboxes, radio groups, sliders, switches, image comparisons, likes, 3D flips, avatars, pagers, OTP codes, ratings, tilts, text highlights, image zooms, speed dials, banners, counting numbers, list shuffles) and a choreography API that sequences one-shot calls on a timeline. Loaders are where it started, not where it stops — every animation is driven by the path itself, so the motion follows your shape instead of being bolted next to it.

## Quick start

```bash
npm install traceloop
```

```js
import { OrbitLoader, shapes } from 'traceloop';
import 'traceloop/css';

OrbitLoader.wrap(document.querySelector('.box'), {
  d: shapes.circle(72),
  viewBox: '0 0 72 72',
  color: '#d97757'
});
```

That's the whole integration — import the style, pass a color. The
`css` import is the only stylesheet you ever need.

### React

```jsx
import { Orbit, Tab, shapes } from 'traceloop/react';

<Orbit d={{ shape: 'circle', args: [72] }} width={72} height={72} color="#d97757" />
<Tab labels={['One', 'Two', 'Three']} color="#6a9bcc" />
```

Same options as the vanilla library, as props. Mount/unmount and
recreation are handled for you; SSR-safe.

### Vue, Svelte, Angular and everything else

The ESM build is framework-agnostic — create in the mount hook,
destroy in the unmount hook:

```js
// Vue
onMounted(() => { ctrl = OrbitLoader.wrap(el, opts) });
onUnmounted(() => ctrl.destroy());

// Svelte
onMount(() => { ctrl = OrbitLoader.wrap(el, opts) });
onDestroy(() => ctrl.destroy());
```

### No bundler? Script tags still work

```html
<link rel="stylesheet" href="dist/traceloop.css">
<div class="orbit-loader-wrap" style="width:72px; height:72px"></div>
<script src="dist/traceloop.umd.js"></script>  <!-- everything, one file -->
<script>
  OrbitLoader.wrap(document.querySelector('.orbit-loader-wrap'), {
    d: OrbitLoaderShapes.circle(72),
    viewBox: '0 0 72 72',
    color: '#d97757'
  });
</script>
```

(Or load the individual source files the old way — they still ship.)

## Why TraceLoop

Most loader libraries give you a spinner: a shape rotated by CSS, blind to your design. TraceLoop's motion substrate is the SVG path itself — `getTotalLength()` and `stroke-dasharray` — so:

- **The shape is the animation.** Hand it a letter, a word, a polygon, your product logo — the crawler traces that silhouette. Nothing else traces text along its actual outline.
- **Transitions are path primitives too.** The tab underline crawls to the tab you clicked; the progress bar fills along a curve; the button's own border is its pending track. UI kits morph widths with CSS; these ride paths.
- **Zero dependencies, zero build.** Plain ES5 and one CSS file. Works from a `<script>` tag in any page, any framework, none at all.
- **Reduced motion is not an afterthought** — every style checks `prefers-reduced-motion` once at creation and renders nothing that moves.

**What it doesn't do:** spinners, skeleton screens, Lottie-grade character animation, or React components — it's DOM in, DOM out; wrap it yourself.

## Theming

The whole palette lives in one place — `src/css/base.css`, the `:root` block —
and no component stylesheet holds a colour of its own. Override a role and every
style that reads it follows:

```css
:root {
  --tl-accent: #1d4ed8;       /* the primary action's fill */
  --tl-accent-ink: #ffffff;   /* text on it */
  --tl-raised: #23252b;       /* cards, panels, bubbles */
  --tl-text: #f4f5f7;
}
```

That is not a promise the build keeps by luck: `npm test` fails if a hex appears
outside `base.css`, or if a stylesheet reads a `--tl-` role the palette never
defines (nine of them used to be carried by their own fallbacks, invisible to
anyone re-theming). `tests/theme-test.html` proves the property end to end — it
overrides four roles and asserts the components repainted.

| group | roles | job |
|---|---|---|
| surface | `--tl-page` `--tl-card` `--tl-card-hi` `--tl-raised` `--tl-raised-hi` `--tl-field` `--tl-stage` | the bench a component sits on |
| line | `--tl-border` `--tl-border-hi` | hairlines and separators |
| text | `--tl-text` `--tl-secondary` `--tl-muted` `--tl-link` | three weights of ink, plus links |
| accent | `--tl-accent` `--tl-accent-ink` `--tl-accent-mark` `--tl-accent-soft` `--tl-accent-rule` | the paper ramp: fill, ink on it, marks, tints |
| status | `--tl-warn` `--tl-blue` `--tl-green` `--tl-green-soft` `--tl-gold` `--tl-danger` `--tl-danger-text` `--tl-danger-deep` `--tl-danger-soft` | hue, used only to mean something |
| type | `--tl-font-display` `--tl-font-head` `--tl-font-body` `--tl-radius` `--tl-ease-out` `--tl-ease-inout` | type, radius and the two easings |

Every style also takes its own `color` option where a single animation should
differ from the palette — that is the per-instance escape hatch, and the tokens
are the per-project one.

## The styles

| File | Global | What it does |
|---|---|---|
| `src/styles/orbit-loader.js` | `OrbitLoader` | the core: a glowing segment crawls any path, forever |
| `src/styles/dot-loader.js` | `DotLoader` | a traveling dot — with flutter, breadcrumb trails, relay batons, crossing twins |
| `src/styles/ripple-loader.js` | `RippleLoader` | rings radiate from the container — container-based, no path |
| `src/styles/pulse-loader.js` | `PulseLoader` | a ring breathes in place, anchored by a steady center dot — container-based, no path |
| `src/styles/chase-loader.js` | `ChaseLoader` | several dashes chase in formation around the path — the multi-runner orbit |
| `src/styles/typing-loader.js` | `TypingLoader` | the chat "typing…" wave — container-based, no path |
| `src/styles/skeleton-loader.js` | `SkeletonLoader` | gray placeholder blocks with a highlight band sweeping each, staggered — the content-is-coming state |
| `src/styles/marquee-loader.js` | `MarqueeLoader` | content that scrolls past endlessly with a seamless wrap — logo walls, tickers, announcement feeds |
| `src/styles/scrollvelocity-loader.js` | `ScrollVelocityLoader` | a marquee coupled to the page: it speeds up in the direction you scroll, then eases back |
| `src/styles/handshake-loader.js` | `HandshakeLoader` | two segments converge, flash where they meet, retract |
| `src/styles/tab-loader.js` | `TabLoader` | the tab underline crawls to the tab you clicked — one-shot |
| `src/styles/page-loader.js` | `PageLoader` | the top progress bar trickles, then sweeps done — one-shot |
| `src/styles/button-loader.js` | `ButtonLoader` | the button's own border is its pending-progress track — one-shot |
| `src/styles/toast-loader.js` | `ToastLoader` | the toast's lifetime drains along its bottom edge — one-shot |
| `src/styles/swap-loader.js` | `SwapLoader` | two panels trading places — one accelerates out, the next decelerates in — one-shot |
| `src/styles/route-loader.js` | `RouteLoader` | a route/page content transition — fade, slide or a cover-panel wipe between pages you mount — one-shot |
| `src/styles/pathwipe-loader.js` | `PathWipeLoader` | content unmasked (or masked) by a traveling shaped edge — wave, zigzag, diagonal, arc or your own path — as an SVG clip-path — one-shot |
| `src/styles/countup-loader.js` | `CountUpLoader` | a number counting itself up to its value with an easing — stat cards, totals |
| `src/styles/shake-loader.js` | `ShakeLoader` | a damped attention shake — the element judders and settles, for invalid fields and rejections |
| `src/styles/shuffle-loader.js` | `ShuffleLoader` | a list that reorders itself with a FLIP glide — queues, standings, leaderboards |
| `src/styles/typewriter-loader.js` | `TypewriterLoader` | a line written character by character with a blinking drawn caret — terminals, prompts, "deploying…" states |
| `src/styles/progress-loader.js` | `ProgressLoader` | determinate progress filling along any path |
| `src/styles/search-loader.js` | `SearchLoader` | a search field that widens while its underline draws out — one-shot |
| `src/styles/modal-loader.js` | `ModalLoader` | a dialog whose border traces itself on arrival — one-shot |
| `src/styles/accordion-loader.js` | `AccordionLoader` | a section whose left edge draws as it expands — one-shot |
| `src/styles/drawer-loader.js` | `DrawerLoader` | a panel that slides in while its leading edge draws — one-shot |
| `src/styles/dropdown-loader.js` | `DropdownLoader` | a menu that unfolds under its trigger with a drawn edge — one-shot |
| `src/styles/input-loader.js` | `InputLoader` | a text field that types itself, then focuses — one-shot |
| `src/styles/stepper-loader.js` | `StepperLoader` | a step flow whose connector draws forward and retracts back; completed steps fill and check-draw, `setError` marks a step failed — one-shot |
| `src/styles/tooltip-loader.js` | `TooltipLoader` | a bubble that scales out of the anchor's edge, caret popping a beat later — one-shot; accepts rich content (the hover-card pattern) |
| `src/styles/timeline-loader.js` | `TimelineLoader` | a vertical timeline whose spine draws down node to node; dots pop and entries settle in — one-shot |
| `src/styles/command-loader.js` | `CommandLoader` | the ⌘K command palette: the panel rises and traces its border, rows stagger, arrows walk the highlight — one-shot |
| `src/styles/switch-loader.js` | `SwitchLoader` | a toggle whose thumb slides the track, shifting it to the accent while a check draws in the thumb — one-shot |
| `src/styles/checkbox-loader.js` | `CheckboxLoader` | a checkbox whose check draws itself inside the box while the border shifts to the accent; unticking fades the check — one-shot |
| `src/styles/radio-loader.js` | `RadioLoader` | a radio group whose chosen ring draws the first time it's picked while its dot scales in; the previous dot fades — one-shot |
| `src/styles/slider-loader.js` | `SliderLoader` | a range slider whose filled track crawls to the thumb on every change while the thumb glides beside it — click, drag or arrow keys |
| `src/styles/otp-loader.js` | `OtpLoader` | a one-time-code field: digits, a Verify button, checking rings, per-box ticks or a red shake that clears on edit |
| `src/styles/rating-loader.js` | `RatingLoader` | star rating that fills with a small overshoot, half steps included |
| `src/styles/kbd-loader.js` | `KbdLoader` | a shortcut as real key caps that drop onto their edge when pressed |
| `src/styles/carousel-loader.js` | `CarouselLoader` | a draggable shelf that snaps by release velocity, with arrows, dots and keys |
| `src/styles/reveal-loader.js` | `RevealLoader` | content that enters once when it is first seen, staggered down the list |
| `src/styles/magnetic-loader.js` | `MagneticLoader` | an element that leans toward the pointer, capped, and springs back |
| `src/styles/dock-loader.js` | `DockLoader` | a dock whose items grow as the pointer approaches |
| `src/styles/beams-loader.js` | `BeamsLoader` | a light travelling the measured path between two DOM nodes |
| `src/styles/scrollprogress-loader.js` | `ScrollProgressLoader` | a progress bar that is the scroll position, not a timer |
| `src/styles/textrotate-loader.js` | `TextRotateLoader` | one word swapping for another with a vertical slide |
| `src/styles/combobox-loader.js` | `ComboboxLoader` | a filtering listbox under an input, keyboard-first |
| `src/styles/segment-loader.js` | `SegmentLoader` | a segmented control whose indicator travels to the chosen option |
| `src/styles/contextmenu-loader.js` | `ContextMenuLoader` | a menu at the pointer on right-click, clamped and keyboard walkable |
| `src/styles/split-loader.js` | `SplitLoader` | two resizable panes with a divider that is a real keyboard control |
| `src/styles/chat-loader.js` | `ChatLoader` | one chat message row: avatar, bubble, meta, one short entrance |
| `src/styles/thread-loader.js` | `ThreadLoader` | a transcript that follows new messages only while you are at the bottom |
| `src/styles/statusdot-loader.js` | `StatusDotLoader` | a presence dot with four states and no pulsing |
| `src/styles/alert-loader.js` | `AlertLoader` | an inline alert whose accent edge draws once |
| `src/styles/lift-loader.js` | `LiftLoader` | a card that rises into a deeper shadow on hover or focus |
| `src/styles/linkunderline-loader.js` | `LinkUnderlineLoader` | an underline that draws in from one edge, hover and focus alike |
| `src/styles/ticker-loader.js` | `TickerLoader` | equalizer bars out of step — "a stream is playing" |
| `src/styles/sparkline-loader.js` | `SparklineLoader` | a twelve-point trend line that draws once |
| `src/styles/meter-loader.js` | `MeterLoader` | a level bar for a quantity, with tone thresholds |
| `src/styles/progressring-loader.js` | `ProgressRingLoader` | a determinate ring with the number inside |
| `src/styles/notificationbadge-loader.js` | `NotificationBadgeLoader` | a count that bumps once when it changes |
| `src/styles/countdown-loader.js` | `CountdownLoader` | a countdown that reads the clock, warm in its last seconds |
| `src/styles/quotefade-loader.js` | `QuoteFadeLoader` | a testimonial slot that rotates without moving the page |
| `src/styles/chip-loader.js` | `ChipLoader` | a pill for a tag or filter, with a keyboard-reachable dismiss button |
| `src/styles/toggletip-loader.js` | `ToggletipLoader` | a content bubble opened by a button — the accessible counterpart to a hover tooltip |
| `src/styles/themeswitch-loader.js` | `ThemeSwitchLoader` | light / dark / system with a measured travelling indicator |
| `src/styles/copybutton-loader.js` | `CopyButtonLoader` | copy a value and say so: glyph and label fold to a tick |
| `src/styles/bookmark-loader.js` | `BookmarkLoader` | a save toggle that fills, pops once and states itself in `aria-pressed` |
| `src/styles/iconbutton-loader.js` | `IconButtonLoader` | a square icon button whose press sends a ring out from the glyph |
| `src/styles/stepperinput-loader.js` | `StepperInputLoader` | a quantity field with − / + that clamps and announces |
| `src/styles/taginput-loader.js` | `TagInputLoader` | a token field: Enter adds, Backspace removes, each tag dismisses |
| `src/styles/voting-loader.js` | `VotingLoader` | an up/down pair with a score that bumps in the direction you moved |
| `src/styles/subscribe-loader.js` | `SubscribeLoader` | an inline subscribe field that becomes a drawn tick and a line of confirmation |
| `src/styles/fab-loader.js` | `FabLoader` | a floating action button that fans its actions out and keeps them out of the tab order while closed |
| `src/styles/charcounter-loader.js` | `CharCounterLoader` | a live character count that turns warm, then red |
| `src/styles/tabbar-loader.js` | `TabBarLoader` | the mobile bottom bar: icons, labels and a measured ink bar |
| `src/styles/menubar-loader.js` | `MenuBarLoader` | a desktop app menubar: one open menu, arrows along the bar |
| `src/styles/actionlist-loader.js` | `ActionListLoader` | selectable rows with a mark, single or multiple |
| `src/styles/actionbar-loader.js` | `ActionBarLoader` | the bulk-action bar that appears with a selection |
| `src/styles/scrolltop-loader.js` | `ScrollTopLoader` | a back-to-top control that exists only after you scroll |
| `src/styles/coachmark-loader.js` | `CoachmarkLoader` | a tour step: a measured hole of light and a bubble beside it |
| `src/styles/breadcrumb-loader.js` | `BreadcrumbLoader` | a trail whose separators draw in order |
| `src/styles/sortheader-loader.js` | `SortHeaderLoader` | a table header that cycles sort with a drawn arrow |
| `src/styles/sortable-loader.js` | `SortableLoader` | a list reorderable by drag and by Alt+Arrow |
| `src/styles/swipe-loader.js` | `SwipeLoader` | a row swiped to reveal a real action button |
| `src/styles/treeview-loader.js` | `TreeViewLoader` | a disclosure tree with arrows and real groups |
| `src/styles/toaststack-loader.js` | `ToastStackLoader` | a bounded toast queue with per-toast timers |
| `src/styles/dropzone-loader.js` | `DropzoneLoader` | a file drop target that lights on drag and opens a picker |
| `src/styles/attachment-loader.js` | `AttachmentLoader` | a file chip with size, upload progress and a dismiss |
| `src/styles/popover-loader.js` | `PopoverLoader` | an anchored panel that takes focus and returns it on Escape |
| `src/styles/creditcard-loader.js` | `CreditCardLoader` | a payment card that turns over to show its back |
| `src/styles/cookiebar-loader.js` | `CookieBarLoader` | a consent bar with equal accept and decline |
| `src/styles/sharebar-loader.js` | `ShareBarLoader` | a share button that fans real links out beside it |
| `src/styles/blurup-loader.js` | `BlurUpLoader` | an image that reserves its box and fades through blur |
| `src/styles/ripplebutton-loader.js` | `RippleButtonLoader` | a press ripple that starts where the pointer is |
| `src/styles/textmask-loader.js` | `TextMaskLoader` | a mask wipe that uncovers text already in place |
| `src/styles/maskinput-loader.js` | `MaskInputLoader` | a formatted field that keeps the caret in the right slot |
| `src/styles/swatch-loader.js` | `SwatchLoader` | colour chips as a radiogroup with a drawn selection ring |
| `src/styles/progresspills-loader.js` | `ProgressPillsLoader` | "3 of 5" as segments, not a bar |
| `src/styles/scrollshadow-loader.js` | `ScrollShadowLoader` | the two fade edges that appear only while a list continues |
| `src/styles/stickyheader-loader.js` | `StickyHeaderLoader` | a header that compacts once you scroll |
| `src/styles/emptystate-loader.js` | `EmptyStateLoader` | a drawn empty state with one action |
| `src/styles/liquidhover-loader.js` | `LiquidHoverLoader` | an ink body inside a button that leans toward the pointer |
| `src/styles/glowfollow-loader.js` | `GlowFollowLoader` | a radial light that lives where the pointer is |
| `src/styles/cursortrail-loader.js` | `CursorTrailLoader` | a tile trail lagging behind the pointer |
| `src/styles/elasticstack-loader.js` | `ElasticStackLoader` | panels that trade width with the one under the pointer |
| `src/styles/cellglide-loader.js` | `CellGlideLoader` | one highlight gliding behind the hovered grid cell |
| `src/styles/flipmove-loader.js` | `FlipMoveLoader` | FLIP animation for any list: insert, remove and reorder |
| `src/styles/charflip-loader.js` | `CharFlipLoader` | per-character 3D flip, one glyph after another |
| `src/styles/wordmorph-loader.js` | `WordMorphLoader` | blur crossfade between words in one slot |
| `src/styles/letterstagger-loader.js` | `LetterStaggerLoader` | per-letter stagger inside a single line |
| `src/styles/coverflow-loader.js` | `CoverflowLoader` | a 3D cover-flow carousel: perspective, cylinder or diagonal |
| `src/styles/kinetictext-loader.js` | `KineticTextLoader` | a loader made of type, letters bobbing out of step |
| `src/styles/pixeldissolve-loader.js` | `PixelDissolveLoader` | a cell field dissolving in rings from the tap point |
| `src/styles/cursorcard-loader.js` | `CursorCardLoader` | a preview card that follows the cursor over a link |
| `src/styles/hoverpreview-loader.js` | `HoverPreviewLoader` | list rows revealing one shared preview panel |
| `src/styles/sharedtooltip-loader.js` | `SharedTooltipLoader` | one tooltip sliding between stacked avatars |
| `src/styles/deckfan-loader.js` | `DeckFanLoader` | a deck of cards fanning out of its trigger |
| `src/styles/aurora-loader.js` | `AuroraLoader` | drifting colour fields behind a hero (scene) |
| `src/styles/rays-loader.js` | `RaysLoader` | light rays from a rotating conic gradient (scene) |
| `src/styles/lightlines-loader.js` | `LightLinesLoader` | hairlines falling at uneven speeds (scene) |
| `src/styles/wavegrid-loader.js` | `WaveGridLoader` | a hairline grid with a wave crossing it (scene) |
| `src/styles/gridplane-loader.js` | `GridPlaneLoader` | a perspective floor receding to a horizon (scene) |
| `src/styles/dither-loader.js` | `DitherFieldLoader` | a light field printed as one-bit dots through an ordered Bayer matrix (scene) |
| `src/styles/particlefield-loader.js` | `ParticleFieldLoader` | a rotating point cloud in real perspective, leaning toward the pointer (scene) |
| `src/styles/solid3d-loader.js` | `Solid3DLoader` | an interactive WebGL object — icosahedron, sphere, torus or box in matte, metal, glass or wire, dragged to turn |
| `src/styles/floatingpanel-loader.js` | `FloatingPanelLoader` | a draggable, keyboard-moveable panel |
| `src/styles/editable-loader.js` | `EditableLoader` | click-to-edit text in place |
| `src/styles/knob-loader.js` | `KnobLoader` | a radial drag control for values that read as amounts |
| `src/styles/mention-loader.js` | `MentionLoader` | an input that opens suggestions when you type the trigger |
| `src/styles/splitbutton-loader.js` | `SplitButtonLoader` | a primary action with a caret menu of related actions |
| `src/styles/picklist-loader.js` | `PickListLoader` | two panels and a move-between, with a connector that draws on each move |
| `src/styles/cascade-loader.js` | `CascadeLoader` | a cascading select: each choice draws the next column |
| `src/styles/lightbox-loader.js` | `LightboxLoader` | a full-screen viewer that opens from the thumbnail's rect |
| `src/styles/datascroller-loader.js` | `DataScrollerLoader` | an infinite list with a skeleton tail |
| `src/styles/terminal-loader.js` | `TerminalLoader` | a console that runs commands and prints their output |
| `src/styles/datepicker-loader.js` | `DatePickerLoader` | a month grid that opens from an input |
| `src/styles/textarea-loader.js` | `TextareaLoader` | an autosizing textarea with counter and invalid shake |
| `src/styles/table-loader.js` | `TableLoader` | a real sortable table with FLIP row reordering |
| `src/styles/timepicker-loader.js` | `TimePickerLoader` | hour/minute steppers with a live value line |
| `src/styles/richtext-loader.js` | `RichTextLoader` | a contenteditable rich text editor with a real toolbar and word count |
| `src/styles/cubefield-loader.js` | `CubeFieldLoader` | a WebGL field of cubes waving in depth; `fill: "background"` paints it behind the page |
| `src/styles/wireglobe-loader.js` | `WireGlobeLoader` | a WebGL wireframe globe — rings, meridians and nodes with depth-faded lines |
| `src/styles/gyro-loader.js` | `GyroLoader` | a WebGL gyroscope — concentric rings tumbling about their own axes, dots riding each ring |
| `src/styles/press-loader.js` | `PressLoader` | the press: the control dips to 0.96 under the pointer and settles back on the spring |
| `src/styles/iconswap-loader.js` | `IconSwapLoader` | a two-icon cross-fade — one shrinks and blurs away, the next grows from the same blur |
| `src/styles/pop-loader.js` | `PopLoader` | the confirmation pop: one spring overshoot past rest and settle |
| `src/styles/wiggle-loader.js` | `WiggleLoader` | the attention wobble: the element rocks on its base, rotation only, and settles |
| `src/styles/flash-loader.js` | `FlashLoader` | a single pulse of brightness across the element and gone |
| `src/styles/successcheck-loader.js` | `SuccessCheckLoader` | the post-submit confirmation: a ring draws, a check lands inside it, an optional label fades in |
| `src/styles/confetti-loader.js` | `ConfettiLoader` | the celebration burst: a fountain of pieces arcs under gravity and tumbles away |
| `src/styles/readmore-loader.js` | `ReadMoreLoader` | the truncation disclosure: clamped lines with a fade on the cut edge, expanding releases the clamp |
| `src/styles/hoveractions-loader.js` | `HoverActionsLoader` | the row that reveals its own controls at the trailing edge on hover or focus |
| `src/styles/draghandle-loader.js` | `DragHandleLoader` | the six-dot grip: pointer drags, arrow keys nudge, release settles with a spring |
| `src/styles/waveform-loader.js` | `WaveformLoader` | the playback waveform: bars light behind the playhead, the shape breathes only while playing |
| `src/styles/videoscrubber-loader.js` | `VideoScrubberLoader` | the seek bar with the preview: a thumbnail bubble slides along the track under your pointer |
| `src/styles/masonry-loader.js` | `MasonryLoader` | the masonry wall that reflows with a glide — items travel to their new place on resize or insert |
| `src/styles/passwordstrength-loader.js` | `PasswordStrengthLoader` | the segmented strength meter: segments fill as the password earns them, a phrase says what to do next |
| `src/styles/rangeslider-loader.js` | `RangeSliderLoader` | the dual-handle range: two thumbs push against each other, the band between them is the selection |
| `src/styles/colorpicker-loader.js` | `ColorPickerLoader` | the color picker: a trigger swatch opens a saturation-value pad, a hue strip and a live hex readout |
| `src/styles/signaturepad-loader.js` | `SignaturePadLoader` | the draw-to-sign pad: smooth ink on a canvas, a Clear press away from a fresh start |
| `src/styles/depthstack-loader.js` | `DepthStackLoader` | floating panels in real CSS perspective, parted by the pointer |
| `src/styles/textilluminate-loader.js` | `TextIlluminateLoader` | a sentence that lights up word by word as it crosses the viewport |
| `src/styles/gooeymorph-loader.js` | `GooeyMorphLoader` | a round search button that unwinds into a field |
| `src/styles/cornerbrackets-loader.js` | `CornerBracketsLoader` | corner brackets growing from their dots on hover |
| `src/styles/scattersettle-loader.js` | `ScattersettleLoader` | scattered photos settling into a grid on view |
| `src/styles/stackcards-loader.js` | `StackCardsLoader` | cards that pin and stack as you scroll |
| `src/styles/tilt-loader.js` | `TiltLoader` | a card that leans toward the pointer in 3D and springs back |
| `src/styles/avatar-loader.js` | `AvatarLoader` | an avatar whose presence ring draws itself, and a group stack that fans out on hover |
| `src/styles/pagination-loader.js` | `PaginationLoader` | a pager whose single indicator crawls to the page you chose instead of jumping |
| `src/styles/shimmer-loader.js` | `ShimmerLoader` | a band of light that crosses a surface and is gone — the "this one is special" mark |
| `src/styles/flip-loader.js` | `FlipLoader` | the flip-in entrance: an element turns into place in 3D around its own axis, with a small overshoot so it lands |
| `src/styles/like-loader.js` | `LikeLoader` | a like button: the outline draws in, the heart fills with an overshoot and bursts, the count bumps — un-liking settles quietly |
| `src/styles/compare-loader.js` | `CompareLoader` | a before/after comparison whose divider draws in and sweeps to position, then drags or arrow-keys — image diffs, theme previews |
| `src/styles/highlight-loader.js` | `HighlightLoader` | a translucent band that sweeps across text like a highlighter pen, then retracts — one-shot |
| `src/styles/zoom-loader.js` | `ZoomLoader` | a shared-element image preview: the thumbnail zooms out of its own rect and flies back into place — one-shot |
| `src/styles/speeddial-loader.js` | `SpeedDialLoader` | a trigger that fans its actions out with staggered scale-in; closing reverses the stagger — one-shot |
| `src/styles/banner-loader.js` | `BannerLoader` | an announcement banner that slides in from an edge while its accent edge draws; the dismiss X draws itself — one-shot |
| `src/styles/sequence-loader.js` | `SequenceLoader` | the choreography API — a timeline of one-shot style calls, timed `at`/`after`, loopable — no visuals of its own |

Full option tables for every style: [docs/STYLES.md](docs/STYLES.md)
(looping loaders) and [docs/STYLES-UI.md](docs/STYLES-UI.md)
(transitions, components and feedback styles).

## Shapes

The `src/shapes/` files (optional) generate `d` strings so you don't have to write path data: `circle`, `roundedSquare`, `roundRect`, `polygon`, `underline`, `infinity`, `letter` (a full authored alphabet, A–Z and 0–9), `letterOutline`, `text`, `textBoxForElement`. Spell words, outline boxes, trace your logo.

## Try it

- **Playground** — clone the repo, serve the folder, open `playground/index.html`. Four destinations in one app:
  - **Animations** — the motion primitives: looping loaders, skeleton loading states and one-shot transitions, each bent through a real SVG path, autoplaying so you can watch them, with live tuning and copy-paste code
  - **Components** — individual UI elements you drive yourself: click the dropdown open, type into the field, step the checkout forward, hover the tooltip; edit labels, items and options live
  - **Blocks** — real-world composed sections (navbar, hero, login, stats, FAQ, pricing, footer, data table and more) built as mockups and animated by the components above — they wait for your clicks and keystrokes too, and every card has a Try-it strip with a Reset
  - **About** — what the library is and how it's built
  Search is scoped to the section you're on; the header tabs carry a sliding indicator.
- **UI transitions in context** — `examples/ui-transitions.html`: one mock app where every trigger is wired
- **Classic demos** — `examples/index.html`

## MCP server

`mcp/` ships a local [Model Context Protocol](https://modelcontextprotocol.io) server so coding agents can discover and use TraceLoop without leaving their harness. It reads the catalog straight from this repo at request time — it can never go stale — and it is strictly read-only (every tool is annotated `readOnlyHint`, all file access is confined to the repo root).

Tools:

- `traceloop_list_styles` — every loader with its API summary
- `traceloop_search` — find demos by name, style, category, note or tag (tags carry natural-language aliases: "sign in" finds the login blocks)
- `traceloop_get_component` — one demo's docs: options with defaults, controller methods, and a ready-to-paste usage snippet
- `traceloop_list_categories` — browse the composed blocks by theme

Plus a `traceloop://catalog` resource and a `traceloop_recommend` prompt ("an animation for this UI moment: …").

Run it:

```sh
cd mcp && npm install && npm run build
node dist/index.js   # stdio — point your MCP client here
```

Tests: `npm run smoke` (protocol round-trip) and `npx tsx scripts/integration.ts` (realistic client requests, grounded results).

## Status

v0.1.0, experimental, maintained by one person. The API is stable within a style but new styles land regularly; pin or vendor the files. [ROADMAP](docs/ROADMAP.md) lists what isn't built yet.

## Accessibility

Every style checks `prefers-reduced-motion: reduce` once at creation: if set, nothing animates and nothing blinks — the guides render as static shapes. Loaders are `aria-hidden`; announce progress in your app's own markup.

## License

[MIT](LICENSE) — free for any use, attribution appreciated but not required.

Built by Anshul
