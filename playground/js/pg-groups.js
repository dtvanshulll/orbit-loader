/*!
 * pg-groups — the sidebar's grouping.
 *
 * The catalog's functional groups are navigation, not a filter bar: the
 * sidebar is the map of the library, so that is where the grouping belongs.
 * Each group is a collapsible header with its style rows underneath, and one
 * "All" entry sits above them as the reset. Nothing is repeated in the body of
 * the page — a second copy of the same names under the hero was the thing this
 * replaces.
 *
 * The taxonomy itself lives in catalog/groups.js (styles) and
 * catalog/block-groups.js (the supergroup layer above the blocks' own
 * categories) so the playground (sections + this sidebar), the audit
 * scripts and the MCP server all read one list. Blocks carry their own
 * `category` (Dashboard, Pricing, …) and are bundled into supergroups
 * here: the Blocks rail gets one collapsible facet per supergroup with
 * the category rows beneath, mirroring the style rails.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var doc = global.document;

  /* The collapse transition uses the playground's own motion tokens
     (--pg-dur-base / --pg-ease-out); WAAPI needs literal values, so they
     are mirrored here and kept in step with playground/css/base.css. */
  var COLLAPSE_MS = 220;
  var EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
  var reducedMotion = false;
  try {
    reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) { /* no matchMedia: assume motion is fine */ }

  /* Expand/collapse with real motion: the list grows from (or shrinks to)
     zero height while fading, the way AccordionLoader treats a section —
     the sidebar's own groups were the last instant show/hide on the site.
     `hidden` stays the source of truth for tab order and assistive tech;
     it is only cleared on expand (before the grow starts) and set on
     collapse (after the shrink lands), so a half-open list is never
     reachable. Interrupting a transition cancels the in-flight animation
     and starts the return from wherever the height actually is. */
  function toggleList(list, open) {
    if (reducedMotion || !list.animate) {
      list.hidden = !open;
      return;
    }
    if (list._pgFacetAnim) { list._pgFacetAnim.cancel(); list._pgFacetAnim = null; }
    if (open) {
      list.hidden = false;
      var full = list.scrollHeight;
      list.style.overflow = "hidden";
      list.style.height = "0px";
      list.style.opacity = "0";
      list._pgFacetAnim = list.animate(
        [{ height: "0px", opacity: "0" }, { height: full + "px", opacity: "1" }],
        { duration: COLLAPSE_MS, easing: EASE_OUT });
      list._pgFacetAnim.onfinish = function () {
        list.style.height = "";
        list.style.overflow = "";
        list.style.opacity = "";
        list._pgFacetAnim = null;
      };
    } else {
      list.style.overflow = "hidden";
      list._pgFacetAnim = list.animate(
        [{ height: list.scrollHeight + "px", opacity: "1" }, { height: "0px", opacity: "0" }],
        { duration: COLLAPSE_MS, easing: EASE_OUT });
      list._pgFacetAnim.onfinish = function () {
        list.hidden = true;
        list.style.height = "";
        list.style.overflow = "";
        list.style.opacity = "";
        list._pgFacetAnim = null;
      };
    }
  }

  /* Which destinations show grouped navigation. "home" and "docs" have no
     catalog, so nothing is built for them. */
  var LISTS = { animations: "pg-nav-animations", components: "pg-nav-components", blocks: "pg-nav-scenes" };

  /* Collapse state survives a rebuild (a destination switch rebuilds the
     lists), so a group the reader closed stays closed. */
  var collapsed = {};

  function taxonomy() {
    return (global.TraceLoopGroups && global.TraceLoopGroups.GROUPS) || [];
  }

  /** The count badge for a row: cards a filter for `key` can actually reach. */
  function countFor(cards, key, dest) {
    var n = 0;
    for (var i = 0; i < cards.length; i++) {
      var cfg = cards[i].cfg;
      if (!cfg) continue;
      /* Every branch is destination-scoped: the three rails are three tabs of
         one catalog, so a row must never count a card that belongs elsewhere —
         that is how both rails ended up listing the whole library. */
      if (PG.destOfCard && PG.destOfCard(cfg) !== dest) continue;
      if (key === "all") n++;
      else if (key.indexOf("cat:") === 0) {
        if ((cfg.category || "").toLowerCase() === key.slice(4)) n++;
      } else if (!cfg.category && cfg.style === key) n++;
    }
    return n;
  }

  function currentDest() {
    return PG.currentDest ? PG.currentDest() : "animations";
  }

  /** A style row: filters AND jumps, exactly like the pre-taxonomy rows. */
  function styleRow(hooks, style, label, count) {
    var a = doc.createElement("a");
    a.href = "#";
    a.className = "pg-nav-item";
    a.setAttribute("data-style", style);
    a.appendChild(doc.createTextNode(label));
    var badge = doc.createElement("span");
    badge.className = "pg-nav-n";
    badge.textContent = count;
    a.appendChild(badge);
    a.addEventListener("click", function (e) {
      e.preventDefault();
      hooks.filter.applyFilter(style);
      hooks.exitIntro();
      hooks.jumpTo(style);
    });
    return a;
  }

  /**
   * One group: a header button that opens and closes, and the list beneath it.
   *
   * The header is a button rather than a label so the disclosure is real —
   * `aria-expanded`, `aria-controls` and a chevron that matches the state.
   * Clicking it never filters: the group is a container, the rows are the
   * choices.
   */
  function facet(id, label, count, rows) {
    var wrap = doc.createElement("div");
    wrap.className = "pg-nav-facet";
    wrap.setAttribute("data-facet", id);

    var head = doc.createElement("button");
    head.type = "button";
    head.className = "pg-nav-facet-head";
    head.id = "pg-facet-" + id;
    head.setAttribute("aria-controls", "pg-facet-list-" + id);
    var open = !collapsed[id];
    head.setAttribute("aria-expanded", open ? "true" : "false");

    var chevron = doc.createElement("span");
    chevron.className = "pg-nav-facet-chevron";
    chevron.setAttribute("aria-hidden", "true");
    chevron.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' " +
      "stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M6 9l6 6 6-6'/></svg>";
    var text = doc.createElement("span");
    text.className = "pg-nav-facet-label";
    text.textContent = label;
    var num = doc.createElement("span");
    num.className = "pg-nav-count";
    num.textContent = count;

    head.appendChild(chevron);
    head.appendChild(text);
    head.appendChild(num);

    var list = doc.createElement("nav");
    list.className = "pg-nav-list";
    list.id = "pg-facet-list-" + id;
    list.setAttribute("aria-labelledby", head.id);
    list.hidden = !open;
    for (var r = 0; r < rows.length; r++) list.appendChild(rows[r]);

    head.addEventListener("click", function () {
      var next = list.hidden;
      toggleList(list, next);
      head.setAttribute("aria-expanded", next ? "true" : "false");
      collapsed[id] = !next;
    });

    wrap.appendChild(head);
    wrap.appendChild(list);
    return wrap;
  }

  /** "All" — one row above the groups, the reset for any filter. */
  function allRow(hooks, label, count) {
    var a = doc.createElement("a");
    a.href = "#";
    a.className = "pg-nav-item pg-nav-all is-on";
    a.setAttribute("data-style", "all");
    a.appendChild(doc.createTextNode(label));
    var badge = doc.createElement("span");
    badge.className = "pg-nav-n";
    badge.textContent = count;
    a.appendChild(badge);
    a.addEventListener("click", function (e) {
      e.preventDefault();
      hooks.filter.applyFilter("all");
      hooks.exitIntro();
      hooks.toTop();
    });
    return a;
  }

  /**
   * Build the grouped navigation in the sidebar.
   *
   * `hooks` supplies what only the page can do: run the filter, leave the
   * intro, jump to a section and return to the top. Everything else — order,
   * labels, counts, collapse — is derived here from the cards and the
   * taxonomy, so the sidebar cannot drift from the catalog.
   */
  function build(cards, hooks) {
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
    if (!list) return;

    var host = list.parentNode;
    /* The three rails share one parent, so ownership has to be per
       destination: a shared bag would have each build delete its siblings. */
    var own = host.querySelector('.pg-nav-facets[data-dest="' + dest + '"]');
    if (!own) {
      own = doc.createElement("div");
      own.className = "pg-nav-facets";
      own.setAttribute("data-dest", dest);
      host.insertBefore(own, list);
    }
    while (own.firstChild) own.removeChild(own.firstChild);
    list.hidden = true;                       /* the flat list is superseded */

    var frag = doc.createDocumentFragment();

    if (dest === "blocks") {
      /* Blocks group by their own `category`, and the categories themselves
         group by the authored supergroup taxonomy (catalog/block-groups.js)
         — one collapsible facet per supergroup, the same shape the style
         rails use, instead of 90+ equally-weighted flat rows. Categories
         keep their own rows beneath (they still filter by "cat:<name>");
         the supergroup is the container, not a filter. */
      var seen = {}, cats = [];
      for (var c = 0; c < cards.length; c++) {
        var cat = cards[c].cfg && cards[c].cfg.category;
        if (!cat || seen[cat]) continue;
        seen[cat] = 1;
        cats.push(cat);
      }
      var blockTotal = 0;
      for (var b = 0; b < cards.length; b++) if (cards[b].cfg && cards[b].cfg.category) blockTotal++;
      frag.appendChild(allRow(hooks, "All blocks", blockTotal));

      var blockTaxonomy = (global.TraceLoopBlockGroups && global.TraceLoopBlockGroups.BLOCK_GROUPS) || [];
      var placed = {};
      for (var gi = 0; gi < blockTaxonomy.length; gi++) {
        var supergroup = blockTaxonomy[gi];
        var rows = [];
        var total = 0;
        for (var ci = 0; ci < supergroup.categories.length; ci++) {
          var name = supergroup.categories[ci];
          if (!seen[name]) continue;      /* no blocks in it on this page */
          placed[name] = 1;
          var key = "cat:" + name.toLowerCase();
          var n = countFor(cards, key, dest);
          if (!n) continue;               /* a 0-badge row promises an empty page */
          total += n;
          rows.push(styleRow(hooks, key, name, n));
        }
        if (!rows.length) continue;       /* a supergroup with nothing here */
        frag.appendChild(facet(supergroup.id, supergroup.label, total, rows));
      }
      /* Defensive: a category the taxonomy does not know must still be
         reachable. check-block-groups.js makes this unreachable in CI;
         this keeps a future config visible instead of silently dropped. */
      var other = [];
      for (var u = 0; u < cats.length; u++) {
        if (placed[cats[u]]) continue;
        var ukey = "cat:" + cats[u].toLowerCase();
        other.push(styleRow(hooks, ukey, cats[u], countFor(cards, ukey, dest)));
      }
      if (other.length) frag.appendChild(facet("other", "Other", other.length, other));
      own.appendChild(frag);
      return;
    }

    var groups = taxonomy();
    var reachable = 0;
    for (var g = 0; g < groups.length; g++) {
      for (var s = 0; s < groups[g].styles.length; s++) {
        reachable += countFor(cards, groups[g].styles[s], dest);
      }
    }
    frag.appendChild(allRow(hooks, "All " + (dest === "components" ? "components" : "styles"), reachable));

    for (var gi = 0; gi < groups.length; gi++) {
      var group = groups[gi];
      var rows = [];
      var total = 0;
      for (var si = 0; si < group.styles.length; si++) {
        var style = group.styles[si];
        var n = countFor(cards, style, dest);
        if (!n) continue;             /* a 0-badge row would promise an empty page */
        total += n;
        rows.push(styleRow(hooks, style, style.charAt(0).toUpperCase() + style.slice(1), n));
      }
      if (!rows.length) continue;     /* a group with nothing on this page */
      frag.appendChild(facet(group.id, group.label, total, rows));
    }
    own.appendChild(frag);
  }

  /** The taxonomy, for anything that needs the labels (MCP, docs, tests). */
  PG.groups = {
    build: build,
    list: function () { return taxonomy(); },
    collapsed: function (id) { return !!collapsed[id]; }
  };
})(typeof window !== "undefined" ? window : this);
