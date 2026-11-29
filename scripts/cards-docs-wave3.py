# cards-docs-wave3.py — cards, README rows, types and docs for the wave-3 batch.
import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

CARDS = r'''
  {
    name: "Tab Bar",
    style: "tabbar",
    motion: "state",
    note: "The mobile bottom bar: icons over labels, one ink bar that travels to the destination you chose — a tablist for the reader, buttons for the thumb",
    tags: ['tabbar','bottom','navigation','mobile','tabs','destinations'],
    box: { width: 280, height: 118, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:flex-end" },
    options: {
      value: 0,
      items: [
        { label: "Home", icon: "M3 10l9-7 9 7v10h-6v-6H9v6H3z" },
        { label: "Search", icon: "M11 4a7 7 0 105.2 11.7L21 21" },
        { label: "Library", icon: "M4 5h4v14H4zM11 5h3v14h-3zM17 6l3 12" }
      ]
    }
  },

  {
    name: "App Menubar",
    style: "menubar",
    motion: "state",
    note: "File, Edit, View: arrows walk the bar, Down opens, Escape closes, and each menu hangs under its own measured button",
    tags: ['menubar','menu','desktop','app','file','edit','keyboard'],
    box: { width: 280, height: 122, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "align-items:flex-start;padding:10px" },
    options: {
      menus: [
        { label: "File", items: [{ label: "New board", shortcut: "⌘N" }, { label: "Open…", shortcut: "⌘O" }] },
        { label: "Edit", items: [{ label: "Undo", shortcut: "⌘Z" }, { label: "Duplicate" }] },
        { label: "View", items: [{ label: "Zoom in" }, { label: "Full screen" }] }
      ]
    }
  },

  {
    name: "Action List",
    style: "actionlist",
    motion: "state",
    note: "Selectable rows with a mark on the left — click to select, Cmd-click or Space for several, and the selection is announced, not just tinted",
    tags: ['actionlist','list','select','rows','multiple','primer'],
    box: { width: 280, height: 148, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:10px" },
    options: {
      multiple: true,
      selected: [0],
      items: [
        { label: "Q3 report.pdf", meta: "2.4 MB" },
        { label: "Brand kit.zip", meta: "18 MB" },
        { label: "Notes.md", meta: "4 KB" }
      ]
    }
  },

  {
    name: "Bulk Action Bar",
    style: "actionbar",
    motion: "micro",
    note: "Hidden while nothing is selected, it rises with the count when something is — the other half of a selectable list",
    tags: ['actionbar','bulk','selection','toolbar','floating'],
    box: { width: 280, height: 128, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:12px" },
    options: { items: [{ label: "Archive" }, { label: "Delete", tone: "danger" }], countLabel: "{n} selected" },
    mount: ".pg-stage > div"
  },

  {
    name: "Back To Top",
    style: "scrolltop",
    motion: "micro",
    note: "It does not exist until you have scrolled past the threshold — a passive listener, one rAF, and a clean unlisten on destroy",
    tags: ['scroll','top','button','progress','navigation'],
    box: { width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { after: 40, smooth: true }
  },

  {
    name: "Tour Step",
    style: "coachmark",
    motion: "state",
    note: "A measured hole of light over one element with a bubble beside it: Next, Back, Done, arrow keys and Escape all work",
    tags: ['coachmark','tour','onboarding','spotlight','guide','overlay'],
    box: {
      width: 280, height: 150, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", padding: "14px",
      html: "<div style='font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:12px;margin-bottom:8px'>Boards</div>" +
            "<div class='tl-cm-target' style='height:30px;border:1px dashed #45423a;border-radius:6px;display:flex;align-items:center;padding:0 8px;" +
            "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px;color:#8f8d84'>This is the board switcher</div>"
    },
    options: {
      steps: [{ target: ".tl-cm-target", title: "Switch boards", text: "Every project lives on one board." }],
      padding: 5
    }
  },

  {
    name: "Breadcrumb Trail",
    style: "breadcrumb",
    motion: "micro",
    note: "The path to where you are: separators are drawn rather than typed, and the last step carries aria-current instead of only a colour",
    tags: ['breadcrumb','trail','path','navigation','hierarchy'],
    box: { width: 280, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 14px" },
    options: { items: ["Home", "Boards", "Q3 planning"], durationMs: 320 }
  },

  {
    name: "Sort Header",
    style: "sortheader",
    motion: "state",
    note: "Press it and an arrow draws itself in the direction chosen — none, ascending, descending — while aria-sort says which",
    tags: ['sort','table','header','column','arrow','order'],
    box: {
      width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;gap:34px;padding:0 16px",
      html: "<span class='tl-sh' style='display:inline-flex'></span>"
    },
    options: { direction: "asc", label: "Updated" },
    mount: ".tl-sh"
  },

  {
    name: "Reorder List",
    style: "sortable",
    motion: "state",
    note: "Drag a row to reorder it, or focus it and press Alt+Arrow — both paths write the same order and the row announces its new position",
    tags: ['sortable','drag','reorder','list','keyboard','order'],
    box: { width: 260, height: 148, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:10px" },
    options: { items: ["Collect feedback", "Draft the outline", "Record the walkthrough"] }
  },

  {
    name: "Swipe Row",
    style: "swipe",
    motion: "state",
    note: "Drag to reveal the action; past the threshold it commits. The action is a real button underneath, so the gesture only shortens the route",
    tags: ['swipe','dismiss','delete','row','gesture','mobile'],
    box: { width: 268, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:12px" },
    options: { actionLabel: "Archive", threshold: 0.45, direction: "left" },
    mount: ".pg-stage > div"
  },

  {
    name: "Tree View",
    style: "treeview",
    motion: "state",
    note: "A disclosure tree built from data: Right opens, Left closes, arrows walk the visible rows, and aria-expanded carries the state",
    tags: ['tree','treeview','nested','folders','disclosure','hierarchy'],
    box: { width: 260, height: 150, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:10px 12px" },
    options: {
      nodes: [
        { label: "src", children: [{ label: "styles", children: [{ label: "orbit.js" }] }, { label: "css", children: [{ label: "base.css" }] }] },
        { label: "docs", children: [{ label: "ARCHITECTURE.md" }] },
        { label: "package.json" }
      ]
    }
  },

  {
    name: "Toast Stack",
    style: "toaststack",
    motion: "state",
    note: "Several toasts at once: newest last, the oldest leaves first past the cap, and each carries its own timer bar",
    tags: ['toast','stack','notification','queue','snackbar','timers'],
    box: { width: 268, height: 148, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:12px;align-items:flex-start;justify-content:flex-start" },
    options: { max: 3, durationMs: 2600 }
  },
'''

p = "animations/components.js"
s = read(p)
i = s.rindex("\n);")
s = s[:i] + "\n" + CARDS.strip("\n").rstrip() + s[i:]
write(p, s)

ROWS = u"""| `src/styles/tabbar-loader.js` | `TabBarLoader` | the mobile bottom bar: icons, labels and a measured ink bar |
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
"""
p = 'README.md'
s = read(p)
anchor = "| `src/styles/charcounter-loader.js` | `CharCounterLoader` |"
i = s.index(anchor)
j = s.index("\n", i) + 1
write(p, s[:j] + ROWS + s[j:])

TYPES = u"""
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
"""
p = 'src/index.d.ts'
s = read(p)
write(p, s.rstrip("\n") + "\n" + TYPES.lstrip("\n"))
print("wave 3 cards + rows + types done")
