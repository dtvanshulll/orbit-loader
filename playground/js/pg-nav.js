/*!
 * pg-nav — sidebar drawer, section jump, scrollspy. Part of the old playground.js, split under the 400-line ceiling;
 * see pg-data.js for the module map.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var exitIntro = PG.exitIntro;
  var SECTIONS = PG.SECTIONS;
  var SCENE_SECTIONS = PG.SCENE_SECTIONS;
  var sectionFor = PG.sectionFor;
  var slugify = PG.slugify;
  function wireNavDrawer(cards, filter) {
    var sidebar = document.getElementById("pg-sidebar");
    var btn = document.getElementById("pg-menu-btn");
    if (!sidebar || !btn) return;

    // Fixed sidebar on desktop; on narrow screens it slides in and the
    // hamburger toggles it. No backdrop drawer — the nav is chrome, not
    // a component demo.
    function isNarrow() {
      return window.matchMedia("(max-width: 999px)").matches;
    }
    function isOpen() {
      return document.body.classList.contains("pg-sidebar-open");
    }
    function openNav() {
      document.body.classList.add("pg-sidebar-open");
      btn.setAttribute("aria-expanded", "true");
      btn.setAttribute("aria-label", "Close navigation");
      // Move focus into the panel so keyboard users aren't left behind it.
      var first = sidebar.querySelector(".pg-nav-item");
      if (first) first.focus({ preventScroll: true });
    }
    function closeNav(returnFocus) {
      document.body.classList.remove("pg-sidebar-open");
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-label", "Open navigation");
      if (returnFocus) btn.focus({ preventScroll: true });
    }

    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "pg-sidebar");
    btn.addEventListener("click", function () {
      if (isOpen()) closeNav(true);
      else openNav();
    });

    // Esc closes the panel and returns focus; Tab cycles inside it while
    // it's open, so focus can't wander onto the page behind the overlay.
    document.addEventListener("keydown", function (e) {
      if (!isNarrow() || !isOpen()) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeNav(true);
        return;
      }
      if (e.key !== "Tab") return;
      var focusable = sidebar.querySelectorAll("a[href], button");
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    sidebar.addEventListener("click", function (e) {
      if (e.target.closest("a") && isNarrow()) closeNav(false);
    });

    var lists = { animations: document.getElementById("pg-nav-animations"),
                  components: document.getElementById("pg-nav-components") };

    /* The catalog's grouping lives here, in the sidebar: one collapsible
       header per functional group with its style rows beneath, and an "All"
       row above them as the reset. pg-groups owns that build so the order,
       labels and counts come from catalog/groups.js; this module only hands it
       the things the page alone can do. */
    if (PG.groups && PG.groups.build) {
      PG.groups.build(cards, {
        filter: filter,
        exitIntro: exitIntro,
        jumpTo: scrollToSection,
        toTop: function () {
          window.scrollTo({ top: 0, behavior: "smooth" });
          if (window.matchMedia("(max-width: 999px)").matches) closeNav(false);
        }
      });
    }
  }

  // Section anchors: clicking a sidebar item filters AND jumps to that
  // style's group, so the nav works as a map instead of a blind filter.
  function scrollToSection(style) {
    var sec = sectionFor(style);
    if (!sec) return;
    var el = document.getElementById("sec-" + slugify(sec.label));
    if (!el) return;
    el.scrollIntoView({
      behavior: window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  }

  // Scrollspy: the sidebar marks whichever section owns the top of the
  // viewport, so the reader always knows where they are in the library.
  // Two layers agree at all times:
  //   is-current — the coarse group heading (Animations / Components …)
  //   is-here    — the individual nav item whose cards sit at the reading
  //                line right now. Scrolling is navigation here: the rail
  //                must follow the viewport, or the sidebar lies about
  //                where the reader is. The active FILTER stays is-on —
  //                a different state, styled separately.
  function wireSectionSpy(sections, cards) {
    var groups = document.querySelectorAll(".pg-nav-group");
    if (!groups.length) return;
    var SPY_LINE = 180;
    // Sections map onto sidebar groups by name: everything that isn't the
    // Components section lives under the Animations heading.
    function groupFor(sec) {
      var want = sec.label === "Components" ? "components" : "animations";
      for (var i = 0; i < groups.length; i++) {
        if (groups[i].textContent.toLowerCase().indexOf(want) === 0) return groups[i];
      }
      return null;
    }
    var raf = 0;
    var lastKey = null;
    function itemFor(key) {
      // The key arrives as "style:x" or "cat:y"; nav items store bare
      // style names or "cat:y". Only an item in a VISIBLE rail counts —
      // other destinations' rails hold the same DOM but are hidden.
      var bare = key.indexOf("style:") === 0 ? key.slice(6) : key;
      var items = document.querySelectorAll('.pg-nav-item[data-style="' + bare + '"]');
      for (var i = 0; i < items.length; i++) {
        if (items[i].offsetParent) return items[i];
      }
      return null;
    }
    function paint() {
      raf = 0;
      var best = null;
      // The section that most recently crossed the spy line — i.e. the one
      // with the LARGEST top that is still above it. (Picking the smallest
      // top would report the very first section no matter how far you've
      // scrolled, because every earlier top is a bigger negative.)
      var bestTop = -Infinity;
      var firstVisible = null;
      for (var i = 0; i < sections.length; i++) {
        var el = sections[i].el;
        // Skip sections emptied by a filter — they collapse to 0 height and
        // would otherwise always win.
        if (!el.offsetHeight) continue;
        var top = el.getBoundingClientRect().top;
        if (!firstVisible) firstVisible = sections[i];
        if (top <= SPY_LINE && top > bestTop) { best = sections[i]; bestTop = top; }
      }
      // Nothing has crossed the line yet (page top): the first section is it.
      if (!best) best = firstVisible;
      if (best) {
        var cur = groupFor(best);
        for (var j = 0; j < groups.length; j++) {
          groups[j].classList.toggle("is-current", groups[j] === cur);
        }
      }
      // Per-item spy, resolved section first: the section owning the
      // reading line decides which part of the library the reader is in,
      // then its first card names the nav item. Jumping to a section puts
      // its head just under the sticky header (scroll-margin), so the
      // line must sit below that head or the previous section keeps
      // winning.
      var SEC_LINE = 240;
      var curSec = null, curSecTop = -Infinity;
      for (var s2 = 0; s2 < sections.length; s2++) {
        var sel = sections[s2].el;
        if (!sel.offsetHeight) continue;
        var stop = sel.getBoundingClientRect().top;
        if (stop <= SEC_LINE && stop > curSecTop) { curSec = sections[s2]; curSecTop = stop; }
      }
      if (!curSec) curSec = firstVisible;
      var lineCard = null;
      for (var c = 0; c < cards.length; c++) {
        var card = cards[c];
        if (!card.el.style || card.el.style.display === "none") continue;
        if (!card.el.offsetHeight) continue;
        if (curSec && curSec.el && !curSec.el.contains(card.el)) continue;
        lineCard = card;
        // The first card still below the reading line — anything earlier
        // in the section has scrolled past.
        if (card.el.getBoundingClientRect().bottom > SEC_LINE) break;
      }
      if (!lineCard) {
        for (var c2 = 0; c2 < cards.length; c2++) {
          if (cards[c2].el.style.display !== "none" && cards[c2].el.offsetHeight) { lineCard = cards[c2]; break; }
        }
      }
      var key = lineCard ? PG.primaryKeyOf(lineCard.cfg) : null;
      if (key === lastKey) return;
      lastKey = key;
      var items = document.querySelectorAll(".pg-nav-item");
      for (var n = 0; n < items.length; n++) {
        var mine = key && items[n].getAttribute("data-style") ===
          (key.indexOf("style:") === 0 ? key.slice(6) : key);
        items[n].classList.toggle("is-here", !!mine && items[n] === itemFor(key));
      }
    }
    function onScroll() {
      if (!raf) raf = window.requestAnimationFrame(paint);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // A destination switch or filter change rewrites which cards are
    // visible — the spy must re-read the page immediately, not wait for
    // the next scroll tick.
    document.addEventListener("pg-dest-change", onScroll);
    window.__pgSpyPaint = paint;
    paint();

    // Header elevation: the sticky bar only casts a shadow once content
    // has actually passed beneath it. Toggled here because this module
    // already owns the page's scroll listening.
    var headerEl = document.querySelector(".pg-header");
    window.addEventListener("scroll", function () {
      if (headerEl) headerEl.classList.toggle("is-scrolled", window.scrollY > 4);
    }, { passive: true });
  }

  PG.wireNavDrawer = wireNavDrawer;
  PG.scrollToSection = scrollToSection;
  PG.wireSectionSpy = wireSectionSpy;
})(typeof window !== "undefined" ? window : this);
