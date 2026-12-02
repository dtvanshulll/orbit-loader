/*!
 * pg-docs-nav — the Docs destination's sidebar: builds the grouped link
 * list from the sections each source rendered, and keeps the current
 * section highlighted as you scroll. Split out of docs-page.js (which hit
 * this project's 400-line ceiling) — a clean boundary from the
 * fetch/markdown/boot logic that stayed there.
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
    // in the DOM so search, scrollspy and deep links keep working.
    container.addEventListener("click", function (e) {
      var head = e.target.closest ? e.target.closest(".pg-docs-group-label.is-toggle") : null;
      if (!head) return;
      var group = head.parentNode;
      var open = group.classList.toggle("is-collapsed");
      head.setAttribute("aria-expanded", open ? "false" : "true");
    });
    // In-page jumps must not fight the destination router: they scroll,
    // they do not change the hash the router reads.
    container.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a[data-doc-link]") : null;
      if (!a) return;
      e.preventDefault();
      var el = document.getElementById(a.getAttribute("data-doc-link"));
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
      if (global.innerWidth < 1000 && rail) rail.classList.remove("is-open");
    });
  }

  function watchSpy(links) {
    if (!("IntersectionObserver" in global)) return;
    var map = {};
    for (var i = 0; i < links.length; i++) {
      map[links[i].getAttribute("data-doc-link")] = links[i];
    }
    var current = null;
    var io = new global.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var link = map[entry.target.id];
        if (!link || link === current) return;
        if (current) current.classList.remove("is-current");
        current = link;
        link.classList.add("is-current");
      });
    }, { rootMargin: "-72px 0px -70% 0px", threshold: 0 });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  PG.docsBuildNav = buildNav;
  PG.docsWatchSpy = watchSpy;
})(typeof window !== "undefined" ? window : this);
