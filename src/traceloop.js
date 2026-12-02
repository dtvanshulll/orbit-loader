/*!
 * TraceLoop — library entry. `import { OrbitLoader } from 'traceloop'`
 * and you're done: every style is loaded and exported here.
 *
 * The style files are classic scripts (window-global IIFEs) so they
 * keep working as plain <script> tags; this entry loads them for their
 * side effects and re-exports the globals as named exports. That makes
 * the ESM bundle work in any bundler (Vite, Next, Astro, SvelteKit)
 * with zero configuration on either side.
 *
 * The UMD build (dist/traceloop.umd.js) exposes the same names on a
 * single global, `TraceLoop`, for script-tag users who want one file
 * instead of many.
 *
 * SSR-safe import: every IIFE tail and every export here is guarded
 * with `typeof window`, so importing the bundle in Node (Next.js,
 * Remix, Astro SSR) succeeds — the exports are simply undefined and
 * nothing touches the DOM. Animations only run client-side.
 */
import './palette.js';
import './internals/roving.js';
import './internals/focus-trap.js';
import './internals/dismissable.js';
import './internals/positioner.js';
import './internals/ticker.js';
import './styles/orbit-loader.js';
import './styles/dot-loader.js';
import './styles/ripple-loader.js';
import './styles/pulse-loader.js';
import './styles/chase-loader.js';
import './styles/typing-loader.js';
import './styles/skeleton-loader.js';
import './styles/marquee-loader.js';
import './styles/handshake-loader.js';
import './styles/tab-loader.js';
import './styles/page-loader.js';
import './styles/button-loader.js';
import './styles/toast-loader.js';
import './styles/swap-loader.js';
import './styles/route-loader.js';
import './styles/pathwipe-loader.js';
import './styles/scrollvelocity-loader.js';
import './styles/dither-loader.js';
import './styles/textilluminate-loader.js';
import './styles/particlefield-loader.js';
import './webgl/gl-core.js';
import './webgl/gl-geometry.js';
import './webgl/gl-shell.js';
import './styles/solid3d-loader.js';
import './styles/floatingpanel-loader.js';
import './styles/editable-loader.js';
import './styles/knob-loader.js';
import './styles/mention-loader.js';
import './styles/splitbutton-loader.js';
import './styles/picklist-loader.js';
import './styles/cascade-loader.js';
import './styles/lightbox-loader.js';
import './styles/datascroller-loader.js';
import './styles/terminal-loader.js';

import './styles/datepicker-loader.js';
import './styles/textarea-loader.js';
import './styles/richtext-loader.js';
import './styles/cubefield-loader.js';
import './styles/wireglobe-loader.js';
import './styles/gyro-loader.js';
import './styles/press-loader.js';
import './styles/iconswap-loader.js';
import './styles/signaturepad-loader.js';
import './styles/colorpicker-loader.js';
import './styles/rangeslider-loader.js';
import './styles/passwordstrength-loader.js';
import './styles/masonry-loader.js';
import './styles/videoscrubber-loader.js';
import './styles/waveform-loader.js';
import './styles/draghandle-loader.js';
import './styles/hoveractions-loader.js';
import './styles/readmore-loader.js';
import './styles/confetti-loader.js';
import './styles/pop-loader.js';
import './styles/wiggle-loader.js';
import './styles/flash-loader.js';
import './styles/successcheck-loader.js';
import './styles/depthstack-loader.js';
import './styles/table-loader.js';
import './styles/timepicker-loader.js';
import './styles/countup-loader.js';
import './styles/shake-loader.js';
import './styles/shuffle-loader.js';
import './styles/typewriter-loader.js';
import './styles/progress-loader.js';
import './styles/search-loader.js';
import './styles/modal-loader.js';
import './styles/accordion-loader.js';
import './styles/drawer-loader.js';
import './styles/dropdown-loader.js';
import './styles/input-loader.js';
import './styles/stepper-loader.js';
import './styles/tooltip-loader.js';
import './styles/timeline-loader.js';
import './styles/command-loader.js';
import './styles/switch-loader.js';
import './styles/checkbox-loader.js';
import './styles/radio-loader.js';
import './styles/slider-loader.js';
import './styles/highlight-loader.js';
import './styles/compare-loader.js';
import './styles/like-loader.js';
import './styles/flip-loader.js';
import './styles/avatar-loader.js';
import './styles/pagination-loader.js';
import './styles/shimmer-loader.js';
import './styles/otp-loader.js';
import './styles/rating-loader.js';
import './styles/kbd-loader.js';
import './styles/carousel-loader.js';
import './styles/reveal-loader.js';
import './styles/magnetic-loader.js';
import './styles/dock-loader.js';
import './styles/beams-loader.js';
import './styles/scrollprogress-loader.js';
import './styles/textrotate-loader.js';
import './styles/combobox-loader.js';
import './styles/segment-loader.js';
import './styles/contextmenu-loader.js';
import './styles/split-loader.js';
import './styles/chat-loader.js';
import './styles/thread-loader.js';
import './styles/statusdot-loader.js';
import './styles/alert-loader.js';
import './styles/lift-loader.js';
import './styles/linkunderline-loader.js';
import './styles/ticker-loader.js';
import './styles/sparkline-loader.js';
import './styles/meter-loader.js';
import './styles/progressring-loader.js';
import './styles/notificationbadge-loader.js';
import './styles/countdown-loader.js';
import './styles/quotefade-loader.js';
import './styles/tilt-loader.js';
import './styles/zoom-loader.js';
import './styles/speeddial-loader.js';
import './styles/chip-loader.js';
import './styles/toggletip-loader.js';
import './styles/themeswitch-loader.js';
import './styles/copybutton-loader.js';
import './styles/bookmark-loader.js';
import './styles/iconbutton-loader.js';
import './styles/stepperinput-loader.js';
import './styles/taginput-loader.js';
import './styles/voting-loader.js';
import './styles/subscribe-loader.js';
import './styles/fab-loader.js';
import './styles/charcounter-loader.js';
import './styles/tabbar-loader.js';
import './styles/menubar-loader.js';
import './styles/actionlist-loader.js';
import './styles/actionbar-loader.js';
import './styles/scrolltop-loader.js';
import './styles/coachmark-loader.js';
import './styles/breadcrumb-loader.js';
import './styles/sortheader-loader.js';
import './styles/sortable-loader.js';
import './styles/swipe-loader.js';
import './styles/treeview-loader.js';
import './styles/toaststack-loader.js';
import './styles/dropzone-loader.js';
import './styles/attachment-loader.js';
import './styles/popover-loader.js';
import './styles/creditcard-loader.js';
import './styles/cookiebar-loader.js';
import './styles/sharebar-loader.js';
import './styles/blurup-loader.js';
import './styles/ripplebutton-loader.js';
import './styles/textmask-loader.js';
import './styles/maskinput-loader.js';
import './styles/swatch-loader.js';
import './styles/progresspills-loader.js';
import './styles/scrollshadow-loader.js';
import './styles/stickyheader-loader.js';
import './styles/emptystate-loader.js';
import './styles/liquidhover-loader.js';
import './styles/glowfollow-loader.js';
import './styles/cursortrail-loader.js';
import './styles/elasticstack-loader.js';
import './styles/cellglide-loader.js';
import './styles/flipmove-loader.js';
import './styles/charflip-loader.js';
import './styles/wordmorph-loader.js';
import './styles/letterstagger-loader.js';
import './styles/coverflow-loader.js';
import './styles/kinetictext-loader.js';
import './styles/pixeldissolve-loader.js';
import './styles/cursorcard-loader.js';
import './styles/hoverpreview-loader.js';
import './styles/sharedtooltip-loader.js';
import './styles/deckfan-loader.js';
import './styles/aurora-loader.js';
import './styles/rays-loader.js';
import './styles/lightlines-loader.js';
import './styles/wavegrid-loader.js';
import './styles/gridplane-loader.js';
import './styles/gooeymorph-loader.js';
import './styles/cornerbrackets-loader.js';
import './styles/scattersettle-loader.js';
import './styles/stackcards-loader.js';
import './styles/banner-loader.js';
import './styles/sequence-loader.js';
import './shapes/shapes-core.js';
import './shapes/shapes-text.js';
import './shapes/shapes-outline.js';
import './shapes/outline-glyphs.js';

export const OrbitLoader = typeof window !== "undefined" ? window.OrbitLoader : undefined;
export const DotLoader = typeof window !== "undefined" ? window.DotLoader : undefined;
export const RippleLoader = typeof window !== "undefined" ? window.RippleLoader : undefined;
export const PulseLoader = typeof window !== "undefined" ? window.PulseLoader : undefined;
export const ChaseLoader = typeof window !== "undefined" ? window.ChaseLoader : undefined;
export const TypingLoader = typeof window !== "undefined" ? window.TypingLoader : undefined;
export const SkeletonLoader = typeof window !== "undefined" ? window.SkeletonLoader : undefined;
export const MarqueeLoader = typeof window !== "undefined" ? window.MarqueeLoader : undefined;
export const HandshakeLoader = typeof window !== "undefined" ? window.HandshakeLoader : undefined;
export const TabLoader = typeof window !== "undefined" ? window.TabLoader : undefined;
export const PageLoader = typeof window !== "undefined" ? window.PageLoader : undefined;
export const ButtonLoader = typeof window !== "undefined" ? window.ButtonLoader : undefined;
export const ToastLoader = typeof window !== "undefined" ? window.ToastLoader : undefined;
export const SwapLoader = typeof window !== "undefined" ? window.SwapLoader : undefined;
export const RouteLoader = typeof window !== "undefined" ? window.RouteLoader : undefined;
export const PathWipeLoader = typeof window !== "undefined" ? window.PathWipeLoader : undefined;
export const CountUpLoader = typeof window !== "undefined" ? window.CountUpLoader : undefined;
export const ShakeLoader = typeof window !== "undefined" ? window.ShakeLoader : undefined;
export const ScrollVelocityLoader = typeof window !== "undefined" ? window.ScrollVelocityLoader : undefined;
export const DitherFieldLoader = typeof window !== "undefined" ? window.DitherFieldLoader : undefined;
export const TextIlluminateLoader = typeof window !== "undefined" ? window.TextIlluminateLoader : undefined;
export const ParticleFieldLoader = typeof window !== "undefined" ? window.ParticleFieldLoader : undefined;
export const Solid3DLoader = typeof window !== "undefined" ? window.Solid3DLoader : undefined;
/** The WebGL foundation the 3D styles build on: matrices, programs and buffers
 *  (core), geometry generators, and the lifecycle shell. */
export const gl = typeof window !== "undefined"
  ? { core: window.TraceLoopGLCore, geometry: window.TraceLoopGLGeometry }
  : undefined;
export const ShuffleLoader = typeof window !== "undefined" ? window.ShuffleLoader : undefined;
export const TypewriterLoader = typeof window !== "undefined" ? window.TypewriterLoader : undefined;
export const ProgressLoader = typeof window !== "undefined" ? window.ProgressLoader : undefined;
export const SearchLoader = typeof window !== "undefined" ? window.SearchLoader : undefined;
export const ModalLoader = typeof window !== "undefined" ? window.ModalLoader : undefined;
export const AccordionLoader = typeof window !== "undefined" ? window.AccordionLoader : undefined;
export const DrawerLoader = typeof window !== "undefined" ? window.DrawerLoader : undefined;
export const DropdownLoader = typeof window !== "undefined" ? window.DropdownLoader : undefined;
export const InputLoader = typeof window !== "undefined" ? window.InputLoader : undefined;
export const StepperLoader = typeof window !== "undefined" ? window.StepperLoader : undefined;
export const TooltipLoader = typeof window !== "undefined" ? window.TooltipLoader : undefined;
export const TimelineLoader = typeof window !== "undefined" ? window.TimelineLoader : undefined;
export const CommandLoader = typeof window !== "undefined" ? window.CommandLoader : undefined;
export const SwitchLoader = typeof window !== "undefined" ? window.SwitchLoader : undefined;
export const CheckboxLoader = typeof window !== "undefined" ? window.CheckboxLoader : undefined;
export const RadioLoader = typeof window !== "undefined" ? window.RadioLoader : undefined;
export const SliderLoader = typeof window !== "undefined" ? window.SliderLoader : undefined;
export const HighlightLoader = typeof window !== "undefined" ? window.HighlightLoader : undefined;
export const CompareLoader = typeof window !== "undefined" ? window.CompareLoader : undefined;
export const LikeLoader = typeof window !== "undefined" ? window.LikeLoader : undefined;
export const FlipLoader = typeof window !== "undefined" ? window.FlipLoader : undefined;
export const AvatarLoader = typeof window !== "undefined" ? window.AvatarLoader : undefined;
export const PaginationLoader = typeof window !== "undefined" ? window.PaginationLoader : undefined;
export const ShimmerLoader = typeof window !== "undefined" ? window.ShimmerLoader : undefined;
export const OtpLoader = typeof window !== "undefined" ? window.OtpLoader : undefined;
export const RatingLoader = typeof window !== "undefined" ? window.RatingLoader : undefined;
export const KbdLoader = typeof window !== "undefined" ? window.KbdLoader : undefined;
export const CarouselLoader = typeof window !== "undefined" ? window.CarouselLoader : undefined;
export const RevealLoader = typeof window !== "undefined" ? window.RevealLoader : undefined;
export const MagneticLoader = typeof window !== "undefined" ? window.MagneticLoader : undefined;
export const DockLoader = typeof window !== "undefined" ? window.DockLoader : undefined;
export const BeamsLoader = typeof window !== "undefined" ? window.BeamsLoader : undefined;
export const ScrollProgressLoader = typeof window !== "undefined" ? window.ScrollProgressLoader : undefined;
export const TextRotateLoader = typeof window !== "undefined" ? window.TextRotateLoader : undefined;
export const ComboboxLoader = typeof window !== "undefined" ? window.ComboboxLoader : undefined;
export const SegmentLoader = typeof window !== "undefined" ? window.SegmentLoader : undefined;
export const ContextMenuLoader = typeof window !== "undefined" ? window.ContextMenuLoader : undefined;
export const SplitLoader = typeof window !== "undefined" ? window.SplitLoader : undefined;
export const ChatLoader = typeof window !== "undefined" ? window.ChatLoader : undefined;
export const ThreadLoader = typeof window !== "undefined" ? window.ThreadLoader : undefined;
export const StatusDotLoader = typeof window !== "undefined" ? window.StatusDotLoader : undefined;
export const AlertLoader = typeof window !== "undefined" ? window.AlertLoader : undefined;
export const LiftLoader = typeof window !== "undefined" ? window.LiftLoader : undefined;
export const LinkUnderlineLoader = typeof window !== "undefined" ? window.LinkUnderlineLoader : undefined;
export const TickerLoader = typeof window !== "undefined" ? window.TickerLoader : undefined;
export const SparklineLoader = typeof window !== "undefined" ? window.SparklineLoader : undefined;
export const MeterLoader = typeof window !== "undefined" ? window.MeterLoader : undefined;
export const ProgressRingLoader = typeof window !== "undefined" ? window.ProgressRingLoader : undefined;
export const NotificationBadgeLoader = typeof window !== "undefined" ? window.NotificationBadgeLoader : undefined;
export const CountdownLoader = typeof window !== "undefined" ? window.CountdownLoader : undefined;
export const QuoteFadeLoader = typeof window !== "undefined" ? window.QuoteFadeLoader : undefined;
export const TiltLoader = typeof window !== "undefined" ? window.TiltLoader : undefined;
export const ZoomLoader = typeof window !== "undefined" ? window.ZoomLoader : undefined;
export const SpeedDialLoader = typeof window !== "undefined" ? window.SpeedDialLoader : undefined;
export const BannerLoader = typeof window !== "undefined" ? window.BannerLoader : undefined;
export const CharFlipLoader = typeof window !== "undefined" ? window.CharFlipLoader : undefined;
export const WordMorphLoader = typeof window !== "undefined" ? window.WordMorphLoader : undefined;
export const LetterStaggerLoader = typeof window !== "undefined" ? window.LetterStaggerLoader : undefined;
export const CoverflowLoader = typeof window !== "undefined" ? window.CoverflowLoader : undefined;
export const KineticTextLoader = typeof window !== "undefined" ? window.KineticTextLoader : undefined;
export const PixelDissolveLoader = typeof window !== "undefined" ? window.PixelDissolveLoader : undefined;
export const CursorCardLoader = typeof window !== "undefined" ? window.CursorCardLoader : undefined;
export const HoverPreviewLoader = typeof window !== "undefined" ? window.HoverPreviewLoader : undefined;
export const SharedTooltipLoader = typeof window !== "undefined" ? window.SharedTooltipLoader : undefined;
export const DeckFanLoader = typeof window !== "undefined" ? window.DeckFanLoader : undefined;
export const AuroraLoader = typeof window !== "undefined" ? window.AuroraLoader : undefined;
export const RaysLoader = typeof window !== "undefined" ? window.RaysLoader : undefined;
export const LightLinesLoader = typeof window !== "undefined" ? window.LightLinesLoader : undefined;
export const WaveGridLoader = typeof window !== "undefined" ? window.WaveGridLoader : undefined;
export const GridPlaneLoader = typeof window !== "undefined" ? window.GridPlaneLoader : undefined;
export const GooeyMorphLoader = typeof window !== "undefined" ? window.GooeyMorphLoader : undefined;
export const CornerBracketsLoader = typeof window !== "undefined" ? window.CornerBracketsLoader : undefined;
export const ScattersettleLoader = typeof window !== "undefined" ? window.ScattersettleLoader : undefined;
export const StackCardsLoader = typeof window !== "undefined" ? window.StackCardsLoader : undefined;
export const FlipMoveLoader = typeof window !== "undefined" ? window.FlipMoveLoader : undefined;
export const LiquidHoverLoader = typeof window !== "undefined" ? window.LiquidHoverLoader : undefined;
export const GlowFollowLoader = typeof window !== "undefined" ? window.GlowFollowLoader : undefined;
export const CursorTrailLoader = typeof window !== "undefined" ? window.CursorTrailLoader : undefined;
export const ElasticStackLoader = typeof window !== "undefined" ? window.ElasticStackLoader : undefined;
export const CellGlideLoader = typeof window !== "undefined" ? window.CellGlideLoader : undefined;
export const DropzoneLoader = typeof window !== "undefined" ? window.DropzoneLoader : undefined;
export const AttachmentLoader = typeof window !== "undefined" ? window.AttachmentLoader : undefined;
export const PopoverLoader = typeof window !== "undefined" ? window.PopoverLoader : undefined;
export const CreditCardLoader = typeof window !== "undefined" ? window.CreditCardLoader : undefined;
export const CookieBarLoader = typeof window !== "undefined" ? window.CookieBarLoader : undefined;
export const ShareBarLoader = typeof window !== "undefined" ? window.ShareBarLoader : undefined;
export const BlurUpLoader = typeof window !== "undefined" ? window.BlurUpLoader : undefined;
export const RippleButtonLoader = typeof window !== "undefined" ? window.RippleButtonLoader : undefined;
export const TextMaskLoader = typeof window !== "undefined" ? window.TextMaskLoader : undefined;
export const MaskInputLoader = typeof window !== "undefined" ? window.MaskInputLoader : undefined;
export const SwatchLoader = typeof window !== "undefined" ? window.SwatchLoader : undefined;
export const ProgressPillsLoader = typeof window !== "undefined" ? window.ProgressPillsLoader : undefined;
export const ScrollShadowLoader = typeof window !== "undefined" ? window.ScrollShadowLoader : undefined;
export const StickyHeaderLoader = typeof window !== "undefined" ? window.StickyHeaderLoader : undefined;
export const EmptyStateLoader = typeof window !== "undefined" ? window.EmptyStateLoader : undefined;
export const TabBarLoader = typeof window !== "undefined" ? window.TabBarLoader : undefined;
export const MenuBarLoader = typeof window !== "undefined" ? window.MenuBarLoader : undefined;
export const ActionListLoader = typeof window !== "undefined" ? window.ActionListLoader : undefined;
export const ActionBarLoader = typeof window !== "undefined" ? window.ActionBarLoader : undefined;
export const ScrollTopLoader = typeof window !== "undefined" ? window.ScrollTopLoader : undefined;
export const CoachmarkLoader = typeof window !== "undefined" ? window.CoachmarkLoader : undefined;
export const BreadcrumbLoader = typeof window !== "undefined" ? window.BreadcrumbLoader : undefined;
export const SortHeaderLoader = typeof window !== "undefined" ? window.SortHeaderLoader : undefined;
export const SortableLoader = typeof window !== "undefined" ? window.SortableLoader : undefined;
export const SwipeLoader = typeof window !== "undefined" ? window.SwipeLoader : undefined;
export const TreeViewLoader = typeof window !== "undefined" ? window.TreeViewLoader : undefined;
export const ToastStackLoader = typeof window !== "undefined" ? window.ToastStackLoader : undefined;
export const ChipLoader = typeof window !== "undefined" ? window.ChipLoader : undefined;
export const ToggletipLoader = typeof window !== "undefined" ? window.ToggletipLoader : undefined;
export const ThemeSwitchLoader = typeof window !== "undefined" ? window.ThemeSwitchLoader : undefined;
export const CopyButtonLoader = typeof window !== "undefined" ? window.CopyButtonLoader : undefined;
export const BookmarkLoader = typeof window !== "undefined" ? window.BookmarkLoader : undefined;
export const IconButtonLoader = typeof window !== "undefined" ? window.IconButtonLoader : undefined;
export const StepperInputLoader = typeof window !== "undefined" ? window.StepperInputLoader : undefined;
export const TagInputLoader = typeof window !== "undefined" ? window.TagInputLoader : undefined;
export const VotingLoader = typeof window !== "undefined" ? window.VotingLoader : undefined;
export const SubscribeLoader = typeof window !== "undefined" ? window.SubscribeLoader : undefined;
export const FabLoader = typeof window !== "undefined" ? window.FabLoader : undefined;
export const CharCounterLoader = typeof window !== "undefined" ? window.CharCounterLoader : undefined;
export const SequenceLoader = typeof window !== "undefined" ? window.SequenceLoader : undefined;
export const FloatingPanelLoader = typeof window !== "undefined" ? window.FloatingPanelLoader : undefined;
export const EditableLoader = typeof window !== "undefined" ? window.EditableLoader : undefined;
export const KnobLoader = typeof window !== "undefined" ? window.KnobLoader : undefined;
export const MentionLoader = typeof window !== "undefined" ? window.MentionLoader : undefined;
export const SplitButtonLoader = typeof window !== "undefined" ? window.SplitButtonLoader : undefined;
export const PickListLoader = typeof window !== "undefined" ? window.PickListLoader : undefined;
export const CascadeLoader = typeof window !== "undefined" ? window.CascadeLoader : undefined;
export const LightboxLoader = typeof window !== "undefined" ? window.LightboxLoader : undefined;
export const DataScrollerLoader = typeof window !== "undefined" ? window.DataScrollerLoader : undefined;
export const TerminalLoader = typeof window !== "undefined" ? window.TerminalLoader : undefined;
export const DatePickerLoader = typeof window !== "undefined" ? window.DatePickerLoader : undefined;
export const TextareaLoader = typeof window !== "undefined" ? window.TextareaLoader : undefined;
export const RichTextLoader = typeof window !== "undefined" ? window.RichTextLoader : undefined;
export const CubeFieldLoader = typeof window !== "undefined" ? window.CubeFieldLoader : undefined;
export const WireGlobeLoader = typeof window !== "undefined" ? window.WireGlobeLoader : undefined;
export const DepthStackLoader = typeof window !== "undefined" ? window.DepthStackLoader : undefined;
export const GyroLoader = typeof window !== "undefined" ? window.GyroLoader : undefined;
export const PressLoader = typeof window !== "undefined" ? window.PressLoader : undefined;
export const IconSwapLoader = typeof window !== "undefined" ? window.IconSwapLoader : undefined;
export const SignaturePadLoader = typeof window !== "undefined" ? window.SignaturePadLoader : undefined;
export const ColorPickerLoader = typeof window !== "undefined" ? window.ColorPickerLoader : undefined;
export const RangeSliderLoader = typeof window !== "undefined" ? window.RangeSliderLoader : undefined;
export const PasswordStrengthLoader = typeof window !== "undefined" ? window.PasswordStrengthLoader : undefined;
export const MasonryLoader = typeof window !== "undefined" ? window.MasonryLoader : undefined;
export const VideoScrubberLoader = typeof window !== "undefined" ? window.VideoScrubberLoader : undefined;
export const WaveformLoader = typeof window !== "undefined" ? window.WaveformLoader : undefined;
export const DragHandleLoader = typeof window !== "undefined" ? window.DragHandleLoader : undefined;
export const HoverActionsLoader = typeof window !== "undefined" ? window.HoverActionsLoader : undefined;
export const ReadMoreLoader = typeof window !== "undefined" ? window.ReadMoreLoader : undefined;
export const ConfettiLoader = typeof window !== "undefined" ? window.ConfettiLoader : undefined;
export const PopLoader = typeof window !== "undefined" ? window.PopLoader : undefined;
export const WiggleLoader = typeof window !== "undefined" ? window.WiggleLoader : undefined;
export const FlashLoader = typeof window !== "undefined" ? window.FlashLoader : undefined;
export const SuccessCheckLoader = typeof window !== "undefined" ? window.SuccessCheckLoader : undefined;
export const TableLoader = typeof window !== "undefined" ? window.TableLoader : undefined;
export const TimePickerLoader = typeof window !== "undefined" ? window.TimePickerLoader : undefined;
export const shapes = typeof window !== "undefined" ? window.OrbitLoaderShapes : undefined;

/** Every style keyed by name — handy for config-driven UIs. */
export const styles = {
  orbit: OrbitLoader,
  dot: DotLoader,
  ripple: RippleLoader,
  pulse: PulseLoader,
  chase: ChaseLoader,
  typing: TypingLoader,
  skeleton: SkeletonLoader,
  marquee: MarqueeLoader,
  handshake: HandshakeLoader,
  tab: TabLoader,
  page: PageLoader,
  button: ButtonLoader,
  toast: ToastLoader,
  swap: SwapLoader,
  route: RouteLoader,
  pathwipe: PathWipeLoader,
  scrollvelocity: ScrollVelocityLoader,
  dither: DitherFieldLoader,
  textilluminate: TextIlluminateLoader,
  particlefield: ParticleFieldLoader,
  solid3d: Solid3DLoader,
  countup: CountUpLoader,
  shake: ShakeLoader,
  shuffle: ShuffleLoader,
  typewriter: TypewriterLoader,
  progress: ProgressLoader,
  search: SearchLoader,
  modal: ModalLoader,
  accordion: AccordionLoader,
  drawer: DrawerLoader,
  dropdown: DropdownLoader,
  input: InputLoader,
  stepper: StepperLoader,
  tooltip: TooltipLoader,
  timeline: TimelineLoader,
  command: CommandLoader,
  switch: SwitchLoader,
  checkbox: CheckboxLoader,
  radio: RadioLoader,
  slider: SliderLoader,
  highlight: HighlightLoader,
  compare: CompareLoader,
  like: LikeLoader,
  flip: FlipLoader,
  avatar: AvatarLoader,
  pagination: PaginationLoader,
  shimmer: ShimmerLoader,
  otp: OtpLoader,
  rating: RatingLoader,
  kbd: KbdLoader,
  carousel: CarouselLoader,
  reveal: RevealLoader,
  magnetic: MagneticLoader,
  dock: DockLoader,
  beams: BeamsLoader,
  scrollprogress: ScrollProgressLoader,
  textrotate: TextRotateLoader,
  combobox: ComboboxLoader,
  segment: SegmentLoader,
  contextmenu: ContextMenuLoader,
  split: SplitLoader,
  chat: ChatLoader,
  thread: ThreadLoader,
  statusdot: StatusDotLoader,
  alert: AlertLoader,
  lift: LiftLoader,
  linkunderline: LinkUnderlineLoader,
  ticker: TickerLoader,
  sparkline: SparklineLoader,
  meter: MeterLoader,
  progressring: ProgressRingLoader,
  notificationbadge: NotificationBadgeLoader,
  countdown: CountdownLoader,
  quotefade: QuoteFadeLoader,
  tilt: TiltLoader,
  zoom: ZoomLoader,
  speeddial: SpeedDialLoader,
  banner: BannerLoader,
  charflip: CharFlipLoader,
  wordmorph: WordMorphLoader,
  letterstagger: LetterStaggerLoader,
  coverflow: CoverflowLoader,
  kinetictext: KineticTextLoader,
  pixeldissolve: PixelDissolveLoader,
  cursorcard: CursorCardLoader,
  hoverpreview: HoverPreviewLoader,
  sharedtooltip: SharedTooltipLoader,
  deckfan: DeckFanLoader,
  aurora: AuroraLoader,
  rays: RaysLoader,
  lightlines: LightLinesLoader,
  wavegrid: WaveGridLoader,
  gridplane: GridPlaneLoader,
  gooeymorph: GooeyMorphLoader,
  cornerbrackets: CornerBracketsLoader,
  scattersettle: ScattersettleLoader,
  stackcards: StackCardsLoader,
  flipmove: FlipMoveLoader,
  liquidhover: LiquidHoverLoader,
  glowfollow: GlowFollowLoader,
  cursortrail: CursorTrailLoader,
  elasticstack: ElasticStackLoader,
  cellglide: CellGlideLoader,
  dropzone: DropzoneLoader,
  attachment: AttachmentLoader,
  popover: PopoverLoader,
  creditcard: CreditCardLoader,
  cookiebar: CookieBarLoader,
  sharebar: ShareBarLoader,
  blurup: BlurUpLoader,
  ripplebutton: RippleButtonLoader,
  textmask: TextMaskLoader,
  maskinput: MaskInputLoader,
  swatch: SwatchLoader,
  progresspills: ProgressPillsLoader,
  scrollshadow: ScrollShadowLoader,
  stickyheader: StickyHeaderLoader,
  emptystate: EmptyStateLoader,
  tabbar: TabBarLoader,
  menubar: MenuBarLoader,
  actionlist: ActionListLoader,
  actionbar: ActionBarLoader,
  scrolltop: ScrollTopLoader,
  coachmark: CoachmarkLoader,
  breadcrumb: BreadcrumbLoader,
  sortheader: SortHeaderLoader,
  sortable: SortableLoader,
  swipe: SwipeLoader,
  treeview: TreeViewLoader,
  toaststack: ToastStackLoader,
  chip: ChipLoader,
  toggletip: ToggletipLoader,
  themeswitch: ThemeSwitchLoader,
  copybutton: CopyButtonLoader,
  bookmark: BookmarkLoader,
  iconbutton: IconButtonLoader,
  stepperinput: StepperInputLoader,
  taginput: TagInputLoader,
  voting: VotingLoader,
  subscribe: SubscribeLoader,
  fab: FabLoader,
  charcounter: CharCounterLoader,
  floatingpanel: FloatingPanelLoader,
  editable: EditableLoader,
  knob: KnobLoader,
  mention: MentionLoader,
  splitbutton: SplitButtonLoader,
  picklist: PickListLoader,
  cascade: CascadeLoader,
  lightbox: LightboxLoader,
  datascroller: DataScrollerLoader,
  terminal: TerminalLoader,
  datepicker: DatePickerLoader,
  textarea: TextareaLoader,
  richtext: RichTextLoader,
  cubefield: CubeFieldLoader,
  wireglobe: WireGlobeLoader,
  depthstack: DepthStackLoader,
  gyro: GyroLoader,
  press: PressLoader,
  iconswap: IconSwapLoader,
  pop: PopLoader,
  wiggle: WiggleLoader,
  flash: FlashLoader,
  successcheck: SuccessCheckLoader,
  confetti: ConfettiLoader,
  readmore: ReadMoreLoader,
  hoveractions: HoverActionsLoader,
  draghandle: DragHandleLoader,
  waveform: WaveformLoader,
  videoscrubber: VideoScrubberLoader,
  masonry: MasonryLoader,
  passwordstrength: PasswordStrengthLoader,
  rangeslider: RangeSliderLoader,
  colorpicker: ColorPickerLoader,
  signaturepad: SignaturePadLoader,
  table: TableLoader,
  timepicker: TimePickerLoader,
  sequence: SequenceLoader
};
