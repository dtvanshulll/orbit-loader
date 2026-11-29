# cards-docs-wave4.py — cards, README rows, types and docs for the final fifteen.
import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

CARDS = r'''
  {
    name: "File Drop",
    style: "dropzone",
    motion: "state",
    note: "Drag over it and the dashed edge lights; drop and it hands you the files. It is a role=button with a keyboard route, not a bare div",
    tags: ['dropzone','upload','file','drag','drop','picker'],
    box: { width: 260, height: 130, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:12px;display:flex;align-items:stretch" },
    options: { hint: "Drop files here or click to browse", multiple: true }
  },

  {
    name: "Attachment Chip",
    style: "attachment",
    motion: "state",
    note: "Name, size and a progress track while it uploads — the moment after a file is chosen is the moment a user needs to see it going somewhere",
    tags: ['attachment','file','upload','progress','chip','remove'],
    box: { width: 260, height: 110, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:14px" },
    options: { name: "brand-brief.pdf", size: "1.2 MB", progress: 62 }
  },

  {
    name: "Anchored Popover",
    style: "popover",
    motion: "state",
    note: "A panel with an arrow that takes focus when it opens and gives it back on Escape — for a form or a menu, not for a glance",
    tags: ['popover','panel','anchor','form','dialog','disclosure'],
    box: {
      width: 260, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='tl-pv' style='display:inline-flex;padding:5px 10px;border:1px solid #33312c;border-radius:6px;" +
            "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Filters</span>"
    },
    options: {
      content: "<p style='margin:0 0 6px;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Show only</p>" +
               "<p style='margin:0;font-family:var(--pg-font-body,Lora,Georgia,serif);font-size:10.5px;color:#b0aea5'>Open boards assigned to you.</p>",
      label: "Filter options", placement: "bottom"
    },
    mount: ".tl-pv"
  },

  {
    name: "Payment Card",
    style: "creditcard",
    motion: "state",
    note: "The card turns over when the security code has focus and back when it does not — a visual aid on top of a normal form, not a replacement",
    tags: ['creditcard','payment','card','flip','cvv','checkout'],
    box: { width: 250, height: 160, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;padding:10px" },
    options: { number: "4242 4242 4242 4242", name: "A. OKAFOR", expiry: "04/29", brand: "VISA", durationMs: 520 }
  },

  {
    name: "Consent Bar",
    style: "cookiebar",
    motion: "state",
    note: "It rises once and reports the decision — and Decline is exactly as big as Accept, because a bar that makes no harder than yes is not a choice",
    tags: ['cookie','consent','bar','gdpr','accept','decline'],
    box: { width: 280, height: 118, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:flex-end;padding:12px" },
    options: { acceptLabel: "Accept", declineLabel: "Decline" }
  },

  {
    name: "Share Fan",
    style: "sharebar",
    motion: "micro",
    note: "One button that fans its destinations out beside it — the targets are out of the tab order while closed and real links while open",
    tags: ['share','social','fan','links','toolbar'],
    box: { width: 260, height: 100, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: {
      label: "Share",
      targets: [
        { label: "Copy link", icon: "M10 13a5 5 0 007 0l2-2a5 5 0 00-7-7l-1 1" },
        { label: "Email", icon: "M3 6h18v12H3zM3 7l9 6 9-6" }
      ]
    }
  },

  {
    name: "Blur-Up Image",
    style: "blurup",
    motion: "state",
    note: "The box is reserved first, then the real image fades through blur — nothing on the page moves when it arrives",
    tags: ['image','blur','placeholder','load','lazy','fade'],
    box: { width: 260, height: 150, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:10px" },
    options: { width: 240, height: 120, alt: "Cover", durationMs: 700 }
  },

  {
    name: "Press Ripple",
    style: "ripplebutton",
    motion: "micro",
    note: "The wave leaves the exact point you pressed — on a real button, so click, focus ring and keyboard all still work",
    tags: ['ripple','press','button','material','touch','feedback'],
    box: {
      width: 220, height: 100, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='tl-rb' role='button' tabindex='0' style='padding:8px 16px;border-radius:8px;background:#d97757;color:#141413;" +
            "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11px;font-weight:600;cursor:pointer'>Publish</span>"
    },
    options: { color: "rgba(20,20,19,.28)", durationMs: 520 },
    mount: ".tl-rb"
  },

  {
    name: "Masked Heading",
    style: "textmask",
    motion: "showcase",
    note: "The words are already there; a mask travels across them once and uncovers what was written",
    tags: ['mask','reveal','text','heading','wipe','clip'],
    box: { width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 16px" },
    options: { durationMs: 620, direction: "left" },
    mount: ".pg-stage > div"
  },

  {
    name: "Masked Input",
    style: "maskinput",
    motion: "state",
    note: "It formats as you type and puts the caret back where it belongs — the part naive masks get wrong. The raw digits are what get submitted",
    tags: ['mask','input','phone','format','caret','form'],
    box: { width: 250, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 14px" },
    options: { pattern: "(###) ###-####", label: "Phone number" }
  },

  {
    name: "Colour Swatches",
    style: "swatch",
    motion: "state",
    note: "A row of chips with one ring drawn around the choice — radiogroup semantics, arrows to move, names for a screen reader",
    tags: ['swatch','colour','picker','chips','radiogroup','theme'],
    box: { width: 240, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#d97757", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: {
      value: 0, size: 22,
      colors: [{ value: "#d97757", name: "Terracotta" }, { value: "#6a9bcc", name: "Sky" },
               { value: "#788c5d", name: "Moss" }, { value: "#d9a757", name: "Amber" }]
    }
  },

  {
    name: "Step Pills",
    style: "progresspills",
    motion: "state",
    note: "Three of five done, as segments rather than a bar — it shows where you are in a sequence and how much is left",
    tags: ['progress','steps','wizard','segments','sequence'],
    box: { width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 18px" },
    options: { steps: 5, done: 3, durationMs: 320 }
  },

  {
    name: "Scroll Edges",
    style: "scrollshadow",
    motion: "micro",
    note: "The two soft edges that say a list continues both ways — and are absent when it does not, so they never lie",
    tags: ['scroll','shadow','edge','fade','overflow','list'],
    box: {
      width: 250, height: 130, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:0;overflow:hidden",
      html: "<div class='tl-sd-box' style='height:100%;overflow:auto;padding:8px 12px;" +
            "font-family:var(--pg-font-body,Lora,Georgia,serif);font-size:11px;line-height:1.9;color:#b0aea5'>" +
            "Row one<br>Row two<br>Row three<br>Row four<br>Row five<br>Row six<br>Row seven<br>Row eight</div>"
    },
    options: { size: 14 },
    mount: ".tl-sd-box"
  },

  {
    name: "Compacting Header",
    style: "stickyheader",
    motion: "micro",
    note: "The header shortens and gains a shadow once you scroll — one passive listener, one rAF, and it crosses the threshold once per direction",
    tags: ['header','sticky','compact','scroll','shadow','appbar'],
    box: {
      width: 260, height: 130, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:0;overflow:hidden",
      html: "<div class='tl-sh-box' style='height:100%;overflow:auto'>" +
            "<div class='tl-shd' style='padding:11px 12px;background:#201f1c;border-bottom:1px solid #33312c;" +
            "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:13px;font-weight:600'>Inbox</div>" +
            "<div style='padding:10px 12px;font-family:var(--pg-font-body,Lora,Georgia,serif);font-size:11px;line-height:1.9;color:#b0aea5'>" +
            "Message one<br>Message two<br>Message three<br>Message four<br>Message five<br>Message six<br>Message seven</div></div>"
    },
    options: { after: 30 },
    mount: ".tl-shd"
  },

  {
    name: "Empty State",
    style: "emptystate",
    motion: "micro",
    note: "A drawn outline of the thing that will be here, one line about it, and one action — the screen before there is anything to show",
    tags: ['empty','state','nothing','placeholder','onboarding','action'],
    box: { width: 260, height: 150, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { title: "No boards yet", text: "Boards keep related work together.", action: "Create a board", durationMs: 700 }
  },
'''

p = "animations/components.js"
s = read(p)
i = s.rindex("\n);")
s = s[:i] + "\n" + CARDS.strip("\n").rstrip() + s[i:]
write(p, s)

ROWS = u"""| `src/styles/dropzone-loader.js` | `DropzoneLoader` | a file drop target that lights on drag and opens a picker |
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
"""
p = 'README.md'
s = read(p)
anchor = "| `src/styles/toaststack-loader.js` | `ToastStackLoader` |"
i = s.index(anchor)
j = s.index("\n", i) + 1
write(p, s[:j] + ROWS + s[j:])

TYPES = u"""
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
"""
p = 'src/index.d.ts'
s = read(p)
write(p, s.rstrip("\n") + "\n" + TYPES.lstrip("\n"))
print("wave 4 cards + rows + types done")
