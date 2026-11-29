/*!
 * WaveGridLoader — a hairlines grid with a travelling wave drawn through it: the
 * grid is one repeating gradient, the wave is one element that rises and falls
 * as it crosses. Cheaper than it looks, and it is a *scene*, so it is decorative
 * by contract: `aria-hidden`, pointer-events none, transform only.
 * Sibling style module, container-based. Needs only wavegrid.css.
 *
 *   var w = WaveGridLoader.create(el, { size: 26 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   size       (default 26)      px cell
   *   durationMs (default 6000)    one crossing
   *   color      (default null)    the wave's colour
   *   lines      (default true)    draw the grid behind the wave
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("WaveGridLoader.create: container not found");

    var doc = global.document;
    var size = Math.max(8, Number(options.size) || 26);
    var durationMs = Math.max(800, options.durationMs != null ? options.durationMs : 6000);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-wavegrid");
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--twg-size", size + "px");
    el.style.setProperty("--twg-duration", durationMs + "ms");
    if (options.color) el.style.setProperty("--twg-color", String(options.color));
    if (options.lines === false) el.classList.add("no-lines");

    var wave = doc.createElement("span");
    wave.className = "twg-wave";
    el.appendChild(wave);

    if (reducedMotion) el.classList.add("is-still");

    return {
      el: el,
      wave: wave,
      isRunning: function () { return !reducedMotion && document.body.contains(el); },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-wavegrid", "no-lines", "is-still");
        el.removeAttribute("aria-hidden");
        el.style.removeProperty("--twg-size");
        el.style.removeProperty("--twg-duration");
        el.style.removeProperty("--twg-color");
      }
    };
  }

  if (global.WaveGridLoader) {
    global.WaveGridLoader.create = create;
    global.WaveGridLoader.wrap = create;
  } else {
    global.WaveGridLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
