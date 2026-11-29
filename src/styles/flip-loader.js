/*!
 * FlipLoader — the flip-in entrance: an element turns into place around
 * its own axis, in 3D, instead of sliding or fading in flat. The card
 * arrives edge-on and swings to face you, with a small overshoot at the
 * end so it lands rather than stops.
 * Sibling style module, container-based. Needs only flip.css; does NOT
 * require orbit-loader.js.
 *
 * One-shot per play(), then the element simply sits there:
 *   var ctl = FlipLoader.create(boxEl, { direction: "left" });
 *   ctl.play();     // flip it in
 *   ctl.reset();    // put it back edge-on, ready to play again
 *
 * Why "in place" matters: SwapLoader trades two panels that already
 * exist (flat, one replaces the other) and RouteLoader swaps page
 * content under a cover. Neither turns a single element in space — this
 * is the entrance for a card, avatar or stat tile arriving on its own.
 *
 * Usage:
 *   FlipLoader.create("#card", { axis: "y", direction: "left" });
 *
 * Accessibility: purely visual — nothing is hidden from assistive tech,
 * no ARIA is touched. Reduced motion is checked once at creation: the
 * element is simply placed, with no transform at all.
 */
(function (global) {
  "use strict";

  var DIRECTIONS = { left: 1, right: -1, up: 1, down: -1 };

  /**
   * Flip `el` (element or selector) into place on play().
   *
   * options:
   *   axis       (default 'y')       'y' turns around the vertical axis
   *                                  (a card swinging); 'x' around the
   *                                  horizontal one (a panel tipping up)
   *   direction  (default 'right')   which edge it starts turned away on
   *   angle      (default 78)        how far away it starts, in degrees
   *                                  (clamped 1–100; 90 is edge-on)
   *   depth      (default 40)        px of translateZ it starts behind
   *   perspective(default 900)       px; smaller = stronger 3D
   *   durationMs (default 620)
   *   overshoot  (default 0.06)      fraction of the angle it swings past
   *                                  before settling (0 disables)
   *   fade       (default true)      fade in over the first half
   *   autoStart  (default true)      play the flip immediately
   *   onDone     (default null)      called once the flip has settled
   *
   * Reduced motion is checked once at creation: the element is left
   * visible in its final state, and play() is a no-op.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("FlipLoader.create: container not found");

    var axis = (options.axis === "x") ? "x" : "y";
    var dirName = DIRECTIONS.hasOwnProperty(options.direction) ? options.direction : "right";
    var sign = DIRECTIONS[dirName];
    var startAngle = Math.max(1, Math.min(100, options.angle != null ? options.angle : 78));
    var depth = options.depth != null ? options.depth : 40;
    var perspective = Math.max(120, options.perspective != null ? options.perspective : 900);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 620);
    var overshoot = Math.max(0, options.overshoot != null ? options.overshoot : 0.06);
    var fade = options.fade !== false;
    var autoStart = options.autoStart !== false;
    var onDone = typeof options.onDone === "function" ? options.onDone : null;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-flip");
    if (reducedMotion) el.classList.add("tfl-no-anim");

    var anim = null;
    var running = false;

    function deg(v) {
      return (axis === "y" ? "rotateY(" : "rotateX(") + v.toFixed(2) + "deg)";
    }

    function transformFor(angle, z) {
      return "perspective(" + perspective + "px) translateZ(" + z + "px) " +
        deg(angle * sign);
    }

    /** Put the element back edge-on, invisible, ready for play(). */
    function reset() {
      if (anim) { anim.cancel(); anim = null; }
      running = false;
      if (reducedMotion) return;
      el.style.transform = transformFor(startAngle, -depth);
      el.style.opacity = fade ? "0" : "1";
      el.classList.add("tfl-waiting");
    }

    /** The entrance: swing in from the start angle to square-on. */
    function play() {
      if (reducedMotion) { settled(); return; }
      if (anim) anim.cancel();
      el.classList.remove("tfl-waiting");
      running = true;
      var frames = [{ transform: transformFor(startAngle, -depth) }];
      if (fade) frames[0].opacity = 0;
      if (overshoot > 0) {
        // Swing past square-on, then settle back: the flip lands instead
        // of stopping dead. The past-angle is small so it reads as
        // momentum, not as a second flip.
        frames.push({
          transform: transformFor(-startAngle * overshoot, 0),
          offset: 0.72,
          opacity: fade ? 1 : undefined
        });
      }
      frames.push({ transform: transformFor(0, 0), opacity: 1 });
      anim = el.animate(frames, {
        duration: durationMs,
        easing: "cubic-bezier(0.22, 0.61, 0.36, 1)",
        fill: "both"
      });
      anim.addEventListener("finish", function () {
        anim = null;
        settled();
      });
    }

    function settled() {
      running = false;
      // Clear the inline transform: the element's own styles take over
      // again, so a card with its own transform is not permanently
      // rewritten by us.
      el.style.transform = "";
      el.style.opacity = "";
      el.style.willChange = "";
      if (onDone) onDone();
    }

    function isRunning() { return running; }

    if (autoStart) play();
    else reset();

    function destroy() {
      if (anim) { anim.cancel(); anim = null; }
      running = false;
      el.classList.remove("orbit-loader-flip", "tfl-waiting", "tfl-no-anim");
      el.style.transform = "";
      el.style.opacity = "";
      el.style.willChange = "";
    }

    return {
      el: el,
      play: play,
      reset: reset,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.FlipLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
