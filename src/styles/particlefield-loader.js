/*!
 * ParticleFieldLoader — a rotating cloud of points in real perspective: each
 * point is projected through a camera, drawn larger and brighter near the
 * viewer and smaller and dimmer away from it, and the whole cloud leans toward
 * the pointer. A background or a hero for a section that needs depth without a
 * renderer.
 *
 * Technique from Magic UI's `floating-3d-particles` (MIT); the projection,
 * depth shading and pointer easing here are our own (the same maths as
 * `playground/js/pg-hero-3d.js`, made into a reusable style).
 *
 * Everything is canvas 2D in one pass: no WebGL, no shader, no dependency, and
 * no per-frame allocation — the point array is built once from a seeded
 * generator so a capture is reproducible.
 *
 * Decoration by contract: aria-hidden, pointer-events none, `contain: strict`.
 *
 * Usage:
 *   var pf = ParticleFieldLoader.create(box, { count: 180, speed: 0.35 });
 *
 * Accessibility: reduced motion is read once at creation and draws one frame;
 * the field never carries meaning, so a still frame loses nothing.
 */
(function (global) {
  "use strict";

  var P = global.TraceLoopPalette || {};

  /**
   * Mount the field in `el` (an element or a selector).
   *
   * options:
   *   count   (default 180)  points, 40–600
   *   speed   (default 0.35) radians per second of spin
   *   fov     (default 1.9)  perspective strength; higher is flatter
   *   tilt    (default 0.35) radians the cloud is tipped toward the viewer
   *   pointer (default 1)    how far the cloud leans toward the pointer, 0–3
   *   shape   (default 'sphere') 'sphere' (a solid ball) | 'shell' (surface only) | 'ring' | 'sheet'
   *   dot     (default 1.6)  point radius in CSS pixels at the near plane
   *   autoStart (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ParticleFieldLoader.create: container not found");

    var doc = global.document;
    var count = Math.max(8, Math.min(900, options.count != null ? options.count : 220));
    var speed = options.speed != null ? Math.max(0, options.speed) : 0.35;
    var fov = options.fov != null ? Math.max(0.4, options.fov) : 1.6;
    var tiltBase = options.tilt != null ? options.tilt : 0.35;
    var pointerPull = options.pointer != null ? Math.max(0, options.pointer) : 1;
    var shape = options.shape === "ring" || options.shape === "sheet" || options.shape === "shell"
      ? options.shape : "sphere";
    var dot = options.dot != null ? Math.max(0.5, options.dot) : 1.9;
    var autoStart = options.autoStart !== false;

    var near = options.near || P.paper || "#faf9f5";
    var far = options.far || P.ink || "#141413";
    /* Depth is drawn as a neutral grey ramp, not as the palette's warm paper and
       ink at varying alpha. At small alphas Chrome's premultiply/unpremultiply
       rounding skews the channels (a dot at alpha 9 came back as 255,255,227),
       which put 150 non-grey pixels into a monochrome scene. Equal channels
       round equally, so the ramp cannot pick up a hue. */
    var NEUTRAL_RAMP = options.neutral !== false;
    /* And the ramp runs away from the ground: on a dark card the near points are
       the bright ones, on a paper card they are the dark ones. Without this the
       nearest points disappeared into a light surface. */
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

    var reduced = false;
    try {
      var mq = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)");
      reduced = !!(mq && mq.matches);
    } catch (e) { reduced = false; }

    el.classList.add("orbit-loader-particlefield");
    var canvas = doc.createElement("canvas");
    canvas.className = "tpf-canvas";
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);
    var ctx = canvas.getContext("2d");

    // Seeded generator (mulberry32): the same field every mount, so a screenshot
    // of the field means something.
    var seed = 0x9e3779b9;
    function rnd() {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    var pts = [];
    for (var i = 0; i < count; i++) {
      var x, y, z;
      if (shape === "ring") {
        var a = rnd() * Math.PI * 2;
        var r = 0.92 + (rnd() - 0.5) * 0.12;
        x = Math.cos(a) * r; y = (rnd() - 0.5) * 0.08; z = Math.sin(a) * r;
      } else if (shape === "sheet") {
        x = (rnd() - 0.5) * 1.9;
        y = (rnd() - 0.5) * 1.9;
        z = (rnd() - 0.5) * 0.18;
      } else {
        /* A sphere SURFACE projects as a hollow ring — every point lands on one
           circle and the middle of the field stays empty, which reads as a thin
           dandelion rather than a cloud. The default is therefore a solid ball
           (uniform in volume, so the projection is dense in the middle);
           `shape: "shell"` keeps the surface-only version for anyone who wants
           the ring. */
        z = rnd() * 2 - 1;
        var th = rnd() * Math.PI * 2;
        var rr = Math.sqrt(Math.max(0, 1 - z * z));
        var radius = shape === "shell" ? 0.94 + rnd() * 0.06 : Math.cbrt(rnd());
        x = Math.cos(th) * rr * radius;
        y = Math.sin(th) * rr * radius;
        z *= radius;
      }
      pts.push({ x: x, y: y, z: z, w: 0.55 + rnd() * 0.45 });
    }

    var w = 0, h = 0, dpr = 1, cx = 0, cy = 0, scale = 0;

    function size() {
      dpr = Math.min(2, global.devicePixelRatio || 1);
      var box = el.getBoundingClientRect();
      w = Math.max(1, Math.round(box.width));
      h = Math.max(1, Math.round(box.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = w / 2;
      cy = h / 2;
      /* 0.34 pushed the near points out of the frame: the perspective divide
         already spreads them 4x, so the box was full of clipped arcs. 0.26 keeps
         the whole ball inside its own box with a margin to turn in. */
      scale = Math.min(w, h) * 0.26;
    }

    var spin = 0, targetX = 0, targetY = 0, tiltX = 0, tiltY = 0;

    function draw() {
      ctx.clearRect(0, 0, w, h);
      var tilt = tiltBase + tiltY;
      var cs = Math.cos(tilt), sn = Math.sin(tilt);
      var yy = Math.cos(spin + tiltX), ys = Math.sin(spin + tiltX);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        // rotate about Y, then about X
        var rx = p.x * yy + p.z * ys;
        var rz = -p.x * ys + p.z * yy;
        var ry = p.y * cs - rz * sn;
        var rz2 = p.y * sn + rz * cs;
        var depth = rz2 + 1.6;                 // 0.6 .. 2.6
        var k = fov / depth;
        var sx = cx + rx * scale * k;
        var sy = cy + ry * scale * k;
        if (sx < -20 || sy < -20 || sx > w + 20 || sy > h + 20) continue;
        var nearness = Math.max(0, Math.min(1, (2.6 - depth) / 2));
        // Depth, not the random weight, decides the size: the weight is only a
        // nudge, or a far point could out-draw a near one and flatten the field.
        var r = Math.max(0.6, dot * (0.9 + p.w * 0.2) * (0.45 + nearness * 1.5));
        ctx.globalAlpha = 0.55 + nearness * 0.45;
        if (NEUTRAL_RAMP) {
          var level = onLight
            ? Math.round(28 + (1 - nearness) * 118)
            : Math.round(130 + nearness * 122);
          ctx.fillStyle = "rgb(" + level + "," + level + "," + level + ")";
        } else {
          ctx.fillStyle = nearness > 0.5 ? near : far;
          if (nearness <= 0.5) ctx.globalAlpha *= 0.55;
        }
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, 6.2832);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    var unsub = null, running = false, paused = false, inView = true;

    function frame(now, dt) {
      if (!running) return;
      step(Math.min(64, dt));
    }

    function step(ms) {
      var dt = ms / 1000;
      spin += speed * dt;
      tiltX += (targetX - tiltX) * Math.min(1, dt * 6);
      tiltY += (targetY - tiltY) * Math.min(1, dt * 6);
      draw();
    }

    function start() {
      if (reduced || running) { draw(); return; }
      running = true;
      if (global.TraceLoopInternals && global.TraceLoopInternals.tickerAdd) {
        unsub = global.TraceLoopInternals.tickerAdd(function (now, dt) {
          step(Math.min(64, dt));
        });
      } else {
        var last = 0, raf = 0;
        var solo = function (now) {
          if (!running) return;
          var dt = last ? Math.min(64, now - last) : 16;
          last = now;
          step(dt);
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
    function isRunning() { return running && !paused && !reduced; }

    function onPointer(e) {
      if (!pointerPull) return;
      var r = el.getBoundingClientRect();
      var nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      var ny = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
      targetX = Math.max(-0.5, Math.min(0.5, nx * 0.35 * pointerPull));
      targetY = Math.max(-0.5, Math.min(0.5, ny * 0.25 * pointerPull));
    }

    size();
    draw();

    var io = null;
    if (global.IntersectionObserver) {
      io = new global.IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView && !paused && !doc.hidden) start(); else stop();
      });
      io.observe(el);
    }

    function onVisibility() { if (doc.hidden) stop(); else if (inView && !paused) start(); }
    doc.addEventListener("visibilitychange", onVisibility);

    var ro = null;
    function onResize() { size(); draw(); }
    if (global.ResizeObserver) {
      ro = new global.ResizeObserver(onResize);
      ro.observe(el);
    } else {
      global.addEventListener("resize", onResize);
    }

    el.addEventListener("pointermove", onPointer);
    // Named: the anonymous version could never be removed, and el (the
    // host) is NOT removed by destroy() — a genuine listener leak on
    // every destroy/recreate cycle.
    el.addEventListener("pointerleave", onPointerLeave);

    if (autoStart && !reduced) start();

    function onPointerLeave() { targetX = 0; targetY = 0; }

    function destroy() {
      stop();
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      global.removeEventListener("resize", onResize);
      doc.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("pointermove", onPointer);
      el.removeEventListener("pointerleave", onPointerLeave);
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      el.classList.remove("orbit-loader-particlefield");
    }

    return {
      el: el,
      canvas: canvas,
      start: start,
      stop: stop,
      pause: pause,
      resume: resume,
      destroy: destroy,
      isRunning: isRunning,
      reduced: reduced,
      /** Advance by `ms` and draw once — the deterministic path for captures. */
      step: step,
      points: function () { return pts.length; }
    };
  }

  if (global) global.ParticleFieldLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
