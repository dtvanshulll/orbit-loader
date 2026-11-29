"""Add the category icons to PG.ICONS.

The taxonomy declared eleven icons but PG.ICONS only had twelve keys, so
`iconSvg()` fell back to the generic "components" glyph for every group and
every dropdown row looked identical. This fetches the real Lucide geometry
through better-icons (the repo's sanctioned source, per AGENTS.md), strips the
`fill` attributes so a filled rect renders as an outline under the shared
stroke settings, and writes the entries into pg-data.js.
"""
import io
import json
import re
import subprocess

ICONS = [
    ("type", "lucide:type"),
    ("pointer", "lucide:mouse-pointer"),
    ("form", "lucide:form-input"),
    ("compass", "lucide:compass"),
    ("layers", "lucide:layers"),
    ("panels", "lucide:layout-panel-top"),
    ("table", "lucide:table"),
    ("sparkles", "lucide:sparkles"),
    ("filter", "lucide:filter"),
    ("loader", "lucide:loader-circle"),
]


def geometry(name):
    out = subprocess.run(
        ["npx", "--yes", "better-icons", "get", name],
        capture_output=True, text=True, shell=True,
    ).stdout
    body = re.sub(r"^.*?<svg[^>]*>", "", out, flags=re.S)
    body = re.sub(r"</svg>.*$", "", body, flags=re.S)
    # every paint attribute goes: the shared <svg> wrapper supplies
    # fill="none" stroke="currentColor" stroke-width="1.8"
    body = re.sub(r'\s*(?:fill|stroke|stroke-width|stroke-linecap|stroke-linejoin)="[^"]*"', "", body)
    body = re.sub(r"<g[^>]*>", "", body)
    body = body.replace("</g>", "")
    # geometry keeps its double quotes: the entries are single-quoted JS
    # strings, exactly like every other pgIcon(...) in this file
    body = re.sub(r"\s*\n\s*", "", body).strip()
    if not body.startswith("<"):
        raise SystemExit("could not read geometry for " + name)
    return body


entries = []
for key, icon in ICONS:
    entries.append("    %s: pgIcon('%s')," % (key, geometry(icon)))

p = "playground/js/pg-data.js"
s = io.open(p, encoding="utf-8").read()
if "    type: pgIcon(" in s:
    raise SystemExit("icons already present")

anchor = s.index("  PG.ICONS = {")
close = s.index("\n  };", anchor)
s = s[:close] + "\n" + "\n".join(entries) + s[close:]
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("added %d icons" % len(entries))
