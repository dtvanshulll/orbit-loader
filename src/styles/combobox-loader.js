/*!
 * ComboboxLoader — a filtering listbox under an input: type to narrow, arrow
 * to move, Enter to choose, Escape to close. DropdownLoader opens a fixed
 * menu; this one *filters as you type*, which is what a picker over more than
 * a handful of options actually needs.
 * Sibling style module, container-based. Needs only combobox.css.
 *
 *   var box = ComboboxLoader.create(el, {
 *     options: ["OrbitLoader", "DotLoader"], label: "Loader"
 *   });
 *   box.value();     box.focus();
 *
 * Accessibility: the input is the combobox, the popup is a listbox, and the
 * highlighted option is announced through aria-activedescendant — so a screen
 * reader follows the arrow keys without focus ever leaving the input.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * options:
   *   options    (default [])      strings or { value, label } objects
   *   value      (default "")      initial selected value
   *   label      (default "Search") accessible name for the input
   *   placeholder(default "Type to filter…")
   *   maxItems   (default 6)       how many results to show
   *   emptyText  (default "No matches")
   *   autoStart  (default true)    open on focus/typing
   *   onChange   (default null)    called with the chosen value
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ComboboxLoader.create: container not found");

    var doc = global.document;
    var all = normalise(options.options || []);
    var label = options.label != null ? options.label : "Search";
    var placeholder = options.placeholder != null ? options.placeholder : "Type to filter\u2026";
    var maxItems = Math.max(1, options.maxItems != null ? options.maxItems : 6);
    var emptyText = options.emptyText != null ? options.emptyText : "No matches";
    var onChange = typeof options.onChange === "function" ? options.onChange : null;
    var autoStart = options.autoStart !== false;

    el.classList.add("orbit-loader-combobox");

    var wrap = doc.createElement("div");
    wrap.className = "tcb-field";

    var input = doc.createElement("input");
    input.type = "text";
    input.className = "tcb-input";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-label", label);
    input.placeholder = placeholder;
    input.autocomplete = "off";
    input.spellcheck = false;
    wrap.appendChild(input);

    var chevron = doc.createElementNS(SVG_NS, "svg");
    chevron.setAttribute("class", "tcb-caret");
    chevron.setAttribute("viewBox", "0 0 24 24");
    chevron.setAttribute("aria-hidden", "true");
    chevron.setAttribute("fill", "none");
    chevron.setAttribute("stroke", "currentColor");
    chevron.setAttribute("stroke-width", "2");
    chevron.setAttribute("stroke-linecap", "round");
    chevron.setAttribute("stroke-linejoin", "round");
    var caretPath = doc.createElementNS(SVG_NS, "path");
    caretPath.setAttribute("d", "m6 9 6 6 6-6");
    chevron.appendChild(caretPath);
    wrap.appendChild(chevron);
    el.appendChild(wrap);

    var list = doc.createElement("ul");
    list.className = "tcb-list";
    list.setAttribute("role", "listbox");
    list.id = "tcb-list-" + Math.floor(Math.random() * 1e6);
    list.hidden = true;
    input.setAttribute("aria-controls", list.id);
    el.appendChild(list);

    var shown = [];        // the filtered options currently rendered
    var active = -1;       // highlighted index inside `shown`
    var value = options.value != null ? String(options.value) : "";
    var open = false;

    function normalise(raw) {
      var out = [];
      for (var i = 0; i < raw.length; i++) {
        var item = raw[i];
        if (item && typeof item === "object") {
          out.push({ value: String(item.value), label: String(item.label != null ? item.label : item.value) });
        } else {
          out.push({ value: String(item), label: String(item) });
        }
      }
      return out;
    }

    function filter() {
      var q = input.value.trim().toLowerCase();
      var out = [];
      for (var i = 0; i < all.length; i++) {
        if (!q || all[i].label.toLowerCase().indexOf(q) >= 0) out.push(all[i]);
        if (out.length >= maxItems) break;
      }
      return out;
    }

    function render() {
      shown = filter();
      list.innerHTML = "";
      active = shown.length ? 0 : -1;
      if (!shown.length) {
        var empty = doc.createElement("li");
        empty.className = "tcb-empty";
        empty.textContent = emptyText;
        list.appendChild(empty);
        input.removeAttribute("aria-activedescendant");
        return;
      }
      for (var i = 0; i < shown.length; i++) {
        (function (item, index) {
          var li = doc.createElement("li");
          li.className = "tcb-option";
          li.id = list.id + "-" + index;
          li.setAttribute("role", "option");
          li.setAttribute("aria-selected", item.value === value ? "true" : "false");
          li.textContent = item.label;
          li.addEventListener("mousedown", function (e) {
            e.preventDefault();        // keep focus in the input
            choose(index);
          });
          li.addEventListener("pointermove", function () { highlight(index); });
          list.appendChild(li);
        })(shown[i], i);
      }
      highlight(active);
    }

    function highlight(index) {
      var nodes = list.querySelectorAll(".tcb-option");
      if (!nodes.length) return;
      active = Math.max(0, Math.min(nodes.length - 1, index));
      for (var i = 0; i < nodes.length; i++) {
        nodes[i].classList.toggle("is-active", i === active);
      }
      input.setAttribute("aria-activedescendant", nodes[active].id);
    }

    function openList() {
      if (open || !autoStart) return;
      open = true;
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
      el.classList.add("is-open");
      render();
    }

    function closeList() {
      if (!open) return;
      open = false;
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      el.classList.remove("is-open");
      input.removeAttribute("aria-activedescendant");
    }

    function choose(index) {
      if (!shown[index]) return;
      value = shown[index].value;
      input.value = shown[index].label;
      closeList();
      if (onChange) onChange(value, shown[index]);
    }

    function onInput() {
      openList();
      render();
    }

    function onKeyDown(e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!open) { openList(); return; }
        highlight(active + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!open) { openList(); return; }
        highlight(active - 1);
      } else if (e.key === "Enter") {
        if (!open) return;
        e.preventDefault();
        choose(active);
      } else if (e.key === "Escape") {
        if (!open) return;
        e.preventDefault();
        closeList();
      } else if (e.key === "Home" && open) {
        e.preventDefault();
        highlight(0);
      } else if (e.key === "End" && open) {
        e.preventDefault();
        highlight(shown.length - 1);
      }
    }

    function onBlur() {
      // A click on an option keeps focus in the input, so a blur here really
      // means the user moved on — close without choosing.
      global.setTimeout(function () {
        if (doc.activeElement !== input) closeList();
      }, 0);
    }

    if (value) {
      for (var v = 0; v < all.length; v++) {
        if (all[v].value === value) { input.value = all[v].label; break; }
      }
    }

    input.addEventListener("input", onInput);
    input.addEventListener("keydown", onKeyDown);
    input.addEventListener("blur", onBlur);
    input.addEventListener("focus", function () { if (autoStart && input.value) openList(); });
    chevron.addEventListener("click", function () {
      if (open) closeList();
      else { input.focus(); openList(); }
    });

    return {
      el: el,
      input: input,
      list: list,
      open: openList,
      close: closeList,
      value: function () { return value; },
      /** Why: a caller that sets a value programmatically (a query string,
          a saved filter) needs the input to show it, not just the state. */
      setValue: function (next) {
        value = next != null ? String(next) : "";
        input.value = "";
        for (var i = 0; i < all.length; i++) {
          if (all[i].value === value) { input.value = all[i].label; break; }
        }
        if (open) render();
      },
      setOptions: function (next) { all = normalise(next || []); if (open) render(); },
      focus: function () { input.focus(); },
      isOpen: function () { return open; },
      isRunning: function () { return false; },   // no animation to report
      destroy: function () {
        input.removeEventListener("input", onInput);
        input.removeEventListener("keydown", onKeyDown);
        input.removeEventListener("blur", onBlur);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-combobox", "is-open");
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.ComboboxLoader) {
    global.ComboboxLoader.create = create;
    global.ComboboxLoader.wrap = create;
  } else {
    global.ComboboxLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
