/*
 * TraceLoop Playground — renders every animation defined in
 * animations/ as a live, editable card.
 *
 * The old single playground.js grew past the 400-line ceiling, so it is
 * now plain-script modules sharing one window.PG namespace, loaded in
 * order by index.html:
 *
 *   pg-data.js      constant tables (this file)
 *   pg-render.js    config to live animation, lazy activation
 *   pg-snippet.js   snippet/config generation + clipboard
 *   pg-controls.js  generated tuning controls
 *   pg-card.js      card assembly
 *   pg-filter.js    style filter, live search, intro/catalog switch
 *   pg-nav.js       sidebar drawer, section jump, scrollspy
 *   pg-mark.js      header mark, hero instrument, reveal-on-scroll
 *   pg-sections.js  section registry + headings
 *   pg-main.js      init and boot
 *
 * No dependencies, no build step — same rules as the library itself.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var GLOBALS = {orbit: "OrbitLoader", dot: "DotLoader", ripple: "RippleLoader", pulse: "PulseLoader", chase: "ChaseLoader", typing: "TypingLoader", skeleton: "SkeletonLoader", marquee: "MarqueeLoader", handshake: "HandshakeLoader", tab: "TabLoader", page: "PageLoader", button: "ButtonLoader", toast: "ToastLoader", progress: "ProgressLoader", search: "SearchLoader", modal: "ModalLoader", accordion: "AccordionLoader", drawer: "DrawerLoader", dropdown: "DropdownLoader", input: "InputLoader", stepper: "StepperLoader", tooltip: "TooltipLoader", timeline: "TimelineLoader", command: "CommandLoader", switch: "SwitchLoader", checkbox: "CheckboxLoader", radio: "RadioLoader", slider: "SliderLoader", highlight: "HighlightLoader", compare: "CompareLoader", like: "LikeLoader", flip: "FlipLoader", avatar: "AvatarLoader", pagination: "PaginationLoader", shimmer: "ShimmerLoader", otp: "OtpLoader", rating: "RatingLoader", kbd: "KbdLoader", carousel: "CarouselLoader", reveal: "RevealLoader", magnetic: "MagneticLoader", dock: "DockLoader", beams: "BeamsLoader", scrollprogress: "ScrollProgressLoader", textrotate: "TextRotateLoader", combobox: "ComboboxLoader", segment: "SegmentLoader", contextmenu: "ContextMenuLoader", split: "SplitLoader", chat: "ChatLoader", thread: "ThreadLoader", statusdot: "StatusDotLoader", alert: "AlertLoader", lift: "LiftLoader", linkunderline: "LinkUnderlineLoader", ticker: "TickerLoader", sparkline: "SparklineLoader", meter: "MeterLoader", progressring: "ProgressRingLoader", notificationbadge: "NotificationBadgeLoader", countdown: "CountdownLoader", quotefade: "QuoteFadeLoader", tilt: "TiltLoader", zoom: "ZoomLoader", speeddial: "SpeedDialLoader", banner: "BannerLoader", charflip: "CharFlipLoader", wordmorph: "WordMorphLoader", letterstagger: "LetterStaggerLoader", coverflow: "CoverflowLoader", kinetictext: "KineticTextLoader", pixeldissolve: "PixelDissolveLoader", cursorcard: "CursorCardLoader", hoverpreview: "HoverPreviewLoader", sharedtooltip: "SharedTooltipLoader", deckfan: "DeckFanLoader", aurora: "AuroraLoader", rays: "RaysLoader", lightlines: "LightLinesLoader", wavegrid: "WaveGridLoader", gridplane: "GridPlaneLoader", gooeymorph: "GooeyMorphLoader", cornerbrackets: "CornerBracketsLoader", scattersettle: "ScattersettleLoader", stackcards: "StackCardsLoader", flipmove: "FlipMoveLoader", liquidhover: "LiquidHoverLoader", glowfollow: "GlowFollowLoader", cursortrail: "CursorTrailLoader", elasticstack: "ElasticStackLoader", cellglide: "CellGlideLoader", dropzone: "DropzoneLoader", attachment: "AttachmentLoader", popover: "PopoverLoader", creditcard: "CreditCardLoader", cookiebar: "CookieBarLoader", sharebar: "ShareBarLoader", blurup: "BlurUpLoader", ripplebutton: "RippleButtonLoader", textmask: "TextMaskLoader", maskinput: "MaskInputLoader", swatch: "SwatchLoader", progresspills: "ProgressPillsLoader", scrollshadow: "ScrollShadowLoader", stickyheader: "StickyHeaderLoader", emptystate: "EmptyStateLoader", tabbar: "TabBarLoader", menubar: "MenuBarLoader", actionlist: "ActionListLoader", actionbar: "ActionBarLoader", scrolltop: "ScrollTopLoader", coachmark: "CoachmarkLoader", breadcrumb: "BreadcrumbLoader", sortheader: "SortHeaderLoader", sortable: "SortableLoader", swipe: "SwipeLoader", treeview: "TreeViewLoader", toaststack: "ToastStackLoader", chip: "ChipLoader", toggletip: "ToggletipLoader", themeswitch: "ThemeSwitchLoader", copybutton: "CopyButtonLoader", bookmark: "BookmarkLoader", iconbutton: "IconButtonLoader", stepperinput: "StepperInputLoader", taginput: "TagInputLoader", voting: "VotingLoader", subscribe: "SubscribeLoader", fab: "FabLoader", charcounter: "CharCounterLoader", swap: "SwapLoader", countup: "CountUpLoader", shake: "ShakeLoader", shuffle: "ShuffleLoader", typewriter: "TypewriterLoader", route: "RouteLoader", pathwipe: "PathWipeLoader", scrollvelocity: "ScrollVelocityLoader", dither: "DitherFieldLoader", textilluminate: "TextIlluminateLoader", particlefield: "ParticleFieldLoader", solid3d: "Solid3DLoader", floatingpanel: "FloatingPanelLoader", editable: "EditableLoader", knob: "KnobLoader", mention: "MentionLoader", splitbutton: "SplitButtonLoader", picklist: "PickListLoader", cascade: "CascadeLoader", lightbox: "LightboxLoader", datascroller: "DataScrollerLoader", terminal: "TerminalLoader", datepicker: "DatePickerLoader", textarea: "TextareaLoader", table: "TableLoader", timepicker: "TimePickerLoader", richtext: "RichTextLoader", cubefield: "CubeFieldLoader", wireglobe: "WireGlobeLoader", depthstack: "DepthStackLoader", gyro: "GyroLoader", press: "PressLoader", iconswap: "IconSwapLoader", pop: "PopLoader", wiggle: "WiggleLoader", flash: "FlashLoader", successcheck: "SuccessCheckLoader", confetti: "ConfettiLoader", readmore: "ReadMoreLoader", hoveractions: "HoverActionsLoader", draghandle: "DragHandleLoader", waveform: "WaveformLoader", videoscrubber: "VideoScrubberLoader", masonry: "MasonryLoader", passwordstrength: "PasswordStrengthLoader", rangeslider: "RangeSliderLoader", colorpicker: "ColorPickerLoader", signaturepad: "SignaturePadLoader"};
  // Container-based styles: no path to trace, create() takes the box.
  var CONTAINER_STYLES = {ripple: 1, pulse: 1, typing: 1, skeleton: 1, marquee: 1, tab: 1, page: 1, button: 1, toast: 1, search: 1, modal: 1, accordion: 1, drawer: 1, dropdown: 1, input: 1, stepper: 1, tooltip: 1, timeline: 1, command: 1, checkbox: 1, radio: 1, slider: 1, switch: 1, highlight: 1, compare: 1, like: 1, flip: 1, avatar: 1, pagination: 1, shimmer: 1, otp: 1, rating: 1, kbd: 1, carousel: 1, reveal: 1, magnetic: 1, dock: 1, beams: 1, scrollprogress: 1, textrotate: 1, combobox: 1, segment: 1, contextmenu: 1, split: 1, chat: 1, thread: 1, statusdot: 1, alert: 1, lift: 1, linkunderline: 1, ticker: 1, sparkline: 1, meter: 1, progressring: 1, notificationbadge: 1, countdown: 1, quotefade: 1, tilt: 1, zoom: 1, speeddial: 1, banner: 1, swap: 1, countup: 1, shake: 1, shuffle: 1, typewriter: 1, route: 1, pathwipe: 1, scrollvelocity: 1, dither: 1, textilluminate: 1, particlefield: 1, solid3d: 1, floatingpanel: 1, editable: 1, knob: 1, mention: 1, splitbutton: 1, picklist: 1, cascade: 1, lightbox: 1, datascroller: 1, terminal: 1, datepicker: 1, textarea: 1, table: 1, timepicker: 1, richtext: 1, cubefield: 1, wireglobe: 1, depthstack: 1 };
  // Shapes that return { d, ... } objects instead of a bare d string —
  // the copied snippet assigns them to a variable first.
  var OBJECT_SHAPES = { letterOutline: 1, text: 1, textBox: 1 };
  // Numeric options: [min, max, step] for the sliders.
  var RANGES = {
    durationMs: [400, 12000, 50],
    strokeWidth: [0.5, 12, 0.5],
    dotRadius: [1, 12, 0.5],
    dots: [1, 8, 1],
    staggerMs: [0, 600, 10],
    lift: [0.05, 0.8, 0.05],
    segmentFraction: [0.02, 0.9, 0.01],
    offset: [0, 40, 1],
    guideOpacity: [0, 1, 0.05],
    rings: [1, 8, 1],
    startScale: [0.05, 0.8, 0.05],
    steps: [0, 24, 1],
    breathe: [0, 1, 0.05],
    breatheMs: [400, 4000, 100],
    wobble: [0, 20, 0.5],
    wobbleCycles: [1, 10, 1],
    trail: [0, 20, 1],
    meetAt: [0.2, 0.8, 0.05],
    overlap: [0, 0.4, 0.02],
    thickness: [1, 6, 0.5],
    radius: [0, 20, 1],
    headRadius: [1, 6, 0.5],
    stretch: [1, 2.5, 0.1],
    restMs: [200, 4000, 100],
    exitMs: [80, 800, 10],
    distance: [2, 30, 1],
    collapsedWidth: [24, 80, 4],
    expandedWidth: [120, 400, 10]
  };
  var LETTER_SHAPES = { letter: 1, letterOutline: 1 };

  /* ---- site configuration ----
   *
   * One place to edit the playground's copy and tuning limits. Colors,
   * fonts and spacing live in css/base.css (:root tokens); everything
   * textual or numeric that the site's chrome repeats lives here.
   * Change a value, reload — no other file needs touching.
   */
  var CONFIG = {
    // The four header tabs (home is the brand click, no tab of its own).
    tabs: [
      { dest: "animations", label: "Animations" },
      { dest: "components", label: "Components" },
      { dest: "blocks", label: "Blocks" },
      { dest: "about", label: "About" }
    ],
    // The intro line each catalog destination opens with.
    destHeads: {
      animations: {
        title: "Animations",
        body: "Loading indicators and one-shot UI transitions, each driven by a real SVG path. Tune any of them and copy the code."
      },
      components: {
        title: "Components",
        body: "Individual reusable UI elements with their motion built in — tune the options, edit the content, copy the setup."
      },
      blocks: {
        title: "Blocks",
        body: "Composed, real-world UI sections — navbars, auth cards, dashboards — animated by the component styles working together."
      }
    },
    // Search placeholder per destination; the search hides on home/about.
    searchPlaceholders: {
      animations: "Search animations\u2026",
      components: "Search components\u2026",
      blocks: "Search blocks\u2026"
    },
    // The tuning panel's one-line hint.
    tuneHint: "Edits update the demo and the Usage code live.",
    // List-content editor limits: a demo reads best small.
    itemsMin: 2,
    itemsMax: 8
  };
  PG.CONFIG = CONFIG;

  // The cards container every module shares; scripts load at the end of
  // <body>, so the element exists by the time this runs.
  PG.cardsEl = document.getElementById("cards");

  /* ---- primary category: the single source of truth ----
   *
   * Every config belongs to EXACTLY ONE browsing category, decided here
   * and nowhere else:
   *
   *   - A config with a `category` (Login, Banner, Checkout…) is a
   *     real-world component scene. Its `style` field only names the
   *     loader that powers the demo — it must never pull the card into
   *     that style's browsing category. A Login built on the input
   *     loader belongs to Login, never to Input.
   *   - A config without a `category` is a style demo and belongs to
   *     its style's section.
   *
   * primaryKeyOf returns the filter key ("cat:<name>" or "style:<name>")
   * and matchPrimary tests one config against one sidebar filter value.
   * Filters, sidebar badges and section counts all go through these two
   * functions — no module may re-derive membership from cfg.style, which
   * is what leaked scene cards into the style categories before.
   * Kept pure (no DOM) so tests/playground-registry.js can load this
   * file under node and regression-test the rules. */
  function primaryKeyOf(cfg) {
    return cfg.category
      ? "cat:" + String(cfg.category).toLowerCase()
      : "style:" + cfg.style;
  }

  function matchPrimary(filterKey, cfg) {
    if (filterKey === "all") return true;
    return primaryKeyOf(cfg) === filterKey;
  }

  PG.primaryKeyOf = primaryKeyOf;
  PG.matchPrimary = matchPrimary;

  // Copy-button icon states — Lucide geometry (24x24, stroke 2, round
  // caps). Static strings authored in-repo, so innerHTML is safe here.
  PG.ICON_COPY = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  PG.ICON_CHECK = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  PG.ICON_CHEVRON = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  /* One icon set for the whole playground: Lucide stroke geometry on a
     24-grid, stroke-width 2, round caps — the same shapes the library
     animates. Cards' Code/Tune tabs and the Docs navigation both draw
     from here so nothing is hand-invented twice. */
  function pgIcon(path, size) {
    return '<svg viewBox="0 0 24 24" width="' + (size || 15) + '" height="' + (size || 15) +
      '" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + path + "</svg>";
  }
  PG.ICONS = {
    code: pgIcon('<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>'),
    sliders: pgIcon('<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/>' +
      '<path d="M20 21v-5"/><path d="M20 12V3"/><path d="M1 14h6"/><path d="M9 8h6"/><path d="M17 16h6"/>'),
    loaderCircle: pgIcon('<path d="M21 12a9 9 0 1 1-6.219-8.56"/>'),
    route: pgIcon('<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/>' +
      '<circle cx="18" cy="5" r="3"/>'),
    activity: pgIcon('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>'),
    arrows: pgIcon('<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>'),
    settings2: pgIcon('<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>'),
    accessibility: pgIcon('<circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/>' +
      '<path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/>'),
    components: pgIcon('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>' +
      '<rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>'),
    plug: pgIcon('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/>' +
      '<path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1z"/>'),
    blocks: pgIcon('<rect x="3" y="3" width="18" height="7" rx="1"/><rect x="3" y="14" width="9" height="7" rx="1"/>' +
      '<rect x="16" y="14" width="5" height="7" rx="1"/>'),
    palette: pgIcon('<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/>' +
      '<circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20 2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5h5a4 4 0 0 0 4-4 10 10 0 0 0-9-6Z"/>'),

    type: pgIcon('<path d="M12 4v16M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2M9 20h6"/>'),
    pointer: pgIcon('<path d="M12.586 12.586L19 19M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z"/>'),
    form: pgIcon('<rect width="20" height="12" x="2" y="6" rx="2"/><path d="M12 12h.01M17 12h.01M7 12h.01"/>'),
    compass: pgIcon('<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76l-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>'),
    layers: pgIcon('<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>'),
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
    panels: pgIcon('<rect width="18" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/>'),
    table: pgIcon('<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M3 15h18"/>'),
    sparkles: pgIcon('<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594zM20 2v4m2-2h-4"/><circle cx="4" cy="20" r="2"/>'),
    filter: pgIcon('<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>'),
    loader: pgIcon('<path d="M21 12a9 9 0 1 1-6.219-8.56"/>'),
  };

  PG.GLOBALS = GLOBALS;
  PG.CONTAINER_STYLES = CONTAINER_STYLES;
  PG.OBJECT_SHAPES = OBJECT_SHAPES;
  PG.RANGES = RANGES;
  PG.LETTER_SHAPES = LETTER_SHAPES;
})(typeof window !== "undefined" ? window : this);
