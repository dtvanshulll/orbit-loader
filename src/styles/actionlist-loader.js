/*!
 * ActionListLoader — a list of selectable rows: click a row to act on it,
 * Cmd/Ctrl-click or Space to select several, and the selection is announced.
 * This is the Primer action list, and it is the missing primitive under most
 * "recent files" and "notifications" screens.
 * Sibling style module, container-based. Needs only actionlist.css.
 *
 *   var l = ActionListLoader.create(el, { items: ["...", "..."], multiple: true });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items    (default [])     strings or { label, meta }
   *   multiple (default false)
   *   selected (default [])     starting indices
   *   onChange (default null)   called with the selected indices
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ActionListLoader.create: container not found");

    var doc = global.document;
    var items = (options.items || []).map(function (it) {
      return typeof it === "string" ? { label: it, meta: "" }
        : { label: String(it.label || ""), meta: String(it.meta || "") };
    });
    var multiple = !!options.multiple;
    var selected = (options.selected || []).slice();

    el.classList.add("orbit-loader-actionlist");
    el.setAttribute("role", multiple ? "listbox" : "listbox");
    if (multiple) el.setAttribute("aria-multiselectable", "true");
    el.setAttribute("aria-label", options.label || "Items");
    el.innerHTML = "";

    var rows = items.map(function (it, i) {
      var row = doc.createElement("div");
      row.className = "tal-row";
      row.setAttribute("role", "option");
      row.setAttribute("tabindex", i === 0 ? "0" : "-1");
      row.setAttribute("data-index", String(i));
      row.innerHTML = "<span class='tal-mark' aria-hidden='true'></span>" +
        "<span class='tal-text'>" + it.label + "</span>" +
        (it.meta ? "<span class='tal-meta'>" + it.meta + "</span>" : "");
      row.addEventListener("click", function (ev) { toggle(i, ev.metaKey || ev.ctrlKey); });
      row.addEventListener("keydown", onKey(i));
      el.appendChild(row);
      return row;
    });

    function onKey(i) {
      return function (ev) {
        if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
          ev.preventDefault();
          var dir = ev.key === "ArrowDown" ? 1 : -1;
          var next = (i + dir + rows.length) % rows.length;
          rows.forEach(function (r, k) { r.setAttribute("tabindex", k === next ? "0" : "-1"); });
          rows[next].focus();
        } else if (ev.key === " " || ev.key === "Enter") {
          ev.preventDefault();
          toggle(i, ev.shiftKey || multiple);
        }
      };
    }

    function toggle(i, additive) {
      var at = selected.indexOf(i);
      if (multiple) {
        if (additive) { if (at >= 0) selected.splice(at, 1); else selected.push(i); }
        else selected = at >= 0 ? [] : [i];
      } else {
        selected = at >= 0 ? [] : [i];
      }
      paint();
      if (typeof options.onChange === "function") options.onChange(selected.slice());
    }

    function paint() {
      rows.forEach(function (r, i) {
        var on = selected.indexOf(i) >= 0;
        r.setAttribute("aria-selected", on ? "true" : "false");
        r.classList.toggle("is-selected", on);
      });
      el.setAttribute("data-count", String(selected.length));
    }

    paint();

    return {
      el: el,
      rows: rows,
      toggle: toggle,
      selected: function () { return selected.slice(); },
      clear: function () { selected = []; paint(); },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-actionlist");
        el.removeAttribute("role");
        el.removeAttribute("aria-multiselectable");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-count");
      }
    };
  }

  if (global.ActionListLoader) {
    global.ActionListLoader.create = create;
    global.ActionListLoader.wrap = create;
  } else {
    global.ActionListLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
