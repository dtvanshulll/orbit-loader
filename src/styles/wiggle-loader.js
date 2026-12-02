/*!
 * WiggleLoader — the attention wobble: the element rocks side to side,
 * rotation only, and settles. Where ShakeLoader says "no" with a
 * horizontal judder, the wiggle says "psst — over here": a notification
 * bell, an unwatched tab, a feature hint. Rotation without translation
 * reads as an object pivoting on its own base — nudging, not rejecting.
 *
 *   var wiggle = WiggleLoader.create('.bell', { variant: "default" });
 *   wiggle.start();
 *
 * Sibling style module, container-based like shake-loader.js: the wiggle
 * rotates the element you hand it, so create() and wrap() are the same
 * call. No CSS file — every keyframe is generated here.
 *
 * The rock decays across the shot, the way a struck bell settles — the
 * same damped physics shake-loader uses, applied to angle instead of
 * position. Two and a half cycles at the default: enough to read as a
 * rhythm, short enough to stay a nudge.
 *
 * Reduced motion: no wobble — the element stays put.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   variant     (default "default") "little" (~2°, polite),
   *               "default" (~4°, a clear nudge), "hard" (~7°, alarm)
   *   durationMs  (default 520)     the whole decayed wobble
   *   decay       (default 1)       how much the angle dies away
   *               across the shot: 1 settles to a quarter strength,
   *               0.5 half, 0 constant amplitude
   *   cycles      (default 2.5)     full left-right cycles, 1–6
   *   restMs      (default 0)       0 wobbles once; > 0 repeats after
   *                               this pause (demo loops)
   *   autoStart   (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("WiggleLoader.create: element not found");
    var variants = { little: 2, "default": 4, hard: 7 };
    var amp = variants[options.variant] != null ? variants[options.variant] : variants["default"];
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 520);
    var decay = options.decay != null ? Math.max(0, Math.min(1, options.decay)) : 1;
    var cycles = Math.max(1, Math.min(6, options.cycles != null ? options.cycles : 2.5));
    var restMs = Math.max(0, options.restMs != null ? options.restMs : 0);
    var autoStart = options.autoStart !== false;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var animation = null;
    var repeatTimer = null;
    var running = false;

    /* One keyframe per half-cycle: the angle follows a decaying sine —
       deterministic, no randomness, every playback identical. The pivot
       sits at the element's bottom centre, the way an object standing on
       a surface rocks. */
    function buildKeyframes() {
      var steps = Math.max(4, Math.round(cycles * 2));
      var keyframes = [];
      for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var damp = decay > 0 ? 1 - decay * 0.75 * t : 1;
        var angle = Math.sin(t * cycles * Math.PI * 2) * amp * damp;
        // Pin the final frame to exactly 0 like shake does — for a
        // non-half-integer `cycles` the sine alone doesn't land on zero,
        // and "returns to rest" should hold by construction, not luck.
        if (i === steps) angle = 0;
        keyframes.push({
          transform: "rotate(" + angle.toFixed(2) + "deg)",
          offset: t
        });
      }
      return keyframes;
    }

    function start() {
      if (reduced) return;
      stop();
      running = true;
      animation = el.animate(buildKeyframes(), { duration: durationMs });
      animation.addEventListener("finish", function () {
        animation = null;
        running = false;
        if (restMs > 0) {
          repeatTimer = global.setTimeout(function () { start(); }, restMs);
        }
      });
    }

    function stop() {
      if (animation) { animation.cancel(); animation = null; }
      if (repeatTimer != null) { global.clearTimeout(repeatTimer); repeatTimer = null; }
      el.style.transform = "";
      running = false;
    }

    if (autoStart) start();

    return {
      el: el,
      start: start,
      stop: stop,
      destroy: stop,
      isRunning: function () { return running; }
    };
  }

  global.WiggleLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
