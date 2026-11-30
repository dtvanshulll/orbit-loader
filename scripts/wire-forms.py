#!/usr/bin/env python3
# wiring for the audit-roadmap form primitives: datepicker, textarea.
# Same consumer list as wire-backlog.py — patched from the one list below.
import io, re

STYLES = [
    # (key, Global, css, group, one-liner, docs body)
    ("datepicker", "DatePickerLoader", "datepicker", "forms",
     "a month grid that opens from an input",
     """A real ARIA calendar grid: arrows move focus across the weeks,
Enter selects, PageUp/PageDown change month, and the month slide is the one
motion. With a `trigger` the grid becomes a popover under the input, placed
by the shared positioner and closed by Escape and outside presses.

| Option | Default | Meaning |
|---|---|---|
| `value` | `null` | selected date: `Date` or `'YYYY-MM-DD'` |
| `weekStartsOn` | `1` | `0` = Sunday, `1` = Monday |
| `min`, `max` | `null` | disable days outside the range |
| `trigger` | `null` | input element/selector; popover mode when set |
| `onSelect` | `null` | called with the chosen `Date` |

Controller: `get()`, `set(v)`, `show()`, `hide()`, `isOpen()`, `destroy()`."""),
    ("textarea", "TextareaLoader", "textarea", "forms",
     "an autosizing textarea with counter and invalid shake",
     """The field grows with its content between a row floor and ceiling, then
scrolls. With `maxLength` a live count rides the footer; `invalid(msg)` shakes
once and says why — durable text first, motion second, nothing under reduced
motion.

| Option | Default | Meaning |
|---|---|---|
| `label` | `null` | visible label above the field |
| `value` | `''` | initial text |
| `placeholder` | `''` | |
| `minRows` | `3` | height floor, in rows |
| `maxRows` | `8` | height ceiling; beyond it the field scrolls |
| `maxLength` | `0` | `0` = no counter; otherwise a live count |
| `onInput` | `null` | called with the value as it changes |

Controller: `get()`, `set(v)`, `invalid(msg)`, `clearInvalid()`, `focus()`, `destroy()`."""),
]

def patch(path, fn):
    s = io.open(path, encoding="utf-8").read()
    out = fn(s)
    io.open(path, "w", encoding="utf-8", newline="\n").write(out)
    print("patched", path)

# 1. build-css order
def f_buildcss(s):
    return s.replace('"datascroller", "terminal"',
        '"datascroller", "terminal", "datepicker", "textarea"', 1)
patch("scripts/build-css.js", f_buildcss)

# 2. traceloop.js: imports, exports, styles map
def f_entry(s):
    imports = "".join("import './styles/%s-loader.js';\n" % k for k, *_ in STYLES)
    s = s.replace("import './styles/terminal-loader.js';",
                  "import './styles/terminal-loader.js';\n" + imports.rstrip(), 1)
    exports = "".join(
        "export const %s = typeof window !== \"undefined\" ? window.%s : undefined;\n"
        % (g, g) for k, g, *_ in STYLES)
    s = s.replace("export const shapes =",
                  exports + "export const shapes =", 1)
    map_entries = "".join('%s: "%s", ' % (k, g) for k, g, *_ in STYLES)
    s = s.replace('terminal: "TerminalLoader" };', 'terminal: "TerminalLoader", ' + map_entries.rstrip(", ") + " };", 1)
    return s
patch("src/traceloop.js", f_entry)

# 3. pg-data GLOBALS + CONTAINER_STYLES
def f_pgdata(s):
    entries = "".join('%s: "%s", ' % (k, g) for k, g, *_ in STYLES)
    s = s.replace('terminal: "TerminalLoader" }', 'terminal: "TerminalLoader", ' + entries.rstrip(", ") + " }", 1)
    m = re.search(r"var CONTAINER_STYLES = \{([^}]*)\}", s)
    assert m, "CONTAINER_STYLES not found"
    inner = m.group(1).rstrip()
    add = "".join("%s: 1, " % k for k, *_ in STYLES)
    s = s.replace(m.group(0), "var CONTAINER_STYLES = {" + inner.rstrip() + ("; " if inner.rstrip().endswith(";") else ", ") + add.rstrip(", ") + " }", 1)
    return s
patch("playground/js/pg-data.js", f_pgdata)

# 4. groups — both land in forms
def f_groups(s):
    i = s.find('id: "forms"')
    assert i >= 0
    j = s.find("]", i)
    s = s[:j] + ',\n        "datepicker", "textarea"\n      ' + s[j:]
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
    s = s.replace("  TerminalLoader,", "  TerminalLoader,\n  " + names + ",", 1)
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
    anchor = "| `src/styles/terminal-loader.js` |"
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

# 9. playground: script + link tags (the registry gate diffs both lists)
def f_index(s):
    scripts = "".join('<script src="../src/styles/%s-loader.js"></script>\n' % k for k, *_ in STYLES)
    links = "".join('<link rel="stylesheet" href="../src/css/%s.css">\n' % k for k, _g, _c, *_ in STYLES)
    i = s.find('<script src="../src/styles/terminal-loader.js">')
    assert i >= 0
    j = s.find("\n", i) + 1
    s = s[:j] + scripts + s[j:]
    k = s.find('<link rel="stylesheet" href="../src/css/terminal.css">')
    assert k >= 0
    m = s.find("\n", k) + 1
    s = s[:m] + links + s[m:]
    return s
patch("playground/index.html", f_index)

print("wiring complete")
