# cards-docs-backlog.py — cards, README rows, types and docs for the 19 backlog styles.
import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

H = "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);"
B = "font-family:var(--pg-font-body,Lora,Georgia,serif);"

def card(name, style, motion, note, tags, box, options, mount=None, extra=""):
    out = "\n  {\n"
    out += '    name: "%s",\n    style: "%s",\n    motion: "%s",\n' % (name, style, motion)
    out += '    note: "%s",\n' % note
    out += "    tags: [%s],\n" % ", ".join("'%s'" % t for t in tags)
    out += "    box: %s,\n" % box
    if extra: out += extra
    out += "    options: %s" % options
    if mount: out += ",\n    mount: \"%s\"" % mount
    out += "\n  },\n"
    return out

CARDS = ""

CARDS += card("Character Flip", "charflip", "showcase",
  "Each letter turns on its own axis in sequence, like a split-flap board — text arriving in space rather than sliding into it",
  ["flip","text","character","3d","stagger","sign"],
  '{ width: 260, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#d97757", styleCss: "display:flex;align-items:center;justify-content:center" }',
  '{ text: "TRACELOOP", durationMs: 420, staggerMs: 45, intervalMs: 3200, axis: "x" }')

CARDS += card("Word Morph", "wordmorph", "showcase",
  "One word blurs out while the next blurs in, in the same slot — the third way to change a word, after sliding and scrambling",
  ["morph","blur","word","rotate","text","cycle"],
  '{ width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;' + H + 'font-size:17px;font-weight:600" }',
  '{ words: ["CREATE", "DESIGN", "DEVELOP"], intervalMs: 2100, durationMs: 520, blur: 8 }')

CARDS += card("Letter Stagger", "letterstagger", "micro",
  "The line assembles letter by letter, each glyph rising with a small overshoot — staggering inside a line, not between elements",
  ["stagger","letters","text","reveal","headline","entrance"],
  '{ width: 260, height: 100, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;' + H + 'font-size:14px;font-weight:600" }',
  '{ text: "Made of parts", staggerMs: 28, durationMs: 460, rise: 12 }')

CARDS += card("Cover Flow", "coverflow", "state",
  "The centre card faces you and its neighbours turn away into the depth — perspective, cylinder or diagonal, all dragged and keyed",
  ["carousel","3d","coverflow","cylinder","perspective","diagonal","carousel"],
  '{ width: 268, height: 140, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5" }',
  '''{
      shape: "perspective",
      value: 2,
      gap: 44,
      depth: 110,
      maxTurn: 46,
      items: [{ label: "One" }, { label: "Two" }, { label: "Three" }, { label: "Four" }, { label: "Five" }]
    }''')

CARDS += card("Kinetic Text", "kinetictext", "functional",
  "A loader made of type: the letters bob out of step with a slight skew, so the wait reads as a rhythm instead of a spinner",
  ["loader","text","kinetic","typography","loop","bob"],
  '{ width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#d97757", styleCss: "display:flex;align-items:center;justify-content:center;' + H + 'font-size:15px;font-weight:600;letter-spacing:.02em" }',
  '{ text: "Loading", durationMs: 900, staggerMs: 90, lift: 6, skew: 8 }')

CARDS += card("Pixel Dissolve", "pixeldissolve", "state",
  "Content behind a field of cells that dissolve in rings from the exact point you press — a reveal with a cause, not a timer",
  ["reveal","pixels","dissolve","tap","grid","rings"],
  '''{ width: 250, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;position:relative",
      html: "<span style='position:relative;z-index:0;''' + H + '''font-size:11.5px;color:#b0aea5'>Tap to reveal</span>" }''',
  '{ cols: 10, rows: 6, cellMs: 520, ringMs: 60 }')

CARDS += card("Cursor Card", "cursorcard", "state",
  "A link that raises a preview card which follows the cursor — the preview is anchored to the pointer, not the sentence, so it never covers what you are reading",
  ["cursor","preview","card","link","hover","follow"],
  '''{ width: 250, height: 116, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='tl-cc2' style='color:#d97757;''' + H + '''font-size:12px;cursor:pointer'>Read the case study</span>" }''',
  '''{ html: "<b style='display:block;margin-bottom:3px;''' + H + '''font-size:10.5px'>Case study</b><span style='color:#b0aea5'>How the catalogue was rebuilt in one pass.</span>",
      offset: 14, delay: 120 }''', mount=".tl-cc2")

CARDS += card("Hover Preview", "hoverpreview", "state",
  "Pointing at a row reveals that row's image in a panel beside the list — one measured panel that swaps, not ten that appear",
  ["hover","preview","list","image","panel","index"],
  '{ width: 260, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:8px" }',
  '''{
      side: "right",
      value: 0,
      items: [{ label: "Motion tokens", image: "" }, { label: "Reduced motion", image: "" }, { label: "Pointer physics", image: "" }]
    }''')

CARDS += card("Shared Tooltip", "sharedtooltip", "state",
  "One tooltip that slides between the avatars as you move across them, measured to whoever is under the pointer",
  ["tooltip","avatars","shared","stack","slide","people"],
  '{ width: 240, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" }',
  '''{
      size: 26,
      items: [{ label: "Priya N.", initials: "PN" }, { label: "Marco T.", initials: "MT" },
              { label: "Dana K.", initials: "DK" }, { label: "Sam O.", initials: "SO" }]
    }''')

CARDS += card("Deck Fan", "deckfan", "state",
  "A trigger that fans a deck of cards out above it and takes them back on the next press — cards, not buttons",
  ["deck","fan","cards","trigger","spread","stack"],
  '{ width: 220, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:flex-end;justify-content:center;padding-bottom:12px" }',
  '''{ spread: 14, durationMs: 320, label: "Open deck",
      cards: [{ label: "A" }, { label: "B" }, { label: "C" }, { label: "D" }] }''')

CARDS += card("Aurora", "aurora", "showcase",
  "Two soft fields of colour drifting behind the content — a scene, not a component: CSS only, no canvas and no per-frame JavaScript",
  ["background","aurora","gradient","scene","drift","hero"],
  '''{ width: 260, height: 128, borderRadius: 8, background: "#1c1b19", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "position:relative;display:flex;align-items:center;justify-content:center",
      html: "<span style='position:relative;z-index:2;''' + H + '''font-size:11.5px;color:#d6d4cb'>Aurora behind a hero</span>" }''',
  '{ colors: ["#d97757", "#6a9bcc"], durationMs: 18000, blur: 40, opacity: 0.55 }')

CARDS += card("Rays", "rays", "showcase",
  "Light rays fanning from a horizon: one repeating conic gradient, slowly turning — the cheapest scene there is",
  ["background","rays","light","scene","conic","rotate"],
  '''{ width: 260, height: 128, borderRadius: 8, background: "#1c1b19", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "position:relative;display:flex;align-items:center;justify-content:center",
      html: "<span style='position:relative;z-index:2;''' + H + '''font-size:11.5px;color:#d6d4cb'>Rays from the top</span>" }''',
  '{ count: 14, durationMs: 24000, hue: 18, origin: "top", opacity: 0.4 }')

CARDS += card("Light Lines", "lightlines", "showcase",
  "Hairlines falling past at uneven speeds and heights, so the field never looks periodic — light, not a pattern",
  ["background","lines","light","scene","fall","hairline"],
  '''{ width: 260, height: 128, borderRadius: 8, background: "#1c1b19", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "position:relative;display:flex;align-items:center;justify-content:center",
      html: "<span style='position:relative;z-index:2;''' + H + '''font-size:11.5px;color:#d6d4cb'>Lines in the dark</span>" }''',
  '{ count: 7, durationMs: 7000, opacity: 0.45 }')

CARDS += card("Wave Grid", "wavegrid", "showcase",
  "A hairline grid with a wave travelling through it — one repeating background and one moving element",
  ["background","grid","wave","scene","travel","mesh"],
  '''{ width: 260, height: 128, borderRadius: 8, background: "#1c1b19", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "position:relative;display:flex;align-items:center;justify-content:center",
      html: "<span style='position:relative;z-index:2;''' + H + '''font-size:11.5px;color:#d6d4cb'>A wave crosses the grid</span>" }''',
  '{ size: 26, durationMs: 6000 }')

CARDS += card("Grid Plane", "gridplane", "showcase",
  "The perspective floor: a grid on a plane that recedes to a horizon and creeps toward the viewer — a hero with a ground",
  ["background","grid","plane","perspective","floor","scene","horizon"],
  '''{ width: 260, height: 128, borderRadius: 8, background: "#1c1b19", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "position:relative;display:flex;align-items:center;justify-content:center",
      html: "<span style='position:relative;z-index:2;''' + H + '''font-size:11.5px;color:#d6d4cb'>A floor that recedes</span>" }''',
  '{ size: 34, durationMs: 3600, tilt: 62, fade: 55 }')

CARDS += card("Gooey Search", "gooeymorph", "state",
  "A round search button that unwinds into a field and folds back on Escape — the shape changes, not just the width",
  ["search","morph","gooey","button","expand","shape"],
  '{ width: 250, height: 100, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" }',
  '{ placeholder: "Search the catalog…", width: 190, durationMs: 460 }')

CARDS += card("Corner Brackets", "cornerbrackets", "micro",
  "Four corner brackets growing from their dots when the pointer arrives — the cheapest way to say 'this panel is the target'",
  ["corner","brackets","hover","target","frame","focus"],
  '{ width: 230, height: 116, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;padding:0", boxSizing: "border-box" }',
  '{ length: 14, thickness: 1.5, dots: true }')

CARDS += card("Scatter Settle", "scattersettle", "state",
  "Photos arrive scattered and rotated, then settle into a grid as the section comes into view — the scattered state is the initial state, so nothing jumps",
  ["scatter","gallery","settle","entrance","grid","photos"],
  '''{ width: 260, height: 136, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:8px",
      html: "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#3a3833'></span>" +
            "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#45423a'></span>" +
            "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#3a3833'></span>" +
            "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#45423a'></span>" +
            "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#3a3833'></span>" +
            "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#45423a'></span>" }''',
  '{ rot: 8, offset: 24, durationMs: 620, staggerMs: 70, threshold: 0.2 }')

CARDS += card("Stacking Cards", "stackcards", "functional",
  "Cards pin as you scroll, the ones behind shrink and dim, and the next slides over them — a deck being dealt",
  ["stack","cards","scroll","sticky","deck","section"],
  '''{ width: 260, height: 136, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:8px;overflow:auto",
      html: "<div class='tl-sc-box' style='height:100%;overflow:auto'>" +
            "<div class='tl-sc-card' style='height:44px;border-radius:7px;background:#2c2a25;margin-bottom:8px;display:flex;align-items:center;padding:0 10px;''' + H + '''font-size:10.5px'>One</div>" +
            "<div class='tl-sc-card' style='height:44px;border-radius:7px;background:#33312c;margin-bottom:8px;display:flex;align-items:center;padding:0 10px;''' + H + '''font-size:10.5px'>Two</div>" +
            "<div class='tl-sc-card' style='height:44px;border-radius:7px;background:#3a3833;margin-bottom:8px;display:flex;align-items:center;padding:0 10px;''' + H + '''font-size:10.5px'>Three</div>" +
            "<div style='height:120px'></div></div>" }''',
  '{ sticky: 0, scaleStep: 0.05, fadeStep: 0.15 }')

p = "animations/components.js"
s = read(p)
i = s.rindex("\n);")
write(p, s[:i] + "\n" + CARDS.strip("\n") + s[i:])

ROWS = u"""| `src/styles/charflip-loader.js` | `CharFlipLoader` | per-character 3D flip, one glyph after another |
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
| `src/styles/gooeymorph-loader.js` | `GooeyMorphLoader` | a round search button that unwinds into a field |
| `src/styles/cornerbrackets-loader.js` | `CornerBracketsLoader` | corner brackets growing from their dots on hover |
| `src/styles/scattersettle-loader.js` | `ScattersettleLoader` | scattered photos settling into a grid on view |
| `src/styles/stackcards-loader.js` | `StackCardsLoader` | cards that pin and stack as you scroll |
"""
p = 'README.md'
s = read(p)
anchor = "| `src/styles/flipmove-loader.js` | `FlipMoveLoader` |"
i = s.index(anchor)
j = s.index("\n", i) + 1
write(p, s[:j] + ROWS + s[j:])

TYPES = u"""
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
"""
p = 'src/index.d.ts'
s = read(p)
write(p, s.rstrip("\n") + "\n" + TYPES.lstrip("\n"))
print("backlog cards + rows + types done")
