/*!
 * CellGlideLoader — one highlight that glides behind whichever cell you point
 * at, instead of every cell lighting itself. SegmentLoader and TabBarLoader do
 * this in one dimension; a grid needs both axes, which is why it is its own
 * style rather than an option.
 * Sibling style module, container-based. Needs only cellglide.css.
 *
 *   var g = CellGlideLoader.create(el, { columns: 3 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   columns  (default 3)      grid columns
   *   cells    (default [])     `{ title }` to build; omit to adopt children
   *   durationMs (default 260)
   *   value    (default 0)      resting cell index
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CellGlideLoader.create: container not found");

    var doc = global.document;
    var columns = Math.max(1, Number(options.columns) || 3);
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 260);
    var cellsData = options.cells || [];

    el.classList.add("orbit-loader-cellglide");
    el.style.setProperty("--tcg-columns", String(columns));
    el.style.setProperty("--tcg-duration", durationMs + "ms");

    if (cellsData.length) {
      el.innerHTML = "";
      cellsData.forEach(function (c, i) {
        var cell = doc.createElement("div");
        cell.className = "tcg-cell";
        cell.setAttribute("tabindex", "0");
        cell.setAttribute("role", "button");
        cell.setAttribute("aria-label", String(c.title || "Cell " + (i + 1)));
        cell.textContent = String(c.title || "");
        el.appendChild(cell);
      });
    }

    var ink = doc.createElement("span");
    ink.className = "tcg-ink";
    ink.setAttribute("aria-hidden", "true");
    el.insertBefore(ink, el.firstChild);

    var cells = Array.prototype.slice.call(el.querySelectorAll(".tcg-cell"));
    var active = Math.max(0, Math.min(cells.length - 1, Number(options.value) || 0));

    /** Measured from the cell's own box — a grid glide cannot be computed from
        an index without also knowing the gaps. */
    function place(i) {
      var cell = cells[i];
      if (!cell) return;
      ink.style.width = cell.offsetWidth + "px";
      ink.style.height = cell.offsetHeight + "px";
      ink.style.transform = "translate(" + cell.offsetLeft + "px," + cell.offsetTop + "px)";
      ink.style.opacity = "1";
    }

    function set(i) {
      if (i < 0 || i >= cells.length) return;
      active = i;
      cells.forEach(function (c, k) { c.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      place(i);
      el.setAttribute("data-active", String(i));
    }

    cells.forEach(function (cell, i) {
      cell.addEventListener("mouseenter", function () { set(i); });
      cell.addEventListener("focus", function () { set(i); });
      cell.addEventListener("click", function () { set(i); });
      cell.addEventListener("keydown", function (ev) {
        var cols = columns;
        var next = -1;
        if (ev.key === "ArrowRight") next = (i % cols === cols - 1) ? -1 : i + 1;
        else if (ev.key === "ArrowLeft") next = (i % cols === 0) ? -1 : i - 1;
        else if (ev.key === "ArrowDown") next = i + cols;
        else if (ev.key === "ArrowUp") next = i - cols;
        // Left/right stop at the row edge instead of jumping to the
        // next row mid-grid — the elasticstack sibling's convention.
        if (next >= 0 && next < cells.length) {
          ev.preventDefault();
          set(next);
          cells[next].focus();
        }
      });
    });

    function refresh() { place(active); }
    global.addEventListener("resize", refresh);
    set(active);

    return {
      el: el,
      cells: cells,
      set: set,
      refresh: refresh,
      value: function () { return active; },
      isRunning: function () { return false; },
      destroy: function () {
        global.removeEventListener("resize", refresh);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-cellglide");
        el.removeAttribute("data-active");
        el.style.removeProperty("--tcg-columns");
        el.style.removeProperty("--tcg-duration");
      }
    };
  }

  if (global.CellGlideLoader) {
    global.CellGlideLoader.create = create;
    global.CellGlideLoader.wrap = create;
  } else {
    global.CellGlideLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
