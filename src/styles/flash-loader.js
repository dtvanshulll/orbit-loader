/*!
 * FlashLoader — the flash: a single pulse of brightness across the
 * element and gone. The "just saved", "row copied", "synced" moment
 * where a pop would be too much and a fade too little — the element
 * answers by lighting up once, the way a screen flashes when a
 * screenshot is taken.
 *
 *   var flash = FlashLoader.create('.row', { intensity: 1.35 });
 *   flash.play();
 *
 * Sibling style module, container-based: the flash plays on the element
 * you hand it, so create() and wrap() are the same call. No CSS file —
 * nothing to inject.
 *
 * The pulse is a filter brightness curve, not an overlay: it lights the
 * element's own pixels, so it works on anything — a row, a card, an
 * icon — without knowing what is inside. Brightness rises fast (the
 * eye reads the onset, not the peak) and decays slower (the afterimage
 * is the confirmation). One-shot; a flash that loops reads as a fault.
 *
 * Reduced motion: no flash — the caller's own state styles carry the
 * confirmation.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   intensity  (default 1.35)  the brightness peak, 1.05–1.8
   *   durationMs (default 450)   the whole pulse
   *   restMs     (default 0)     0 flashes once; > 0 repeats after
   *                              this pause (demo loops)
   *   autoStart  (default false) play immediately on create — shake and
   *                              wiggle default this true; flash stays
   *                              event-triggered, the option just makes
   *                              the four styles' API shape uniform
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("FlashLoader.create: element not found");

    var intensity = options.intensity != null
      ? Math.max(1.05, Math.min(1.8, options.intensity)) : 1.35;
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
      /* fast rise, slow decay: the peak lands at 30% of the shot */
      anim = el.animate(
        [{ filter: "brightness(1)" },
         { filter: "brightness(" + intensity + ")", offset: 0.3 },
         { filter: "brightness(1)" }],
        { duration: durationMs, easing: "ease-in-out" });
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
      el.style.filter = "";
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

  global.FlashLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
