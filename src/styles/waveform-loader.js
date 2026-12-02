/*!
 * WaveformLoader — the playback waveform: a row of bars with a
 * playhead sweeping through them; bars behind it are lit, bars ahead
 * are dim, and while playing the whole shape breathes gently so the
 * audio reads as alive rather than as a progress bar with decoration.
 *
 *   var wv = WaveformLoader.create(box, { bars: 48 });
 *   wv.play(); wv.pause(); wv.progress(0.4);
 *
 * Why a standalone style when progress exists: a progress bar says
 * "this much has happened"; a waveform says "this is what the sound
 * looks like, and here is where you are in it" — it carries the
 * audio's shape, which is why podcasts and players draw one. The
 * heights here are data (or a plausible generated shape for previews);
 * wiring a real analyser node is the caller's job — the loader takes
 * `heights` and `progress` and stays dependency-free.
 *
 * The playhead is a state change, not an animation: bars flip lit/dim
 * as it passes. The breathing is the only continuous motion, and it
 * stops the moment playback does — a waveform that idles-bounces while
 * paused is lying about the sound.
 *
 * Reduced motion: no breathing ever; the playhead still moves (it is
 * the functional state), but progress jumps render instantly.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   bars      (default 48)   bar count when no heights are given
   *   heights   (default null) array of 0–1 amplitudes; omit for a
   *                            generated, plausible shape
   *   color     (default null) unplayed bar color; omit for currentColor
   *   played    (default null) played bar color; omit for the success tone
   *   gap       (default 2)    px between bars
   *   sweepMs   (default 6000) the demo loop's playhead traverse
   *   restMs    (default 1200) the demo loop's pause at the end
   *   autoStart (default true) run the demo sweep immediately
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("WaveformLoader.create: container not found");

    var doc = global.document;
    var count = Math.max(8, Math.min(160, options.bars != null ? options.bars : 48));
    var gap = Math.max(1, options.gap != null ? options.gap : 2);
    var sweepMs = Math.max(500, options.sweepMs != null ? options.sweepMs : 6000);
    var restMs = Math.max(0, options.restMs != null ? options.restMs : 1200);
    var autoStart = options.autoStart !== false;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-waveform");
    el.setAttribute("role", "slider");
    el.setAttribute("aria-label", "Playback position");
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", "100");
    el.setAttribute("aria-valuenow", "0");

    var heights = options.heights;
    if (!heights || !heights.length) {
      heights = [];
      var v = 0.5;
      for (var i = 0; i < count; i++) {
        /* a smooth random walk with occasional peaks — reads as sound,
           not as noise */
        v += (Math.random() - 0.5) * 0.34;
        if (Math.random() < 0.08) v = 0.85 + Math.random() * 0.15;
        v = Math.max(0.12, Math.min(1, v));
        heights.push(v);
      }
    }
    count = heights.length;

    var bars = [];
    for (var b = 0; b < count; b++) {
      var bar = doc.createElement("span");
      bar.className = "twv-bar";
      bar.style.height = Math.round(heights[b] * 100) + "%";
      if (options.color != null) bar.style.setProperty("--twv-dim", options.color);
      if (options.played != null) bar.style.setProperty("--twv-lit", options.played);
      el.appendChild(bar);
      bars.push(bar);
    }

    var progress = 0;
    var playing = false;
    var raf = 0;
    var last = 0;
    var repeatTimer = null;
    var running = false;

    function paint() {
      var lit = Math.round(progress * count);
      for (var i = 0; i < count; i++) {
        bars[i].classList.toggle("is-lit", i < lit);
      }
      el.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    }

    function breathe(t) {
      if (reduced) return;
      for (var i = 0; i < count; i++) {
        var s = 1 + Math.sin(t * 0.004 + i * 0.55) * 0.08;
        bars[i].style.transform = "scaleY(" + s.toFixed(3) + ")";
      }
    }

    function tick(now) {
      if (!playing) return;
      var dt = last ? now - last : 16;
      last = now;
      progress += dt / sweepMs;
      if (progress >= 1) {
        progress = 1;
        paint();
        running = false;
        playing = false;
        raf = 0;
        if (restMs > 0) {
          repeatTimer = global.setTimeout(function () {
            progress = 0;
            paint();
            play();
          }, restMs);
        }
        return;
      }
      paint();
      breathe(now);
      raf = global.requestAnimationFrame(tick);
    }

    function play() {
      if (playing) return;
      playing = true;
      running = true;
      last = 0;
      raf = global.requestAnimationFrame(tick);
    }

    function pause() {
      playing = false;
      running = false;
      if (raf) { global.cancelAnimationFrame(raf); raf = 0; }
      if (repeatTimer != null) { global.clearTimeout(repeatTimer); repeatTimer = null; }
    }

    function progressTo(p) {
      progress = Math.max(0, Math.min(1, p));
      paint();
    }

    paint();
    if (autoStart) play();

    return {
      el: el,
      play: play,
      pause: pause,
      progress: progressTo,
      value: function () { return progress; },
      destroy: function () {
        pause();
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-waveform");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-valuemin");
        el.removeAttribute("aria-valuemax");
        el.removeAttribute("aria-valuenow");
      },
      isRunning: function () { return running; }
    };
  }

  global.WaveformLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
