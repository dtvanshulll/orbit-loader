/*!
 * RaysLoader — light rays fanning from a horizon: a conic gradient turning
 * slowly behind the content. The second scene style, and the cheapest possible
 * version of the effect: one painted gradient, one rotation.
 * Sibling style module, container-based. Needs only rays.css.
 *
 *   var r = RaysLoader.create(el, { hue: 18 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   count      (default 14)      rays in the cone
   *   durationMs (default 24000)   one rotation
   *   hue        (default 18)      hue shift of the rake
   *   origin     (default "top")   "top" | "bottom"
   *   opacity    (default 0.34)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("RaysLoader.create: container not found");

    var count = Math.max(3, Math.min(40, Number(options.count) || 14));
    var durationMs = Math.max(2000, options.durationMs != null ? options.durationMs : 24000);
    var hue = options.hue != null ? Number(options.hue) : 18;
    var opacity = options.opacity != null ? Number(options.opacity) : 0.34;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-rays", options.origin === "bottom" ? "is-bottom" : "is-top");
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--try-count", String(count));
    el.style.setProperty("--try-duration", durationMs + "ms");
    el.style.setProperty("--try-hue", String(hue));
    el.style.setProperty("--try-opacity", String(opacity));

    if (reducedMotion) el.classList.add("is-still");

    return {
      el: el,
      isRunning: function () { return !reducedMotion && document.body.contains(el); },
      destroy: function () {
        el.classList.remove("orbit-loader-rays", "is-top", "is-bottom", "is-still");
        el.removeAttribute("aria-hidden");
        el.style.removeProperty("--try-count");
        el.style.removeProperty("--try-duration");
        el.style.removeProperty("--try-hue");
        el.style.removeProperty("--try-opacity");
      }
    };
  }

  if (global.RaysLoader) {
    global.RaysLoader.create = create;
    global.RaysLoader.wrap = create;
  } else {
    global.RaysLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
