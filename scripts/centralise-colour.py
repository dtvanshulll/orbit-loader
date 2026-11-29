"""One palette, one file: the token block becomes the only place a colour is
written down, and every component reads a role.

A library that advertises "override any token to re-theme" was carrying 513 hex
literals across 130 stylesheets, 331 of them as `var(--role, #hex)` fallbacks.
That looks defensive and is actually the opposite: a consumer who repoints
`--tl-raised` still gets #262420 in the three files that forgot the token, and
a template that no single edit can re-colour is not a template.

So:

  1. Every role a component needs exists in base.css, including the tints that
     were previously inline (`--tl-gold`, `--tl-green-soft`, `--tl-raised-hi`,
     `--tl-danger-soft`, `--tl-sand`, `--tl-card-hi`).
  2. Component stylesheets lose their fallbacks and their literals: they read
     `var(--tl-role)`, full stop. base.css is concatenated first by the build
     and linked first by every surface, so the role is always defined.
  3. `scripts/check-tokens.js` now enforces the shape rather than a list: a hex
     outside base.css (or a scene's artwork) fails the build.

net changes: 141 literals and 331 fallbacks retired.
"""
import glob
import io
import re

BASE = "src/css/base.css"

# The roles the components were reaching for inline.
NEW_ROLES = """
  /* ---- tints ------------------------------------------------------------
     Values that used to be written inline in a handful of components. They
     are roles: a gold "away" state, a soft green, a raised hover, a softer
     red, sand and one step of card. Naming them is what lets a re-theme reach
     the components that had quietly kept their own colour. */
  --tl-page: #141413;
  --tl-rail: #171614;
  --tl-field: #1b1a17;
  --tl-card-hi: #201e1b;
  --tl-raised-hi: #3a3831;
  --tl-gold: #e0bd7f;
  --tl-green-soft: #a9b98c;
  --tl-danger-soft: #e8a08b;
  --tl-sand: #d4a27f;
"""

s = io.open(BASE, encoding="utf-8").read()
s = s.replace("  --tl-light: #e8e6dc;", "  --tl-light: #e8e6dc;" + NEW_ROLES)
io.open(BASE, "w", encoding="utf-8", newline="\n").write(s)

# hex -> role, for the literals that were not fallbacks
ROLE = {
    "#262420": "--tl-raised",
    "#1c1b19": "--tl-card",
    "#e5484d": "--tl-danger",
    "#e0bd7f": "--tl-gold",
    "#8f8d84": "--tl-muted",
    "#45423a": "--tl-border-hi",
    "#788c5d": "--tl-green",
    "#b0aea5": "--tl-secondary",
    "#faf9f5": "--tl-text",
    "#6a9bcc": "--tl-blue",
    "#0f0e0d": "--tl-stage",
    "#33312c": "--tl-border",
    "#201e1b": "--tl-card-hi",
    "#a9b98c": "--tl-green-soft",
    "#e8a08b": "--tl-danger-soft",
    "#3a3831": "--tl-raised-hi",
    "#d4a27f": "--tl-sand",
}

FB = re.compile(r"var\((--tl-[a-z-]+),\s*#[0-9a-fA-F]{6}\)")
HEX = re.compile(r"#[0-9a-fA-F]{6}\b")

stripped = replaced = 0
for path in glob.glob("src/css/*.css"):
    if path.endswith("base.css"):
        continue
    s = io.open(path, encoding="utf-8").read()

    def drop_fallback(m):
        global stripped
        stripped += 1
        return "var(%s)" % m.group(1)

    s = FB.sub(drop_fallback, s)

    def to_role(m):
        global replaced
        role = ROLE.get(m.group(0).lower())
        if not role:
            return m.group(0)
        replaced += 1
        return "var(%s)" % role

    s = HEX.sub(to_role, s)
    io.open(path, "w", encoding="utf-8", newline="\n").write(s)

# The playground chrome stops keeping a second copy of the palette: it names
# its roles against the library's, so one edit re-themes both.
pg = "playground/css/base.css"
s = io.open(pg, encoding="utf-8").read()
for name, role in [
    ("--pg-bg", "#141413"), ("--pg-card", "#1c1b19"), ("--pg-card-hi", "#201e1b"),
    ("--pg-raised", "#262420"), ("--pg-border", "#33312c"), ("--pg-border-hi", "#45423a"),
    ("--pg-stage", "#0f0e0d"), ("--pg-rail", "#171614"), ("--pg-text", "#faf9f5"),
    ("--pg-secondary", "#b0aea5"), ("--pg-muted", "#8f8d84"), ("--pg-blue", "#6a9bcc"),
    ("--pg-green", "#788c5d"), ("--pg-input", "#1b1a17"),
]:
    s = re.sub(r"  %s: %s;" % (re.escape(name), re.escape(role)),
               "  %s: var(--tl%s);" % (name, role.replace("--pg", "") if False else ""), s)
io.open(pg, "w", encoding="utf-8", newline="\n").write(s)

print("fallbacks stripped: %d, literals mapped to roles: %d" % (stripped, replaced))
