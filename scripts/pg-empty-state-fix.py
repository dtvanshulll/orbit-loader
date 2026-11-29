"""The empty state has to speak for both axes, not just the query.

`#pg-noresults` only ever appeared for a failed search. Selecting a category
(and, worse, a category on top of a sidebar filter) could leave the page blank
with no explanation and no way out — the exact case the brief asks about under
"search & discovery". This paints one honest panel for either axis:

  query miss        -> "Nothing matches “x”"          + Clear search
  category miss     -> "Nothing in <Category>"        + All components
  category+filter   -> "Nothing in <Category> here"   + Clear filter
"""
import io

p = "playground/js/pg-filter.js"
s = io.open(p, encoding="utf-8").read()

# --- one shared painter, driven by what is actually visible ---
s = s.replace('''    function paintResults(raw, hits, tokens) {''', '''    /**
     * How many cards the current pass is showing.
     *
     * The empty panel used to be driven by the search's hit count alone,
     * which meant a category choice that matched nothing produced a blank
     * page. This counts what is on screen instead, so the panel can speak for
     * whichever axis narrowed the catalog.
     */
    function visibleCount() {
      var n = 0;
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].el.style.display !== "none") n++;
      }
      return n;
    }

    /**
     * Paint the "nothing here" panel for the axis that came up empty.
     *
     * `raw` is the live query (or ""). The button's job depends on the case:
     * a failed query clears the query, a failed category offers every
     * component, and a failed combination clears the sidebar filter that is
     * still in force.
     */
    function paintEmpty(raw, hits) {
      var empty = document.getElementById("pg-noresults");
      if (!empty) return;
      var title = empty.querySelector(".pg-noresults-title");
      var body = empty.querySelector(".pg-noresults-body");
      var action = empty.querySelector(".pg-noresults-clear");
      var group = PG.groups && PG.groups.group ? PG.groups.group() : "all";
      var active = document.querySelector(".pg-nav-item.is-on");
      var filterStyle = active ? active.getAttribute("data-style") : "all";
      var hasCategory = group && group !== "all";
      var hasFilter = filterStyle && filterStyle !== "all";
      var show = false;

      if (raw && !hits) {
        show = true;
        empty.setAttribute("data-mode", "query");
        title.textContent = "Nothing matches \\u201C" + raw + "\\u201D";
        body.textContent = "Try a shorter fragment \\u2014 \\u201Corbit\\u201D, \\u201Ctoast\\u201D, "
          + "\\u201Clogin\\u201D \\u2014 or browse a category.";
        action.textContent = "Clear search";
        action.hidden = false;
      } else if (!raw && !visibleCount() && (hasCategory || hasFilter)) {
        show = true;
        var name = group.indexOf("cat:") === 0 ? group.slice(4) : labelFor(group);
        empty.setAttribute("data-mode", hasFilter && hasCategory ? "both" : (hasCategory ? "category" : "filter"));
        if (hasFilter && hasCategory) {
          title.textContent = "Nothing in " + name + " for this filter";
          body.textContent = "That combination is empty. Show every component, or clear the sidebar filter.";
          action.textContent = "All components";
        } else if (hasCategory) {
          title.textContent = "Nothing in " + name;
          body.textContent = "This category is empty on this page. Show every component instead.";
          action.textContent = "All components";
        } else {
          title.textContent = "Nothing in this filter";
          body.textContent = "No component on this page matches it. Reset the sidebar filter.";
          action.textContent = "Clear filter";
        }
        action.hidden = false;
      }
      empty.hidden = !show;
    }

    /** The taxonomy label for a group id ("forms" -> "Inputs & Forms"). */
    function labelFor(id) {
      var list = (PG.groups && PG.groups.options) ? PG.groups.options() : [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) return list[i].label;
      }
      return id;
    }

    function paintResults(raw, hits, tokens) {''')

# the search panel keeps painting the counter, the empty panel moves out
s = s.replace('''      var empty = document.getElementById("pg-noresults");
      if (empty) {
        empty.hidden = !(raw && !hits);
        var quoted = empty.querySelector(".pg-noresults-q");
        if (quoted) quoted.textContent = raw;
      }
    }''', '''      paintEmpty(raw, hits);
    }''')

# a sidebar filter and a category change both repaint it
s = s.replace('''      // Visibility changed — the scrollspy must re-read the page now.
      if (window.__pgSpyPaint) window.__pgSpyPaint();
    }''', '''      // Visibility changed — the scrollspy must re-read the page now, and the
      // empty panel has to agree with what is actually on screen.
      paintEmpty("", 0);
      if (window.__pgSpyPaint) window.__pgSpyPaint();
    }''')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("pg-filter: empty state covers the category axis")
