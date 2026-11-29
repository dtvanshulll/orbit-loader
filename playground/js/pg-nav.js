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

    // "All styles" lives at the top of the map — the reset for any filter.
    // Its badge is the number of cards a style filter can actually reach:
    // pure style demos only, per the primary-category rule in pg-data.js
    // (scene cards belong to their own category, never to a style).
    if (lists.animations) {
      var allItem = document.createElement("a");
      allItem.href = "#";
      allItem.className = "pg-nav-item is-on";
      allItem.setAttribute("data-style", "all");
      allItem.appendChild(document.createTextNode("All styles"));
      var allN = 0;
      for (var ac = 0; ac < cards.length; ac++) {
        if (!cards[ac].cfg.category) allN++;
      }
      var allBadge = document.createElement("span");
      allBadge.className = "pg-nav-n";
      allBadge.textContent = allN;
      allItem.appendChild(allBadge);
      allItem.addEventListener("click", function (e) {
        e.preventDefault();
        filter.applyFilter("all");
        exitIntro();
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (window.matchMedia("(max-width: 999px)").matches) {
          document.body.classList.remove("pg-sidebar-open");
          btn.setAttribute("aria-expanded", "false");
        }
      });
      lists.animations.appendChild(allItem);
    }
  
    SECTIONS.forEach(function (sec) {
      var list = lists[sec.label === "Components" ? "components" : "animations"];
      if (!list) return;
      // Group label carries its count — the sidebar reads as a map of
      // the library at a glance. The tally sums the same per-style card
      // counts the items show (pure style demos only), so the group
      // number and its rows can never disagree.
      if (!list.__tlCount) list.__tlCount = { el: null, n: 0 };
      var tally = list.__tlCount;
      if (!tally.el) {
        var labelEl = list.previousElementSibling;
        if (labelEl) {
          tally.el = document.createElement("span");
          tally.el.className = "pg-nav-count";
          labelEl.appendChild(tally.el);
        }
      }
      sec.styles.forEach(function (style) {
        var label = style.charAt(0).toUpperCase() + style.slice(1);
        // Per-style demo count through the primary-category rule: only
        // cards WITHOUT a category belong to a style. Before this, a
        // Login scene powered by the input loader was counted — and
        // shown — under Input.
        var n = 0;
        for (var ci = 0; ci < cards.length; ci++) {
          if (!cards[ci].cfg.category && cards[ci].cfg.style === style) n++;
        }
        // A style whose demos all live in scene categories (Zoom and
        // SpeedDial ship only as Gallery / Application Shell blocks)
        // has nothing to filter here — a 0-badge row would promise an
        // empty page.
        if (n === 0) return;
        tally.n += n;
        var a = document.createElement("a");
        a.href = "#";
        a.className = "pg-nav-item";
        a.setAttribute("data-style", style);
        a.appendChild(document.createTextNode(label));
        var badge = document.createElement("span");
        badge.className = "pg-nav-n";
        badge.textContent = n;
        a.appendChild(badge);
        a.addEventListener("click", function (e) {
          e.preventDefault();
          filter.applyFilter(style);
          exitIntro();
          scrollToSection(style);
        });
        list.appendChild(a);
      });
      if (tally.el) tally.el.textContent = tally.n;
    });
  // The components-library group: one item per scene category. Same
  // contract as the style items — filter AND jump — but the filter key
  // is "cat:<category>" and the jump goes straight to the section.
  var sceneList = document.getElementById("pg-nav-scenes");
  if (sceneList) {
    var labelEl = sceneList.previousElementSibling;
    if (labelEl) {
      var count = document.createElement("span");
      count.className = "pg-nav-count";
      // The group badge counts the cards actually in the library's
      // component scenes — not the number of category names.
      var sceneCards = 0;
      for (var sc = 0; sc < cards.length; sc++) {
        if (cards[sc].cfg.category) sceneCards++;
      }
      count.textContent = sceneCards;
      labelEl.appendChild(count);
    }
    SCENE_SECTIONS.forEach(function (label) {
      var a = document.createElement("a");
      a.href = "#";
      a.className = "pg-nav-item";
      a.setAttribute("data-style", "cat:" + label.toLowerCase());
      a.appendChild(document.createTextNode(label));
      var want = label.toLowerCase();
      var n = 0;
      for (var ci = 0; ci < cards.length; ci++) {
        if ((cards[ci].cfg.category || "").toLowerCase() === want) n++;
      }
      var badge = document.createElement("span");
      badge.className = "pg-nav-n";
      badge.textContent = n;
      a.appendChild(badge);
      a.addEventListener("click", function (e) {
        e.preventDefault();
        filter.applyFilter("cat:" + label.toLowerCase());
        exitIntro();
        var el = document.getElementById("sec-" + slugify(label));
        if (el) el.scrollIntoView({
          behavior: window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start"
        });
        if (window.matchMedia("(max-width: 999px)").matches) {
          document.body.classList.remove("pg-sidebar-open");
          var menuBtn = document.getElementById("pg-menu-btn");
          if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
        }
      });
      sceneList.appendChild(a);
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
