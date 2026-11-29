/*!
 * TextMaskLoader — a heading revealed by a mask travelling across it: the words
 * are already there, the light uncovers them once. Distinct from Typewriter (the
 * text being written) and Reveal (items arriving).
 * Sibling style module, container-based. Needs only textmask.css.
 *
 *   var t = TextMaskLoader.create(el, { durationMs: 620 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   durationMs (default 620)
   *   delayMs    (default 0)
   *   direction  (default "left")  "left" | "right" | "up"
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TextMaskLoader.create: container not found");

    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 620);
    var delayMs = Math.max(0, options.delayMs != null ? options.delayMs : 0);
    var dir = ["left", "right", "up"].indexOf(options.direction) >= 0 ? options.direction : "left";
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-textmask", "tmk-" + dir);
    el.style.setProperty("--tmk-duration", durationMs + "ms");

    var anim = null;

    function play() {
      if (reducedMotion) { el.classList.add("is-shown"); return; }
      el.classList.remove("is-shown");
      anim = el.animate(
        [{ clipPath: dir === "up" ? "inset(100% 0 0 0)" : (dir === "right" ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)") },
         { clipPath: "inset(0 0 0 0)" }],
        { duration: durationMs, delay: delayMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      var mine = anim;
      anim.onfinish = function () {
        if (anim === mine) { anim = null; el.classList.add("is-shown"); }
      };
    }

    if (options.autoStart !== false) play();

    return {
      el: el,
      play: play,
      reset: function () {
        if (anim) { anim.cancel(); anim = null; }
        el.classList.remove("is-shown");
      },
      // a filled WAAPI animation can be "finished" before its callback runs,
      // so the play state is the honest answer, not the flag alone
      isRunning: function () { return !!anim && anim.playState !== "finished"; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        el.classList.remove("orbit-loader-textmask", "tmk-" + dir, "is-shown");
        el.style.removeProperty("--tmk-duration");
      }
    };
  }

  if (global.TextMaskLoader) {
    global.TextMaskLoader.create = create;
    global.TextMaskLoader.wrap = create;
  } else {
    global.TextMaskLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
