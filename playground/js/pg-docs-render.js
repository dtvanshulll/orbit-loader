/*!
 * pg-docs-render — the tiny markdown reader behind the Docs destination.
 * Split out of docs-page.js (which hit this project's 400-line ceiling):
 * this is pure parsing with no DOM side effects beyond building an HTML
 * string, a clean boundary from the fetch/nav/boot logic that stayed in
 * docs-page.js.
 *
 * Renders a deliberately small markdown subset — headings, paragraphs,
 * bullet lists, fenced code, tables, inline code, bold and links — which
 * is everything the reference files (docs/STYLES*.md) actually use.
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

  /** Inline spans: code first (so its content is not bolded/escaped
      twice), then bold, then links. */
  function inline(text) {
    var s = esc(text);
    s = s.replace(/`([^`]+)`/g, function (m, code) {
      return '<code class="pg-docs-inline">' + code + "</code>";
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    /* Images: ![alt](src "title") renders as a framed figure with the
       alt text as its caption — docs may embed screenshots; a raw img
       dropped on the page would read as broken layout. */
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g,
      function (m, alt, src, title) {
        var cap = title || alt;
        return '<figure class="pg-docs-figure"><img src="' + src + '" alt="' +
          alt + '" loading="lazy">' +
          (cap ? '<figcaption>' + cap + '</figcaption>' : "") + "</figure>";
      });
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

  /** "OrbitLoader — `src/styles/orbit-loader.js`" → "OrbitLoader":
      the sidebar entry, with the path kept in the section itself. */
  function headingName(raw) {
    return raw.split("—")[0].replace(/`/g, "").replace(/[-\s—–]+$/, "").trim();
  }

  /** The visible heading keeps the path — useful in a reference — but
      drops the dash left dangling once there is nothing after it. */
  function headingText(raw) {
    return raw.replace(/[\s—–]+$/, "").trim();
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
      out.push('<div class="pg-docs-code">' +
        '<button type="button" class="pg-docs-code-copy" data-copy-code aria-label="Copy code">' +
        (PG.docsCodeCopyIcon || "") + "</button>" +
        "<pre><code>" + esc(code.join("\n")) + "</code></pre></div>");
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

      // a line that is only an image: emit the figure at block level —
      // a <figure> inside a <p> is invalid HTML and browsers will split it
      if (/^\s*!\[[^\]]*\]\([^)]+\)\s*$/.test(ln)) {
        flushPara(); flushList();
        out.push(inline(ln.trim()));
        i++; continue;
      }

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

  PG.docsRender = render;
})(typeof window !== "undefined" ? window : this);
