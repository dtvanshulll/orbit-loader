/*!
 * MaskInputLoader — a field that formats as you type: phone, card, or any
 * pattern of # and separators. The caret is put back where it belongs, which is
 * the part naive masks get wrong. The raw value is what gets submitted.
 * Sibling style module, container-based. Needs only maskinput.css.
 *
 *   var m = MaskInputLoader.create(el, { pattern: "(###) ###-####" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   pattern (default "(###) ###-####")  "#" is a digit slot
   *   label   (default "Phone")
   *   onChange(default null)  called with the raw (unformatted) value
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("MaskInputLoader.create: container not found");

    var doc = global.document;
    var pattern = options.pattern || "(###) ###-####";
    var digits = (pattern.match(/#/g) || []).length;

    el.classList.add("orbit-loader-maskinput");
    if (el.tagName === "INPUT") {
      var input = el;
    } else {
      el.innerHTML = "";
      input = doc.createElement("input");
      input.type = "text";
      input.className = "tmi-field";
      el.appendChild(input);
    }
    input.setAttribute("inputmode", "numeric");
    input.setAttribute("aria-label", options.label || "Phone");
    // Snapshot the caller's placeholder: the derived one below is ours,
    // and destroy() must restore what was there before, not leave a
    // pattern the caller never wrote.
    var prevPlaceholder = input.getAttribute("placeholder");
    if (input.placeholder == null || input.placeholder === "") input.placeholder = pattern.replace(/#/g, "0");

    /** Why: a mask that only appends breaks the moment someone edits the
        middle of the string, so the raw digits are the source of truth and the
        formatted string is derived on every keystroke. */
    function format(raw) {
      var out = "";
      var i = 0;
      var chars = String(raw).replace(/\D/g, "").slice(0, digits);
      for (var p = 0; p < pattern.length && i < chars.length; p++) {
        if (pattern.charAt(p) === "#") { out += chars.charAt(i); i += 1; }
        else out += pattern.charAt(p);
      }
      return out;
    }

    function raw() { return input.value.replace(/\D/g, ""); }

    input.addEventListener("input", function () {
      var before = input.value;
      var caret = input.selectionStart || 0;
      var filler = (before.slice(0, caret).replace(/\D/g, "") || "").length;
      var next = format(before);
      input.value = next;
      var pos = 0, seen = 0;
      while (pos < next.length && seen < filler) { if (/\d/.test(next.charAt(pos))) seen += 1; pos += 1; }
      try { input.setSelectionRange(pos, pos); } catch (err) { /* no caret on some inputs */ }
      if (typeof options.onChange === "function") options.onChange(raw());
    });

    return {
      el: el,
      input: input,
      value: raw,
      formatted: function () { return input.value; },
      set: function (next) { input.value = format(next); },
      isRunning: function () { return false; },
      destroy: function () {
        if (el.tagName !== "INPUT") while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-maskinput");
        input.removeAttribute("inputmode");
        input.removeAttribute("aria-label");
        if (prevPlaceholder != null) input.setAttribute("placeholder", prevPlaceholder);
        else input.removeAttribute("placeholder");
      }
    };
  }

  if (global.MaskInputLoader) {
    global.MaskInputLoader.create = create;
    global.MaskInputLoader.wrap = create;
  } else {
    global.MaskInputLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
