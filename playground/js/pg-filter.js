/*!
 * pg-filter — primary-category filtering, live search, intro/catalog
 * switching. Split from the old playground.js under the 400-line
 * ceiling; see pg-data.js for the module map.
 *
 * Category rules live in pg-data.js (primaryKeyOf / matchPrimary): a
 * config with a `category` belongs to that category ONLY — its `style`
 * (the loader powering the demo) never pulls it into a style section.
 * The filter, the sidebar badges and the search all respect that.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};

  /* Filter-adjacent surfaces (results line, empty state, search clear)
     fade instead of cutting: --pg-dur-fast / --pg-ease-out, mirrored as
     literals because WAAPI/JS timers need values, kept in step with
     playground/css/base.css. `hidden` stays the a11y source of truth —
     it is cleared on show (before the fade-in starts) and set only after
     the fade-out lands, so a half-faded element is never in tab order.
     A timer, not transitionend, commits the hide: transitionend is
     unreliable on elements that were display:none a frame earlier. */
  var FADE_MS = 150;
  var reducedMotion = false;
  try {
    reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) { /* no matchMedia: assume motion is fine */ }

  function fadeHidden(el, hide) {
    if (!el) return;
    if (el._pgFadeTimer) { global.clearTimeout(el._pgFadeTimer); el._pgFadeTimer = null; }
    if (reducedMotion || !el.animate) { el.hidden = !!hide; return; }
    if (hide) {
      if (el.hidden) return;
      el.classList.add("pg-fading");
      el.animate([{ opacity: 1 }, { opacity: 0 }],
        { duration: FADE_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      el._pgFadeTimer = global.setTimeout(function () {
        el._pgFadeTimer = null;
        el.hidden = true;
        el.classList.remove("pg-fading");
      }, FADE_MS + 30);
    } else {
      if (!el.hidden && !el.classList.contains("pg-fading")) return;
      el.hidden = false;
      void el.offsetWidth;            /* flush so the fade-in actually runs */
      el.classList.remove("pg-fading");
      el.animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: FADE_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }
  }

  // The live search's state, shared by the filter and the intro wiring.
  var searchState = { query: "", ranked: false };

  // The page has two states: the intro (hero + search, no catalog) and
  // the catalog (sections + cards). The home page is the intro only —
  // the library is one deliberate step away, not crammed under the hero.

  // One filter for the whole page. The sidebar is the only control that
  // drives it — it *is* the map of the library, so there is no second row
  // of chips repeating the same names in the body.
  function makeFilter(cards, sections) {
    // Shared tail for every way the catalog can be narrowed: hide empty
    // sections, refresh their counts, let the spy re-pick.
    function syncSections() {
      for (var s = 0; s < sections.length; s++) {
        var sec = sections[s];
        var visible = 0;
        var kids = sec.grid.children;
        for (var c = 0; c < kids.length; c++) {
          if (kids[c].style.display !== "none") visible++;
        }
        sec.el.style.display = visible ? "" : "none";
        if (sec.countEl) sec.countEl.textContent = visible;
      }
      if (window.__pgSpyPaint) window.__pgSpyPaint();
    }

    // One-shot fade on the grids a filter/search pass just narrowed.
    // Opacity only (no layout, no movement) because this fires per
    // keystroke; 0.35 start so the grid never looks blank mid-type.
    function fadeGrids() {
      if (window.matchMedia &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      for (var s = 0; s < sections.length; s++) {
        var g = sections[s].grid;
        if (!g || g.style.display === "none" || !g.animate) continue;
        if (!g.offsetParent) continue;
        g.animate(
          [{ opacity: 0.35 }, { opacity: 1 }],
          { duration: 140, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
        );
      }
    }

    // Restore the catalog order a search re-ranked. Snapshotted once,
    // the first time a search reorders anything.
    var originalOrder = null;
    function restoreOrder() {
      if (!searchState.ranked) return;
      if (!originalOrder) {
        originalOrder = cards.map(function (card) { return card.el; });
      }
      for (var i = 0; i < originalOrder.length; i++) {
        var el = originalOrder[i];
        if (el.parentNode) el.parentNode.appendChild(el);
      }
      searchState.ranked = false;
    }

    // Search and filters are destination-scoped: a query on the Blocks
    // page searches blocks only. Home/about hide the search, so there
    // the scope defaults to animations (the first catalog).
    function inScope(cfg) {
      var dest = PG.currentDest ? PG.currentDest() : "animations";
      if (dest !== "animations" && dest !== "components" && dest !== "blocks") return true;
      return PG.destOfCard(cfg) === dest;
    }

    // Destination switches re-apply whatever the visitor had active —
    // a search or a sidebar filter computed against the old section's
    // cards would otherwise leave the new section showing nothing
    // (every card display:none from a scope it no longer belongs to).
    // A sidebar item from another section's rail resets to "all".
    function reapplyForDestination() {
      var dest = PG.currentDest ? PG.currentDest() : "animations";
      if (dest !== "animations" && dest !== "components" && dest !== "blocks") return;
      var input = document.getElementById("pg-search-input");
      var q = input && input.value.trim();
      if (q) { applyQuery(q); return; }
      var active = document.querySelector(".pg-nav-item.is-on");
      var style = active ? active.getAttribute("data-style") : "all";
      if (style && style !== "all") {
        // The active item must live in this destination's rail, or it
        // is a filter for cards that are not on this page at all.
        var rail = active.closest && active.closest("[data-dest]");
        if (!rail || rail.getAttribute("data-dest") !== dest) style = "all";
      }
      applyFilter(style || "all");
    }
    document.addEventListener("pg-dest-change", reapplyForDestination);
    function applyFilter(style) {
      clearSearch();
      // Sidebar keys arrive as "all", "cat:<name>" or a bare style name;
      // normalize bare names so every match goes through the one
      // primary-category rule in pg-data.js.
      var key = style;
      if (style !== "all" && style.indexOf("cat:") !== 0 && style.indexOf("style:") !== 0) {
        key = "style:" + style;
      }
      for (var k = 0; k < cards.length; k++) {
        var cfg = cards[k].cfg;
        if (!inScope(cfg)) { cards[k].el.style.display = "none"; continue; }
        // Primary category only: style filters never pick up scene
        // cards, category filters never pick up style demos.
        var hit = PG.matchPrimary(key, cfg);
        cards[k].el.style.display = hit ? "" : "none";
      }
      // Mirror the state onto the sidebar entries and keep the active
      // one in view inside the rail (block:nearest never scrolls the
      // page itself).
      var items = document.querySelectorAll(".pg-nav-item");
      for (var n = 0; n < items.length; n++) {
        items[n].classList.toggle("is-on",
          items[n].getAttribute("data-style") === style);
      }
      var active = document.querySelector(".pg-nav-item.is-on");
      if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
      syncSections();
      fadeGrids();
      // Visibility changed — the scrollspy must re-read the page now, and the
      // empty panel has to agree with what is actually on screen.
      paintEmpty("", 0);
      if (window.__pgSpyPaint) window.__pgSpyPaint();
    }

    /* ---- search ----
     *
     * One query language over every card: name, style, category, note,
     * optional config `tags`, plus the words of the name and category
     * themselves (so "sign in" finds the Login scenes and "donut"
     * finds the ring demos through their notes). Matching is per-token
     * AND — every token must hit somewhere — with a tuned score so
     * name hits outrank note hits, and a subsequence fuzzy pass as the
     * last resort ("orbt" still finds Orbit). Results are re-ranked
     * inside their own sections; the catalog order restores on clear.
     */

    function haystackOf(cfg) {
      return {
        name: (cfg.name || "").toLowerCase(),
        style: (cfg.style || "").toLowerCase(),
        category: (cfg.category || "").toLowerCase(),
        note: (cfg.note || "").toLowerCase(),
        tags: (cfg.tags || []).map(function (t) { return String(t).toLowerCase(); })
      };
    }

    // Subsequence fuzzy: every query character appears in `text` in
    // order. Cheap, dependency-free, good enough for "did you mean".
    function fuzzy(text, token) {
      var i = 0;
      for (var c = 0; c < text.length && i < token.length; c++) {
        if (text.charAt(c) === token.charAt(i)) i++;
      }
      return i === token.length;
    }

    function tokenScore(token, hay) {
      // Name: exact, prefix, word-prefix, substring — the strongest
      // signals, in that order.
      if (hay.name === token) return 100;
      if (hay.name.indexOf(token) === 0) return 80;
      if (hay.name.indexOf(" " + token) >= 0) return 70;
      if (hay.name.indexOf(token) >= 0) return 55;
      // Category and style: the card's identity axes.
      if (hay.category === token) return 64;
      if (hay.category.indexOf(token) >= 0) return 45;
      if (hay.style === token) return 50;
      if (hay.style.indexOf(token) >= 0) return 35;
      // Author tags, then the description.
      for (var t = 0; t < hay.tags.length; t++) {
        if (hay.tags[t] === token) return 48;
        if (hay.tags[t].indexOf(token) >= 0) return 30;
      }
      if (hay.note.indexOf(token) >= 0) return 20;
      // Fuzzy on the name only — the thing the reader is most likely
      // to be half-remembering.
      if (token.length >= 3 && fuzzy(hay.name, token)) return 10;
      return 0;
    }

    function scoreCard(cfg, tokens) {
      var hay = haystackOf(cfg);
      var total = 0;
      for (var i = 0; i < tokens.length; i++) {
        var s = tokenScore(tokens[i], hay);
        if (!s) return 0; // AND semantics: one miss and the card is out
        total += s;
      }
      return total;
    }

    function applyQuery(q) {
      var raw = (q || "").trim();
      var query = raw.toLowerCase();
      searchState.query = query;
      restoreOrder();
      // A live search suspends the style filter — the box is the truth.
      var items = document.querySelectorAll(".pg-nav-item");
      for (var n = 0; n < items.length; n++) {
        items[n].classList.toggle("is-on", false);
      }
      var tokens = query.split(/\s+/).filter(Boolean);
      var hits = [];
      for (var k = 0; k < cards.length; k++) {
        var cfg = cards[k].cfg;
        if (!inScope(cfg)) { cards[k].el.style.display = "none"; continue; }
        var score = !tokens.length ? 1 : scoreCard(cfg, tokens);
        cards[k].el.style.display = score ? "" : "none";
        if (score) hits.push({ card: cards[k], score: score });
      }
      // Rank within each section: best matches first. Section
      // membership never changes — a Login hit stays under Login.
      if (tokens.length) {
        hits.sort(function (a, b) { return b.score - a.score; });
        for (var h = 0; h < hits.length; h++) {
          hits[h].card.el.parentNode.appendChild(hits[h].card.el);
        }
        searchState.ranked = true;
      }
      paintResults(raw, hits.length, tokens);
      highlight(hits, tokens);
      syncSections();
      fadeGrids();
      if (window.__pgSpyPaint) window.__pgSpyPaint();
    }

    /**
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
        title.textContent = "Nothing matches \u201C" + raw + "\u201D";
        body.textContent = "Try a shorter fragment \u2014 \u201Corbit\u201D, \u201Ctoast\u201D, "
          + "\u201Clogin\u201D \u2014 or browse a category.";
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
      fadeHidden(empty, !show);
    }

    /** The taxonomy label for a group id ("forms" -> "Inputs & Forms"). */
    function labelFor(id) {
      var list = (PG.groups && PG.groups.options) ? PG.groups.options() : [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) return list[i].label;
      }
      return id;
    }

    function paintResults(raw, hits, tokens) {
      var results = document.getElementById("pg-results");
      if (results) {
        fadeHidden(results, !raw);
        if (raw) results.textContent = hits + " result" + (hits === 1 ? "" : "s") +
          " for \u201C" + raw + "\u201D";
      }
      paintEmpty(raw, hits);
    }

    // Wrap matched tokens in the card title with <mark>. Titles are
    // repo-authored config names (never user input), rebuilt from
    // textContent — no HTML injection surface. Marks from the previous
    // pass are tracked on the card and removed first, so clearing a
    // query can never leave stale highlights behind.
    function highlight(hits, tokens) {
      for (var k = 0; k < cards.length; k++) {
        var card = cards[k];
        if (!card.nameText) continue;
        // Sweep everything a previous pass inserted before the name
        // text node (marks AND plain runs) — the title's resting
        // children are exactly [nameText, styleTag].
        while (card.nameText.previousSibling) {
          card.nameText.parentNode.removeChild(card.nameText.previousSibling);
        }
        var name = card.cfg.name || "";
        var hitsTokens = card.el.style.display !== "none" ? tokens : [];
        var marks = markSpans(name, hitsTokens);
        if (!marks) {
          if (card.nameText.textContent !== name) card.nameText.textContent = name;
          continue;
        }
        // Rebuild: remove the plain text node, insert mark/text runs
        // before it, keep the node for the next reset.
        var parent = card.nameText.parentNode;
        if (!parent) continue;
        for (var m = 0; m < marks.length; m++) {
          parent.insertBefore(marks[m], card.nameText);
        }
        card.nameText.textContent = "";
      }
    }

    // Split `name` into text/mark runs by case-insensitive token
    // occurrence. Returns null when nothing matches (common case —
    // no DOM churn).
    function markSpans(name, tokens) {
      if (!tokens.length) return null;
      var lower = name.toLowerCase();
      var ranges = [];
      for (var t = 0; t < tokens.length; t++) {
        var idx = lower.indexOf(tokens[t]);
        while (idx >= 0) {
          ranges.push([idx, idx + tokens[t].length]);
          idx = lower.indexOf(tokens[t], idx + tokens[t].length);
        }
      }
      if (!ranges.length) return null;
      ranges.sort(function (a, b) { return a[0] - b[0]; });
      // Drop overlaps.
      var clean = [ranges[0]];
      for (var r = 1; r < ranges.length; r++) {
        if (ranges[r][0] >= clean[clean.length - 1][1]) clean.push(ranges[r]);
      }
      var out = [];
      var pos = 0;
      for (var c = 0; c < clean.length; c++) {
        if (clean[c][0] > pos) {
          var text = document.createTextNode(name.slice(pos, clean[c][0]));
          out.push(text);
        }
        var mark = document.createElement("mark");
        mark.className = "pg-hit";
        mark.textContent = name.slice(clean[c][0], clean[c][1]);
        out.push(mark);
        pos = clean[c][1];
      }
      if (pos < name.length) out.push(document.createTextNode(name.slice(pos)));
      return out;
    }

    function clearSearch() {
      var input = document.getElementById("pg-search-input");
      if (input && input.value) input.value = "";
      searchState.query = "";
      // Keep the clear button in sync with a programmatically emptied
      // box (the input listener only fires on real user input).
      var form = document.getElementById("pg-search");
      if (form) form.classList.remove("has-value");
      /* The clear button itself is driven purely by the form's
         has-value class (visibility + opacity in page.css) — no
         hidden write here: with an author display rule in place the
         attribute would be inert anyway. */
      paintResults("", 0, []);
      highlight([], []);
      // Clearing the query also clears what it filtered — the catalog
      // returns to "all" so the sidebar state and the cards agree.
      restoreOrder();
      for (var k = 0; k < cards.length; k++) cards[k].el.style.display = "";
      var items = document.querySelectorAll(".pg-nav-item");
      for (var n = 0; n < items.length; n++) {
        items[n].classList.toggle("is-on",
          items[n].getAttribute("data-style") === "all");
      }
      syncSections();
      if (window.__pgSpyPaint) window.__pgSpyPaint();
    }

    // Where the first visible card lives — Enter's jump target.
    function firstHit() {
      for (var k = 0; k < cards.length; k++) {
        if (cards[k].el.style.display !== "none") return cards[k].el;
      }
      return null;
    }

    return {
      applyFilter: applyFilter,
      applyQuery: applyQuery,
      clearSearch: clearSearch,
      syncSections: syncSections,
      firstHit: firstHit
    };
  }

  // The sidebar: the permanent map of the library and the page's only
  // filter control. On narrow screens a hamburger slides it in; each entry
  // Intro <-> catalog. Entering the intro hides the catalog; leaving it
  // reveals the sections. The brand wordmark is the way back home.
  function enterIntro() {
    PG.setDest("home");
  }
  function exitIntro() {
    if (!document.body.classList.contains("pg-intro")) return;
    // Leaving home lands in the last catalog the visitor was browsing
    // (animations on first arrival).
    PG.setDest(PG._lastCatalogDest || "animations");
    notifyIntro();
    // One-shot rise for the catalog as it arrives; cleared on end so the
    // class never lingers to replay on later reflows.
    document.body.classList.add("pg-arriving");
    var cards = document.querySelector(".pg-cards");
    if (cards && cards.getAnimations) {
      var anims = cards.getAnimations();
      if (anims.length) {
        anims[anims.length - 1].addEventListener("finish", function () {
          document.body.classList.remove("pg-arriving");
        });
      } else { document.body.classList.remove("pg-arriving"); }
    } else {
      window.setTimeout(function () { document.body.classList.remove("pg-arriving"); }, 320);
    }
    // Cards that need a real measurement render through the lazy
    // activation observer now — it fires the moment the catalog becomes
    // visible, so no manual flush here (that used to draw all 176 at
    // once, the thing lazy activation exists to prevent).
  }
  function isIntro() {
    return document.body.classList.contains("pg-intro");
  }
  // One custom event so other modules (the search's entrance guard)
  // can track intro state without polling classes.
  function notifyIntro() {
    try { document.dispatchEvent(new Event("pg-intro-change")); } catch (e) { /* old engine */ }
  }

  // The intro's search box: real filtering, not a decorative demo. Typing
  // drops you into the catalog with the query applied; Esc clears it and
  // goes home; "/" from anywhere jumps into the box; Enter jumps to the
  // top-ranked result.
  function wireSearch(cards, filter) {
    var form = document.getElementById("pg-search");
    var input = document.getElementById("pg-search-input");
    if (!form || !input) return;
    // Clear button: appears only while the box holds text; one job —
    // empty the box, reset the filter, hand focus back.
    var clearBtn = form.querySelector(".pg-search-clear");
    function syncClear() {
      form.classList.toggle("has-value", !!input.value);
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        input.value = "";
        syncClear();
        filter.clearSearch();
        filter.syncSections();
        input.focus({ preventScroll: true });
      });
    }
    /* The empty panel's one button does whatever emptied the page: a failed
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
    }
    // The row is the target: a tap on its padding or icon still lands
    // in the input instead of dying on dead space.
    form.addEventListener("click", function (e) {
      if (e.target === form || e.target.closest("svg, .pg-search-kbd")) {
        document.getElementById("pg-search-input").focus();
      }
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!input.value.trim()) { exitIntro(); filter.syncSections(); return; }
      filter.applyQuery(input.value);
      exitIntro();
      // Enter is "take me to the best match" — the ranked first hit.
      var first = filter.firstHit();
      if (first) first.scrollIntoView({
        behavior: window.matchMedia &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "center"
      });
    });
    var wasIntro = true;
    input.addEventListener("input", function () {
      syncClear();
      if (!input.value.trim()) {
        if (!isIntro()) { filter.clearSearch(); filter.syncSections(); }
        return;
      }
      filter.applyQuery(input.value);
      // Drop into the catalog on the first keystroke only — re-running
      // the entrance animation per keystroke made typing feel laggy.
      if (wasIntro) { exitIntro(); wasIntro = false; }
    });
    // Keep wasIntro honest when the user leaves/enters by other means
    // (sidebar, brand click) so the next typing episode still entrances.
    document.addEventListener("pg-intro-change", function () {
      wasIntro = isIntro();
    });
    input.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      filter.clearSearch();
      filter.syncSections();
      enterIntro();
    });
    // "/" focuses the search from anywhere, like every docs site. From
    // home it first drops you into the last catalog you were browsing —
    // the search lives on the section pages now.
    document.addEventListener("keydown", function (e) {
      if (e.key !== "/") return;
      var t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      e.preventDefault();
      if (isIntro()) {
        exitIntro();
        window.setTimeout(function () {
          var input = document.getElementById("pg-search-input");
          if (input) input.focus({ preventScroll: true });
        }, 60);
        return;
      }
      var input = document.getElementById("pg-search-input");
      if (input) input.focus({ preventScroll: true });
    });
  }

  PG.makeFilter = makeFilter;
  PG.enterIntro = enterIntro;
  PG.exitIntro = exitIntro;
  PG.isIntro = isIntro;
  PG.wireSearch = wireSearch;
})(typeof window !== "undefined" ? window : this);
