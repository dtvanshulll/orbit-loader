/*!
 * EditableLoader — click-to-edit text in place (OPTIMISATIONS study: chakra
 * editable). The value renders as text; activating it swaps to a real input,
 * Enter or blur commits, Escape cancels. A pencil affordance on hover says
 * "this is editable" without a visible chrome tax on the resting state.
 * Sibling style module, container-based. Needs only editable.css.
 *
 *   var e = EditableLoader.create(el, { value: "Project Atlas", onSave: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   value      (default "")     the initial text
   *   placeholder(default "Click to edit")
   *   multiline  (default false)  textarea instead of input
   *   maxLength  (default 120)
   *   onSave     (default null)   called with the committed string
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("EditableLoader.create: container not found");

    var doc = global.document;
    var value = options.value != null ? String(options.value) : "";
    var maxLength = Math.max(1, options.maxLength != null ? options.maxLength : 120);
    var multiline = !!options.multiline;

    el.classList.add("orbit-loader-editable");

    var text = doc.createElement(multiline ? "div" : "span");
    text.className = "tled-text" + (multiline ? " tled-multi" : "");
    text.setAttribute("tabindex", "0");
    text.setAttribute("role", "button");
    text.setAttribute("aria-label", "Edit: " + (value || options.placeholder || "empty"));

    var input = doc.createElement(multiline ? "textarea" : "input");
    input.className = "tled-input" + (multiline ? " tled-multi" : "");
    if (!multiline) input.type = "text";
    input.maxLength = maxLength;

    el.appendChild(text);
    el.appendChild(input);

    function render() {
      text.textContent = value;
      text.classList.toggle("tled-empty", !value);
      if (!value) text.textContent = options.placeholder || "Click to edit";
      text.setAttribute("aria-label", "Edit: " + (value || options.placeholder || "empty"));
    }
    render();

    var editing = false;
    function begin() {
      if (editing) return;
      editing = true;
      input.value = value;
      el.classList.add("tled-editing");
      text.hidden = true;
      input.hidden = false;
      input.focus();
      if (input.select) input.select();
    }
    function commit() {
      if (!editing) return;
      editing = false;
      var next = input.value.trim().slice(0, maxLength);
      var changed = next !== value;
      value = next;
      el.classList.remove("tled-editing");
      input.hidden = true;
      text.hidden = false;
      render();
      if (changed && typeof options.onSave === "function") options.onSave(value);
    }
    function cancel() {
      if (!editing) return;
      editing = false;
      el.classList.remove("tled-editing");
      input.hidden = true;
      text.hidden = false;
    }

    text.addEventListener("click", begin);
    text.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); begin(); }
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !multiline) { e.preventDefault(); commit(); }
      else if (e.key === "Escape") { e.preventDefault(); cancel(); }
    });
    input.addEventListener("blur", commit);

    return {
      el: el,
      input: input,
      get: function () { return value; },
      set: function (v) { value = String(v == null ? "" : v).slice(0, maxLength); render(); },
      begin: begin,
      commit: commit,
      cancel: cancel,
      isRunning: function () { return editing; },
      destroy: function () {
        el.classList.remove("orbit-loader-editable", "tled-editing");
        if (text.parentNode) text.parentNode.removeChild(text);
        if (input.parentNode) input.parentNode.removeChild(input);
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.EditableLoader) {
    global.EditableLoader.create = create;
    global.EditableLoader.wrap = create;
  } else {
    global.EditableLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
