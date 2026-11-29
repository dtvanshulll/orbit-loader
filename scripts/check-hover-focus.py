"""Find hover-only affordances: reveals with no keyboard equivalent.

A demo that appears on hover is invisible to every keyboard user (and to touch).
The rule from the project's own notes: treat focus exactly like hover. This
walks the library CSS, finds rules whose :hover state reveals or moves a
*descendant* (``.x:hover .y { opacity: 1 }``), and reports the ones with no
``:focus-within`` / ``:focus-visible`` counterpart for the same host.
"""
import glob
import io
import re

REVEAL = re.compile(r"(opacity|visibility|display|transform|height|max-height|width|max-width|clip-path|translate)", re.I)


def host_of(selector):
    """The part of a selector before :hover — the element that gets hovered."""
    return selector.split(":hover")[0].strip()


def reveals_descendant(decls):
    return bool(REVEAL.search(decls))


problems = []
for path in sorted(glob.glob("src/css/*.css")):
    text = io.open(path, encoding="utf-8").read()
    # pair every selector with its declaration block
    rules = re.findall(r"([^{}]+)\{([^{}]*)\}", text)
    focus_hosts = set()
    for sel, _ in rules:
        for marker in (":focus-within", ":focus-visible", ":focus"):
            if marker in sel:
                focus_hosts.add(host_of(sel.split(marker)[0]))
    for sel, decls in rules:
        if ":hover" not in sel:
            continue
        sel = " ".join(sel.split())
        if not reveals_descendant(decls):
            continue
        parts = sel.split(":hover")
        # only interesting when the hovered element reveals something else
        if len(parts) < 2 or not parts[1].strip():
            continue
        host = host_of(sel)
        if host in focus_hosts:
            continue
        if any(host.startswith(f) for f in focus_hosts):
            continue
        problems.append("%s  %s" % (path.replace("\\", "/").split("/")[-1], sel))

if problems:
    print("hover-only reveals without a focus counterpart (%d):" % len(problems))
    for p in problems:
        print("  " + p)
else:
    print("HOVER OK — every hover reveal has a focus counterpart")
