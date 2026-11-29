"""Wire the empty panel's single button to whichever axis emptied the page.

The button used to be "Clear search" unconditionally. Now it acts on the mode
`paintEmpty` recorded: clear the query, drop the category, or reset the sidebar
filter, in that order of specificity.
"""
import io

p = "playground/js/pg-filter.js"
s = io.open(p, encoding="utf-8").read()

s = s.replace('''    // The no-result panel's "Clear search" button shares the same job.
    var emptyClear = document.querySelector("#pg-noresults .pg-noresults-clear");
    if (emptyClear) {
      emptyClear.addEventListener("click", function () {
        input.value = "";
        syncClear();
        filter.clearSearch();
        filter.syncSections();
        input.focus({ preventScroll: true });
      });
    }''', '''    /* The empty panel's one button does whatever emptied the page: a failed
       query clears the query, a failed category offers the whole catalog, and
       a failed combination resets the sidebar filter that is still in force. */
    var emptyClear = document.querySelector("#pg-noresults .pg-noresults-clear");
    if (emptyClear) {
      emptyClear.addEventListener("click", function () {
        var panel = document.getElementById("pg-noresults");
        var mode = panel ? panel.getAttribute("data-mode") : "query";
        if (mode === "category" || mode === "both") {
          input.value = "";
          syncClear();
          if (PG.groups) PG.groups.set("all");       /* dispatches pg-group-change */
          filter.applyFilter("all");
        } else if (mode === "filter") {
          filter.applyFilter("all");
        } else {
          input.value = "";
          syncClear();
          filter.clearSearch();
          filter.syncSections();
          input.focus({ preventScroll: true });
        }
      });
    }''')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)

# --- markup: the panel's copy is painted, so the static text goes ---
p = "playground/index.html"
s = io.open(p, encoding="utf-8").read()
s = s.replace('''    <p class="pg-noresults-title">Nothing matches \u201c<span class="pg-noresults-q"></span>\u201d</p>
    <p class="pg-noresults-body">Try a shorter fragment \u2014 \u201corbit\u201d, \u201ctoast\u201d, \u201clogin\u201d \u2014 or browse a category from the sidebar.</p>''',
'''    <p class="pg-noresults-title">Nothing matches</p>
    <p class="pg-noresults-body">Clear the search or browse a category.</p>''')
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("empty panel button wired; markup simplified")
