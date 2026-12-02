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

  /* target (docs-page.js's SOURCES[].target) -> the <h3> heading that
     introduces that section in index.html, so the button lands next to
     the right heading without hand-duplicating the section list here. */
  var SECTION_HEADINGS = {
    "pg-docs-motion-body": "docs-motion",
    "pg-docs-loaders-body": "docs-loaders",
    "pg-docs-ui-body": "docs-ui",
    "pg-docs-micro-body": "docs-micro"
  };

  function promptFor(label, markdown) {
    return "You are answering questions about the TraceLoop UI library. " +
      "Use only the reference documentation below — don't guess at options " +
      "or behavior it doesn't state.\n\n" +
      "<documentation source=\"" + label + "\">\n" + markdown + "\n</documentation>\n";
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
    btn.textContent = "Copy for AI";

    var menu = doc.createElement("div");
    menu.className = "pg-docs-copybar-menu";
    menu.setAttribute("role", "menu");
    menu.hidden = true;

    var items = [
      { label: "Copy as Markdown", mode: "markdown" },
      { label: "Copy as Prompt", mode: "prompt" }
    ];
    items.forEach(function (it) {
      var opt = doc.createElement("button");
      opt.type = "button";
      opt.className = "pg-docs-copybar-item";
      opt.setAttribute("role", "menuitem");
      opt.textContent = it.label;
      opt.addEventListener("click", function () {
        var raw = (PG.docsRaw && PG.docsRaw[target]) || "";
        var text = it.mode === "prompt" ? promptFor(heading, raw) : raw;
        var was = btn.textContent;
        PG.docsCopyText(text, function (ok) {
          btn.textContent = ok ? "Copied" : "Press Ctrl+C";
          global.setTimeout(function () { btn.textContent = was; }, 1400);
        });
        closeMenu(menu, btn);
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
      if (!h3 || h3.parentNode.querySelector(".pg-docs-copybar")) return; // idempotent
      h3.parentNode.insertBefore(buildControl(target, h3.textContent), h3.nextSibling);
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
    var was = btn.textContent;
    PG.docsCopyText(code.textContent, function (ok) {
      btn.textContent = ok ? "Copied" : "Press Ctrl+C";
      global.setTimeout(function () { btn.textContent = was; }, 1400);
    });
  });

  PG.docsWireCopyMenus = wireCopyMenus;
})(typeof window !== "undefined" ? window : this);
