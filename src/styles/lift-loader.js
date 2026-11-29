/*!
 * LiftLoader — a card that lifts toward the pointer: it rises a few pixels and
 * its shadow deepens, then settles. The quietest possible hover feedback, and
 * the one every product page uses.
 * Sibling style module, container-based. Needs only lift.css.
 *
 *   var l = LiftLoader.create(card, { rise: 4, shadow: 0.35 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   rise      (default 4)     how far it rises, px
   *   scale     (default 1)     optional growth (1.01 is plenty)
   *   shadow    (default 0.35)  shadow strength while lifted
   *   spring    (default 220)   ms to settle back
   *   touch     (default false) treat a tap as a lift (mobile lists)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("LiftLoader.create: container not found");

    var rise = Math.max(0, options.rise != null ? options.rise : 4);
    var scale = Math.max(1, options.scale != null ? options.scale : 1);
    var spring = Math.max(60, options.spring != null ? options.spring : 220);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var prevTransform = el.style.transform;
    el.classList.add("orbit-loader-lift");
    if (reducedMotion) el.classList.add("tlift-no-anim");

    function up() {
      if (reducedMotion) return;
      el.style.transform = "translate3d(0, -" + rise + "px, 0)" + (scale > 1 ? " scale(" + scale + ")" : "");
      el.classList.add("is-lifted");
    }

    function down() {
      el.classList.remove("is-lifted");
      if (reducedMotion) return;
      el.style.transform = prevTransform || "";
    }

    el.addEventListener("pointerenter", up);
    el.addEventListener("pointerleave", down);
    el.addEventListener("focusin", up);
    el.addEventListener("focusout", down);

    return {
      el: el,
      lift: up,
      settle: down,
      isLifted: function () { return el.classList.contains("is-lifted"); },
      /** Truthful: the settle is a CSS transition, nothing runs on its own. */
      isRunning: function () { return false; },
      destroy: function () {
        el.removeEventListener("pointerenter", up);
        el.removeEventListener("pointerleave", down);
        el.removeEventListener("focusin", up);
        el.removeEventListener("focusout", down);
        el.classList.remove("orbit-loader-lift", "is-lifted", "tlift-no-anim");
        el.style.transform = prevTransform || "";
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.LiftLoader) {
    global.LiftLoader.create = create;
    global.LiftLoader.wrap = create;
  } else {
    global.LiftLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
