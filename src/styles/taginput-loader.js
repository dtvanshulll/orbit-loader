/*!
 * TagInputLoader — a token field: type and press Enter (or comma) to add a
 * tag, Backspace on an empty field to remove the last one, and each tag has a
 * dismiss button. It is the input half of a chip list.
 * Sibling style module, container-based. Needs only taginput.css.
 *
 *   var t = TagInputLoader.create(el, { tags: ["design"], onChange: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   tags        (default [])
   *   placeholder (default "Add a tag…")
   *   label       (default "Tags")
   *   max         (default 24)
   *   onChange    (default null)  called with the tag array
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TagInputLoader.create: container not found");

    var doc = global.document;
    var tags = (options.tags || []).map(String);
    var max = Math.max(1, options.max != null ? options.max : 24);
    var label = options.label || "Tags";

    el.classList.add("orbit-loader-taginput");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", label);

    var field = doc.createElement("input");
    field.className = "tti-field";
    field.type = "text";
    field.setAttribute("aria-label", label);
    field.placeholder = options.placeholder || "Add a tag…";
    el.appendChild(field);

    function emit() { if (typeof options.onChange === "function") options.onChange(tags.slice()); }

    function render() {
      while (el.firstChild) el.removeChild(el.firstChild);
      tags.forEach(function (t, i) {
        var chip = doc.createElement("span");
        chip.className = "tti-chip";
        var text = doc.createElement("span");
        text.textContent = t;
        chip.appendChild(text);
        var x = doc.createElement("button");
        x.type = "button";
        x.className = "tti-remove";
        x.setAttribute("aria-label", "Remove " + t);
        x.innerHTML = "<svg viewBox='0 0 24 24' width='10' height='10' fill='none' stroke='currentColor'" +
          " stroke-width='2.6' stroke-linecap='round' aria-hidden='true'><path d='M6 6l12 12M18 6L6 18'/></svg>";
        x.addEventListener("click", function (ev) { ev.stopPropagation(); removeAt(i); });
        chip.appendChild(x);
        el.appendChild(chip);
      });
      el.appendChild(field);
      field.placeholder = tags.length ? "" : (options.placeholder || "Add a tag…");
      if (field.parentNode === el) el.classList.toggle("is-full", tags.length >= max);
    }

    function add(raw) {
      var t = String(raw || "").trim();
      if (!t || tags.length >= max) return false;
      if (tags.indexOf(t) >= 0) return false;
      tags.push(t);
      render();
      emit();
      return true;
    }

    function removeAt(i) {
      if (i < 0 || i >= tags.length) return;
      tags.splice(i, 1);
      render();
      emit();
      field.focus();
    }

    field.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === ",") {
        ev.preventDefault();
        if (add(field.value)) field.value = "";
      } else if (ev.key === "Backspace" && !field.value && tags.length) {
        ev.preventDefault();
        removeAt(tags.length - 1);
      }
    });

    field.addEventListener("blur", function () {
      if (add(field.value)) field.value = "";
    });

    render();

    return {
      el: el,
      field: field,
      add: add,
      remove: removeAt,
      tags: function () { return tags.slice(); },
      set: function (next) { tags = (next || []).map(String).slice(0, max); render(); },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-taginput", "is-full");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.TagInputLoader) {
    global.TagInputLoader.create = create;
    global.TagInputLoader.wrap = create;
  } else {
    global.TagInputLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
