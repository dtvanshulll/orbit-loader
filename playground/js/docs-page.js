/*
 * docs-page — renders the Docs destination from the repository's own
 * reference files (docs/STYLES.md, docs/STYLES-UI.md), so the page can
 * never drift from the source: the markdown IS the documentation and
 * this is only a reader for it.
 *
 * What it does:
 *   1. fetches both files (the playground is served over HTTP, which
 *      docs/AGENTS already require for the loaders),
 *   2. hands them to pg-docs-render.js's markdown subset renderer,
 *   3. builds the sidebar via pg-docs-nav.js from the `##` headings it
 *      got back, grouped, with ids on every section so deep links work,
 *   4. adds a "See it live" button per style that jumps to the
 *      playground filtered to that style,
 *   5. keeps the sidebar link of the section you are reading current
 *      (also pg-docs-nav.js).
 *
 * The markdown renderer and the sidebar were split into their own files
 * (pg-docs-render.js, pg-docs-nav.js) once this file hit the project's
 * 400-line ceiling — what's left here is fetch/boot/copy, the parts that
 * actually talk to the network and the DOM lifecycle.
 *
 * If fetch fails (file:// or a missing file) it says so in place rather
 * than rendering half a page.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var doc = global.document;

  /* The sidebar order is the order of this list: Components first, then
     the Loaders & Motion guide (the map, lifecycle and rules), then the
     per-style reference. The guide renders without its own "see it
     running" buttons — it is documentation, not a demo shelf. */
  /* MCP sits directly under Start here: the first thing an agent-minded
     reader needs is how to point their tool at this catalog. */
  var SOURCES = [
    { url: "../docs/MCP.md", target: "pg-docs-mcp-body", group: "MCP server",
      icon: "plug", demo: false },
    { url: "../docs/STYLES-UI.md", target: "pg-docs-ui-body", group: "UI styles",
      icon: "components", demo: true },
    { url: "../docs/STYLES-MOTION.md", target: "pg-docs-motion-body", group: "Loaders & Motion",
      icon: "loaderCircle", demo: false },
    { url: "../docs/STYLES.md", target: "pg-docs-loaders-body", group: "Loader reference",
      icon: "route", demo: true },
    { url: "../docs/MICRO-ANIMATIONS.md", target: "pg-docs-micro-body", group: "Micro animations",
      icon: "sparkles", demo: false }
  ];

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function fail(target, message) {
    var el = document.getElementById(target);
    if (!el) return;
    el.innerHTML = '<p class="pg-docs-loading">' + esc(message) + "</p>";
  }

  function loadSource(spec) {
    return global.fetch(spec.url, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error(spec.url + " — " + r.status);
      return r.text();
    }).then(function (text) {
      var res = PG.docsRender(text, spec);
      var host = document.getElementById(spec.target);
      if (host) {
        host.innerHTML = res.html;
        /* Each `##` heading becomes its own pane — the sidebar switches
           pages, it does not scroll one long file (see pg-docs-nav.js). */
        if (PG.docsPanify) PG.docsPanify(host);
      }
      PG.docsRaw = PG.docsRaw || {};
      PG.docsRaw[spec.target] = text;
      return { label: spec.group, icon: spec.icon, links: res.sections };
    }).catch(function (err) {
      // A file:// page cannot fetch; say so instead of showing nothing.
      fail(spec.target, "Could not load " + spec.url + " (" + err.message + "). Serve the playground over HTTP to see the reference.");
      return { label: spec.group, links: [] };
    });
  }

  function jumpToDemo(styleSlug) {
    // The card ids are style-prefixed; the search box filters by text, so
    // the cheapest accurate jump is the destination plus a search term.
    var dest = "animations";
    var comp = ["search", "modal", "accordion", "drawer", "dropdown", "input",
      "stepper", "tooltip", "timeline", "command", "checkbox", "radio", "slider",
      "switch", "highlight", "compare", "like", "flip", "typewriter", "zoom",
      "speeddial", "banner"];
    var style = styleSlug.replace(/-loader$/, "").replace(/([a-z]+)-.*$/, "$1");
    if (comp.indexOf(style) >= 0) dest = "components";
    var input = document.getElementById("pg-search-input");
    if (PG.setDest) PG.setDest(dest);
    if (input) {
      input.value = styleSlug.replace(/loader$/, "").replace(/-/g, " ");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    var main = document.getElementById("cards");
    if (main && main.scrollIntoView) main.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /** Copy text without lying about it: try the async clipboard, fall
      back to a hidden textarea, and only claim success when one of them
      actually worked (a page on http:// or an unfocused document has no
      clipboard access, and reporting "Copied" there loses trust). */
  function copyText(text, onDone) {
    function fallback() {
      var ta = doc.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:-1000px;left:-1000px";
      doc.body.appendChild(ta);
      var ok = false;
      try {
        ta.select();
        ok = doc.execCommand("copy");
      } catch (e) { ok = false; }
      doc.body.removeChild(ta);
      onDone(ok);
    }
    if (global.navigator.clipboard && global.navigator.clipboard.writeText) {
      try {
        global.navigator.clipboard.writeText(text).then(function () { onDone(true); }, fallback);
        return;
      } catch (e) { /* fall through */ }
    }
    fallback();
  }

  function wireCopyButtons() {
    var btns = document.querySelectorAll("[data-copy-mcp]");
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        if (btn.getAttribute("data-copy-wired")) return;   // idempotent
        btn.setAttribute("data-copy-wired", "1");
        btn.addEventListener("click", function () {
          var figure = btn.closest(".pg-mcp-snippet");
          var code = figure ? figure.querySelector("code") : null;
          var text = code ? code.textContent : "";
          var was = btn.textContent;
          copyText(text, function (ok) {
            btn.textContent = ok ? "Copied" : "Press Ctrl+C";
            btn.classList.toggle("is-done", ok);
            global.setTimeout(function () {
              btn.textContent = was;
              btn.classList.remove("is-done");
            }, 1400);
          });
        });
      })(btns[i]);
    }
  }

  function init() {
    var rail = document.getElementById("pg-docs-rail");
    var navHost = document.getElementById("pg-docs-nav");
    var toggle = document.getElementById("pg-docs-toggle");
    var main = document.querySelector(".pg-docs-main");

    if (toggle && rail) {
      toggle.addEventListener("click", function () {
        var open = rail.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    // "See it live" is delegated: the buttons are rendered after fetch.
    if (main) {
      main.addEventListener("click", function (e) {
        if (!e.target.closest) return;
        var btn = e.target.closest("[data-demo-style]");
        if (btn) { jumpToDemo(btn.getAttribute("data-demo-style")); return; }
        // Cross-links inside the guide ("[OrbitLoader](#doc-orbitloader)")
        // switch to the pane that holds the target, then bring the anchor
        // into view inside it — a hash change would be read by the
        // destination router as "go to a different page".
        var jump = e.target.closest('a[href^="#doc-"]');
        if (!jump) return;
        e.preventDefault();
        var target = document.getElementById(jump.getAttribute("href").slice(1));
        if (!target) return;
        var pane = target.closest(".pg-docs-pane");
        if (pane && pane.getAttribute("data-pane-id")) {
          PG.docsActivate(pane.getAttribute("data-pane-id"));
        }
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    wireCopyButtons();

    /* Show Start here immediately — before any fetch resolves. A pane
       swap is display toggling, so the docs destination is never empty,
       not even for the instant the sources are in flight (and if a
       source fails, the reader still has a page). */
    var hashHit = PG.docsActivateFromHash && PG.docsActivateFromHash();
    if (!hashHit) PG.docsActivate("docs-start");
    /* A pane deep link (#doc-toastloader) is also a route: open the docs
       destination, not just the pane inside the hidden one. */
    if (hashHit && PG.setDest) PG.setDest("docs");

    if (!navHost) return;
    var baseLinks = [
      { name: "Installation", id: "docs-start" }
    ];

    if (!global.fetch) {
      fail("pg-docs-loaders-body", "This browser cannot fetch the reference files.");
      fail("pg-docs-ui-body", "This browser cannot fetch the reference files.");
      PG.docsBuildNav(navHost, [{ label: "Install", links: baseLinks }], rail);
      if (!(PG.docsActivateFromHash && PG.docsActivateFromHash())) {
        PG.docsActivate("docs-start");
      }
      return;
    }

    Promise.all(SOURCES.map(loadSource)).then(function (results) {
      var groups = [{ label: "Install", links: baseLinks }];
      for (var i = 0; i < results.length; i++) {
        groups.push({ label: results[i].label, links: results[i].links });
      }
      groups.push({ label: "More", links: [{ name: "Elsewhere", id: "docs-links" }] });
      PG.docsBuildNav(navHost, groups, rail);
      if (PG.docsWireCopyMenus) PG.docsWireCopyMenus();
      // A deep link into a rendered pane (the boot activation above can
      // only reach the static sections) — activate() is a no-op when the
      // pane is already open.
      PG.docsActivateFromHash();
    });
  }

  PG.docsInit = init;
  PG.docsCopyText = copyText;   // shared with pg-docs-copy.js

  // The MCP band's Copy button must work before the catalog finishes
  // building 168 cards (that init can take a moment on a first, cold
  // load) — it only needs its own markup, so it wires on its own.
  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", wireCopyButtons);
  } else {
    wireCopyButtons();
  }
})(typeof window !== "undefined" ? window : undefined);
