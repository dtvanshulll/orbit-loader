/*!
 * PopLoader — the confirmation pop: the element surges past its rest scale
 * and settles back with a single overshoot. The "saved", "added", "sent"
 * moment — feedback that says yes with its whole body. A fade says
 * nothing; a pop is the visual equivalent of a nod.
 *
 *   var pop = PopLoader.create('.badge', { scale: 1.12 });
 *   pop.play();
 *
 * One shot, spring-eased: the canonical spring curve carries the element
 * past rest and the curve's own damping brings it home — no second
 * keyframe faked by hand. Scale only; a colour change cannot spring and
 * an opacity change cannot be seen at these speeds.
 *
 * The element you hand it is the element that moves — create() and
 * wrap() are the same call. Interrupting a pop mid-flight starts the
 * next one from wherever the element actually is, so mashing the button
 * reads as eagerness, not glitch.
 *
 * Reduced motion: no pop — the state change the pop celebrates belongs
 * to the caller's own styles.
 */
(function (global) {
  "use strict";

  var SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

  /**
   * options:
   *   scale      (default 1.12)  the overshoot peak, 1.02–1.3
   *   durationMs (default 450)   the whole pop
   *   restMs     (default 0)     0 plays once; > 0 repeats after this
   *                              pause (demo loops)
   *   autoStart  (default false) play immediately on create — shake and
   *                              wiggle default this true; pop stays
   *                              event-triggered, the option just makes
   *                              the four styles' API shape uniform
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("PopLoader.create: element not found");

    var scale = options.scale != null ? Math.max(1.02, Math.min(1.3, options.scale)) : 1.12;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 450);
    var restMs = Math.max(0, options.restMs != null ? options.restMs : 0);
    var autoStart = options.autoStart === true;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var anim = null;
    var repeatTimer = null;
    var running = false;

    function play() {
      if (reduced) return;
      stop();
      running = true;
      /* three stops: rest, overshoot, rest. The spring easing shapes the
         journey between them — the peak lands at 55% of the shot, the
         settle owns the rest. */
      anim = el.animate(
        [{ transform: "scale(1)" },
         { transform: "scale(" + scale + ")", offset: 0.55 },
         { transform: "scale(1)" }],
        { duration: durationMs, easing: SPRING });
      anim.addEventListener("finish", function () {
        anim = null;
        running = false;
        if (restMs > 0) {
          repeatTimer = global.setTimeout(function () { play(); }, restMs);
        }
      });
    }

    function stop() {
      if (anim) { anim.cancel(); anim = null; }
      if (repeatTimer != null) { global.clearTimeout(repeatTimer); repeatTimer = null; }
      running = false;
      el.style.transform = "";
    }

    if (autoStart) play();

    return {
      el: el,
      play: play,
      stop: stop,
      destroy: stop,
      isRunning: function () { return running; }
    };
  }

  global.PopLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
