/*!
 * MagneticLoader — a button or card that leans toward the pointer while it
 * is inside the element's own area, and springs back when the pointer
 * leaves. Pull is capped, so it feels magnetic rather than loose.
 * Sibling style module, container-based. Needs only magnetic.css.
 *
 *   var m = MagneticLoader.create(el, { strength: 0.35, max: 10 });
 *   m.pull(8, -4);  m.release();      // for touch and keyboard users
 *
 * Why a capped fraction of the pointer distance and not a fixed offset: the
 * pull has to read as the element *noticing* you, so it must get stronger as
 * you move to the edge — and stop before it leaves its own slot.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   strength (default 0.35)  how far the element follows the pointer (0–1)
   *   max      (default 10)    cap on the travel, px
   *   axis     (default "both") "both" | "x" | "y"
   *   scale    (default 1)     optional lift while pulled (1.02 is plenty)
   *   spring   (default 260)   ms for the return
   *   activeClass (default "is-magnetic")
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("MagneticLoader.create: container not found");

    var strength = Math.max(0, Math.min(1, options.strength != null ? options.strength : 0.35));
    var max = Math.max(0, options.max != null ? options.max : 10);
    var axis = options.axis === "x" || options.axis === "y" ? options.axis : "both";
    var scale = Math.max(1, options.scale != null ? options.scale : 1);
    var spring = Math.max(60, options.spring != null ? options.spring : 260);
    var activeClass = options.activeClass != null ? options.activeClass : "is-magnetic";

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var prevTransform = el.style.transform;
    var prevWillChange = el.style.willChange;
    var rect = null;
    var anim = null;
    el.classList.add("orbit-loader-magnetic");
    if (reducedMotion) el.classList.add("tmagnetic-no-anim");

    function clamp(n) { return Math.max(-max, Math.min(max, n)); }

    function apply(x, y) {
      var tx = axis === "y" ? 0 : clamp(x);
      var ty = axis === "x" ? 0 : clamp(y);
      el.style.willChange = "transform";
      el.style.transform = "translate3d(" + tx.toFixed(2) + "px, " + ty.toFixed(2) +
        "px, 0)" + (scale > 1 ? " scale(" + scale + ")" : "");
      el.classList.add(activeClass);
    }

    function onEnter() {
      rect = el.getBoundingClientRect();
    }

    function onMove(e) {
      if (reducedMotion) return;
      if (!rect) rect = el.getBoundingClientRect();
      // Distance from the centre, converted into a capped pull.
      var dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      var dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      apply(dx * 2, dy * 2);
    }

    /** The return: one spring-ish curve, then the inline transform is gone. */
    function release() {
      el.classList.remove(activeClass);
      rect = null;
      if (reducedMotion || !el.style.transform) return;
      var from = el.style.transform;
      el.style.transform = "";
      anim = el.animate(
        [{ transform: from }, { transform: "none" }],
        { duration: spring, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" }
      );
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) { anim = null; el.style.willChange = prevWillChange || ""; } };
    }

    // Skip attaching entirely under reduced motion, the way liquidhover
    // does — the listeners were attached and left to no-op.
    if (!reducedMotion) {
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", release);
      el.addEventListener("focus", onEnter);
      el.addEventListener("blur", release);
    }

    return {
      el: el,
      pull: function (x, y) {
        if (reducedMotion) return;
        rect = rect || el.getBoundingClientRect();
        apply(x, y);
      },
      release: release,
      isPulled: function () { return el.classList.contains(activeClass); },
      isRunning: function () { return !!anim; },
      destroy: function () {
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", release);
        el.removeEventListener("focus", onEnter);
        el.removeEventListener("blur", release);
        if (anim) { anim.cancel(); anim = null; }
        el.classList.remove("orbit-loader-magnetic", "tmagnetic-no-anim", activeClass);
        el.style.transform = prevTransform || "";
        el.style.willChange = prevWillChange || "";
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.MagneticLoader) {
    global.MagneticLoader.create = create;
    global.MagneticLoader.wrap = create;
  } else {
    global.MagneticLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
