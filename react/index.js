/*!
 * TraceLoop React adapter — `traceloop/react`.
 *
 * One component per style, same name, same options as the vanilla
 * library — passed as props. The component renders a positioned host
 * div, creates the controller on mount, destroys it on unmount, and
 * recreates it only when the options actually change (not on every
 * render). `d` accepts a path string or a `{ shape, args }` object
 * resolved through the bundled shapes.
 *
 * SSR-safe: nothing happens until the component mounts client-side.
 *
 * Usage:
 *   import { OrbitLoader, TabLoader } from 'traceloop/react';
 *   <OrbitLoader d={{ shape: 'circle', args: [72] }} color="#d97757" />
 */
import React from 'react';
import {
  OrbitLoader, DotLoader, RippleLoader, PulseLoader,
  ChaseLoader, TypingLoader,
  HandshakeLoader, TabLoader, PageLoader, ButtonLoader, ToastLoader,
  ProgressLoader, SearchLoader, ModalLoader, AccordionLoader, DrawerLoader,
  DropdownLoader, InputLoader, StepperLoader, TooltipLoader, TimelineLoader,
  CommandLoader, SwapLoader, RouteLoader, CountUpLoader, SuccessCheckLoader, ConfettiLoader, ReadMoreLoader, HoverActionsLoader, DragHandleLoader, WaveformLoader, VideoScrubberLoader, MasonryLoader, PasswordStrengthLoader, RangeSliderLoader, ColorPickerLoader, SignaturePadLoader,
  SwitchLoader, CheckboxLoader, RadioLoader, SliderLoader,
  SkeletonLoader, MarqueeLoader,
  CompareLoader, LikeLoader, FlipLoader, AvatarLoader, PaginationLoader, ShimmerLoader, OtpLoader, RatingLoader, KbdLoader, CarouselLoader, RevealLoader, MagneticLoader, DockLoader, BeamsLoader, ScrollProgressLoader, TextRotateLoader, ComboboxLoader, SegmentLoader, ContextMenuLoader, SplitLoader, ChatLoader, ThreadLoader, StatusDotLoader, AlertLoader, LiftLoader, LinkUnderlineLoader, TickerLoader, SparklineLoader, MeterLoader, ProgressRingLoader, NotificationBadgeLoader, CountdownLoader, QuoteFadeLoader, TiltLoader, HighlightLoader, ZoomLoader, SpeedDialLoader, BannerLoader, CharFlipLoader, WordMorphLoader, LetterStaggerLoader, CoverflowLoader, KineticTextLoader, PixelDissolveLoader, CursorCardLoader, HoverPreviewLoader, SharedTooltipLoader, DeckFanLoader, AuroraLoader, RaysLoader, LightLinesLoader, WaveGridLoader, GridPlaneLoader, GooeyMorphLoader, CornerBracketsLoader, ScattersettleLoader, StackCardsLoader, FlipMoveLoader, LiquidHoverLoader, GlowFollowLoader, CursorTrailLoader, ElasticStackLoader, CellGlideLoader, DropzoneLoader, AttachmentLoader, PopoverLoader, CreditCardLoader, CookieBarLoader, ShareBarLoader, BlurUpLoader, RippleButtonLoader, TextMaskLoader, MaskInputLoader, SwatchLoader, ProgressPillsLoader, ScrollShadowLoader, StickyHeaderLoader, EmptyStateLoader, TabBarLoader, MenuBarLoader, ActionListLoader, ActionBarLoader, ScrollTopLoader, CoachmarkLoader, BreadcrumbLoader, SortHeaderLoader, SortableLoader, SwipeLoader, TreeViewLoader, ToastStackLoader, ChipLoader, ToggletipLoader, ThemeSwitchLoader, CopyButtonLoader, BookmarkLoader, IconButtonLoader, StepperInputLoader, TagInputLoader, VotingLoader, SubscribeLoader, FabLoader, CharCounterLoader,
  PathWipeLoader, ShakeLoader, ShuffleLoader, TypewriterLoader,
  ScrollVelocityLoader, DitherFieldLoader, TextIlluminateLoader, ParticleFieldLoader,
  Solid3DLoader,
  TableLoader, TimePickerLoader,
  shapes
} from '../src/traceloop.js';

// Resolve the `d` prop: a raw path string passes through; a
// { shape, args } object calls the generator. Returns { d, viewBox }.
function resolveD(d, defaultViewBox) {
  if (!d || typeof d === 'string') return { d: d, viewBox: defaultViewBox };
  var fn = shapes[d.shape];
  if (typeof fn !== 'function') {
    throw new Error('Unknown shape: ' + d.shape);
  }
  var out = fn.apply(null, d.args || []);
  return { d: out, viewBox: d.viewBox || defaultViewBox };
}

// Factory: builds one React component per style. `containerBased`
// styles take the host element directly; path styles take a resolved
// `d`. Options come from props minus the layout props.
function makeComponent(Style, name, containerBased) {
  function Component(props) {
    var ref = React.useRef(null);
    var controllerRef = React.useRef(null);

    // Layout props are ours; everything else is a style option.
    var d = props.d, viewBox = props.viewBox, width = props.width,
        height = props.height, className = props.className,
        style = props.style, children = props.children;
    var options = {};
    for (var k in props) {
      if (k === 'd' || k === 'viewBox' || k === 'width' || k === 'height' ||
          k === 'className' || k === 'style' || k === 'children') continue;
      options[k] = props[k];
    }

    // Recreate only when the meaningful inputs change — a new options
    // object identity on every render must not restart the animation.
    var signature = JSON.stringify([name, d, viewBox, options]);

    React.useEffect(function () {
      if (!ref.current) return undefined;
      var opts = {};
      for (var key in options) opts[key] = options[key];
      var ctrl;
      if (containerBased) {
        // `d` is a real option for container styles that ride a path
        // (Page/Tab/Toast take a custom curve); `width` is one for
        // ProgressLoader's injected SVG. Both are layout props here —
        // sized the host div AND forwarded as style options.
        if (d != null) opts.d = d;
        if (viewBox != null) opts.viewBox = viewBox;
        if (width != null) opts.width = width;
        ctrl = Style.create(ref.current, opts);
      } else {
        var r = resolveD(d, viewBox || '0 0 100 100');
        opts.d = r.d;
        opts.viewBox = r.viewBox;
        ctrl = Style.wrap(ref.current, opts);
      }
      controllerRef.current = ctrl;
      return function () {
        if (controllerRef.current) controllerRef.current.destroy();
        controllerRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [signature]);

    return React.createElement(
      'div',
      {
        ref: ref,
        className: className != null ? className : 'orbit-loader-wrap',
        style: Object.assign(
          width ? { width: width } : {},
          height ? { height: height } : {},
          style || {}
        )
      },
      children
    );
  }
  Component.displayName = name;
  return Component;
}

export const Orbit = makeComponent(OrbitLoader, 'Orbit', false);
export const Dot = makeComponent(DotLoader, 'Dot', false);
export const Ripple = makeComponent(RippleLoader, 'Ripple', true);
export const Pulse = makeComponent(PulseLoader, 'Pulse', true);
export const Chase = makeComponent(ChaseLoader, 'Chase', false);
export const Typing = makeComponent(TypingLoader, 'Typing', true);
export const Handshake = makeComponent(HandshakeLoader, 'Handshake', false);
export const Tab = makeComponent(TabLoader, 'Tab', true);
export const Page = makeComponent(PageLoader, 'Page', true);
export const Button = makeComponent(ButtonLoader, 'Button', true);
export const Toast = makeComponent(ToastLoader, 'Toast', true);
export const Swap = makeComponent(SwapLoader, 'Swap', true);
export const Route = makeComponent(RouteLoader, 'Route', true);
export const PathWipe = makeComponent(PathWipeLoader, 'PathWipe', true);
export const CountUp = makeComponent(CountUpLoader, 'CountUp', true);
export const Shake = makeComponent(ShakeLoader, 'Shake', true);
export const Shuffle = makeComponent(ShuffleLoader, 'Shuffle', true);
export const Typewriter = makeComponent(TypewriterLoader, 'Typewriter', true);
export const Progress = makeComponent(ProgressLoader, 'Progress', true);
export const ScrollVelocity = makeComponent(ScrollVelocityLoader, 'ScrollVelocity', true);
export const Dither = makeComponent(DitherFieldLoader, 'Dither', true);
export const TextIlluminate = makeComponent(TextIlluminateLoader, 'TextIlluminate', true);
export const ParticleField = makeComponent(ParticleFieldLoader, 'ParticleField', true);
export const Search = makeComponent(SearchLoader, 'Search', true);
export const Modal = makeComponent(ModalLoader, 'Modal', true);
export const Accordion = makeComponent(AccordionLoader, 'Accordion', true);
export const Drawer = makeComponent(DrawerLoader, 'Drawer', true);
export const Dropdown = makeComponent(DropdownLoader, 'Dropdown', true);
export const Input = makeComponent(InputLoader, 'Input', true);
export const Stepper = makeComponent(StepperLoader, 'Stepper', true);
export const Tooltip = makeComponent(TooltipLoader, 'Tooltip', true);
export const Timeline = makeComponent(TimelineLoader, 'Timeline', true);
export const Command = makeComponent(CommandLoader, 'Command', true);
export const Switch = makeComponent(SwitchLoader, 'Switch', true);
export const Checkbox = makeComponent(CheckboxLoader, 'Checkbox', true);
export const Radio = makeComponent(RadioLoader, 'Radio', true);
export const Slider = makeComponent(SliderLoader, 'Slider', true);
export const Skeleton = makeComponent(SkeletonLoader, 'Skeleton', true);
export const Marquee = makeComponent(MarqueeLoader, 'Marquee', true);
export const Compare = makeComponent(CompareLoader, 'Compare', true);
export const Like = makeComponent(LikeLoader, 'Like', true);
export const Flip = makeComponent(FlipLoader, 'Flip', true);
export const Avatar = makeComponent(AvatarLoader, 'Avatar', true);
export const Pagination = makeComponent(PaginationLoader, 'Pagination', true);
export const Shimmer = makeComponent(ShimmerLoader, 'Shimmer', true);
export const Otp = makeComponent(OtpLoader, 'Otp', true);
export const Rating = makeComponent(RatingLoader, 'Rating', false);
export const Kbd = makeComponent(KbdLoader, 'Kbd', false);
export const Carousel = makeComponent(CarouselLoader, 'Carousel', false);
export const Reveal = makeComponent(RevealLoader, 'Reveal', false);
export const Magnetic = makeComponent(MagneticLoader, 'Magnetic', false);
export const Dock = makeComponent(DockLoader, 'Dock', false);
export const Beams = makeComponent(BeamsLoader, 'Beams', false);
export const ScrollProgress = makeComponent(ScrollProgressLoader, 'ScrollProgress', false);
export const TextRotate = makeComponent(TextRotateLoader, 'TextRotate', false);
export const Combobox = makeComponent(ComboboxLoader, 'Combobox', false);
export const Segment = makeComponent(SegmentLoader, 'Segment', false);
export const ContextMenu = makeComponent(ContextMenuLoader, 'ContextMenu', false);
export const Split = makeComponent(SplitLoader, 'Split', false);
export const Chat = makeComponent(ChatLoader, 'Chat', false);
export const Thread = makeComponent(ThreadLoader, 'Thread', false);
export const StatusDot = makeComponent(StatusDotLoader, 'StatusDot', true);
export const Alert = makeComponent(AlertLoader, 'Alert', true);
export const Lift = makeComponent(LiftLoader, 'Lift', true);
export const LinkUnderline = makeComponent(LinkUnderlineLoader, 'LinkUnderline', true);
export const Ticker = makeComponent(TickerLoader, 'Ticker', true);
export const Sparkline = makeComponent(SparklineLoader, 'Sparkline', true);
export const Meter = makeComponent(MeterLoader, 'Meter', true);
export const ProgressRing = makeComponent(ProgressRingLoader, 'ProgressRing', true);
export const NotificationBadge = makeComponent(NotificationBadgeLoader, 'NotificationBadge', true);
export const Countdown = makeComponent(CountdownLoader, 'Countdown', true);
export const QuoteFade = makeComponent(QuoteFadeLoader, 'QuoteFade', true);
export const Tilt = makeComponent(TiltLoader, 'Tilt', false);
export const Highlight = makeComponent(HighlightLoader, 'Highlight', true);
export const Zoom = makeComponent(ZoomLoader, 'Zoom', true);
export const SpeedDial = makeComponent(SpeedDialLoader, 'SpeedDial', true);
export const Banner = makeComponent(BannerLoader, 'Banner', true);
export const CharFlip = makeComponent(CharFlipLoader, 'CharFlip', true);
export const WordMorph = makeComponent(WordMorphLoader, 'WordMorph', true);
export const LetterStagger = makeComponent(LetterStaggerLoader, 'LetterStagger', true);
export const Coverflow = makeComponent(CoverflowLoader, 'Coverflow', true);
export const KineticText = makeComponent(KineticTextLoader, 'KineticText', true);
export const PixelDissolve = makeComponent(PixelDissolveLoader, 'PixelDissolve', true);
export const CursorCard = makeComponent(CursorCardLoader, 'CursorCard', true);
export const HoverPreview = makeComponent(HoverPreviewLoader, 'HoverPreview', true);
export const SharedTooltip = makeComponent(SharedTooltipLoader, 'SharedTooltip', true);
export const DeckFan = makeComponent(DeckFanLoader, 'DeckFan', true);
export const Aurora = makeComponent(AuroraLoader, 'Aurora', true);
export const Rays = makeComponent(RaysLoader, 'Rays', true);
export const LightLines = makeComponent(LightLinesLoader, 'LightLines', true);
export const WaveGrid = makeComponent(WaveGridLoader, 'WaveGrid', true);
export const GridPlane = makeComponent(GridPlaneLoader, 'GridPlane', true);
export const GooeyMorph = makeComponent(GooeyMorphLoader, 'GooeyMorph', true);
export const CornerBrackets = makeComponent(CornerBracketsLoader, 'CornerBrackets', true);
export const Scattersettle = makeComponent(ScattersettleLoader, 'Scattersettle', true);
export const StackCards = makeComponent(StackCardsLoader, 'StackCards', true);
export const FlipMove = makeComponent(FlipMoveLoader, 'FlipMove', true);
export const LiquidHover = makeComponent(LiquidHoverLoader, 'LiquidHover', true);
export const GlowFollow = makeComponent(GlowFollowLoader, 'GlowFollow', true);
export const CursorTrail = makeComponent(CursorTrailLoader, 'CursorTrail', true);
export const ElasticStack = makeComponent(ElasticStackLoader, 'ElasticStack', true);
export const CellGlide = makeComponent(CellGlideLoader, 'CellGlide', true);
export const Dropzone = makeComponent(DropzoneLoader, 'Dropzone', true);
export const Attachment = makeComponent(AttachmentLoader, 'Attachment', true);
export const Popover = makeComponent(PopoverLoader, 'Popover', true);
export const CreditCard = makeComponent(CreditCardLoader, 'CreditCard', true);
export const CookieBar = makeComponent(CookieBarLoader, 'CookieBar', true);
export const ShareBar = makeComponent(ShareBarLoader, 'ShareBar', true);
export const BlurUp = makeComponent(BlurUpLoader, 'BlurUp', true);
export const RippleButton = makeComponent(RippleButtonLoader, 'RippleButton', true);
export const TextMask = makeComponent(TextMaskLoader, 'TextMask', true);
export const MaskInput = makeComponent(MaskInputLoader, 'MaskInput', true);
export const Swatch = makeComponent(SwatchLoader, 'Swatch', true);
export const ProgressPills = makeComponent(ProgressPillsLoader, 'ProgressPills', true);
export const ScrollShadow = makeComponent(ScrollShadowLoader, 'ScrollShadow', true);
export const StickyHeader = makeComponent(StickyHeaderLoader, 'StickyHeader', true);
export const EmptyState = makeComponent(EmptyStateLoader, 'EmptyState', true);
export const TabBar = makeComponent(TabBarLoader, 'TabBar', true);
export const MenuBar = makeComponent(MenuBarLoader, 'MenuBar', true);
export const ActionList = makeComponent(ActionListLoader, 'ActionList', true);
export const ActionBar = makeComponent(ActionBarLoader, 'ActionBar', true);
export const ScrollTop = makeComponent(ScrollTopLoader, 'ScrollTop', true);
export const Coachmark = makeComponent(CoachmarkLoader, 'Coachmark', true);
export const Breadcrumb = makeComponent(BreadcrumbLoader, 'Breadcrumb', true);
export const SortHeader = makeComponent(SortHeaderLoader, 'SortHeader', true);
export const Sortable = makeComponent(SortableLoader, 'Sortable', true);
export const Swipe = makeComponent(SwipeLoader, 'Swipe', true);
export const TreeView = makeComponent(TreeViewLoader, 'TreeView', true);
export const ToastStack = makeComponent(ToastStackLoader, 'ToastStack', true);
export const Chip = makeComponent(ChipLoader, 'Chip', true);
export const Toggletip = makeComponent(ToggletipLoader, 'Toggletip', true);
export const ThemeSwitch = makeComponent(ThemeSwitchLoader, 'ThemeSwitch', true);
export const CopyButton = makeComponent(CopyButtonLoader, 'CopyButton', true);
export const Bookmark = makeComponent(BookmarkLoader, 'Bookmark', true);
export const IconButton = makeComponent(IconButtonLoader, 'IconButton', true);
export const StepperInput = makeComponent(StepperInputLoader, 'StepperInput', true);
export const TagInput = makeComponent(TagInputLoader, 'TagInput', true);
export const Voting = makeComponent(VotingLoader, 'Voting', true);
export const Subscribe = makeComponent(SubscribeLoader, 'Subscribe', true);
export const Fab = makeComponent(FabLoader, 'Fab', true);
export const CharCounter = makeComponent(CharCounterLoader, 'CharCounter', true);

export { shapes };
export { Tabs } from './tabs.jsx';
export const FloatingPanel = makeComponent(FloatingPanelLoader, 'FloatingPanel', true);
export const Editable = makeComponent(EditableLoader, 'Editable', true);
export const Knob = makeComponent(KnobLoader, 'Knob', true);
export const Mention = makeComponent(MentionLoader, 'Mention', true);
export const SplitButton = makeComponent(SplitButtonLoader, 'SplitButton', true);
export const PickList = makeComponent(PickListLoader, 'PickList', true);
export const Cascade = makeComponent(CascadeLoader, 'Cascade', true);
export const Lightbox = makeComponent(LightboxLoader, 'Lightbox', true);
export const DataScroller = makeComponent(DataScrollerLoader, 'DataScroller', true);
export const Terminal = makeComponent(TerminalLoader, 'Terminal', true);
export const DatePicker = makeComponent(DatePickerLoader, 'DatePicker', true);
export const Textarea = makeComponent(TextareaLoader, 'Textarea', true);
export const Solid3D = makeComponent(Solid3DLoader, 'Solid3D', true);
export const Table = makeComponent(TableLoader, 'Table', true);
export const TimePicker = makeComponent(TimePickerLoader, 'TimePicker', true);
export const RichText = makeComponent(RichTextLoader, 'RichText', true);
export const CubeField = makeComponent(CubeFieldLoader, 'CubeField', true);
export const WireGlobe = makeComponent(WireGlobeLoader, 'WireGlobe', true);
export const DepthStack = makeComponent(DepthStackLoader, 'DepthStack', true);
export const Gyro = makeComponent(GyroLoader, 'Gyro', true);
export const Press = makeComponent(PressLoader, 'Press', true);
export const IconSwap = makeComponent(IconSwapLoader, 'IconSwap', true);
export const Pop = makeComponent(PopLoader, 'Pop', true);
export const Wiggle = makeComponent(WiggleLoader, 'Wiggle', true);
export const Flash = makeComponent(FlashLoader, 'Flash', true);
export const SuccessCheck = makeComponent(SuccessCheckLoader, 'SuccessCheck', true);
export const Confetti = makeComponent(ConfettiLoader, 'Confetti', true);
export const ReadMore = makeComponent(ReadMoreLoader, 'ReadMore', true);
export const HoverActions = makeComponent(HoverActionsLoader, 'HoverActions', true);
export const DragHandle = makeComponent(DragHandleLoader, 'DragHandle', true);
export const Waveform = makeComponent(WaveformLoader, 'Waveform', true);
export const VideoScrubber = makeComponent(VideoScrubberLoader, 'VideoScrubber', true);
export const Masonry = makeComponent(MasonryLoader, 'Masonry', true);
export const PasswordStrength = makeComponent(PasswordStrengthLoader, 'PasswordStrength', true);
export const RangeSlider = makeComponent(RangeSliderLoader, 'RangeSlider', true);
export const ColorPicker = makeComponent(ColorPickerLoader, 'ColorPicker', true);
export const SignaturePad = makeComponent(SignaturePadLoader, 'SignaturePad', true);
