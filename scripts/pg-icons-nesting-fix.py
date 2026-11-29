"""Nested-SVG bug in the category icons, found by the deep audit.

`PG.ICONS` entries are already complete `<svg>` elements (pgIcon in
pg-data.js wraps every path string). `iconSvg()` in pg-groups.js wrapped them
again, so every category row on the page held an `<svg>` inside an `<svg>` —
the inner one has no viewport of its own, so the glyph never painted. Return
the entry as-is and let CSS own the size.

The harness also gains the assertions that would have caught it: one `<svg>`
per row, geometry in every row, and no two categories sharing a glyph.
"""
import io

p = "playground/js/pg-groups.js"
s = io.open(p, encoding="utf-8").read()
s = s.replace('''  function iconSvg(name) {
    var paths = (PG.ICONS || {})[name] || (PG.ICONS || {}).components || "";
    return "<svg viewBox='0 0 24 24' width='14' height='14' aria-hidden='true' fill='none'" +
      " stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>" +
      paths + "</svg>";
  }''', '''  /**
   * The icon markup for a taxonomy entry.
   *
   * `PG.ICONS` entries are already complete `<svg>` elements (see pgIcon in
   * pg-data.js), so this returns one as it is. Wrapping it again — which is
   * what this function used to do — puts an `<svg>` inside an `<svg>`, and the
   * inner one has no viewport of its own, so it paints nothing.
   */
  function iconSvg(name) {
    var icons = PG.ICONS || {};
    return icons[name] || icons.components || "";
  }''')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)

p = "playground/css/cards.css"
s = io.open(p, encoding="utf-8").read()
s = s.replace('''.pg-groupbar-item-icon { display: inline-flex; flex: none; }''',
'''.pg-groupbar-item-icon, .pg-groupbar-icon { display: inline-flex; flex: none; }
/* One size for every category glyph, whatever pgIcon() defaulted to. */
.pg-groupbar-item-icon svg, .pg-groupbar-icon svg { width: 14px; height: 14px; }''')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)

p = "tests/groups-test.html"
s = io.open(p, encoding="utf-8").read()
s = s.replace('''  check(labels.indexOf("Loaders") >= 0, "loaders are their own group");''',
'''  check(labels.indexOf("Loaders") >= 0, "loaders are their own group");

  /* ---- one <svg> per row, and every category has a glyph of its own ---- */
  var glyphs = [];
  Array.prototype.forEach.call(panel.querySelectorAll(".pg-groupbar-item"), function (b) {
    check(b.querySelectorAll("svg svg").length === 0, "row icon is a single svg, not a nested pair");
    var svg = b.querySelector("svg");
    glyphs.push(svg ? svg.innerHTML : "");
  });
  check(glyphs.every(function (g) { return g.length > 0; }), "every row has icon geometry");
  check(new Set(glyphs).size === glyphs.length, "no two rows share the same glyph (" +
    new Set(glyphs).size + "/" + glyphs.length + " distinct)");''')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("iconSvg returns a complete svg; harness checks glyphs")
