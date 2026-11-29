/*
 * docs-page — renders the Docs destination from the repository's own
 * reference files (docs/STYLES.md, docs/STYLES-UI.md), so the page can
 * never drift from the source: the markdown IS the documentation and
 * this is only a reader for it.
 *
 * What it does:
 *   1. fetches both files (the playground is served over HTTP, which
 *      docs/AGENTS already require for the loaders),
 *   2. renders a deliberately small markdown subset — headings,
 *      paragraphs, bullet lists, fenced code, tables, inline code,
 *      bold and links — which is everything the reference files use,
 *   3. builds the sidebar from the `##` headings, grouped, with ids on
 *      every section so deep links work,
 *   4. adds a "See it live" button per style that jumps to the
 *      playground filtered to that style,
 *   5. keeps the sidebar link of the section you are reading current.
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
  var SOURCES = [
    { url: "../docs/STYLES-UI.md", target: "pg-docs-ui-body", group: "Components",
      icon: "components", demo: true },
    { url: "../docs/STYLES-MOTION.md", target: "pg-docs-motion-body", group: "Loaders & Motion",
      icon: "loaderCircle", demo: false },
    { url: "../docs/STYLES.md", target: "pg-docs-loaders-body", group: "Loaders (per-style)",
      icon: "route", demo: true }
  ];

  /* ---------------- tiny markdown reader ---------------- */

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /** Inline spans: code first (so its content is not bolded/escaped
      twice), then bold, then links. */
  function inline(text) {
    var s = esc(text);
    s = s.replace(/`([^`]+)`/g, function (m, code) {
      return '<code class="pg-docs-inline">' + code + "</code>";
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (m, label, href) {
      var ext = /^https?:/.test(href);
      return '<a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + label + "</a>";
    });
    return s;
  }

  function slug(text) {
    return String(text)
      .toLowerCase()
      .replace(/`/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  /** A heading like "OrbitLoader — `src/styles/orbit-loader.js`" becomes
      "OrbitLoader" for the nav and the id, with the path kept in the
      section for reference. */
  /** "OrbitLoader — `src/styles/orbit-loader.js`" → "OrbitLoader":
      the sidebar entry, with the path kept in the section itself. */
  function headingName(raw) {
    return raw.split("—")[0].replace(/`/g, "").replace(/[-\s\u2014\u2013]+$/, "").trim();
  }

  /** The visible heading keeps the path — useful in a reference — but
      drops the dash left dangling once there is nothing after it. */
  function headingText(raw) {
    return raw.replace(/[\s\u2014\u2013]+$/, "").trim();
  }

  /**
   * Render the subset of markdown the reference files use. Returns
   * { html, sections: [{ name, id, level }] } so the sidebar can be
   * built from exactly what was rendered.
   */
  function render(src, spec) {
    spec = spec || {};
    var lines = String(src).split(/\r?\n/);
    var out = [];
    var sections = [];
    var i = 0;
    var list = [];
    var inCode = false;
    var code = [];
    var para = [];

    function flushPara() {
      if (!para.length) return;
      out.push('<p class="pg-docs-p">' + inline(para.join(" ")) + "</p>");
      para = [];
    }
    function flushList() {
      if (!list.length) return;
      out.push('<ul class="pg-docs-list">' +
        list.map(function (li) { return "<li>" + inline(li) + "</li>"; }).join("") + "</ul>");
      list = [];
    }
    function flushCode() {
      out.push('<pre class="pg-docs-code"><code>' + esc(code.join("\n")) + "</code></pre>");
      code = [];
    }
    function splitRow(row) {
      return row.replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); });
    }

    while (i < lines.length) {
      var ln = lines[i];

      if (/^```/.test(ln)) {
        flushPara(); flushList();
        if (inCode) { flushCode(); inCode = false; }
        else inCode = true;
        i++; continue;
      }
      if (inCode) { code.push(ln); i++; continue; }

      if (!ln.trim()) { flushPara(); flushList(); i++; continue; }

      // table: a header row followed by a separator row
      if (/^\s*\|/.test(ln) && /^\s*\|[\s:|-]+\|?\s*$/.test(lines[i + 1] || "")) {
        flushPara(); flushList();
        var head = splitRow(ln);
        i += 2;
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(splitRow(lines[i])); i++; }
        out.push('<table class="pg-docs-table"><thead><tr>' +
          head.map(function (h) { return "<th>" + inline(h) + "</th>"; }).join("") +
          "</tr></thead><tbody>" +
          rows.map(function (r) {
            return "<tr>" + r.map(function (c) { return "<td>" + inline(c) + "</td>"; }).join("") + "</tr>";
          }).join("") +
          "</tbody></table>");
        continue;
      }

      var h = ln.match(/^(#{1,4})\s+(.*)$/);
      if (h) {
        flushPara(); flushList();
        var level = h[1].length;
        var text = h[2].trim();
        if (level === 1) { i++; continue; }   // the file's own title banner
        if (level === 2) {
          // a style section: this is what the sidebar lists
          var name = headingName(text);
          var id = "doc-" + slug(name);
          sections.push({ name: name, id: id, level: level });
          out.push('<h4 class="pg-docs-h2" id="' + id + '">' + inline(headingText(text)) + "</h4>");
          if (spec.demo !== false) {
            out.push('<button type="button" class="pg-docs-demo" data-demo-style="' + esc(slug(name)) + '">' +
              "See " + esc(name) + " running live</button>");
          }
        } else {
          out.push('<h5 class="pg-docs-h3">' + inline(text) + "</h5>");
        }
        i++; continue;
      }

      if (/^\s*[-*]\s+/.test(ln)) { flushPara(); list.push(ln.replace(/^\s*[-*]\s+/, "")); i++; continue; }

      para.push(ln.trim());
      i++;
    }
    flushPara(); flushList();
    if (inCode) flushCode();

    return { html: out.join("\n"), sections: sections };
  }

  /* ---------------- sidebar ---------------- */

  function buildNav(container, groups) {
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

  var rail = null;

  /* ---------------- scrollspy ---------------- */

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

  /* ---------------- boot ---------------- */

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
      var res = render(text, spec);
      var host = document.getElementById(spec.target);
      if (host) host.innerHTML = res.html;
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
    rail = document.getElementById("pg-docs-rail");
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
        // must scroll like the sidebar does — a hash change would be read by
        // the destination router as "go to a different page".
        var jump = e.target.closest('a[href^="#doc-"]');
        if (!jump) return;
        e.preventDefault();
        var target = document.getElementById(jump.getAttribute("href").slice(1));
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    wireCopyButtons();

    if (!navHost) return;
    var baseLinks = [
      { name: "Start here", id: "docs-start" },
      { name: "MCP server", id: "docs-mcp" }
    ];

    if (!global.fetch) {
      fail("pg-docs-loaders-body", "This browser cannot fetch the reference files.");
      fail("pg-docs-ui-body", "This browser cannot fetch the reference files.");
      buildNav(navHost, [{ label: "Getting started", links: baseLinks }]);
      return;
    }

    Promise.all(SOURCES.map(loadSource)).then(function (results) {
      var groups = [{ label: "Getting started", links: baseLinks }];
      for (var i = 0; i < results.length; i++) {
        groups.push({ label: results[i].label, links: results[i].links });
      }
      groups.push({ label: "More", links: [{ name: "Elsewhere", id: "docs-links" }] });
      buildNav(navHost, groups);
      watchSpy(navHost.querySelectorAll("a[data-doc-link]"));
    });
  }

  PG.docsInit = init;
  PG.docsRender = render;   // exported for the harness

  // The MCP band's Copy button must work before the catalog finishes
  // building 168 cards (that init can take a moment on a first, cold
  // load) — it only needs its own markup, so it wires on its own.
  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", wireCopyButtons);
  } else {
    wireCopyButtons();
  }
})(typeof window !== "undefined" ? window : undefined);
