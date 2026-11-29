"""Destination is derived from the taxonomy, not from a list that grew.

`destOfCard` (playground) carried a hardcoded array of "component" styles that
had grown to roughly every style in the library, so the Animations and
Components rails showed the same rows. The MCP server carried a *different*,
much shorter copy of the same idea — fifteen names — so it disagreed with the
playground about which demos were animations.

The destination each tab promises is already stated in its copy: "loading
indicators and one-shot UI transitions" for Animations, individual elements for
Components, composed sections for Blocks. That is exactly the taxonomy's
`loaders` + `transitions` groups, so both sides now read the same rule.
"""
import io

# ---- playground ----
p = "playground/js/pg-dest.js"
s = io.open(p, encoding="utf-8").read()
start = s.index("  function destOfCard(cfg) {")
end = s.index("  }", s.index('return comp.indexOf(cfg.style) >= 0 ? "components" : "animations";')) + 3
s = s[:start] + '''  /* Which destination a card belongs to.
   *
   * The Animations tab promises "loading indicators and one-shot UI
   * transitions" — precisely the taxonomy's loaders and transitions groups —
   * and Components promises individual elements, which is every other style
   * group. Deriving it here keeps one rule instead of a hand-kept array that
   * had quietly grown to include the whole library (which made the two rails
   * show the same rows). */
  var ANIMATION_GROUPS = { loaders: 1, transitions: 1 };
  function groupOfStyle(style) {
    if (window.TraceLoopGroups && window.TraceLoopGroups.groupOf) {
      return window.TraceLoopGroups.groupOf(style) || "";
    }
    return "";
  }
  function destOfCard(cfg) {
    if (cfg.category) return "blocks";
    var group = cfg.group || groupOfStyle(cfg.style);
    return ANIMATION_GROUPS[group] ? "animations" : "components";
  }
''' + s[end:]
io.open(p, "w", encoding="utf-8", newline="\n").write(s)

# ---- MCP ----
p = "mcp/src/catalog.ts"
s = io.open(p, encoding="utf-8").read()
start = s.index('export function destinationOf(card: CardConfig)')
end = s.index("}", s.index("return comp.indexOf(card.style) >= 0", start)) + 1
s = s[:start] + '''/** Animations are the loading indicators and one-shot transitions; everything
 *  else is a component, and anything with a category is a block. Derived from
 *  the taxonomy so the server and the playground cannot disagree — they used
 *  to keep two different hand-written lists. */
const ANIMATION_GROUPS = new Set(["loaders", "transitions"]);
export function destinationOf(card: CardConfig): "animations" | "components" | "blocks" {
  if (card.category) return "blocks";
  return card.group && ANIMATION_GROUPS.has(card.group) ? "animations" : "components";
}''' + s[end:]
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("destination derived from the taxonomy on both sides")
