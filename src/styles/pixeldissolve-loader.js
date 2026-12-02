/*!
 * PixelDissolveLoader — content hidden behind a field of cells that dissolve
 * from the point you press, in rings, until the content underneath is clear.
 * It is a reveal with a *source*: the origin of the dissolve is where the user
 * touched, which is what makes it feel caused rather than played.
 * Sibling style module, container-based. Needs only pixeldissolve.css.
 *
 *   var p = PixelDissolveLoader.create(el, { cols: 10, rows: 6 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   cols       (default 10)
   *   rows       (default 6)
   *   cellMs     (default 520)   one cell's fade
   *   ringMs     (default 60)    delay added per ring from the origin
   *   color      (default null)  the cell colour
   *   autoReveal (default false) reveal on creation, from the centre —
   *                            note this sacrifices the "caused, not
   *                            played" feeling the touch origin gives
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("PixelDissolveLoader.create: container not found");

    var doc = global.document;
    var cols = Math.max(2, Math.min(30, Number(options.cols) || 10));
    var rows = Math.max(2, Math.min(30, Number(options.rows) || 6));
    var cellMs = Math.max(60, options.cellMs != null ? options.cellMs : 520);
    var ringMs = Math.max(0, options.ringMs != null ? options.ringMs : 60);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-pixeldissolve");
    el.style.setProperty("--tpd-cols", String(cols));
    el.style.setProperty("--tpd-rows", String(rows));
    if (options.color) el.style.setProperty("--tpd-color", String(options.color));

    var field = doc.createElement("span");
    field.className = "tpd-field";
    field.setAttribute("aria-hidden", "true");
    el.appendChild(field);

    var cells = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var cell = doc.createElement("span");
        cell.className = "tpd-cell";
        cell.setAttribute("data-row", String(r));
        cell.setAttribute("data-col", String(c));
        field.appendChild(cell);
        cells.push(cell);
      }
    }

    var anims = [];
    var revealed = false;

    /** Why rings: a uniform fade reads as a timer; rings from the origin read
        as a reaction to the touch that started it. */
    function revealAt(x, y) {
      var rect = el.getBoundingClientRect();
      var ox = (x - rect.left) / (rect.width || 1) * cols;
      var oy = (y - rect.top) / (rect.height || 1) * rows;
      revealed = true;
      el.classList.add("is-revealed");
      for (var i = 0; i < anims.length; i++) anims[i].cancel();
      anims = [];
      if (reducedMotion) return;
      for (var k = 0; k < cells.length; k++) {
        var node = cells[k];
        var dc = Number(node.getAttribute("data-col")) + 0.5 - ox;
        var dr = Number(node.getAttribute("data-row")) + 0.5 - oy;
        var ring = Math.sqrt(dc * dc + dr * dr);
        anims.push(node.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: cellMs, delay: ring * ringMs, easing: "cubic-bezier(0.4, 0, 1, 1)",
            fill: "forwards" }));
      }
    }

    function reveal() {
      var rect = el.getBoundingClientRect();
      revealAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    function onDown(ev) { revealAt(ev.clientX, ev.clientY); }

    function reset() {
      revealed = false;
      el.classList.remove("is-revealed");
      for (var i = 0; i < anims.length; i++) anims[i].cancel();
      anims = [];
      for (var k = 0; k < cells.length; k++) cells[k].style.opacity = "";
    }

    el.addEventListener("pointerdown", onDown);
    if (options.autoReveal) reveal();

    return {
      el: el,
      cells: cells,
      reveal: reveal,
      revealAt: revealAt,
      reset: reset,
      revealed: function () { return revealed; },
      isRunning: function () { return anims.length > 0 && !reducedMotion; },
      destroy: function () {
        el.removeEventListener("pointerdown", onDown);
        for (var i = 0; i < anims.length; i++) anims[i].cancel();
        anims = [];
        if (field.parentNode) field.parentNode.removeChild(field);
        el.classList.remove("orbit-loader-pixeldissolve", "is-revealed");
        el.style.removeProperty("--tpd-cols");
        el.style.removeProperty("--tpd-rows");
        el.style.removeProperty("--tpd-color");
      }
    };
  }

  if (global.PixelDissolveLoader) {
    global.PixelDissolveLoader.create = create;
    global.PixelDissolveLoader.wrap = create;
  } else {
    global.PixelDissolveLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
