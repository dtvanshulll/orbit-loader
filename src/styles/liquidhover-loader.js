/*!
 * LiquidHoverLoader — the button's fill leans toward the pointer: an ink blob
 * inside the button is pulled to where the cursor actually is, and snaps back
 * with a spring when it leaves. Where RippleButtonLoader answers a press with a
 * wave, this is the body of the control tracking the pointer before it is
 * pressed — the "liquid" hover.
 * Sibling style module, container-based. Needs only liquidhover.css.
 *
 *   var l = LiquidHoverLoader.create(el, { strength: 0.34 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   strength  (default 0.34)  how far the blob follows, as a fraction of the
   *                             distance from the button's centre
   *   size      (default 1.5)   blob diameter as a multiple of the button height
   *   spring    (default 320)   ms for the return
   *   follow    (default 120)   ms smoothing while tracking
   *   color     (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("LiquidHoverLoader.create: container not found");

    var doc = global.document;
    var strength = options.strength != null ? Number(options.strength) : 0.34;
    var sizeFactor = options.size != null ? Number(options.size) : 1.5;
    var spring = Math.max(60, options.spring != null ? options.spring : 320);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-liquidhover");
    if (options.color) el.style.setProperty("--tlq-color", String(options.color));

    var blob = doc.createElement("span");
    blob.className = "tlq-blob";
    blob.setAttribute("aria-hidden", "true");
    el.appendChild(blob);

    var inside = false;

    function place(ev) {
      var rect = el.getBoundingClientRect();
      var dx = (ev.clientX - (rect.left + rect.width / 2)) * strength;
      var dy = (ev.clientY - (rect.top + rect.height / 2)) * strength;
      var d = Math.max(rect.width, rect.height) * sizeFactor;
      blob.style.width = d + "px";
      blob.style.height = d + "px";
      blob.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
    }

    function enter(ev) {
      inside = true;
      el.classList.add("is-tracking");
      blob.style.transitionDuration = (options.follow != null ? options.follow : 120) + "ms";
      place(ev);
    }

    function move(ev) {
      if (!inside) return;
      place(ev);
    }

    function leave() {
      inside = false;
      el.classList.remove("is-tracking");
      // the return is the spring: a slower, eased travel back to the centre
      blob.style.transitionDuration = spring + "ms";
      blob.style.transform = "translate(0,0)";
    }

    if (!reducedMotion) {
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
    }

    return {
      el: el,
      blob: blob,
      isTracking: function () { return inside; },
      /** Truthful: the blob follows the pointer on CSS transitions only. */
      isRunning: function () { return false; },
      destroy: function () {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        if (blob.parentNode) blob.parentNode.removeChild(blob);
        el.classList.remove("orbit-loader-liquidhover", "is-tracking");
        el.style.removeProperty("--tlq-color");
      }
    };
  }

  if (global.LiquidHoverLoader) {
    global.LiquidHoverLoader.create = create;
    global.LiquidHoverLoader.wrap = create;
  } else {
    global.LiquidHoverLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
