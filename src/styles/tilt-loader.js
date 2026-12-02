/*!
 * TiltLoader — the 3D tilt: an element leans toward the pointer inside its
 * own plane, then springs back to flat. The angle is proportional to how
 * far from the centre the pointer is and clamped, so the card never
 * tumbles — it leans.
 * Sibling style module, container-based. Needs only tilt.css.
 *
 *   TiltLoader.create(card, { max: 8, scale: 1.02, glare: true });
 *
 * Touches nothing else: no scroll listeners, no layout reads per frame
 * beyond one bounding-box call on pointer enter. Reduced motion is checked
 * at creation and turns the whole thing off.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   max      (default 8)     maximum lean, degrees
   *   scale    (default 1)     how much it grows while hovered
   *   depth    (default 0)     translateZ applied while hovered, px
   *   glare    (default false) a soft highlight that follows the pointer
   *   spring   (default 240)   return duration when the pointer leaves
   *   axis     (default 'both') 'x', 'y' or 'both'
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TiltLoader.create: container not found");

    var max = Math.max(0, options.max != null ? options.max : 8);
    var scale = Math.max(1, options.scale != null ? options.scale : 1);
    var depth = options.depth != null ? options.depth : 0;
    var glareOn = !!options.glare;
    var spring = Math.max(60, options.spring != null ? options.spring : 240);
    var axis = options.axis === "x" || options.axis === "y" ? options.axis : "both";

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    el.classList.add("orbit-loader-tilt");
    if (reducedMotion) el.classList.add("ttilt-no-anim");

    var prevTransform = el.style.transform;
    var prevWillChange = el.style.willChange;
    var glare = null;
    if (glareOn) {
      glare = global.document.createElement("span");
      glare.className = "ttilt-glare";
      glare.setAttribute("aria-hidden", "true");
      el.appendChild(glare);
    }

    var raf = null;
    var rect = null;
    var leaving = false;

    function setTransform(rx, ry, lift, hovered) {
      // scale comes first so the user's factor survives the 3D rotations
      // (a trailing scale on a rotated plane is what swallowed it before).
      el.style.transform = "perspective(700px) scale(" + (hovered ? scale : 1) + ") rotateX(" +
        rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateZ(" + lift + "px)";
    }

    function onMove(e) {
      if (reducedMotion) return;
      if (raf) return;
      raf = (global.requestAnimationFrame || global.setTimeout)(function () {
        raf = null;
        // Coalesced events (OPTIMISATIONS.md #3): take the pointer's latest
        // position from the burst, not the first event that scheduled the
        // frame.
        if (e.getCoalescedEvents) {
          var co = e.getCoalescedEvents();
          if (co && co.length) e = co[co.length - 1];
        }
        if (!rect) rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width;   // 0..1
        var py = (e.clientY - rect.top) / rect.height;
        var ry = axis === "x" ? 0 : (px - 0.5) * 2 * max;
        var rx = axis === "y" ? 0 : -(py - 0.5) * 2 * max;
        el.style.willChange = "transform";
        setTransform(rx, ry, depth, true);
        if (glare) {
          glare.style.opacity = "1";
          glare.style.setProperty("--ttilt-gx", (px * 100).toFixed(1) + "%");
          glare.style.setProperty("--ttilt-gy", (py * 100).toFixed(1) + "%");
        }
      }, 16);
    }

    function onEnter() {
      leaving = false;
      rect = el.getBoundingClientRect();
    }

    function onLeave() {
      leaving = true;
      rect = null;
      if (glare) glare.style.opacity = "0";
      if (reducedMotion) return;
      var resume = el.animate(
        [{ transform: el.style.transform || "none" }, { transform: "perspective(700px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)" }],
        { duration: spring, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" }
      );
      resume.onfinish = function () {
        if (!leaving) return;
        el.style.transform = prevTransform || "";
        el.style.willChange = prevWillChange || "";
      };
    }

    // A coarse pointer has no reliable leave gesture — a touch tap would
    // leave the card leaning indefinitely. Touch devices skip the 3D
    // lean entirely (the card stays flat, which is the correct static
    // state), and a window blur flattens whatever the pointer left.
    var finePointer = true;
    try {
      finePointer = global.matchMedia("(hover: hover) and (pointer: fine)").matches;
    } catch (e) { /* no matchMedia: assume fine */ }
    function onBlur() { if (!reducedMotion) onLeave(); }
    if (finePointer) {
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      global.addEventListener("blur", onBlur);
    }

    function destroy() {
      if (finePointer) {
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        global.removeEventListener("blur", onBlur);
      }
      if (raf) { (global.cancelAnimationFrame || global.clearTimeout)(raf); raf = null; }
      if (glare && glare.parentNode) glare.parentNode.removeChild(glare);
      el.style.transform = prevTransform || "";
      el.style.willChange = prevWillChange || "";
      el.classList.remove("orbit-loader-tilt", "ttilt-no-anim");
    }

    return {
      el: el,
      tilt: function (rx, ry) { if (!reducedMotion) setTransform(rx, ry, depth, true); },
      flatten: function () { el.style.transform = prevTransform || ""; },
      destroy: destroy,
      isRunning: function () { return !!raf; }
    };
  }

  if (global) global.TiltLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : undefined);
