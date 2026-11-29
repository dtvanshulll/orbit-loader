import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

BLOCK = u"""
## Component categories (binding)

`catalog/groups.js` is **the** taxonomy: eleven functional groups, one style per
group, chosen by what a style *does* and never by how it looks. It is the only
place grouping is authored.

- The playground reads it directly: `pg-sections.js` builds one section per
  group and `pg-groups.js` builds the category dropdown over the catalog.
- Cards in `animations/*.js` are stamped with the same `group` by
  `scripts/annotate-groups.js`, so search, filters and MCP can filter without
  re-deriving the mapping.
- Blocks are **not** in the taxonomy. A block carries its own `category`
  (Dashboard, Pricing, …) and the dropdown lists those on the Blocks
  destination instead.
- `scripts/check-groups.js` fails `npm test` when a style is in no group, in two
  groups, when a group falls below three styles, or when a card's stamped group
  disagrees with the taxonomy. Never fix a failure by editing the test.

Add a component: put its style in exactly one group in `catalog/groups.js`, run
`node scripts/annotate-groups.js`, then `npm test`.

## Code / Tune tabs (binding)

Every card has two tabs, not a Tune button: `playground/js/pg-tabs.js` is the one
tab strip (measured underline, roving tabindex, ResizeObserver), and
`pg-card.js` mounts Code (default) and Tune into the card's side column.

- Switching tabs must never rebuild the demo, restart an animation or reset a
  setting. If a change makes the preview restart on a tab switch, the change is
  wrong.
- Tune renders only the options the style actually declares, through
  `PG.buildControls`; a style with no options shows the empty state, never
  invented controls.
- Reset lives alone in the action row and collapses when nothing is dirty.
- The panel is an inspector, not a form: monospace option keys, one control
  height, group heads with a hairline rule, no card-on-card, no hint sentence
  explaining the obvious.

## MCP consistency (binding)

The MCP server reads the repository, never a copy of it: configs from
`animations/*.js`, loader docs from each style's source header, taxonomy from
`catalog/groups.js`. When you change any of those, the server is already
correct; when you add a *new* list of names somewhere else, you have created a
second source that will drift — put it in the catalog instead.

Tools must stay one-per-job: `traceloop_list_styles` (styles + the category
list), `traceloop_search` (with `destination` and `group` filters),
`traceloop_get_component`, `traceloop_get_docs`.
"""

p = 'AGENTS.md'
s = read(p)
marker = "## Files"
i = s.index(marker)
write(p, s[:i] + BLOCK.strip("\n") + "\n\n" + s[i:])

# CLAUDE.md is a byte-identical copy by convention
write('CLAUDE.md', read('AGENTS.md'))

# the architecture doc gets the same two decisions in its own voice
p = 'docs/ARCHITECTURE.md'
s = read(p)
add = u"""
## Categories are a shared catalog, not a page feature

The taxonomy lives in `catalog/groups.js` — eleven groups, one style each — and
four consumers read that one file: the playground sections, the category
dropdown, the audit (`scripts/check-groups.js`) and the MCP server. Cards are
stamped with the resulting `group` so filtering never re-derives it.

The reason it is a file and not a hardcoded list per consumer is the failure we
had: sections, sidebar and search each grew their own idea of what belonged
together, and adding a component meant editing three lists and remembering the
fourth. A single authored list plus a test that fails when a style appears twice
(or not at all) is the whole fix.

Blocks stay out of it deliberately: a block is a composition with its own
`category` (Dashboard, Pricing, …), so grouping it by a style's function would
be a category error.
"""
write(p, s.rstrip("\n") + "\n" + add)
print("agent rules + architecture updated")
