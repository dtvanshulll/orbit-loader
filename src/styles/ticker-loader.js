/*!
 * TickerLoader — a row of equalizer bars that move out of step, the "audio is
 * playing" gesture. Distinct from TypingLoader (three dots in a wave) and from
 * MarqueeLoader (content travelling): this one reports a stream.
 * Sibling style module, container-based. Needs only ticker.css.
 *
 *   var t = TickerLoader.create(el, { bars: 5 });
 *   t.stop();
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   bars       (default 5)
   *   durationMs (default 900)   one bar's cycle
   *   staggerMs  (default 90)
   *   color      (default null)
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TickerLoader.create: container not found");

    var doc = global.document;
    var count = Math.max(1, Math.min(24, options.bars != null ? options.bars : 5));
    var durationMs = Math.max(80, options.durationMs != null ? options.durationMs : 900);
    var staggerMs = Math.max(0, options.staggerMs != null ? options.staggerMs : 90);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-ticker");
    el.setAttribute("role", "img");
    // A state-neutral default: "Audio playing" baked in an assumption
    // about what the ticker represents; callers pass a specific label.
    el.setAttribute("aria-label", options.label != null ? options.label : "Activity");

    var bars = [];
    for (var i = 0; i < count; i++) {
      var b = doc.createElement("span");
      b.className = "ttk-bar";
      el.appendChild(b);
      bars.push(b);
    }

    var anims = [];
    var running = false;

    function start() {
      if (running || reducedMotion) return;
      running = true;
      for (var i = 0; i < bars.length; i++) {
        var anim = bars[i].animate(
          [{ transform: "scaleY(0.28)" }, { transform: "scaleY(1)" }, { transform: "scaleY(0.28)" }],
          { duration: durationMs, delay: i * staggerMs, iterations: Infinity,
            easing: "cubic-bezier(0.45, 0, 0.55, 1)" }
        );
        anims.push(anim);
      }
    }

    function stop() {
      running = false;
      for (var i = 0; i < anims.length; i++) anims[i].cancel();
      anims = [];
      for (var j = 0; j < bars.length; j++) bars[j].style.transform = "scaleY(0.32)";
    }

    if (options.autoStart !== false) start();

    return {
      el: el,
      bars: bars,
      start: start,
      stop: stop,
      isRunning: function () { return running && anims.length > 0; },
      destroy: function () {
        stop();
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-ticker");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.style.color = prevColor;
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.TickerLoader) {
    global.TickerLoader.create = create;
    global.TickerLoader.wrap = create;
  } else {
    global.TickerLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
