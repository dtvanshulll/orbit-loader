/*!
 * CopyButtonLoader — copy a value, and say so: the label folds to a tick for a
 * moment, then returns. The confirmation is the feature; a copy button that
 * says nothing is a button people press three times.
 * Sibling style module, container-based. Needs only copybutton.css.
 *
 *   var c = CopyButtonLoader.create(el, { text: "npm i traceloop" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   text       (default the element's text)
   *   label      (default "Copy")
   *   copiedLabel(default "Copied")
   *   holdMs     (default 1400)  how long the confirmation stays
   *   onCopy     (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CopyButtonLoader.create: container not found");

    var doc = global.document;
    var text = options.text != null ? String(options.text) : el.textContent.trim();
    var label = options.label || "Copy";
    var copiedLabel = options.copiedLabel || "Copied";
    var holdMs = Math.max(200, options.holdMs != null ? options.holdMs : 1400);

    el.classList.add("orbit-loader-copybutton");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");

    var glyph = doc.createElement("span");
    glyph.className = "tcp-glyph";
    glyph.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
      " stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" +
      "<rect x='9' y='9' width='12' height='12' rx='2'/><path d='M5 15V5a2 2 0 012-2h10'/></svg>";
    var words = doc.createElement("span");
    words.className = "tcp-label";
    words.textContent = label;
    el.appendChild(glyph);
    el.appendChild(words);

    var timer = null;
    var copied = false;

    function finish() {
      copied = false;
      el.classList.remove("is-copied");
      words.textContent = label;
      glyph.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
        " stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" +
        "<rect x='9' y='9' width='12' height='12' rx='2'/><path d='M5 15V5a2 2 0 012-2h10'/></svg>";
      timer = null;
    }

    function confirmCopied() {
      copied = true;
      el.classList.add("is-copied");
      words.textContent = copiedLabel;
      glyph.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
        " stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M4 12.5l5 5L20 6.5'/></svg>";
      if (timer) global.clearTimeout(timer);
      timer = global.setTimeout(finish, holdMs);
      if (typeof options.onCopy === "function") options.onCopy(text);
    }

    function copy() {
      if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
        global.navigator.clipboard.writeText(text).then(confirmCopied, confirmCopied);
        return;
      }
      var ta = doc.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      doc.body.appendChild(ta);
      ta.select();
      try { doc.execCommand("copy"); } catch (err) { /* nothing to do */ }
      doc.body.removeChild(ta);
      confirmCopied();
    }

    function onKey(ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
        ev.preventDefault();
        copy();
      }
    }

    el.addEventListener("click", copy);
    el.addEventListener("keydown", onKey);

    return {
      el: el,
      copy: copy,
      text: function () { return text; },
      setText: function (next) { text = String(next); },
      copied: function () { return copied; },
      isRunning: function () { return timer != null; },
      destroy: function () {
        if (timer) { global.clearTimeout(timer); timer = null; }
        el.removeEventListener("click", copy);
        el.removeEventListener("keydown", onKey);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-copybutton", "is-copied");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
      }
    };
  }

  if (global.CopyButtonLoader) {
    global.CopyButtonLoader.create = create;
    global.CopyButtonLoader.wrap = create;
  } else {
    global.CopyButtonLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
