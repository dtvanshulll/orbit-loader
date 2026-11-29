"""The sidebar grouped navigation must fill every rail, not just the one on
screen: the page opens on the intro (home), where no destination list is
current, so building only `currentDest()` left the rail empty until the reader
had already navigated once."""
import io

p = "playground/js/pg-groups.js"
s = io.open(p, encoding="utf-8").read()

s = s.replace('''  function countFor(cards, key) {''', '''  function countFor(cards, key, dest) {''')
s = s.replace('''      if (key === "all") {
        if (PG.destOfCard && PG.destOfCard(cfg) === currentDest()) n++;''',
'''      if (key === "all") {
        if (PG.destOfCard && PG.destOfCard(cfg) === dest) n++;''')

s = s.replace('''  function build(cards, hooks) {
    var dest = currentDest();
    var list = doc.getElementById(LISTS[dest]);
    if (!list) return;''', '''  function build(cards, hooks) {
    /* Every rail is built, not only the visible one: the sidebar holds all
       three destination lists and the page opens on the intro, where none of
       them is current yet. Building just `currentDest()` left the rail empty
       until the reader had navigated once. */
    buildDest(cards, hooks, "animations");
    buildDest(cards, hooks, "components");
    buildDest(cards, hooks, "blocks");
  }

  function buildDest(cards, hooks, dest) {
    var list = doc.getElementById(LISTS[dest]);
    if (!list) return;''')

s = s.replace('''        var row = styleRow(hooks, key, cats[k], countFor(cards, key));
        frag.appendChild(facet("cat-" + key.slice(4).replace(/[^a-z0-9]+/g, "-"),
          cats[k], countFor(cards, key), [row]));''',
'''        var row = styleRow(hooks, key, cats[k], countFor(cards, key, dest));
        frag.appendChild(facet("cat-" + key.slice(4).replace(/[^a-z0-9]+/g, "-"),
          cats[k], countFor(cards, key, dest), [row]));''')

s = s.replace('''        reachable += countFor(cards, groups[g].styles[s]);''',
'''        reachable += countFor(cards, groups[g].styles[s], dest);''')
s = s.replace('''        var n = countFor(cards, style);''', '''        var n = countFor(cards, style, dest);''')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("all three rails are built")
