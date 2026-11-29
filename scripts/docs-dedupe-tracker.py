"""Record the docs de-duplication pass in the progress tracker."""
import io

BLOCK = """
#### Docs de-duplicated

The Docs page said the same thing in more than one place.

- `docs/STYLES.md` opened with a "Shared conventions" list that repeated the
  guide's "Configuration & API Reference" table item for item. The conventions
  are now written once, in the guide, and the reference points at them.
- The "Loaders & Motion" section subtitle and the guide's opening paragraph both
  announced "the map, the lifecycle and the rules". The guide now opens with the
  one note only it can make: that it will not repeat the per-style tables.
- The docs sidebar had a group named "Overview" while the guide had a section by
  the same name; the first group is now "Getting started".
- The rail's subtitle echoed the page H1 ("Every style…" twice in adjacent
  blocks); it now says what the rail is for.

A rendered-text scan across 145 sections finds no pair sharing more than 18% of
their phrasing. `STYLES.md` also stopped advertising "63 categories, 170 demos"
— the catalog has 56 categories and 108 blocks.
"""

p = "docs/DEVELOPMENT_PROGRESS.md"
s = io.open(p, encoding="utf-8").read().rstrip("\n")
io.open(p, "w", encoding="utf-8", newline="\n").write(s + "\n" + BLOCK)
print("progress updated")
