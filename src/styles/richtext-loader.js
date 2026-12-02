/*!
 * RichTextLoader — the editor family's primitive: a contenteditable rich
 * text field with a real toolbar (bold, italic, underline, bullet and
 * numbered lists, link, clear formatting), a live word/character counter,
 * and keyboard shortcuts. Built on document.execCommand — deprecated in the
 * specs but the only zero-dependency way to edit rich text across browsers,
 * and honest about it here. Sibling style module, container-based. Needs
 * only richtext.css.
 *
 *   var e = RichTextLoader.create(el, { label: "Brief", maxWords: 120 });
 *   e.getHTML(); e.setHTML("<p>…</p>");
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   label      (default null)     visible label above the editor
   *   html       (default '')       initial content (developer-provided)
   *   placeholder(default '')
   *   minRows    (default 4)        height floor, in rows
   *   maxRows    (default 12)       height ceiling; beyond it the field scrolls
   *   maxWords   (default 0)        0 = no counter; otherwise a live count
   *   onInput    (default null)     called with the html as it changes
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("RichTextLoader.create: container not found");

    var doc = global.document;
    var minRows = Math.max(1, options.minRows || 4);
    var maxRows = Math.max(minRows, options.maxRows || 12);
    var maxWords = options.maxWords > 0 ? Math.floor(options.maxWords) : 0;

    el.classList.add("orbit-loader-richtext");
    /* idempotent create: a re-render without destroy must not stack a
       second editor beside the first */
    if (el.dataset.tlrtBuilt) { el.innerHTML = ""; }
    el.dataset.tlrtBuilt = "1";

    var shell = doc.createElement("div");
    shell.className = "tlrt-shell"; // the style owns its container: never
    // trust the consumer box's display (the SplitButton lesson, twice)

    var label = null;
    var fieldId = "tlrt-field-" + Math.floor(Math.random() * 1e6);
    if (options.label) {
      label = doc.createElement("label");
      label.className = "tlrt-label";
      label.setAttribute("for", fieldId);
      label.textContent = options.label;
      shell.appendChild(label);
    }

    /* ---- toolbar: real buttons, real ARIA, execCommand behind them ---- */
    var TOOLS = [
      { cmd: "bold", icon: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8", label: "Bold", key: "B" },
      { cmd: "italic", icon: "M19 4h-9m4 16H5M15 4L9 20", label: "Italic", key: "I" },
      { cmd: "underline", icon: "M6 4v6a6 6 0 0 0 12 0V4M4 20h16", label: "Underline", key: "U" },
      { cmd: "insertUnorderedList", icon: "M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13", label: "Bullet list", key: "" },
      { cmd: "insertOrderedList", icon: "M11 5h10m-10 7h10m-10 7h10M4 4h1v5M4 9h2m.5 11H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02", label: "Numbered list", key: "" },
      { cmd: "createLink", icon: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71", label: "Link", key: "" },
      { cmd: "removeFormat", icon: "M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21m-7.752-9.91l8.828 8.828", label: "Clear formatting", key: "" }
    ];
    var toolbar = doc.createElement("div");
    toolbar.className = "tlrt-toolbar";
    toolbar.setAttribute("role", "toolbar");
    toolbar.setAttribute("aria-label", "Formatting");
    var buttons = [];
    for (var t = 0; t < TOOLS.length; t++) {
      var spec = TOOLS[t];
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "tlrt-tool";
      b.setAttribute("aria-label", spec.label + (spec.key ? " (Ctrl+" + spec.key + ")" : ""));
      b.title = spec.label + (spec.key ? " (Ctrl+" + spec.key + ")" : "");
      b.innerHTML = "<svg viewBox='0 0 24 24' width='14' height='14' aria-hidden='true' fill='none' " +
        "stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" +
        "<path d='" + spec.icon + "'/></svg>";
      (function (cmd, btn) {
        btn.addEventListener("pointerdown", function (e) {
          e.preventDefault(); // keep the text selection alive
        });
        btn.addEventListener("click", function () {
          field.focus();
          if (cmd === "createLink") {
            var url = global.prompt("Link URL");
            if (!url) return;
            // Scheme allowlist: a javascript: URL typed into the prompt
            // would otherwise be inserted as a live href (project
            // security rule — user-supplied URLs are never trusted).
            var scheme = url.slice(0, url.indexOf(":")).toLowerCase();
            if (["http", "https", "mailto"].indexOf(scheme) < 0) return;
            doc.execCommand("createLink", false, url);
          } else {
            doc.execCommand(cmd, false, null);
          }
          syncTools();
          count();
        });
      })(spec.cmd, b);
      toolbar.appendChild(b);
      buttons.push({ spec: spec, btn: b });
    }
    shell.appendChild(toolbar);

    /* ---- the field ---- */
    var field = doc.createElement("div");
    field.className = "tlrt-field";
    field.id = fieldId;
    field.setAttribute("contenteditable", "true");
    field.setAttribute("role", "textbox");
    field.setAttribute("aria-multiline", "true");
    field.setAttribute("aria-label", options.label || "Rich text editor");
    field.innerHTML = options.html || "";
    if (options.placeholder) {
      field.setAttribute("data-tlrt-placeholder", options.placeholder);
    }
    if (!field.innerHTML) {
      // a placeholder that lives in the DOM, not in an attribute: contenteditable
      // has no native placeholder, and :empty lies once a stray <br> arrives
      field.setAttribute("data-tlrt-empty", "1");
    }
    field.style.minHeight = (minRows * 22) + "px";
    field.style.maxHeight = (maxRows * 22) + "px";
    shell.appendChild(field);

    var counter = null;
    if (maxWords) {
      counter = doc.createElement("div");
      counter.className = "tlrt-counter";
      counter.setAttribute("aria-live", "polite");
      shell.appendChild(counter);
    }
    el.appendChild(shell);

    function words(text) {
      var m = String(text).trim().match(/\S+/g);
      return m ? m.length : 0;
    }
    function count() {
      if (!counter) return;
      var w = words(field.textContent);
      counter.textContent = w + " of " + maxWords + " words";
      counter.setAttribute("data-tlrt-over", w > maxWords ? "1" : "0");
    }
    function syncTools() {
      for (var i = 0; i < buttons.length; i++) {
        var cmd = buttons[i].spec.cmd;
        var on = false;
        try { on = doc.queryCommandState(cmd); } catch (e) { on = false; }
        buttons[i].btn.setAttribute("aria-pressed", on ? "true" : "false");
      }
    }
    field.addEventListener("input", function () {
      if (!field.innerHTML.trim() || field.innerHTML === "<br>") {
        field.setAttribute("data-tlrt-empty", "1");
      } else {
        field.removeAttribute("data-tlrt-empty");
      }
      count();
      syncTools();
      if (options.onInput) options.onInput(field.innerHTML);
    });
    field.addEventListener("keyup", syncTools);
    field.addEventListener("mouseup", syncTools);
    field.addEventListener("keydown", function (e) {
      var mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      var k = String(e.key || "").toLowerCase();
      if (k === "b" || k === "i" || k === "u") {
        // execCommand handles the formatting; we only keep the counter honest
        setTimeout(function () { count(); syncTools(); }, 0);
      }
    });

    count();
    syncTools();

    /* ---- controller ---- */
    return {
      el: el,
      field: field,
      getHTML: function () { return field.innerHTML; },
      getText: function () { return field.textContent || ""; },
      wordCount: function () { return words(field.textContent); },
      setHTML: function (html) {
        field.innerHTML = String(html || "");
        if (!field.innerHTML.trim()) field.setAttribute("data-tlrt-empty", "1");
        else field.removeAttribute("data-tlrt-empty");
        count();
        syncTools();
        return true;
      },
      focus: function () { field.focus(); },
      destroy: function () {
        if (shell.parentNode) shell.parentNode.removeChild(shell);
        delete el.dataset.tlrtBuilt;
      }
    };
  }

  var api = { create: create };
  api.wrap = create; // container-based: wrapping is creating
  global.RichTextLoader = api;
})(typeof window !== "undefined" ? window : this);
