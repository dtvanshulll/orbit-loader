/*!
 * ScattersettleLoader — photos arrive scattered, rotated and offset, and settle
 * into a grid as the section comes into view. It is the "gallery assembles"
 * entrance: one observer, per-item transforms, and the scattered state is the
 * *initial* state, so nothing jumps before it plays.
 * Sibling style module, container-based. Needs only scattersettle.css.
 *
 *   var s = ScattersettleLoader.create(el, { items: 6, rot: 8 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items      (default the children)
   *   rot        (default 8)      max degrees of scatter
   *   offset     (default 26)     max px of scatter
   *   durationMs (default 620)
   *   staggerMs  (default 70)
   *   threshold  (default 0.25)   visibility before it settles
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ScattersettleLoader.create: container not found");

    var rot = options.rot != null ? Number(options.rot) : 8;
    var offset = options.offset != null ? Number(options.offset) : 26;
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 620);
    var staggerMs = Math.max(0, options.staggerMs != null ? options.staggerMs : 70);
    var threshold = options.threshold != null ? Number(options.threshold) : 0.25;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-scattersettle");
    var items = Array.prototype.slice.call(el.children);

    /** Seeded, not random: the same card is out of place the same way every
        load, so a returning visitor sees the same composition. */
    function seed(i) {
      var x = Math.sin(i * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    }

    items.forEach(function (node, i) {
      var a = seed(i) * 2 - 1;
      var b = seed(i + 7) * 2 - 1;
      node.style.setProperty("--tss2-rot", (a * rot).toFixed(2) + "deg");
      node.style.setProperty("--tss2-x", (b * offset).toFixed(1) + "px");
      node.style.setProperty("--tss2-y", (a * offset * 0.6).toFixed(1) + "px");
      node.style.setProperty("--tss2-dur", durationMs + "ms");
      node.style.setProperty("--tss2-delay", (i * staggerMs) + "ms");
    });

    var settled = false;
    var observer = null;
    var timer = null;

    function settle() {
      if (settled) return;
      settled = true;
      el.classList.add("is-settled");
      if (observer) { observer.disconnect(); observer = null; }
    }

    function reset() {
      settled = false;
      el.classList.remove("is-settled");
      observe();
    }

    function observe() {
      if (reducedMotion || typeof global.IntersectionObserver !== "function") {
        if (reducedMotion) settle();
        return;
      }
      // reset() can land before the item re-settles, so an old observer
      // may still be live — orphaning it would leave two callbacks
      // watching the same element.
      if (observer) observer.disconnect();
      observer = new global.IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) settle();
        }
      }, { threshold: threshold });
      observer.observe(el);
    }

    observe();
    if (reducedMotion) settle();

    return {
      el: el,
      items: items,
      settle: settle,
      reset: reset,
      settled: function () { return settled; },
      isRunning: function () { return !!timer; },
      destroy: function () {
        if (observer) { observer.disconnect(); observer = null; }
        if (timer) { global.clearTimeout(timer); timer = null; }
        el.classList.remove("orbit-loader-scattersettle", "is-settled");
        items.forEach(function (node) {
          node.style.removeProperty("--tss2-rot");
          node.style.removeProperty("--tss2-x");
          node.style.removeProperty("--tss2-y");
          node.style.removeProperty("--tss2-dur");
          node.style.removeProperty("--tss2-delay");
        });
      }
    };
  }

  if (global.ScattersettleLoader) {
    global.ScattersettleLoader.create = create;
    global.ScattersettleLoader.wrap = create;
  } else {
    global.ScattersettleLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
