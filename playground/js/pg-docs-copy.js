/*!
 * pg-docs-copy — "Copy as Markdown" / "Copy as Prompt" on every doc
 * section. docs-page.js stashes each source's raw markdown in
 * PG.docsRaw[target] as it loads; this module just reads that and gives
 * each rendered section a small split button next to its heading, so a
 * reader can hand the real reference text to an AI assistant instead of
 * re-typing or screen-scraping the rendered page.
 *
 * A sibling of docs-page.js, split out because docs-page.js is already at
 * this project's 400-line ceiling — this is new feature surface, not a
 * patch, so it earns its own file per the "one file, one responsibility"
 * rule.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var doc = global.document;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* target (docs-page.js's SOURCES[].target) -> the <h3> heading that
     introduces that section in index.html, so the button lands next to
     the right heading without hand-duplicating the section list here. */
  var SECTION_HEADINGS = {
    "pg-docs-motion-body": "docs-motion",
    "pg-docs-loaders-body": "docs-loaders",
    "pg-docs-ui-body": "docs-ui",
    "pg-docs-micro-body": "docs-micro"
  };

  // 24x24, stroke-width 2, round caps — Lucide geometry, per DESIGN.md's
  // "SVG iconography, always" rule. No emoji, no unicode glyphs.
  var ICON_CLIPBOARD = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>';
  var ICON_SPARKLES = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.9L19 9.5l-5.2 1.6L12 16l-1.8-4.9L5 9.5l5.2-1.6L12 3z"/><path d="M5 3v3"/><path d="M19 18v3"/><path d="M3.5 4.5h3"/><path d="M17.5 19.5h3"/></svg>';
  var ICON_FILE = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
  var ICON_CHEVRON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
  var ICON_CLIPBOARD_SM = ICON_CLIPBOARD.replace('width="16" height="16"', 'width="13" height="13"');
  var ICON_CHECK_SM = ICON_CHECK.replace('width="16" height="16"', 'width="13" height="13"');

  /* A clipboard/check cross-fade, shared by the page-level button and
     every per-code-block one: both icons stay in the DOM and opacity/scale
     swap on .is-done, so there's a real transition instead of a content
     flash — the same "micro" motion class the catalog's own copybutton
     style uses, hand-rolled here since this is chrome, not a shipped style. */
  function iconSwap(defaultIcon, doneIcon) {
    return '<span class="pg-docs-copy-icon"><span class="pg-docs-copy-icon-a">' + defaultIcon +
      '</span><span class="pg-docs-copy-icon-b">' + doneIcon + "</span></span>";
  }

  function promptFor(label, markdown) {
    return "You are answering questions about the TraceLoop UI library. " +
      "Use only the reference documentation below — don't guess at options " +
      "or behavior it doesn't state.\n\n" +
      "<documentation source=\"" + label + "\">\n" + markdown + "\n</documentation>\n";
  }

  function viewAsMarkdown(raw) {
    var url = URL.createObjectURL(new Blob([raw], { type: "text/markdown" }));
    global.open(url, "_blank");
    global.setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
  }

  function closeMenu(menu, btn) {
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  }

  function buildControl(target, heading) {
    var wrap = doc.createElement("div");
    wrap.className = "pg-docs-copybar";

    var btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "pg-docs-copybar-btn";
    btn.setAttribute("aria-haspopup", "menu");
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = iconSwap(ICON_CLIPBOARD, ICON_CHECK) +
      '<span class="pg-docs-copybar-label">Copy page</span>' + ICON_CHEVRON;

    var menu = doc.createElement("div");
    menu.className = "pg-docs-copybar-menu";
    menu.setAttribute("role", "menu");
    menu.hidden = true;

    var items = [
      { icon: ICON_CLIPBOARD, title: "Copy as Markdown", desc: "Raw reference text, ready to paste", mode: "markdown" },
      { icon: ICON_SPARKLES, title: "Copy as Prompt", desc: "Wrapped as an instruction for an AI assistant", mode: "prompt" },
      { icon: ICON_FILE, title: "View as Markdown", desc: "Open the raw file in a new tab", mode: "view" }
    ];
    items.forEach(function (it) {
      var opt = doc.createElement("button");
      opt.type = "button";
      opt.className = "pg-docs-copybar-item";
      opt.setAttribute("role", "menuitem");
      opt.innerHTML = '<span class="pg-docs-copybar-item-icon">' + it.icon + "</span>" +
        '<span class="pg-docs-copybar-item-copy"><span class="pg-docs-copybar-item-title">' + esc(it.title) +
        '</span><span class="pg-docs-copybar-item-desc">' + esc(it.desc) + "</span></span>";
      opt.addEventListener("click", function () {
        var raw = (PG.docsRaw && PG.docsRaw[target]) || "";
        closeMenu(menu, btn);
        if (it.mode === "view") { viewAsMarkdown(raw); return; }
        var text = it.mode === "prompt" ? promptFor(heading, raw) : raw;
        var label = btn.querySelector(".pg-docs-copybar-label");
        var was = label.textContent;
        PG.docsCopyText(text, function (ok) {
          label.textContent = ok ? "Copied" : "Press Ctrl+C";
          btn.classList.toggle("is-done", ok);
          global.setTimeout(function () {
            label.textContent = was;
            btn.classList.remove("is-done");
          }, 1400);
        });
      });
      menu.appendChild(opt);
    });

    btn.addEventListener("click", function () {
      var open = menu.hidden;
      menu.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    doc.addEventListener("click", function (e) {
      if (!menu.hidden && !wrap.contains(e.target)) closeMenu(menu, btn);
    });
    wrap.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeMenu(menu, btn); btn.focus(); }
    });

    wrap.appendChild(btn);
    wrap.appendChild(menu);
    return wrap;
  }

  function wireCopyMenus() {
    Object.keys(SECTION_HEADINGS).forEach(function (target) {
      if (!(PG.docsRaw && PG.docsRaw[target])) return;
      var sectionId = SECTION_HEADINGS[target];
      var section = doc.getElementById(sectionId);
      var h3 = section && section.querySelector(".pg-docs-h2");
      if (!h3 || h3.parentNode.querySelector(".pg-docs-head-row")) return; // idempotent
      // Sits beside the heading, not below it — the button reads as an
      // action on this section's title, the way a page toolbar would.
      var row = doc.createElement("div");
      row.className = "pg-docs-head-row";
      h3.parentNode.insertBefore(row, h3);
      row.appendChild(h3);
      row.appendChild(buildControl(target, h3.textContent));
    });
  }

  // Every fenced code block in the rendered markdown gets its own "Copy"
  // button (flushCode() in pg-docs-render.js stamps them with
  // data-copy-code) — delegated once, since the blocks are rebuilt on
  // every fetch.
  doc.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-copy-code]");
    if (!btn) return;
    var code = btn.parentNode && btn.parentNode.querySelector("code");
    if (!code) return;
    PG.docsCopyText(code.textContent, function (ok) {
      btn.classList.toggle("is-done", ok);
      btn.setAttribute("aria-label", ok ? "Copied" : "Press Ctrl+C to copy");
      global.setTimeout(function () {
        btn.classList.remove("is-done");
        btn.setAttribute("aria-label", "Copy code");
      }, 1400);
    });
  });

  PG.docsWireCopyMenus = wireCopyMenus;
  PG.docsCodeCopyIcon = iconSwap(ICON_CLIPBOARD_SM, ICON_CHECK_SM);
})(typeof window !== "undefined" ? window : this);
