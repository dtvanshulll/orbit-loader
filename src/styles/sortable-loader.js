/*!
 * SortableLoader — a list you can reorder by dragging, and by keyboard: focus a
 * row and press Alt+Arrow to move it. Both paths write the same order and the
 * row announces its new position, so the keyboard is not a second-class route.
 * Sibling style module, container-based. Needs only sortable.css.
 *
 *   var s = SortableLoader.create(el, { items: ["One", "Two"], onChange: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items    (default [])   strings or { label }
   *   onChange (default null) called with the ordered labels
   *   label    (default "Order")
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SortableLoader.create: container not found");

    var doc = global.document;
    var labels = (options.items || []).map(function (it) {
      return typeof it === "string" ? it : String(it.label || "");
    });

    el.classList.add("orbit-loader-sortable");
    el.setAttribute("role", "list");
    el.setAttribute("aria-label", options.label || "Order");
    el.innerHTML = "";

    var rows = [];
    var dragging = null;

    function build() {
      while (el.firstChild) el.removeChild(el.firstChild);
      rows = labels.map(function (label, i) {
        var row = doc.createElement("div");
        row.className = "tso-row";
        row.setAttribute("role", "listitem");
        row.setAttribute("tabindex", "0");
        row.setAttribute("data-index", String(i));
        row.innerHTML = "<span class='tso-grip' aria-hidden='true'>" +
          "<svg viewBox='0 0 24 24' width='11' height='11' fill='none' stroke='currentColor' stroke-width='2'" +
          " stroke-linecap='round'><path d='M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01'/></svg>" +
          "</span><span class='tso-label'>" + label + "</span>";
        row.addEventListener("keydown", onKey(i));
        row.addEventListener("pointerdown", onPointerDown(i));
        el.appendChild(row);
        return row;
      });
    }

    function announce(i) {
      var row = rows[i];
      if (row) row.setAttribute("aria-label", labels[i] + ", position " + (i + 1) + " of " + labels.length);
    }

    function onKey(i) {
      return function (ev) {
        if (!ev.altKey) return;
        if (ev.key === "ArrowUp" && i > 0) { ev.preventDefault(); move(i, i - 1); }
        else if (ev.key === "ArrowDown" && i < labels.length - 1) { ev.preventDefault(); move(i, i + 1); }
      };
    }

    function move(from, to) {
      var item = labels.splice(from, 1)[0];
      labels.splice(to, 0, item);
      build();
      rows[to].focus();
      for (var i = 0; i < rows.length; i++) announce(i);
      if (typeof options.onChange === "function") options.onChange(labels.slice());
    }

    function onPointerDown(i) {
      return function (ev) {
        var row = rows[i];
        var startY = ev.clientY;
        var moved = false;
        row.setPointerCapture(ev.pointerId);
        dragging = i;

        function onMove(e) {
          var dy = e.clientY - startY;
          if (Math.abs(dy) < 4) return;
          moved = true;
          row.style.transform = "translateY(" + dy + "px)";
          row.classList.add("is-dragging");
          var rect = row.getBoundingClientRect();
          var over = doc.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
          var target = over && over.closest ? over.closest(".tso-row") : null;
          if (target && target !== row) {
            var idx = Number(target.getAttribute("data-index"));
            var mine = labels.indexOf(labels[i]);
            if (!isNaN(idx) && idx !== mine) { move(i, idx); i = idx; row = rows[i]; }
          }
        }

        function onUp() {
          row.removeEventListener("pointermove", onMove);
          row.removeEventListener("pointerup", onUp);
          row.removeEventListener("pointercancel", onUp);
          row.style.transform = "";
          row.classList.remove("is-dragging");
          if (!moved) row.focus();
          dragging = null;
        }

        row.addEventListener("pointermove", onMove);
        row.addEventListener("pointerup", onUp);
        row.addEventListener("pointercancel", onUp);
      };
    }

    build();
    for (var k = 0; k < rows.length; k++) announce(k);

    return {
      el: el,
      rows: rows,
      order: function () { return labels.slice(); },
      move: move,
      isDragging: function () { return dragging !== null; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-sortable");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.SortableLoader) {
    global.SortableLoader.create = create;
    global.SortableLoader.wrap = create;
  } else {
    global.SortableLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
