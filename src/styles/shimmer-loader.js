/*!
 * ShimmerLoader — the shine: a narrow band of light sweeps across a
 * surface and is gone. It is the "this one is special" mark for a badge,
 * a pill, a price or a skeleton — motion that draws the eye without
 * asking for attention the way a pulsing ring does.
 * Sibling style module, container-based. Needs only shimmer.css; does NOT
 * require orbit-loader.js.
 *
 *   var shine = ShimmerLoader.create(badge, { durationMs: 1800, gapMs: 1400 });
 *   shine.start();    // begin the loop
 *   shine.sweep();    // one sweep, then stop
 *
 * Why a band and not a pulsing ring: a ring changes the element's
 * silhouette on every beat (the whole card moves), while a shine travels
 * *inside* the element and leaves it exactly as it was. On a small badge
 * that is the difference between "busy" and "premium".
 *
 * The band is a CSS mask over a tinted layer, so it costs one composited
 * transform per sweep and never re-lays out the element.
 */
(function (global) {
  "use strict";

  /**
   * Shine `el` (element or selector). Works on any sized element.
   *
   * options:
   *   color      (default null)   the shine's colour; omit for currentColor
   *   durationMs (default 1600)   one sweep, edge to edge
   *   gapMs      (default 1400)   rest between sweeps while looping
   *   width      (default 40)     the band's width as a % of the element
   *   angle      (default 20)     skew, degrees; 0 is a straight vertical band
   *   intensity  (default 0.55)   band opacity, 0–1
   *   loop       (default true)   keep sweeping while started
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ShimmerLoader.create: container not found");

    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 1600);
    var gapMs = Math.max(0, options.gapMs != null ? options.gapMs : 1400);
    var width = Math.max(4, Math.min(90, options.width != null ? options.width : 40));
    var angle = options.angle != null ? options.angle : 20;
    var intensity = Math.max(0.05, Math.min(1, options.intensity != null ? options.intensity : 0.55));
    var loop = options.loop !== false;
    var autoStart = options.autoStart !== false;

    var prevColor = el.style.color;
    el.classList.add("orbit-loader-shimmer");
    var band = global.document.createElement("span");
    band.className = "t-shine-band";
    band.setAttribute("aria-hidden", "true");
    band.style.width = width + "%";
    band.style.opacity = String(intensity);
    /* Park OFF-element, matching the sweep keyframes' start: the band's
       base transform is also its between-sweeps state (fill is "none"),
       so a base of skewX alone parked a solid band across the middle of
       the element for the whole gap — the shine shone once and then sat
       there frozen (the stuck-shimmer defect on the Shine Badge). */
    band.style.transform = "translateX(-140%) skewX(" + angle + "deg)";
    /* A white band is invisible on a white card, and a dark band is invisible
       on a black one. The band therefore reads the surface it travels over: on
       a light background it darkens (a shadow crossing a page), on a dark one it
       lightens (a reflection). Without this the effect simply does not exist on
       half the surfaces it is used on. */
    function surfaceIsLight(node) {
      var up = node;
      while (up && up !== document.body) {
        var c = global.getComputedStyle(up).backgroundColor;
        var m = c && c.match(/rgba?\(([^)]+)\)/);
        if (m) {
          var p = m[1].split(",").map(parseFloat);
          if (p.length < 4 || p[3] > 0.5) {
            var l = (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
            return l > 0.55;
          }
        }
        up = up.parentNode;
      }
      return false;
    }
    var lightSurface = surfaceIsLight(el);
    if (lightSurface && options.color == null) {
      band.style.background =
        "linear-gradient(90deg, transparent 0%, rgba(20,19,18,0.05) 28%, " +
        "rgba(20,19,18,0.16) 46%, rgba(20,19,18,0.20) 50%, " +
        "rgba(20,19,18,0.16) 54%, rgba(20,19,18,0.05) 72%, transparent 100%)";
      band.style.mixBlendMode = "multiply";
    }
    if (options.color != null) band.style.background = options.color;
    el.appendChild(band);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("t-shine-no-anim");

    var anim = null;
    var timer = null;
    var running = false;

    function sweepOnce(done) {
      // Travel is in element widths: start fully off the left, end fully
      // off the right, so the band is never half-visible at the edges.
      anim = band.animate(
        [
          { transform: "translateX(-140%) skewX(" + angle + "deg)" },
          { transform: "translateX(340%) skewX(" + angle + "deg)" }
        ],
        { duration: durationMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "none" }
      );
      anim.onfinish = function () {
        anim = null;
        if (done) done();
      };
    }

    function start() {
      if (reducedMotion || running) return;
      running = true;
      sweepOnce(function () {
        if (!running) return;
        if (!loop) { running = false; return; }
        timer = global.setTimeout(function () {
          timer = null;
          if (running) start2();
        }, gapMs);
      });
    }

    // The loop's next iteration re-enters the same sweep without
    // re-enabling an already-running state.
    function start2() {
      if (!running) return;
      sweepOnce(function () {
        if (!running) return;
        timer = global.setTimeout(function () {
          timer = null;
          if (running) start2();
        }, gapMs);
      });
    }

    function sweep() {
      if (reducedMotion) return;
      if (anim) anim.cancel();
      sweepOnce(null);
    }

    function pause() {
      running = false;
      if (timer != null) { global.clearTimeout(timer); timer = null; }
      if (anim) { anim.cancel(); anim = null; }
    }

    function stop() { pause(); }

    function isRunning() { return running; }

    function destroy() {
      running = false;
      if (timer != null) { global.clearTimeout(timer); timer = null; }
      if (anim) { anim.cancel(); anim = null; }
      if (band.parentNode) band.parentNode.removeChild(band);
      el.classList.remove("orbit-loader-shimmer", "t-shine-no-anim");
      if (options.color != null) el.style.color = prevColor;
    }

    if (autoStart) start();

    return {
      el: el,
      band: band,
      start: start,
      stop: stop,
      pause: pause,
      sweep: sweep,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.ShimmerLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
