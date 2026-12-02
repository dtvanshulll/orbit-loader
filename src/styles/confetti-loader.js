/*!
 * ConfettiLoader — the celebration burst: a fountain of small pieces
 * erupting from the container's centre, arcing under gravity, tumbling
 * as they fall, and fading before they land. The milestone moment —
 * purchase complete, goal reached, project shipped.
 *
 *   var cf = ConfettiLoader.create(box, { pieces: 24 });
 *   cf.play();
 *
 * Why a standalone style when like already throws a particle burst:
 * like's burst is eight dots within a heart's radius — an accent on a
 * toggle. A celebration is a event of its own: two dozen pieces, real
 * ballistics, the palette doing the talking. Confusing the two would
 * make every like read as a launch party.
 *
 * The physics is sampled, not simulated per frame: each piece's
 * parabola is computed once and emitted as WAAPI keyframes (linear
 * between samples), so the main thread does no per-frame work and the
 * burst cannot stutter under load. Gravity is the same for every
 * piece; the variety comes from launch angle, speed, spin and size.
 *
 * The palette is read from the stylesheet's --tl-confetti-* custom
 * properties (defined in confetti.css over the design tokens), so the
 * burst inherits the paper world instead of arriving in party-store
 * saturation.
 *
 * Reduced motion: play() is a no-op — a burst is pure celebration
 * decoration; the state change it marks belongs to the caller's own
 * styles (the same contract pop documents).
 */
(function (global) {
  "use strict";

  var SAMPLES = 7; /* parabola samples per piece — smooth enough at these speeds */

  /**
   * options:
   *   pieces     (default 24)    how many pieces; 8–80 clamped
   *   spread     (default 100)   the fountain's arc width, degrees
   *   power      (default 1)     launch speed multiplier, 0.5–1.6
   *   durationMs (default 1500)  one burst, launch to fade
   *   size       (default 7)     the long edge of a piece, px
   *   colors     (default null)  array of CSS colors; omit for the
   *                              stylesheet's --tl-confetti-* palette
   *   restMs     (default 0)     0 plays once; > 0 repeats after this
   *                              pause (demo loops)
   *   onComplete (default null)  called when the burst finishes
   *   autoStart  (default false) play immediately — a celebration is
   *                              event-triggered; the option makes the
   *                              API shape uniform with pop/flash
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ConfettiLoader.create: container not found");

    var doc = global.document;
    var pieces = Math.max(8, Math.min(80, options.pieces != null ? options.pieces : 24));
    var spread = Math.max(20, Math.min(180, options.spread != null ? options.spread : 100));
    var power = Math.max(0.5, Math.min(1.6, options.power != null ? options.power : 1));
    var durationMs = Math.max(400, options.durationMs != null ? options.durationMs : 1500);
    var size = Math.max(4, Math.min(14, options.size != null ? options.size : 7));
    var restMs = Math.max(0, options.restMs != null ? options.restMs : 0);
    var onComplete = typeof options.onComplete === "function" ? options.onComplete : null;
    var autoStart = options.autoStart === true;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var host = doc.createElement("span");
    host.className = "tcf-host";
    host.setAttribute("aria-hidden", "true");
    el.appendChild(host);

    var palette = options.colors || readPalette();
    function readPalette() {
      var cs = global.getComputedStyle(doc.documentElement);
      var names = ["--tl-confetti-1", "--tl-confetti-2", "--tl-confetti-3",
        "--tl-confetti-4", "--tl-confetti-5"];
      var out = [];
      for (var i = 0; i < names.length; i++) {
        var v = (cs.getPropertyValue(names[i]) || "").trim();
        if (v) out.push(v);
      }
      return out.length ? out : ["#faf9f5", "#e8e6dc", "#788c5d", "#d97757", "#8f8d84"];
    }

    var anims = [];
    var repeatTimer = null;
    var running = false;

    function spawn() {
      var w = el.clientWidth || 200, h = el.clientHeight || 100;
      var ox = w / 2, oy = h / 2;
      /* Launch upward within the arc; gravity brings every piece down. */
      var half = spread / 2;
      var G = 0.0016 * (h > 0 ? h : 100) / 100; /* px per ms^2, scaled to the box */
      var T = durationMs;

      for (var i = 0; i < pieces; i++) {
        var p = doc.createElement("span");
        p.className = "tcf-piece";
        var long = size * (0.7 + Math.random() * 0.7);
        var short = long * (0.45 + Math.random() * 0.3);
        p.style.cssText = "left:" + ox + "px;top:" + oy + "px;width:" +
          short.toFixed(1) + "px;height:" + long.toFixed(1) + "px;background:" +
          palette[i % palette.length] + ";";
        host.appendChild(p);

        var ang = (-90 + (Math.random() * 2 - 1) * half) * Math.PI / 180;
        var speed = (0.28 + Math.random() * 0.5) * power * Math.max(w, h) / 100;
        var vx = Math.cos(ang) * speed;
        var vy = Math.sin(ang) * speed;
        var spin = (Math.random() * 2 - 1) * 540;
        var drift = (Math.random() * 2 - 1) * 30; /* flutter: pieces are not perfectly ballistic */

        var keyframes = [];
        for (var s = 0; s <= SAMPLES; s++) {
          var t = s / SAMPLES;
          var x = vx * t * T + drift * t * t;
          var y = vy * t * T + 0.5 * G * 1000 * t * t * T;
          keyframes.push({
            transform: "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" +
              (spin * t).toFixed(0) + "deg)",
            opacity: s > SAMPLES - 2 ? String(1 - (t - (SAMPLES - 1) / SAMPLES) * SAMPLES) : "1"
          });
        }
        var a = p.animate(keyframes, { duration: T, easing: "linear" });
        anims.push(a);
      }
    }

    function play() {
      if (reduced) return;
      stop();
      running = true;
      spawn();
      /* One timer owns the finish: per-piece finish events would fire
         pieces apart and double-run onComplete. */
      repeatTimer = global.setTimeout(function () {
        running = false;
        for (var i = 0; i < anims.length; i++) if (anims[i].cancel) anims[i].cancel();
        anims = [];
        while (host.firstChild) host.removeChild(host.firstChild);
        if (onComplete) onComplete();
        if (restMs > 0) repeatTimer = global.setTimeout(function () { play(); }, restMs);
      }, durationMs + 60);
    }

    function stop() {
      for (var i = 0; i < anims.length; i++) if (anims[i].cancel) anims[i].cancel();
      anims = [];
      if (repeatTimer != null) { global.clearTimeout(repeatTimer); repeatTimer = null; }
      running = false;
      while (host.firstChild) host.removeChild(host.firstChild);
    }

    if (autoStart && !reduced) play();

    return {
      el: el,
      play: play,
      stop: stop,
      destroy: function () {
        stop();
        if (host.parentNode) host.parentNode.removeChild(host);
      },
      isRunning: function () { return running; }
    };
  }

  global.ConfettiLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
