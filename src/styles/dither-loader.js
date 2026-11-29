/*!
 * DitherFieldLoader — a light field drawn as one-bit dots: each cell is either
 * ink or ground, decided by comparing a procedural value against an ordered
 * (Bayer) threshold. The look is a printed halftone or an old 1-bit display,
 * which is why it belongs in a monochrome library: there is no colour to get
 * wrong, only dots of two levels.
 *
 * Technique from Magic UI's `dither` (MIT), re-implemented on canvas 2D. Theirs
 * is a GLSL field over WebGL; a shader for a decorative background is a build
 * and GPU cost this library does not spend. The same result at reading size is
 * a per-cell field evaluation against a 4×4 matrix.
 *
 * Decoration by contract: aria-hidden, pointer-events none, CSS/canvas only, no
 * text and no meaning — `contain: strict` keeps the canvas out of layout.
 *
 * Usage:
 *   var d = DitherFieldLoader.create(box, { cell: 6, pattern: "orb" });
 *
 * Accessibility: reduced motion reads once at creation and then draws a single
 * frame, so the field is present and still.
 */
(function (global) {
  "use strict";

  var P = global.TraceLoopPalette || {};

  // A 4×4 Bayer matrix, normalised to 0..1. Ordered dithering is the whole
  // trick: the threshold varies per cell position, so a smooth gradient turns
  // into a stipple whose density follows the gradient.
  var BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  /**
   * Mount the field in `el` (an element or a selector).
   *
   * options:
   *   cell     (default 6)    dot pitch in CSS pixels; 4 is fine print, 10 is a
   *                           coarse screen
   *   pattern  (default 'orb')'orb' | 'waves' | 'dunes'
   *   speed    (default 0.6)  drift speed, 0 freezes it
   *   contrast (default 1)    0.5 flattens the field, 2 hardens it
   *   ink      (default null) colour of a lit cell; omit for the ink role
   *   ground   (default null) colour of an unlit cell; omit for transparent
   *   autoStart(default true) start drifting immediately
   *
   * Returns { el, canvas, start, stop, pause, resume, draw, destroy, isRunning }.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("DitherFieldLoader.create: container not found");

    var doc = global.document;
    var cell = Math.max(2, options.cell != null ? options.cell : 6);
    var pattern = options.pattern === "waves" || options.pattern === "dunes" ? options.pattern : "orb";
    var speed = options.speed != null ? Math.max(0, options.speed) : 0.6;
    var contrast = options.contrast != null ? Math.max(0.1, options.contrast) : 1;
    /* The dots have to be the *other* end of the surface they sit on: ink dots
       on a dark card drew #141413 on #141413, which is a blank rectangle. Same
       class of bug as the shimmer's white band on a white card, same answer —
       read the surface, then pick the end that can be seen. */
    function surfaceIsLight(node) {
      var walk = node;
      while (walk && walk.nodeType === 1) {
        var bg = global.getComputedStyle(walk).backgroundColor || "";
        var m = bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
        if (m) {
          var a = m[4] == null ? 1 : parseFloat(m[4]);
          if (a >= 0.5) {
            var lum = (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255;
            return lum > 0.55;
          }
        }
        walk = walk.parentNode;
      }
      return false;
    }
    var onLight = surfaceIsLight(el);
    var ink = options.ink || (onLight ? (P.ink || "#141413") : (P.paper || "#faf9f5"));
    var ground = options.ground || null;
    var autoStart = options.autoStart !== false;

    var reduced = false;
    try {
      var mq = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)");
      reduced = !!(mq && mq.matches);
    } catch (e) { reduced = false; }

    el.classList.add("orbit-loader-dither");
    var canvas = doc.createElement("canvas");
    canvas.className = "tdf-canvas";
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);
    var ctx = canvas.getContext("2d");

    // Integer cell grid, device pixels, capped at 2 like every canvas here.
    var cols = 0, rows = 0, dpr = 1, w = 0, h = 0;

    function size() {
      dpr = Math.min(2, global.devicePixelRatio || 1);
      var box = el.getBoundingClientRect();
      w = Math.max(1, Math.round(box.width));
      h = Math.max(1, Math.round(box.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // The three fields. Each returns 0..1 for a cell — a cheap stand-in for the
    // GLSL the original samples, sized for a few thousand cells per frame.
    function field(u, v, t) {
      var cx = u - 0.5, cy = v - 0.5;
      if (pattern === "waves") {
        var wob = Math.sin(u * 9 + t * 1.1) * 0.06 + Math.sin(v * 5 - t * 0.7) * 0.04;
        return 0.5 + 0.5 * Math.sin((v + wob) * 12 - t * 1.4);
      }
      if (pattern === "dunes") {
        var d = Math.abs(cy * 1.6 + Math.sin(u * 4 + t * 0.6) * 0.22);
        return Math.max(0, 1 - d * 1.7);
      }
      // orb: a lit sphere with a rim, drifting a little
      var r = Math.sqrt(cx * cx + cy * cy) * 2;
      var rim = 1 - Math.min(1, Math.abs(r - 0.72) * 5.5);
      var fill = Math.max(0, 1 - r * 0.9) * 0.75;
      var drift = Math.sin(u * 3.1 + t * 0.5) * Math.cos(v * 2.7 - t * 0.4) * 0.16;
      return Math.max(0, Math.min(1, (rim + fill + drift) * contrast));
    }

    var t = 0;

    function draw() {
      if (ground) {
        ctx.fillStyle = ground;
        ctx.fillRect(0, 0, w, h);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
      ctx.fillStyle = ink;
      var half = cell / 2;
      // dpr is folded into the transform, so draw in CSS pixels
      for (var y = 0; y < rows; y++) {
        var v = (y + 0.5) / rows;
        for (var x = 0; x < cols; x++) {
          var u = (x + 0.5) / cols;
          var value = field(u, v, t);
          var threshold = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
          if (value > threshold) {
            var size2 = Math.max(1, cell * 0.62);
            ctx.fillRect(x * cell + half - size2 / 2, y * cell + half - size2 / 2, size2, size2);
          }
        }
      }
    }

    var running = false, paused = false, inView = true;
    // Shared ticker (src/internals/ticker.js): one rAF loop for the whole
    // library instead of one per instance. unsub is this style's seat.
    var unsub = null;

    function frame(now, dt) {
      if (!running) return;
      t += (Math.min(64, dt) / 1000) * speed;
      draw();
    }

    function start() {
      if (reduced || running || speed === 0) { draw(); return; }
      running = true;
      if (global.TraceLoopInternals && global.TraceLoopInternals.tickerAdd) {
        unsub = global.TraceLoopInternals.tickerAdd(frame);
      } else {
        // no ticker (style file loaded alone): private loop as before
        var last = 0;
        var raf = 0;
        var solo = function (now) {
          if (!running) return;
          var dt = last ? Math.min(64, now - last) : 16;
          last = now;
          t += (dt / 1000) * speed;
          draw();
          raf = global.requestAnimationFrame(solo);
        };
        raf = global.requestAnimationFrame(solo);
        unsub = function () { if (raf) global.cancelAnimationFrame(raf); };
      }
    }
    function stop() {
      running = false;
      if (unsub) { unsub(); unsub = null; }
    }
    function pause() { paused = true; stop(); }
    function resume() { paused = false; if (inView && !doc.hidden) start(); }
    function isRunning() { return running && !paused; }

    size();
    draw();

    var io = null;
    if (global.IntersectionObserver) {
      io = new global.IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        // Nothing draws offscreen: this is a background, and a background behind
        // another section is wasted frames.
        if (inView && !paused && !doc.hidden) start(); else stop();
      });
      io.observe(el);
    }

    function onVisibility() {
      if (doc.hidden) stop(); else if (inView && !paused) start();
    }
    doc.addEventListener("visibilitychange", onVisibility);

    var ro = null;
    function onResize() { size(); draw(); }
    if (global.ResizeObserver) {
      ro = new global.ResizeObserver(onResize);
      ro.observe(el);
    } else {
      global.addEventListener("resize", onResize);
    }

    if (autoStart && !reduced) start(); else draw();

    function destroy() {
      stop();
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      global.removeEventListener("resize", onResize);
      doc.removeEventListener("visibilitychange", onVisibility);
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      el.classList.remove("orbit-loader-dither");
    }

    return {
      el: el,
      canvas: canvas,
      start: start,
      stop: stop,
      pause: pause,
      resume: resume,
      draw: draw,
      /** Advance the field by `ms` and draw once — the path a test uses where
       *  requestAnimationFrame is starved. */
      step: function (ms) { t += (ms / 1000) * speed; draw(); },
      destroy: destroy,
      isRunning: isRunning,
      reduced: reduced,
      cellSize: function () { return cell; }
    };
  }

  if (global) global.DitherFieldLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
