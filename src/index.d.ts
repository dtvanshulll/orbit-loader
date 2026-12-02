// TraceLoop — ambient type hints (hand-written; the library is plain JS).
// Every style shares the same controller shape; style-specific members
// are noted in docs/STYLES.md.

export interface LoaderOptions {
  d?: string | { shape: string; args?: unknown[]; viewBox?: string };
  viewBox?: string;
  durationMs?: number;
  direction?: 'forward' | 'reverse';
  segmentFraction?: number;
  offset?: number;
  color?: string | null;
  strokeWidth?: number | null;
  guideOpacity?: number;
  guideD?: string;
  steps?: number;
  headRadius?: number;
  variant?: string;
  items?: string[];
  trigger?: string;
  placement?: 'auto' | 'top' | 'bottom';
  axis?: 'x' | 'y';
  exitMs?: number;
  distance?: number;
  delayMs?: number;
  triggers?: Array<{ sel: string; to: number }>;
  label?: string;
  value?: string;
  step?: number;
  closedHeight?: number;
  thickness?: number;
  enter?: string;
  size?: number;
  breathe?: number;
  breatheMs?: number;
  autoStart?: boolean;
  activeClass?: string;
  [key: string]: unknown;
}

export interface LoaderController {
  el: HTMLElement;
  svg: SVGSVGElement;
  start(): void;
  stop(): void;
  destroy(): void;
  isRunning(): boolean;
  [key: string]: unknown;
}

export interface LikeController extends LoaderController {
  heart: SVGSVGElement;
  toggle(): void;
  like(): void;
  unlike(): void;
  isLiked(): boolean;
  count(): number;
}
export interface FlipController extends LoaderController {
  play(): void;
  reset(): void;
}
export interface CompareController extends LoaderController {
  handle: HTMLElement;
  set(v: number): void;
  value(): number;
  play(): void;
}

export interface ShapeResult {
  d: string;
  viewBox?: string;
  width?: number;
  height?: number;
  fontSize?: number;
  fontWeight?: number;
}

export const OrbitLoader: {
  wrap(container: HTMLElement | string, options: LoaderOptions): LoaderController;
  create(pathEl: SVGPathElement, options: LoaderOptions): LoaderController;
};
export const DotLoader: {
  wrap(container: HTMLElement | string, options: LoaderOptions): LoaderController;
  create(pathEl: SVGPathElement, options: LoaderOptions): LoaderController;
};
export const RippleLoader: {
  create(container: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const TypingLoader: {
  create(container: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const MarqueeLoader: {
  create(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    pause(): void; resume(): void;
  };
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    pause(): void; resume(): void;
  };
};
export const SkeletonLoader: {
  create(container: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const HandshakeLoader: {
  wrap(container: HTMLElement | string, options: LoaderOptions): LoaderController;
  create(pathEl: SVGPathElement, options: LoaderOptions): LoaderController;
};
export const TabLoader: {
  create(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    play(from: number, to: number): Animation | null;
    set(fraction: number): void;
  };
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    play(from: number, to: number): Animation | null;
    set(fraction: number): void;
  };
};
export const PageLoader: {
  create(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    done(): void;
  };
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    done(): void;
  };
};
export const ButtonLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    begin(): void;
    success(): void;
    fail(): void;
    reset(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    begin(): void;
    success(): void;
    fail(): void;
    reset(): void;
  };
};
export const ToastLoader: {
  create(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    begin(ms?: number): void;
    dismiss(): void;
  };
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    begin(ms?: number): void;
    dismiss(): void;
  };
};
export const SwapLoader: {
  create(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    swapTo(i: number): void;
    next(): void;
    index(): number;
  };
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    swapTo(i: number): void;
    next(): void;
    index(): number;
  };
};
export const ProgressLoader: {
  create(target: HTMLElement | string | SVGPathElement, options?: LoaderOptions): LoaderController & {
    setProgress(p: number): void;
    done(): void;
  };
  wrap(target: HTMLElement | string | SVGPathElement, options?: LoaderOptions): LoaderController & {
    setProgress(p: number): void;
    done(): void;
  };
};

export const SearchLoader: {
  create(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
  };
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
  };
};
export const ModalLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void;
  };
};
export const AccordionLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
  };
};

export const DrawerLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
  };
};

export const StepperLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    setStep(n: number): void; next(): void; previous(): void;
    setError(idx?: number): void; clearError(idx?: number): void;
    readonly step: number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    setStep(n: number): void; next(): void; previous(): void;
    setError(idx?: number): void; clearError(idx?: number): void;
    readonly step: number;
  };
};

export const TooltipLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    show(): void; hide(): void; toggle(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    show(): void; hide(): void; toggle(): void;
  };
};

export const TimelineLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    reveal(n: number): void; revealAll(): void; reset(): void;
    readonly revealed: number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    reveal(n: number): void; revealAll(): void; reset(): void;
    readonly revealed: number;
  };
};

export const CommandLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
    query(q: string): void; choose(i?: number): void; highlight(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
    query(q: string): void; choose(i?: number): void; highlight(): number;
  };
};

export const SwitchLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    on(): void; off(): void; toggle(): void; onOff(v: boolean): void; isOn(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    on(): void; off(): void; toggle(): void; onOff(v: boolean): void; isOn(): boolean;
  };
};

export const CheckboxLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    check(): void; uncheck(): void; toggle(): void; setChecked(v: boolean): void; isChecked(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    check(): void; uncheck(): void; toggle(): void; setChecked(v: boolean): void; isChecked(): boolean;
  };
};

export const RadioLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    select(i: number): void; value(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    select(i: number): void; value(): number;
  };
};

export const SliderLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    set(v: number): void; value(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    set(v: number): void; value(): number;
  };
};

export const AvatarLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    discs: HTMLElement[]; setPresence(s: string): void; presence(): string | null;
    spread(on: boolean): void; play(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    discs: HTMLElement[]; setPresence(s: string): void; presence(): string | null;
    spread(on: boolean): void; play(): void;
  };
};
export const PaginationLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    go(i: number): void; next(): void; prev(): void; index(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    go(i: number): void; next(): void; prev(): void; index(): number;
  };
};
export const RatingLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    set(v: number): void; value(): number; readOnly(): boolean; setReadOnly(on: boolean): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    set(v: number): void; value(): number; readOnly(): boolean; setReadOnly(on: boolean): void;
  };
};
export const KbdLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    press(): void; stop(): void; setKeys(keys: string | string[]): void;
    describe(): string | null; combo(): string;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    press(): void; stop(): void; setKeys(keys: string | string[]): void;
    describe(): string | null; combo(): string;
  };
};
export const ContextMenuLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    menu: HTMLElement; open(x: number, y: number): void; close(): void;
    openAtCenter(): void; isOpen(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    menu: HTMLElement; open(x: number, y: number): void; close(): void;
    openAtCenter(): void; isOpen(): boolean;
  };
};
export const SplitLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    divider: HTMLElement; panes: HTMLElement[]; setSize(pct: number): void; size(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    divider: HTMLElement; panes: HTMLElement[]; setSize(pct: number): void; size(): number;
  };
};
export const ChatLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    bubble: HTMLElement; avatar: HTMLElement; replay(): void;
    setText(t: string): void; setTime(t: string): void; text(): string;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    bubble: HTMLElement; avatar: HTMLElement; replay(): void;
    setText(t: string): void; setTime(t: string): void; text(): string;
  };
};
export const ThreadLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    target: HTMLElement; append(html: string | HTMLElement): HTMLElement;
    stick(): void; stop(): void; atBottom(): boolean; isSticky(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    target: HTMLElement; append(html: string | HTMLElement): HTMLElement;
    stick(): void; stop(): void; atBottom(): boolean; isSticky(): boolean;
  };
};
export const SegmentLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; select(v: number | number[]): void; toggle(i: number): void;
    value(): number | number[]; label(): string | string[]; next(): void; prev(): void; refresh(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; select(v: number | number[]): void; toggle(i: number): void;
    value(): number | number[]; label(): string | string[]; next(): void; prev(): void; refresh(): void;
  };
};
export const RevealLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items: HTMLElement[]; reveal(): void; reset(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items: HTMLElement[]; reveal(): void; reset(): void;
  };
};
export const MagneticLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    pull(x: number, y: number): void; release(): void; isPulled(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    pull(x: number, y: number): void; release(): void; isPulled(): boolean;
  };
};
export const DockLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items: HTMLElement[]; reset(): void; isActive(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items: HTMLElement[]; reset(): void; isActive(): boolean;
  };
};
export const BeamsLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    svg: SVGElement; refresh(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    svg: SVGElement; refresh(): void;
  };
};
export const ScrollProgressLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    fill: HTMLElement; update(): void; value(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    fill: HTMLElement; update(): void; value(): number;
  };
};
export const TextRotateLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    next(): void; index(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    next(): void; index(): number;
  };
};
export const ComboboxLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    input: HTMLInputElement; list: HTMLElement; open(): void; close(): void;
    value(): string; setValue(v: string): void; setOptions(o: unknown[]): void;
    focus(): void; isOpen(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    input: HTMLInputElement; list: HTMLElement; open(): void; close(): void;
    value(): string; setValue(v: string): void; setOptions(o: unknown[]): void;
    focus(): void; isOpen(): boolean;
  };
};
export const CarouselLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    slides: HTMLElement[]; go(i: number): void; next(): void; prev(): void;
    index(): number; refresh(): void; start(): void; stop(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    slides: HTMLElement[]; go(i: number): void; next(): void; prev(): void;
    index(): number; refresh(): void; start(): void; stop(): void;
  };
};
export const TiltLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    tilt(rx: number, ry: number): void; flatten(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    tilt(rx: number, ry: number): void; flatten(): void;
  };
};
export const OtpLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    boxes: HTMLElement[]; verify(): void; reset(): void; setValue(v: string): void;
    value(): string; state(): string;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    boxes: HTMLElement[]; verify(): void; reset(): void; setValue(v: string): void;
    value(): string; state(): string;
  };
};
export const ShimmerLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    start(): void; stop(): void; pause(): void; sweep(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    start(): void; stop(): void; pause(): void; sweep(): void;
  };
};
export const FlipLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): FlipController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): FlipController;
};
export const LikeLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LikeController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LikeController;
};
export const CompareLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    set(v: number): void; value(): number; play(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    set(v: number): void; value(): number; play(): void;
  };
};
export const HighlightLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    sweep(): void; clear(): void; toggle(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    sweep(): void; clear(): void; toggle(): void;
  };
};

export const ZoomLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
  };
};

export const SpeedDialLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void;
  };
};

export const BannerLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    show(): void; dismiss(): void; toggle(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    show(): void; dismiss(): void; toggle(): void;
  };
};

export const DropdownLoader: {
  create(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void; select(i: number): void; value(): number;
  };
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; toggle(): void; select(i: number): void; value(): number;
  };
};
export const InputLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    focus(): void; blur(): void; success(): void; error(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    focus(): void; blur(): void; success(): void; error(): void;
  };
};

export interface SequenceStep {
  at?: number;
  after?: number;
  do(): void;
}

export const FloatingPanelLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const EditableLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const KnobLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const MentionLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const SplitButtonLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const PickListLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const CascadeLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const LightboxLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const DataScrollerLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const TerminalLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const DatePickerLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const TextareaLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const RichTextLoader: {
  create(el: HTMLElement | string, options?: {
    label?: string | null;
    html?: string;
    placeholder?: string;
    minRows?: number;
    maxRows?: number;
    maxWords?: number;
    onInput?: (html: string) => void;
  }): {
    el: HTMLElement;
    field: HTMLElement;
    getHTML(): string;
    getText(): string;
    wordCount(): number;
    setHTML(html: string): boolean;
    focus(): void;
    destroy(): void;
  };
  wrap(el: HTMLElement | string, options?: {
    label?: string | null;
    html?: string;
    placeholder?: string;
    minRows?: number;
    maxRows?: number;
    maxWords?: number;
    onInput?: (html: string) => void;
  }): {
    el: HTMLElement;
    field: HTMLElement;
    getHTML(): string;
    getText(): string;
    wordCount(): number;
    setHTML(html: string): boolean;
    focus(): void;
    destroy(): void;
  };
};
export const CubeFieldLoader: {
  create(el: HTMLElement | string, options?: {
    cols?: number; rows?: number; size?: number; gap?: number;
    wave?: number; speed?: number; depth?: number; pointer?: boolean;
    fill?: 'panel' | 'background'; tone?: number;
  }): {
    el: HTMLElement; reduced: boolean; isRunning(): boolean;
    setWave(v: number): void; setSpeed(v: number): void; setDepth(v: number): void;
    pause(): void; resume(): void; start(): void; stop(): void; step(ms: number): void;
    destroy(): void;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const WireGlobeLoader: {
  create(el: HTMLElement | string, options?: {
    rings?: number; meridians?: number; nodes?: boolean; speed?: number;
    zoom?: number; pointer?: boolean; tone?: number;
  }): {
    el: HTMLElement; reduced: boolean; isRunning(): boolean;
    setSpeed(v: number): void;
    pause(): void; resume(): void; start(): void; stop(): void; step(ms: number): void;
    destroy(): void;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const PressLoader: {
  create(el: HTMLElement | string, options?: {
    scale?: number; pressMs?: number; settleMs?: number; bind?: boolean;
  }): {
    el: HTMLElement;
    press(): void; release(): void; stop(): void;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const IconSwapLoader: {
  create(el: HTMLElement | string, options?: {
    alt: string | HTMLElement; durationMs?: number; blurPx?: number;
  }): {
    el: HTMLElement;
    toggle(): void; set(showAlt: boolean): void; isAlt(): boolean;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const PopLoader: {
  create(el: HTMLElement | string, options?: {
    scale?: number; durationMs?: number; restMs?: number;
  }): {
    el: HTMLElement;
    play(): void; stop(): void;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const WiggleLoader: {
  create(el: HTMLElement | string, options?: {
    variant?: string; durationMs?: number; decay?: number; cycles?: number; restMs?: number; autoStart?: boolean;
  }): {
    el: HTMLElement;
    start(): void; stop(): void;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const FlashLoader: {
  create(el: HTMLElement | string, options?: {
    intensity?: number; durationMs?: number; restMs?: number;
  }): {
    el: HTMLElement;
    play(): void; stop(): void;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const GyroLoader: {
  create(el: HTMLElement | string, options?: {
    rings?: number; speed?: number; dots?: boolean; zoom?: number; tone?: number;
  }): {
    el: HTMLElement; reduced: boolean; isRunning(): boolean;
    setSpeed(v: number): void;
    pause(): void; resume(): void; start(): void; stop(): void; step(ms: number): void;
    destroy(): void;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const DepthStackLoader: {
  create(el: HTMLElement | string, options?: {
    layers?: number; spread?: number; drift?: number; pointer?: number; tone?: number;
  }): {
    el: HTMLElement; reduced: boolean; isRunning(): boolean;
    setSpread(v: number): void; setPointer(v: number): void;
    pause(): void; resume(): void; step(ms: number): void;
    destroy(): void;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const Solid3DLoader: {
  create(el: HTMLElement | string, options?: {
    shape?: 'icosahedron' | 'sphere' | 'torus' | 'box';
    detail?: number;
    material?: 'matte' | 'metal' | 'glass' | 'wire';
    speed?: number;
    light?: number;
    zoom?: number;
    scroll?: number;
    pointer?: boolean;
    tone?: number | null;
  }): {
    el: HTMLElement;
    canvas: HTMLCanvasElement;
    unsupported: boolean;
    start(): void;
    stop(): void;
    pause(): void;
    resume(): void;
    /** One frame at `ms` — the deterministic path for tests and captures. */
    step(ms: number): void;
    isRunning(): boolean;
    reduced: boolean;
    setShape(next: 'icosahedron' | 'sphere' | 'torus' | 'box'): void;
    setMaterial(next: 'matte' | 'metal' | 'glass' | 'wire'): void;
    setSpeed(v: number): void;
    setLight(v: number): void;
    setZoom(v: number): void;
    reset(): void;
    destroy(): void;
  };
  wrap(el: HTMLElement | string, options?: {
    shape?: 'icosahedron' | 'sphere' | 'torus' | 'box';
    detail?: number;
    material?: 'matte' | 'metal' | 'glass' | 'wire';
    speed?: number;
    light?: number;
    zoom?: number;
    scroll?: number;
    pointer?: boolean;
    tone?: number | null;
  }): {
    el: HTMLElement;
    canvas: HTMLCanvasElement;
    unsupported: boolean;
    start(): void;
    stop(): void;
    pause(): void;
    resume(): void;
    step(ms: number): void;
    isRunning(): boolean;
    reduced: boolean;
    setShape(next: 'icosahedron' | 'sphere' | 'torus' | 'box'): void;
    setMaterial(next: 'matte' | 'metal' | 'glass' | 'wire'): void;
    setSpeed(v: number): void;
    setLight(v: number): void;
    setZoom(v: number): void;
    reset(): void;
    destroy(): void;
  };
};
export const TableLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const TimePickerLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const SequenceLoader: {
  create(steps: SequenceStep[], options?: {
    loop?: boolean;
    loopRestMs?: number;
    onDone?: () => void;
    onError?: (err: unknown, stepIndex: number) => void;
    autoPlay?: boolean;
  }): {
    play(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
    duration(): number;
    firedSteps(): number[];
  };
  wrap(steps: SequenceStep[], options?: {
    loop?: boolean;
    loopRestMs?: number;
    onDone?: () => void;
    onError?: (err: unknown, stepIndex: number) => void;
    autoPlay?: boolean;
  }): {
    play(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
    duration(): number;
    firedSteps(): number[];
  };
};

export const PulseLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const ChaseLoader: {
  create(pathEl: SVGPathElement, options?: LoaderOptions): LoaderController;
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController;
};

export const shapes: {
  circle(size: number): string;
  roundedSquare(size: number, radius: number): string;
  roundRect(width: number, height: number, radius: number): string;
  polygon(sides: number, size: number, radius?: number): string;
  underline(width: number, height: number): string;
  infinity(width: number, height?: number): string;
  letter(ch: string, size?: number): string;
  letterOutline(ch: string, size?: number): string;
  text(str: string, opts?: Record<string, unknown>): ShapeResult;
  textBoxForElement(el: HTMLElement, opts?: Record<string, unknown>): ShapeResult;
  [key: string]: (...args: never[]) => unknown;
};

// React adapter (traceloop/react)
export interface ComponentProps extends LoaderOptions {
  width?: number | string;
  height?: number | string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
export declare const Orbit: React.FC<ComponentProps>;
export declare const Dot: React.FC<ComponentProps>;
export declare const Ripple: React.FC<ComponentProps>;
export declare const Pulse: React.FC<ComponentProps>;
export declare const Chase: React.FC<ComponentProps>;
export declare const Typing: React.FC<ComponentProps>;
export declare const Handshake: React.FC<ComponentProps>;
export declare const Tab: React.FC<ComponentProps>;
export declare const Page: React.FC<ComponentProps>;
export declare const Button: React.FC<ComponentProps>;
export declare const Toast: React.FC<ComponentProps>;
export declare const Swap: React.FC<ComponentProps>;
export declare const Route: React.FC<ComponentProps>;
export declare const PathWipe: React.FC<ComponentProps>;
export declare const CountUp: React.FC<ComponentProps>;
export declare const Shake: React.FC<ComponentProps>;
export declare const Shuffle: React.FC<ComponentProps>;
export declare const Progress: React.FC<ComponentProps>;
export declare const Search: React.FC<ComponentProps>;
export declare const Modal: React.FC<ComponentProps>;
export declare const Accordion: React.FC<ComponentProps>;
export declare const Stepper: React.FC<ComponentProps>;
export declare const Tooltip: React.FC<ComponentProps>;
export declare const Timeline: React.FC<ComponentProps>;
export declare const Command: React.FC<ComponentProps>;
export declare const Switch: React.FC<ComponentProps>;
export declare const Highlight: React.FC<ComponentProps>;
export declare const Zoom: React.FC<ComponentProps>;
export declare const SpeedDial: React.FC<ComponentProps>;
export declare const Banner: React.FC<ComponentProps>;
export declare const Drawer: React.FC<ComponentProps>;
export declare const Dropdown: React.FC<ComponentProps>;
export declare const Input: React.FC<ComponentProps>;

export interface TabsProps {
  items: string[];
  initial?: number;
  onChange?: (index: number) => void;
  color?: string;
  segFraction?: number;
  durationMs?: number;
  className?: string;
  children?: React.ReactNode;
}
export declare function Tabs(props: TabsProps): React.ReactElement;

export interface CountUpOptions {
  from?: number;
  value?: number;
  durationMs?: number;
  easing?: 'linear' | 'easeOutCubic' | 'easeOutExpo' | 'easeOutBack';
  decimals?: number;
  separator?: string | null;
  prefix?: string;
  suffix?: string;
  restMs?: number;
  autoStart?: boolean;
}
export const CountUpLoader: {
  create(el: HTMLElement | string, options?: CountUpOptions): {
    el: HTMLElement;
    start(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: CountUpOptions): {
    el: HTMLElement;
    start(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
  };
};
export interface ShakeOptions {
  variant?: 'little' | 'default' | 'hard';
  durationMs?: number;
  decay?: number;
  restMs?: number;
  autoStart?: boolean;
}
export const ShakeLoader: {
  create(el: HTMLElement | string, options?: ShakeOptions): {
    el: HTMLElement;
    start(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: ShakeOptions): {
    el: HTMLElement;
    start(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
  };
};

export interface ShuffleOptions {
  intervalMs?: number;
  durationMs?: number;
  moveFrom?: 'last' | 'first' | number;
  easing?: string;
  autoStart?: boolean;
}
export const TypewriterLoader: {
  create(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    type(): void; finish(): void; clear(): void;
  };
  wrap(container: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    type(): void; finish(): void; clear(): void;
  };
};
export const ShuffleLoader: {
  create(container: HTMLElement | string, options?: ShuffleOptions): {
    container: HTMLElement;
    shuffle(): void;
    start(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
  };
  wrap(container: HTMLElement | string, options?: ShuffleOptions): {
    container: HTMLElement;
    shuffle(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
  };
};

export interface RouteOptions {
  variant?: 'fade' | 'slide' | 'wipe';
  direction?: 'left' | 'right' | 'up' | 'down';
  exitMs?: number;
  durationMs?: number;
  distance?: number;
  wipeColor?: string | null;
  items?: string[];
  restMs?: number;
  onDone?: (page?: HTMLElement) => void;
  autoStart?: boolean;
}
export interface RouteCallOptions {
  direction?: 'left' | 'right' | 'up' | 'down';
  variant?: 'fade' | 'slide' | 'wipe';
  onDone?: (page?: HTMLElement) => void;
}
export const RouteLoader: {
  create(container: HTMLElement | string, options?: RouteOptions): {
    el: HTMLElement;
    to(content: string | HTMLElement | number, opts?: RouteCallOptions): void;
    next(): void;
    start(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
    index(): number;
  };
  wrap(container: HTMLElement | string, options?: RouteOptions): {
    el: HTMLElement;
    to(content: string | HTMLElement | number, opts?: RouteCallOptions): void;
    next(): void;
    start(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
    index(): number;
  };
};

export interface PathWipeOptions {
  shape?: 'diagonal' | 'wave' | 'zigzag' | 'arc' | 'custom';
  d?: string | null;
  direction?: 'left' | 'right' | 'up' | 'down';
  durationMs?: number;
  amplitude?: number;
  detail?: number;
  edgeColor?: string | null;
  restMs?: number;
  onDone?: (mode?: 'reveal' | 'conceal') => void;
  autoStart?: boolean;
}
export interface PathWipeCallOptions {
  direction?: 'left' | 'right' | 'up' | 'down';
  durationMs?: number;
  onDone?: (mode?: 'reveal' | 'conceal') => void;
}
export const PathWipeLoader: {
  create(container: HTMLElement | string, options?: PathWipeOptions): {
    el: HTMLElement;
    reveal(opts?: PathWipeCallOptions): void;
    conceal(opts?: PathWipeCallOptions): void;
    show(): void;
    hide(): void;
    start(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
  };
  wrap(container: HTMLElement | string, options?: PathWipeOptions): {
    el: HTMLElement;
    reveal(opts?: PathWipeCallOptions): void;
    conceal(opts?: PathWipeCallOptions): void;
    show(): void;
    hide(): void;
    start(): void;
    stop(): void;
    destroy(): void;
    isRunning(): boolean;
  };
};
export const StatusDotLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    dot: HTMLElement; state(): string; set(state: "online" | "busy" | "away" | "offline"): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    dot: HTMLElement; state(): string; set(state: "online" | "busy" | "away" | "offline"): void;
  };
};
export const AlertLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    play(): void; setText(next: string): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    play(): void; setText(next: string): void;
  };
};
export const LiftLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    lift(): void; settle(): void; isLifted(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    lift(): void; settle(): void; isLifted(): boolean;
  };
};
export const LinkUnderlineLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { isActive(): boolean };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { isActive(): boolean };
};
export const TickerLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    bars: HTMLElement[]; start(): void; stop(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    bars: HTMLElement[]; start(): void; stop(): void;
  };
};
export const SparklineLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    svg: SVGSVGElement; play(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    svg: SVGSVGElement; play(): void;
  };
};
export const MeterLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    fill: HTMLElement; value(): number; set(next: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    fill: HTMLElement; value(): number; set(next: number): void;
  };
};
export const ProgressRingLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    arc: SVGCircleElement; value(): number; set(next: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    arc: SVGCircleElement; value(): number; set(next: number): void;
  };
};
export const NotificationBadgeLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    badge: HTMLElement; value(): number; set(next: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    badge: HTMLElement; value(): number; set(next: number): void;
  };
};
export const CountdownLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    start(): void; stop(): void; remaining(): number; set(seconds: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    start(): void; stop(): void; remaining(): number; set(seconds: number): void;
  };
};
export const QuoteFadeLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    next(): void; start(): void; stop(): void; index(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    next(): void; start(): void; stop(): void; index(): number;
  };
};
export const ChipLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    label(): string; setLabel(next: string): void; setTone(tone: string): void; remove(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    label(): string; setLabel(next: string): void; setTone(tone: string): void; remove(): void;
  };
};
export const ToggletipLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    bubble: HTMLElement; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    bubble: HTMLElement; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
};
export const ThemeSwitchLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; value(): string; set(mode: "light" | "dark" | "system"): void; refresh(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; value(): string; set(mode: "light" | "dark" | "system"): void; refresh(): void;
  };
};
export const CopyButtonLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    copy(): void; text(): string; setText(next: string): void; copied(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    copy(): void; text(): string; setText(next: string): void; copied(): boolean;
  };
};
export const BookmarkLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    svg: SVGSVGElement; toggle(): void; set(saved: boolean): void; value(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    svg: SVGSVGElement; toggle(): void; set(saved: boolean): void; value(): boolean;
  };
};
export const IconButtonLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { press(): void };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { press(): void };
};
export const StepperInputLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; value(): number; set(next: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; value(): number; set(next: number): void;
  };
};
export const TagInputLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; add(tag: string): boolean; remove(index: number): void;
    tags(): string[]; set(tags: string[]): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; add(tag: string): boolean; remove(index: number): void;
    tags(): string[]; set(tags: string[]): void;
  };
};
export const VotingLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    vote(dir: 1 | -1): void; value(): number; state(): number; set(score: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    vote(dir: 1 | -1): void; value(): number; state(): number; set(score: number): void;
  };
};
export const SubscribeLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; submit(address?: string): void; isDone(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    field: HTMLInputElement; submit(address?: string): void; isDone(): boolean;
  };
};
export const FabLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    trigger: HTMLElement; items: HTMLElement[]; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    trigger: HTMLElement; items: HTMLElement[]; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
};
export const CharCounterLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    count(): number; update(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    count(): number; update(): void;
  };
};
export const TabBarLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; value(): number; label(): string; select(i: number): void; refresh(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; value(): number; label(): string; select(i: number): void; refresh(): void;
  };
};
export const MenuBarLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; open(i: number): void; close(): void; isOpen(): boolean; openIndex(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; open(i: number): void; close(): void; isOpen(): boolean; openIndex(): number;
  };
};
export const ActionListLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    rows: HTMLElement[]; toggle(i: number, additive?: boolean): void;
    selected(): number[]; clear(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    rows: HTMLElement[]; toggle(i: number, additive?: boolean): void;
    selected(): number[]; clear(): void;
  };
};
export const ActionBarLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    show(n: number): void; hide(): void; isVisible(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    show(n: number): void; hide(): void; isVisible(): boolean;
  };
};
export const ScrollTopLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    goUp(): void; visible(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    goUp(): void; visible(): boolean;
  };
};
export const CoachmarkLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    show(i?: number): void; next(): void; back(): void; finish(): void;
    index(): number; isOpen(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    show(i?: number): void; next(): void; back(): void; finish(): void;
    index(): number; isOpen(): boolean;
  };
};
export const BreadcrumbLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items(): string[]; set(items: string[]): void; play(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items(): string[]; set(items: string[]): void; play(): void;
  };
};
export const SortHeaderLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    direction(): "none" | "asc" | "desc"; set(d: "none" | "asc" | "desc"): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    direction(): "none" | "asc" | "desc"; set(d: "none" | "asc" | "desc"): void;
  };
};
export const SortableLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    rows: HTMLElement[]; order(): string[]; move(from: number, to: number): void; isDragging(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    rows: HTMLElement[]; order(): string[]; move(from: number, to: number): void; isDragging(): boolean;
  };
};
export const SwipeLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; offset(): number; isOpen(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    open(): void; close(): void; offset(): number; isOpen(): boolean;
  };
};
export const TreeViewLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items: HTMLElement[]; expandAll(): void; collapseAll(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items: HTMLElement[]; expandAll(): void; collapseAll(): void;
  };
};
export const ToastStackLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    push(toast: { text: string; tone?: "success" | "error" | "info"; sticky?: boolean }): string;
    dismiss(id: string): void; clear(): void; count(): number; ids(): string[];
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    push(toast: { text: string; tone?: "success" | "error" | "info"; sticky?: boolean }): string;
    dismiss(id: string): void; clear(): void; count(): number; ids(): string[];
  };
};
export const DropzoneLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    input: HTMLInputElement; isOver(): boolean; reset(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    input: HTMLInputElement; isOver(): boolean; reset(): void;
  };
};
export const AttachmentLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    progress(next?: number): number; name(): string;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    progress(next?: number): number; name(): string;
  };
};
export const PopoverLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    panel: HTMLElement; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    panel: HTMLElement; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
};
export const CreditCardLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    flip(): void; set(flipped: boolean): void; flipped(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    flip(): void; set(flipped: boolean): void; flipped(): boolean;
  };
};
export const CookieBarLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    show(): void; hide(): void; isVisible(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    show(): void; hide(): void; isVisible(): boolean;
  };
};
export const ShareBarLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    trigger: HTMLElement; items: HTMLElement[]; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    trigger: HTMLElement; items: HTMLElement[]; open(): void; close(): void; toggle(): void; isOpen(): boolean;
  };
};
export const BlurUpLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    img: HTMLImageElement; setSrc(src: string, alt?: string): void; loaded(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    img: HTMLImageElement; setSrc(src: string, alt?: string): void; loaded(): boolean;
  };
};
export const RippleButtonLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    ripple(x: number, y: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    ripple(x: number, y: number): void;
  };
};
export const TextMaskLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    play(): void; reset(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    play(): void; reset(): void;
  };
};
export const MaskInputLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    input: HTMLInputElement; value(): string; formatted(): string; set(raw: string): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    input: HTMLInputElement; value(): string; formatted(): string; set(raw: string): void;
  };
};
export const SwatchLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; select(i: number): void; value(): string; index(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    buttons: HTMLElement[]; select(i: number): void; value(): string; index(): number;
  };
};
export const ProgressPillsLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    pills: HTMLElement[]; set(done: number): void; done(): number; total(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    pills: HTMLElement[]; set(done: number): void; done(): number; total(): number;
  };
};
export const ScrollShadowLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { refresh(): void };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { refresh(): void };
};
export const StickyHeaderLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    refresh(): void; compact(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    refresh(): void; compact(): boolean;
  };
};
export const EmptyStateLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { play(): void };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { play(): void };
};
export const LiquidHoverLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    blob: HTMLElement; isTracking(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    blob: HTMLElement; isTracking(): boolean;
  };
};
export const GlowFollowLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { lit(): boolean };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { lit(): boolean };
};
export const CursorTrailLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    nodes: HTMLElement[]; start(): void; stop(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    nodes: HTMLElement[]; start(): void; stop(): void;
  };
};
export const ElasticStackLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    panels: HTMLElement[]; set(i: number): void; value(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    panels: HTMLElement[]; set(i: number): void; value(): number;
  };
};
export const CellGlideLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    cells: HTMLElement[]; set(i: number): void; refresh(): void; value(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    cells: HTMLElement[]; set(i: number): void; refresh(): void; value(): number;
  };
};
export const FlipMoveLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    takeSnapshot(): void; play(): void; mutate(fn: () => void): void; observe(on?: boolean): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    takeSnapshot(): void; play(): void; mutate(fn: () => void): void; observe(on?: boolean): void;
  };
};
export const CharFlipLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    glyphs: HTMLElement[]; play(): void; stop(): void; setText(next: string): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    glyphs: HTMLElement[]; play(): void; stop(): void; setText(next: string): void;
  };
};
export const WordMorphLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    next(): void; start(): void; stop(): void; index(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    next(): void; start(): void; stop(): void; index(): number;
  };
};
export const LetterStaggerLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    units: HTMLElement[]; play(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    units: HTMLElement[]; play(): void;
  };
};
export const CoverflowLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items: HTMLElement[]; set(i: number): void; next(): void; prev(): void;
    value(): number; refresh(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items: HTMLElement[]; set(i: number): void; next(): void; prev(): void;
    value(): number; refresh(): void;
  };
};
export const KineticTextLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    letters: HTMLElement[]; start(): void; stop(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    letters: HTMLElement[]; start(): void; stop(): void;
  };
};
export const PixelDissolveLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    cells: HTMLElement[]; reveal(): void; revealAt(x: number, y: number): void;
    reset(): void; revealed(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    cells: HTMLElement[]; reveal(): void; revealAt(x: number, y: number): void;
    reset(): void; revealed(): boolean;
  };
};
export const CursorCardLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    card: HTMLElement; show(): void; hide(): void; isVisible(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    card: HTMLElement; show(): void; hide(): void; isVisible(): boolean;
  };
};
export const HoverPreviewLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    rows: HTMLElement[]; panel: HTMLElement; img: HTMLImageElement;
    set(i: number): void; value(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    rows: HTMLElement[]; panel: HTMLElement; img: HTMLImageElement;
    set(i: number): void; value(): number;
  };
};
export const SharedTooltipLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    avatars: HTMLElement[]; tip: HTMLElement; show(i: number): void; hide(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    avatars: HTMLElement[]; tip: HTMLElement; show(i: number): void; hide(): void;
  };
};
export const DeckFanLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    trigger: HTMLElement; cards: HTMLElement[]; open(): void; close(): void;
    toggle(): void; isOpen(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    trigger: HTMLElement; cards: HTMLElement[]; open(): void; close(): void;
    toggle(): void; isOpen(): boolean;
  };
};
export const AuroraLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    blobs: HTMLElement[]; isStill(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    blobs: HTMLElement[]; isStill(): boolean;
  };
};
export const RaysLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const LightLinesLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { lines: HTMLElement[] };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { lines: HTMLElement[] };
};
export const WaveGridLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { wave: HTMLElement };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { wave: HTMLElement };
};
export const GridPlaneLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { plane: HTMLElement };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { plane: HTMLElement };
};
export const GooeyMorphLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    input: HTMLInputElement; button: HTMLElement; open(): void; close(): void;
    isOpen(): boolean; query(): string;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    input: HTMLInputElement; button: HTMLElement; open(): void; close(): void;
    isOpen(): boolean; query(): string;
  };
};
export const CornerBracketsLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { corners: HTMLElement[] };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { corners: HTMLElement[] };
};
export const ScattersettleLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items: HTMLElement[]; settle(): void; reset(): void; settled(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    items: HTMLElement[]; settle(): void; reset(): void; settled(): boolean;
  };
};
export const StackCardsLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    cards: HTMLElement[]; measure(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    cards: HTMLElement[]; measure(): void;
  };
};

export const ScrollVelocityLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions & {
    speed?: number; direction?: 'left' | 'right'; reactivity?: number; gap?: number;
    pauseOnHover?: boolean; autoStart?: boolean;
  }): LoaderController & {
    track: HTMLElement; reduced: boolean; velocityFactor(): number; step(ms: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const DitherFieldLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions & {
    cell?: number; pattern?: 'orb' | 'waves' | 'dunes'; speed?: number; contrast?: number;
    ink?: string; ground?: string | null; autoStart?: boolean;
  }): LoaderController & {
    canvas: HTMLCanvasElement; draw(): void; step(ms: number): void;
    reduced: boolean; cellSize(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const TextIlluminateLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions & {
    dim?: number; lit?: number; spread?: number; dir?: 'up' | 'down'; autoStart?: boolean;
  }): LoaderController & {
    words(): HTMLElement[]; reveal(): void; apply(progress: number): void;
    progress(): number; reduced: boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const ParticleFieldLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions & {
    count?: number; speed?: number; fov?: number; tilt?: number; pointer?: number;
    shape?: 'sphere' | 'shell' | 'ring' | 'sheet'; dot?: number;
    near?: string; far?: string; autoStart?: boolean;
  }): LoaderController & {
    canvas: HTMLCanvasElement; step(ms: number): void; reduced: boolean; points(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;
};
export const SuccessCheckLoader: {
  create(el: HTMLElement | string, options?: {
    size?: number; color?: string; label?: string;
    durationMs?: number; restMs?: number;
    onComplete?: () => void; autoStart?: boolean;
  }): {
    el: HTMLElement;
    play(): void; stop(): void;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const ConfettiLoader: {
  create(el: HTMLElement | string, options?: {
    pieces?: number; spread?: number; power?: number; durationMs?: number;
    size?: number; colors?: string[]; restMs?: number;
    onComplete?: () => void; autoStart?: boolean;
  }): {
    el: HTMLElement;
    play(): void; stop(): void;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const ReadMoreLoader: {
  create(el: HTMLElement | string, options?: {
    lines?: number; moreLabel?: string; lessLabel?: string; durationMs?: number;
  }): {
    el: HTMLElement;
    toggle(): void; open(): void; close(): void; isOpen(): boolean;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const HoverActionsLoader: {
  create(el: HTMLElement | string, options?: {
    actions?: Array<{ icon?: string; label?: string }>;
    onSelect?: (index: number, row: HTMLElement, action: { icon?: string; label?: string }) => void;
    durationMs?: number;
  }): {
    el: HTMLElement; rows: HTMLElement[];
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const DragHandleLoader: {
  create(el: HTMLElement | string, options?: {
    axis?: 'both' | 'x' | 'y'; position?: 'left' | 'right'; label?: string;
    step?: number; durationMs?: number; onDrop?: (x: number, y: number) => void;
  }): {
    el: HTMLElement; grip: HTMLButtonElement;
    reset(): void; destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const WaveformLoader: {
  create(el: HTMLElement | string, options?: {
    bars?: number; heights?: number[]; color?: string; played?: string;
    gap?: number; sweepMs?: number; restMs?: number; autoStart?: boolean;
  }): {
    el: HTMLElement;
    play(): void; pause(): void;
    progress(p: number): void; value(): number;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const VideoScrubberLoader: {
  create(el: HTMLElement | string, options?: {
    duration?: number; value?: number; preview?: (p: number) => string;
    onScrub?: (p: number) => void; onInput?: (p: number) => void;
    bubbleMs?: number;
  }): {
    el: HTMLElement;
    value(): number; seek(p: number): void;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const MasonryLoader: {
  create(el: HTMLElement | string, options?: {
    columnWidth?: number; gap?: number; durationMs?: number;
    onReflow?: () => void;
  }): {
    el: HTMLElement; items: HTMLElement[];
    reflow(): void;
    addItem(node: HTMLElement): void; removeItem(node: HTMLElement): void;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const PasswordStrengthLoader: {
  create(el: HTMLElement | string, options?: {
    segments?: number; labels?: string[]; durationMs?: number; restMs?: number;
    onScore?: (score: number, segments: number) => void; autoStart?: boolean;
  }): {
    el: HTMLElement;
    set(password: string): void; score(): number;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const RangeSliderLoader: {
  create(el: HTMLElement | string, options?: {
    min?: number; max?: number; start?: [number, number]; step?: number;
    color?: string; label?: string; sweepMs?: number; restMs?: number;
    onRange?: (lo: number, hi: number) => void; autoStart?: boolean;
  }): {
    el: HTMLElement; thumbs: HTMLElement[];
    setRange(lo: number, hi: number): void; values(): [number, number];
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const ColorPickerLoader: {
  create(el: HTMLElement | string, options?: {
    value?: string; swatches?: string[];
    onChange?: (hex: string) => void; autoStart?: boolean;
  }): {
    el: HTMLElement; trigger: HTMLButtonElement; panel: HTMLElement;
    open(): void; close(): void; toggle(): void; isOpen(): boolean;
    value(): string; setValue(hex: string): void;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
export const SignaturePadLoader: {
  create(el: HTMLElement | string, options?: {
    ink?: string; lineWidth?: number; height?: number; label?: string;
    placeholder?: string; onChange?: (isEmpty: boolean) => void;
  }): {
    el: HTMLElement; canvas: HTMLCanvasElement;
    clear(): void; isEmpty(): boolean; toDataURL(): string;
    destroy(): void; isRunning(): boolean;
  };
  wrap(el: HTMLElement | string, options?: Record<string, unknown>): unknown;
};
