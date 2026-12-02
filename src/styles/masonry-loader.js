/*!
 * MasonryLoader — the masonry grid that reflows with a glide: items
 * are packed into columns shortest-first, and when the container
 * resizes or the item set changes, every item travels to its new
 * position instead of teleporting.
 *
 *   var m = MasonryLoader.create(wall, { columnWidth: 180 });
 *   m.addItem(el);     // glides into place
 *   m.reflow();        // re-pack (also runs on resize)
 *
 * Why FLIP again (shuffle uses the same pattern): a masonry reflow
 * moves almost every item — without the glide, adding one card makes
 * the whole wall blink into a new shape, which reads as a glitch
 * rather than as the wall absorbing something. Measure First, mutate
 * to Last, invert, play to zero.
 *
 * Items are absolutely positioned inside the container (the container
 * gets its height from the tallest column), so the caller's markup
 * needs no per-item styles. Column count derives from the container
 * width and columnWidth, so the wall stays honest through resizes.
 *
 * Reduced motion: the reflow is instant — the new arrangement is the
 * state; the travel is the decoration.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   columnWidth (default 190)  target column width, px — the column
   *                              count is round(width / columnWidth),
   *                              clamped to 1..items
   *   gap         (default 12)   px between items, both axes
   *   durationMs  (default 420)  one reflow glide
   *   onReflow    (default null) called after a reflow settles
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("MasonryLoader.create: container not found");

    var doc = global.document;
    var columnWidth = Math.max(60, options.columnWidth != null ? options.columnWidth : 190);
    var gap = Math.max(0, options.gap != null ? options.gap : 12);
    var durationMs = Math.max(80, options.durationMs != null ? options.durationMs : 420);
    var onReflow = typeof options.onReflow === "function" ? options.onReflow : null;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-masonry");

    var items = [];
    for (var i = 0; i < el.children.length; i++) items.push(el.children[i]);

    /* The loader is the single writer of each item's transform, so the
       previous position lives here — offsetLeft/offsetTop are useless
       for transform-positioned items (they report the un-transformed
       layout box, which is 0,0 for absolutely-positioned items). */
    var placed = [];

    function layout(glide) {
      var w = el.clientWidth;
      if (!w) return;
      var cols = Math.max(1, Math.min(items.length || 1, Math.round(w / columnWidth) || 1));
      var colW = (w - gap * (cols - 1)) / cols;
      var heights = [];
      for (var c = 0; c < cols; c++) heights.push(0);

      for (var n = 0; n < items.length; n++) {
        var item = items[n];
        /* shortest column wins - the masonry rule */
        var col = 0;
        for (var cc = 1; cc < cols; cc++) if (heights[cc] < heights[col]) col = cc;
        var x = col * (colW + gap);
        var y = heights[col];
        var prev = placed[n] || { x: x, y: y };
        item.style.position = "absolute";
        item.style.width = colW + "px";
        item.style.transform = "translate(" + x + "px," + y + "px)";
        placed[n] = { x: x, y: y };
        heights[col] = y + item.offsetHeight + gap;
        if (glide && !reduced && (prev.x !== x || prev.y !== y)) {
          item.animate(
            [{ transform: "translate(" + prev.x + "px," + prev.y + "px)" },
             { transform: "translate(" + x + "px," + y + "px)" }],
            { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        }
      }
      el.style.position = "relative";
      el.style.height = Math.max(0, Math.max.apply(null, heights) - gap) + "px";
      if (onReflow) onReflow();
    }

    /* Reflow on resize, debounced to one per animation frame — rAF is
       the project's debounce unit for visual work, not a magic wait. */
    var resizeQueued = false;
    var observer = null;
    function onResize() {
      if (resizeQueued) return;
      resizeQueued = true;
      global.requestAnimationFrame(function () {
        resizeQueued = false;
        layout(true);
      });
    }
    if (global.ResizeObserver) {
      observer = new global.ResizeObserver(onResize);
      observer.observe(el);
    }
    global.addEventListener("resize", onResize);

    layout(false);

    return {
      el: el,
      items: items,
      reflow: function () { layout(true); },
      addItem: function (node) {
        items.push(node);
        placed.push({ x: 0, y: -1000 }); /* enters from above the wall */
        el.appendChild(node);
        layout(true);
      },
      removeItem: function (node) {
        var idx = items.indexOf(node);
        if (idx >= 0) { items.splice(idx, 1); placed.splice(idx, 1); }
        if (node.parentNode) node.parentNode.removeChild(node);
        layout(true);
      },
      destroy: function () {
        if (observer) observer.disconnect();
        global.removeEventListener("resize", onResize);
        for (var i = 0; i < items.length; i++) {
          items[i].style.position = "";
          items[i].style.width = "";
          items[i].style.transform = "";
        }
        placed = [];
        el.style.height = "";
        el.style.position = "";
        el.classList.remove("orbit-loader-masonry");
      },
      isRunning: function () { return false; }
    };
  }

  global.MasonryLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
