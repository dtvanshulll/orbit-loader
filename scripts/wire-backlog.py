#!/usr/bin/env python3
# wiring for the ten BACKLOG styles: floatingpanel, editable, knob, mention,
# splitbutton, picklist, cascade, lightbox, datascroller, terminal.
# Every consumer is patched from the one list below — no second source.
import io, re

STYLES = [
    # (key, Global, css, group, one-liner, docs body)
    ("floatingpanel", "FloatingPanelLoader", "floatingpanel", "overlays",
     "a draggable, keyboard-moveable panel",
     """A panel that owns its position: drag the title bar, arrow-key it when
the bar is focused, and it raises above its siblings on press. The body is
your HTML; the panel never leaves its anchor's bounds.

| Option | Default | Meaning |
|---|---|---|
| `title` | `'Panel'` | bar text and accessible name |
| `html` | `''` | body content |
| `x`, `y` | `24, 24` | initial offset inside the anchor |
| `width` | `260` | px |
| `onClose` | `null` | called when the panel closes |

Controller: `move(x, y)`, `position()`, `close()`, `destroy()`."""),
    ("editable", "EditableLoader", "editable", "forms",
     "click-to-edit text in place",
     """Text at rest, a real field when active. Enter or blur commits, Escape
cancels, and a pencil affordance appears on hover so the resting state carries
no chrome.

| Option | Default | Meaning |
|---|---|---|
| `value` | `''` | initial text |
| `placeholder` | `'Click to edit'` | shown when empty |
| `multiline` | `false` | textarea instead of input |
| `maxLength` | `120` | hard cap on the committed value |
| `onSave` | `null` | called with the committed string |

Controller: `get()`, `set(v)`, `begin()`, `commit()`, `cancel()`, `destroy()`."""),
    ("knob", "KnobLoader", "knob", "controls",
     "a radial drag control for values that read as amounts",
     """A dial with a 270-degree arc: drag vertically, arrow keys step,
Home/End bound. A real aria slider — role, valuemin, valuemax, valuenow —
with the arc as a stroke path like every other path in the library.

| Option | Default | Meaning |
|---|---|---|
| `value` | `0` | 0-100 |
| `size` | `84` | px, square |
| `label` | `'Value'` | accessible name |
| `step` | `2` | keyboard step |
| `onInput` | `null` | called with the value on change |

Controller: `get()`, `set(v)`, `destroy()`."""),
    ("mention", "MentionLoader", "mention", "forms",
     "an input that opens suggestions when you type the trigger",
     """Type the trigger character and a suggestion card opens below the field:
arrow keys navigate, Enter inserts the token, Escape closes. A real combobox
pattern (aria-expanded, listbox, options). The list sits below the field —
caret-precise positioning needs a mirror div and belongs to a framework.

| Option | Default | Meaning |
|---|---|---|
| `trigger` | `'@'` | the character that opens the list |
| `people` | `[]` | `[{ name, title }]` or strings |
| `placeholder` | `'Mention with @'` | |
| `onToken` | `null` | called with the chosen person |

Controller: `get()`, `set(v)`, `openList()`, `closeList()`, `isOpen()`, `destroy()`."""),
    ("splitbutton", "SplitButtonLoader", "splitbutton", "buttons",
     "a primary action with a caret menu of related actions",
     """The main action fires directly; the caret opens a real menu — arrow
keys, Enter, Escape, outside-click via the shared dismissable layer.

| Option | Default | Meaning |
|---|---|---|
| `label` | `'Action'` | the main button's text |
| `items` | `[]` | `[{ label, value, danger }]` |
| `onAction` | `null` | called with the item's value, or `null` for the main action |

Controller: `openMenu()`, `closeMenu()`, `isOpen()`, `destroy()`."""),
    ("picklist", "PickListLoader", "picklist", "data",
     "two panels and a move-between, with a connector that draws on each move",
     """Candidates on the left, chosen on the right. Click a row (or the arrow
buttons) to move it; the connector stroke draws once per transfer so the move
reads as a move.

| Option | Default | Meaning |
|---|---|---|
| `source` | `[]` | strings or `{ id, label }` |
| `target` | `[]` | |
| `labels` | `['Available','Chosen']` | panel headings |
| `onChange` | `null` | called with `{ source, target }` |

Controller: `get()`, `move(index, direction)`, `destroy()`."""),
    ("cascade", "CascadeLoader", "cascade", "forms",
     "a cascading select: each choice draws the next column",
     """Columns render beside each other; picking in one reveals its children
in the next, with a staggered entrance. The chosen path reads in the value
line.

| Option | Default | Meaning |
|---|---|---|
| `tree` | `[]` | `[{ label, children: [same shape] }]` |
| `placeholder` | `'Choose…'` | |
| `onSelect` | `null` | called with the labels down the path at a leaf |

Controller: `get()` (index path), `labels()`, `reset()`, `destroy()`."""),
    ("lightbox", "LightboxLoader", "lightbox", "media",
     "a full-screen viewer that opens from the thumbnail's rect",
     """The stage scales out of the thumbnail and closes back into it; arrows
and Escape work, the backdrop traps focus, and the caption counts.

| Option | Default | Meaning |
|---|---|---|
| `items` | `[]` | `[{ src, alt }]` |
| `index` | `0` | item shown in the trigger strip |
| `onIndex` | `null` | called with the index on change |

Controller: `open()`, `close()`, `go(dir)`, `index()`, `isOpen()`, `destroy()`."""),
    ("datascroller", "DataScrollerLoader", "datascroller", "data",
     "an infinite list with a skeleton tail",
     """The list grows as you approach the bottom; while the next page loads the
tail is skeleton rows, so waiting has a shape. A sentinel drives it and a
manual More button works everywhere, including where IntersectionObserver
does not fire.

| Option | Default | Meaning |
|---|---|---|
| `rows` | `[]` | strings or `{ label, meta }` |
| `pageSize` | `5` | |
| `loadMore` | `null` | `(done)` — call `done(newRows)`; `done([])` finishes |
| `rowHtml` | `null` | optional `(row) => html` |

Controller: `append(rows)`, `finish()`, `isLoading()`, `count()`, `destroy()`."""),
    ("terminal", "TerminalLoader", "terminal", "data",
     "a console that runs commands and prints their output",
     """You own the command handler; this owns the transcript: prompt line,
typed echo, output lines, and a caret that blinks only while a command runs.
A handler that never calls done is released after eight seconds.

| Option | Default | Meaning |
|---|---|---|
| `prompt` | `'$'` | |
| `greeting` | `''` | initial line(s) |
| `onCommand` | `null` | `(cmd, done)` — call `done(lines)` to print |

Controller: `print(text, cls)`, `input`, `focus()`, `clear()`, `isRunning()`, `destroy()`."""),
]

def patch(path, fn):
    s = io.open(path, encoding="utf-8").read()
    out = fn(s)
    io.open(path, "w", encoding="utf-8", newline="\n").write(out)
    print("patched", path)

# 1. build-css order
def f_buildcss(s):
    return s.replace('"particlefield", "solid3d"',
        '"particlefield", "solid3d", "floatingpanel", "editable", "knob", "mention", '
        '"splitbutton", "picklist", "cascade", "lightbox", "datascroller", "terminal"', 1)
patch("scripts/build-css.js", f_buildcss)

# 2. traceloop.js: imports, exports, styles map
def f_entry(s):
    imports = "".join("import './styles/%s-loader.js';\n" % k for k, *_ in STYLES)
    s = s.replace("import './styles/solid3d-loader.js';",
                  "import './styles/solid3d-loader.js';\n" + imports.rstrip(), 1)
    exports = "".join(
        "export const %s = typeof window !== \"undefined\" ? window.%s : undefined;\n"
        % (g, g) for k, g, *_ in STYLES)
    s = s.replace("export const shapes =",
                  exports + "export const shapes =", 1)
    map_entries = "".join('%s: "%s", ' % (k, g) for k, g, *_ in STYLES)
    s = s.replace('solid3d: "Solid3DLoader" };', 'solid3d: "Solid3DLoader", ' + map_entries.rstrip(", ") + " };", 1)
    return s
patch("src/traceloop.js", f_entry)

# 3. pg-data GLOBALS + CONTAINER_STYLES
def f_pgdata(s):
    entries = "".join('%s: "%s", ' % (k, g) for k, g, *_ in STYLES)
    s = s.replace('solid3d: "Solid3DLoader" }', 'solid3d: "Solid3DLoader", ' + entries.rstrip(", ") + " }", 1)
    # all ten are container-based
    m = re.search(r"var CONTAINER_STYLES = \{([^}]*)\}", s)
    assert m, "CONTAINER_STYLES not found"
    inner = m.group(1).rstrip()
    add = "".join("%s: 1, " % k for k, *_ in STYLES)
    s = s.replace(m.group(0), "var CONTAINER_STYLES = {" + inner.rstrip() + ("; " if inner.rstrip().endswith(";") else ", ") + add.rstrip(", ") + " }", 1)
    return s
patch("playground/js/pg-data.js", f_pgdata)

# 4. groups
def f_groups(s):
    add = {
        "overlays": '"floatingpanel"',
        "forms": '"editable", "mention", "cascade"',
        "controls": '"knob"',
        "buttons": '"splitbutton"',
        "data": '"picklist", "datascroller", "terminal"',
        "media": '"lightbox"',
    }
    for gid, extra in add.items():
        i = s.find('id: "%s"' % gid)
        assert i >= 0, gid
        j = s.find("]", i)
        # append inside the styles array regardless of the last entry's comma
        s = s[:j] + ",\n        " + extra + "\n      " + s[j:]
    return s
patch("catalog/groups.js", f_groups)

# 5. index.d.ts
def f_dts(s):
    entries = []
    for k, g, _css, _grp, _one, _docs in STYLES:
        entries.append(
            "export const %s: {\n  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController;\n"
            "  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController;\n};\n" % g)
    s = s.replace("export const SequenceLoader:", "".join(entries) + "export const SequenceLoader:", 1)
    return s
patch("src/index.d.ts", f_dts)

# 6. react adapter
def f_react(s):
    names = ", ".join(g for k, g, *_ in STYLES)
    s = s.replace("  Solid3DLoader,", "  Solid3DLoader,\n  " + names + ",", 1)
    comps = "".join(
        "export const %s = makeComponent(%s, '%s', true);\n"
        % (g.replace("Loader", ""), g, g.replace("Loader", "")) for k, g, *_ in STYLES)
    s = s.rstrip() + "\n" + comps
    return s
patch("react/index.js", f_react)

# 7. README table rows
def f_readme(s):
    rows = "".join("| `src/styles/%s-loader.js` | `%s` | %s |\n" % (k, g, one)
                   for k, g, _c, _gr, one, _d in STYLES)
    anchor = "| `src/styles/solid3d-loader.js` |"
    i = s.find(anchor)
    assert i >= 0
    j = s.find("\n", i) + 1
    return s[:j] + rows + s[j:]
patch("README.md", f_readme)

# 8. STYLES-UI docs sections
def f_docs(s):
    secs = "".join(
        "\n## %s — `src/styles/%s-loader.js`\n\n%s\n" % (g, k, docs)
        for k, g, _c, _gr, _one, docs in STYLES)
    return s.rstrip() + "\n" + secs
patch("docs/STYLES-UI.md", f_docs)

print("wiring complete")
