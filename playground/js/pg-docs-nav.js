/*!
 * pg-docs-nav — the Docs destination's sidebar and the tab system it
 * drives. Split out of docs-page.js (which hit this project's 400-line
 * ceiling) — a clean boundary from the fetch/markdown/boot logic that
 * stayed there.
 *
 * The Docs destination used to be one long scroll: a sidebar link
 * smooth-scrolled you down a several-thousand-pixel page and a scrollspy
 * guessed which heading you were reading. That read like a page losing
 * your place every click. It is tabs now: each `##` heading of a source
 * (and each static section) is a pane; clicking a sidebar link swaps the
 * pane with a page transition — old fades, new rises — the way a route
 * change feels, and the hash tracks the open pane so deep links and
 * reloads land on the same page.
 *
 * `rail` (the mobile drawer element) is passed in rather than shared
 * through a module-level variable, so this file has no hidden coupling
 * to when docs-page.js happens to look it up.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /* Group a rendered source body into panes: each h4[id^="doc-"] starts
     one; the content after it (until the next heading) belongs to it.
     Content before the first heading joins the first pane so nothing
     is orphaned. Static sections (#docs-start, #docs-mcp, #docs-links)
     are already self-contained panes by virtue of being sections. */
  function panify(bodyDiv) {
    var children = [].slice.call(bodyDiv.childNodes);
    var panes = [];
    var current = null;
    for (var i = 0; i < children.length; i++) {
      var node = children[i];
      var isHead = node.nodeType === 1 && node.tagName === "H4" &&
        node.id && node.id.indexOf("doc-") === 0;
      if (isHead || !current) {
        current = global.document.createElement("div");
        current.className = "pg-docs-pane";
        if (isHead) current.setAttribute("data-pane-id", node.id);
        bodyDiv.appendChild(current);
        panes.push(current);
      }
      current.appendChild(node);
    }
    return panes;
  }

  function buildNav(container, groups, rail) {
    container.innerHTML = groups.map(function (g, gi) {
      if (!g.links.length) return "";
      var icon = g.icon && PG.ICONS ? PG.ICONS[g.icon] || "" : "";
      var collapsible = g.links.length > 2 && g.collapsible !== false;
      var head = collapsible
        ? '<button type="button" class="pg-docs-group-label is-toggle" aria-expanded="true" ' +
          'aria-controls="pg-docs-group-' + gi + '">' + icon + "<span>" + esc(g.label) + "</span>" +
          PG.ICON_CHEVRON + "</button>"
        : '<p class="pg-docs-group-label">' + icon + "<span>" + esc(g.label) + "</span></p>";
      return '<div class="pg-docs-group">' + head +
        '<ul class="pg-docs-links" id="pg-docs-group-' + gi + '">' +
        g.links.map(function (l) {
          return '<li><a href="#' + l.id + '" data-doc-link="' + l.id + '">' + esc(l.name) + "</a></li>";
        }).join("") +
        "</ul></div>";
    }).join("");
    // Collapsing a group is a reading aid, not navigation: the links stay
    // in the DOM so search and deep links keep working.
    container.addEventListener("click", function (e) {
      var head = e.target.closest ? e.target.closest(".pg-docs-group-label.is-toggle") : null;
      if (!head) return;
      var group = head.parentNode;
      var open = group.classList.toggle("is-collapsed");
      head.setAttribute("aria-expanded", open ? "false" : "true");
    });
    // A sidebar link switches the pane — it never scrolls the page and
    // never changes the hash the destination router reads (replaceState
    // only, so the router's hashchange listener stays quiet).
    container.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a[data-doc-link]") : null;
      if (!a) return;
      e.preventDefault();
      PG.docsActivate(a.getAttribute("data-doc-link"));
      if (global.innerWidth < 1000 && rail) rail.classList.remove("is-open");
    });
  }

  var current = null;
  var currentLink = null;

  /* Show one pane, hide the rest, transition the swap. The old pane
     fades down and out (120ms) while the new one rises in (240ms) —
     a page change, not a teleport. Reduced motion: instant swap. */
  function activate(id) {
    var target = global.document.getElementById(id);
    if (!target) return false;
    /* Arm the tab system on first activation: the CSS only hides
       non-active panes under .pg-docs-tabbed, so a world where this
       module never runs still renders every page (long-scroll fallback). */
    var host = global.document.querySelector(".pg-docs");
    if (host && !host.classList.contains("pg-docs-tabbed")) {
      host.classList.add("pg-docs-tabbed");
    }
    var pane = target.classList.contains("pg-docs-pane") ? target
      : target.closest(".pg-docs-pane") || target;
    if (pane === current) {
      markLink(id);
      return true;
    }
    var reduced = global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (current && !reduced) {
      var leaving = current;
      leaving.classList.add("pg-docs-leave");
      global.setTimeout(function () {
        leaving.classList.remove("pg-docs-leave", "is-active");
      }, 130);
    } else if (current) {
      current.classList.remove("is-active");
    }
    var panes = global.document.querySelectorAll(".pg-docs-pane, .pg-docs-section");
    for (var i = 0; i < panes.length; i++) {
      if (panes[i] !== pane && panes[i] !== current) panes[i].classList.remove("is-active");
    }
    pane.classList.add("is-active");
    if (!reduced) pane.classList.add("pg-docs-enter");
    current = pane;
    markLink(id);
    /* The new page starts at the top of the docs area — a pane swap is a
       page change, not a scroll position to preserve. */
    var main = global.document.querySelector(".pg-docs-main");
    /* offsetParent is null while the docs destination is hidden — the
       activation that runs at boot must not scroll a page it cannot see. */
    if (main && main.offsetParent) {
      var top = main.getBoundingClientRect().top + global.scrollY - 76;
      if (Math.abs(global.scrollY - top) > 40) global.scrollTo(0, Math.max(0, top));
    }
    if (reduced || !pane.classList.contains("pg-docs-enter")) {
      /* nothing to clean up */
    } else {
      global.setTimeout(function () { pane.classList.remove("pg-docs-enter"); }, 260);
    }
    /* Only write the hash while the docs destination is open — the boot
       activation runs on the home page too, and it must not clobber a
       deep link like #animations with a pane hash nobody can see. */
    var open = global.document.body.classList.contains("pg-docs-open");
    if (open && global.history && global.history.replaceState) {
      global.history.replaceState(null, "", "#" + id);
    }
    return true;
  }

  function markLink(id) {
    var links = global.document.querySelectorAll("a[data-doc-link]");
    for (var i = 0; i < links.length; i++) {
      var on = links[i].getAttribute("data-doc-link") === id;
      links[i].classList.toggle("is-current", on);
      if (on) links[i].setAttribute("aria-current", "location");
      else links[i].removeAttribute("aria-current");
      if (on) currentLink = links[i];
    }
  }

  /* Deep links and reloads: open the pane the hash names. Returns false
     when the hash is not a docs pane (the destination router's business). */
  function activateFromHash() {
    var h = (global.location.hash || "").replace("#", "");
    if (!h) return false;
    var el = global.document.getElementById(h);
    if (!el) return false;
    var pane = el.classList.contains("pg-docs-pane") ? el
      : el.closest(".pg-docs-pane");
    if (!pane && !el.classList.contains("pg-docs-section")) return false;
    var id = pane && pane.getAttribute("data-pane-id") ? pane.getAttribute("data-pane-id")
      : (pane ? (pane.querySelector("[id]") || pane).id : h);
    return activate(id);
  }

  /* Last-resort guarantee: whenever the docs destination opens, some
     page must be visible. If activation was ever lost (a stale module
     mix, an interrupted boot, a pane left hidden by a failed swap),
     opening Docs re-activates the hash pane or Start here. A blank docs
     destination is the one state this page must never reach. */
  function ensureOpen() {
    var host = global.document.querySelector(".pg-docs");
    if (!host) return;
    var openPane = host.querySelector(".pg-docs-pane.is-active, .pg-docs-section.is-active");
    if (openPane && openPane.offsetHeight > 0) return;
    if (!activateFromHash()) activate("docs-start");
  }

  PG.docsBuildNav = buildNav;
  PG.docsPanify = panify;
  PG.docsActivate = activate;
  PG.docsActivateFromHash = activateFromHash;
  PG.docsEnsureOpen = ensureOpen;
})(typeof window !== "undefined" ? window : this);
