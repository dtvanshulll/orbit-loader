/*!
 * pg-hero-3d — the hero's monochrome depth scene.
 *
 * Why this is built rather than adopted: every candidate researched (see
 * docs/design/MONOCHROME_AND_3D.md) is a React/Next application with 11–19
 * dependencies, and this repository is a zero-dependency library whose only
 * site is a static playground. Pulling Next + R3F + GSAP + Lenis into it to
 * draw one object would cost more than the object is worth and would put a
 * build step between the catalogue and its own demo.
 *
 * So the techniques are taken and the framework is not: a depth-sorted point
 * cloud with edges, a perspective projection with a real camera (yaw, pitch,
 * field of view), pointer influence with easing, scroll parallax, and grayscale
 * depth shading — in ~200 lines of canvas 2D, no WebGL, no dependencies.
 *
 * Everything is controllable at runtime through `PG.heroScene`, and every
 * parameter that matters is exposed in the hero's control row.
 */
(function (global) {
  "use strict";

  var doc = global.document;

  // An icosahedron, normalised. Small enough to read as a solid, open enough to
  // see through — the wireframe is the point.
  var PHI = (1 + Math.sqrt(5)) / 2;
  var BASE = [
    [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
    [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]
  ].map(function (v) {
    var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
  });

  // Edges are the pairs at the shortest vertex distance — no table to maintain.
  var EDGES = (function () {
    var out = [];
    for (var i = 0; i < BASE.length; i++) {
      for (var j = i + 1; j < BASE.length; j++) {
        var d = Math.sqrt(
          Math.pow(BASE[i][0] - BASE[j][0], 2) +
          Math.pow(BASE[i][1] - BASE[j][1], 2) +
          Math.pow(BASE[i][2] - BASE[j][2], 2)
        );
        if (d < 1.2) out.push([i, j]);
      }
    }
    return out;
  })();

  function vec(x, y, z) { return [x, y, z]; }

  function create(host, options) {
    options = options || {};
    if (typeof host === "string") host = doc.querySelector(host);
    if (!host) throw new Error("heroScene.create: host not found");

    var reduced = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var settings = {
      speed: options.speed != null ? options.speed : 1,          // spin multiplier
      density: options.density != null ? options.density : 1,     // point density
      depth: options.depth != null ? options.depth : 1,           // camera distance
      pointer: options.pointer != null ? options.pointer : 1,     // pointer influence
      paused: false
    };

    var canvas = doc.createElement("canvas");
    canvas.className = "pg-hero-canvas";
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);

    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dpr = 1;
    var yaw = 0.6, pitch = -0.2, spin = 0;
    var targetYaw = 0.6, targetPitch = -0.2;
    var scrollTilt = 0;
    var raf = 0, running = false, visible = true;

    // Deterministic sample cloud: a seeded PRNG, so the scene is the same on
    // every load (a randomised hero makes review and screenshot comparison
    // meaningless).
    var seed = 20261129;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }
    var CLOUD = [];
    for (var c = 0; c < 220; c++) {
      var u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u);
      CLOUD.push([r * Math.cos(th), u, r * Math.sin(th)]);
    }

    function resize() {
      var rect = host.getBoundingClientRect();
      dpr = Math.min(2, global.devicePixelRatio || 1);
      W = Math.max(1, Math.round(rect.width));
      H = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Perspective: one focal length, a real camera distance, no magic numbers
    // hidden in the draw call.
    function project(p) {
      var fov = 2.6;
      var dist = 2.6 / settings.depth;
      var z = p[2] + dist;
      if (z < 0.2) return null;
      var s = (Math.min(W, H) * 0.42 * fov) / z;
      return [W / 2 + p[0] * s, H / 2 + p[1] * s, z, s];
    }

    function rotate(p) {
      var cy = Math.cos(yaw), sy = Math.sin(yaw);
      var cp = Math.cos(pitch), sp = Math.sin(pitch);
      var x1 = p[0] * cy - p[2] * sy;
      var z1 = p[0] * sy + p[2] * cy;
      var y1 = p[1] * cp - z1 * sp;
      var z2 = p[1] * sp + z1 * cp;
      return vec(x1, y1, z2);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);

      // Layer 2 (atmosphere): a faint radial falloff so the object sits in
      // space rather than on a flat panel. Greyscale only.
      var g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.55);
      g.addColorStop(0, "rgba(250,250,250,0.075)");
      g.addColorStop(0.55, "rgba(250,250,250,0.018)");
      g.addColorStop(1, "rgba(250,250,250,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      var i;
      var pts = [];
      for (i = 0; i < BASE.length; i++) {
        pts.push(project(rotate(BASE[i])));
      }

      // far edges first so the near ones cross over them
      var order = EDGES.slice().sort(function (a, b) {
        var za = (pts[a[0]] ? pts[a[0]][2] : 99) + (pts[a[1]] ? pts[a[1]][2] : 99);
        var zb = (pts[b[0]] ? pts[b[0]][2] : 99) + (pts[b[1]] ? pts[b[1]][2] : 99);
        return zb - za;
      });

      ctx.lineWidth = 1;
      for (i = 0; i < order.length; i++) {
        var a = pts[order[i][0]], b = pts[order[i][1]];
        if (!a || !b) continue;
        // depth shading: near edges read white, far edges fall to charcoal
        var near = 1 - Math.min(1, Math.max(0, (a[2] + b[2]) / 2 - 1.6) / 2.4);
        ctx.strokeStyle = "rgba(250,250,250," + (0.10 + near * 0.50).toFixed(3) + ")";
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }

      // the cloud: same shading rule, so depth reads as brightness
      var count = Math.round(CLOUD.length * Math.min(1.6, Math.max(0.15, settings.density)));
      var cloudPts = [];
      for (i = 0; i < CLOUD.length; i++) {
        var p = rotate(CLOUD[i]);
        p = [p[0] * 1.26, p[1] * 1.26, p[2] * 1.26];
        cloudPts.push(project(p));
      }
      for (i = 0; i < count && i < cloudPts.length; i++) {
        var cp2 = cloudPts[i];
        if (!cp2) continue;
        var near2 = 1 - Math.min(1, Math.max(0, cp2[2] - 1.5) / 2.6);
        var rr = 0.7 + near2 * 1.5;
        ctx.fillStyle = "rgba(250,250,250," + (0.14 + near2 * 0.70).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(cp2[0], cp2[1], rr, 0, Math.PI * 2);
        ctx.fill();
      }

      // one elliptical ring around the solid: a second depth cue, and the thing
      // that makes the object look like it is *in* a space rather than alone
      ctx.strokeStyle = "rgba(250,250,250,0.16)";
      ctx.beginPath();
      ctx.ellipse(W / 2, H / 2, Math.min(W, H) * 0.38, Math.min(W, H) * 0.11,
        0.35 + spin * 0.4, 0, Math.PI * 2);
      ctx.stroke();

      // the anchor dot: the object's centre, one clean point of focus
      ctx.fillStyle = "rgba(250,250,250,0.9)";
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    /* One step of the simulation, split out of the rAF loop so the scene can be
       advanced by a known amount. Headless browsers do not always run
       requestAnimationFrame, and a scene that cannot be stepped cannot be
       verified — only assumed. */
    function advance(ms) {
      var dt = (ms || 16.7) / 16.7;
      spin += 0.0016 * settings.speed * dt;
      yaw += (targetYaw - yaw) * Math.min(1, 0.06 * dt);
      pitch += (targetPitch + scrollTilt - pitch) * Math.min(1, 0.06 * dt);
      var baseYaw = yaw + spin;
      var keep = yaw;
      yaw = baseYaw;
      draw();
      yaw = keep;
    }

    function frame() {
      if (!running) return;
      advance(16.7);
      raf = global.requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduced) { if (reduced) draw(); return; }
      running = true;
      raf = global.requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (raf) global.cancelAnimationFrame(raf);
      raf = 0;
    }

    function onPointer(e) {
      if (!settings.pointer) return;
      var rect = host.getBoundingClientRect();
      var nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      var ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      targetYaw = 0.6 + nx * 1.5 * settings.pointer;
      targetPitch = -0.2 + ny * 0.9 * settings.pointer;
    }
    function onLeave() {
      targetYaw = 0.6;
      targetPitch = -0.2;
    }
    function onScroll() {
      if (!host.getBoundingClientRect) return;
      var r = host.getBoundingClientRect();
      scrollTilt = Math.max(-0.5, Math.min(0.5, (-r.top / Math.max(1, global.innerHeight)) * 0.7));
    }

    function onVisibility() {
      if (doc.hidden) stop(); else if (visible) start();
    }

    host.addEventListener("pointermove", onPointer);
    host.addEventListener("pointerleave", onLeave);
    global.addEventListener("scroll", onScroll, { passive: true });
    global.addEventListener("resize", function () { resize(); draw(); });
    doc.addEventListener("visibilitychange", onVisibility);

    var io = null;
    if (global.IntersectionObserver) {
      io = new global.IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !settings.paused) start(); else stop();
      }, { threshold: 0.05 });
      io.observe(host);
    }

    resize();
    draw();
    if (!reduced) start();

    // One line of truth for the demo: the scene reports what it is doing.
    return {
      el: host,
      canvas: canvas,
      reduced: reduced,
      running: function () { return running; },
      setSpeed: function (v) { settings.speed = Math.max(0, Number(v) || 0); },
      setDensity: function (v) { settings.density = Math.max(0.05, Math.min(1.6, Number(v) || 1)); draw(); },
      setDepth: function (v) { settings.depth = Math.max(0.4, Math.min(2.4, Number(v) || 1)); draw(); },
      setPointer: function (v) { settings.pointer = Math.max(0, Math.min(2, Number(v) || 0)); },
      pause: function () { settings.paused = true; stop(); },
      resume: function () { settings.paused = false; start(); },
      reset: function () {
        settings.speed = 1; settings.density = 1; settings.depth = 1;
        settings.pointer = 1; spin = 0; targetYaw = 0.6; targetPitch = -0.2;
        draw();
      },
      isRunning: function () { return running; },
      /** Advance the scene by `ms` and draw once — the deterministic path that
       *  tests and frame captures use where requestAnimationFrame is starved. */
      step: function (ms) { advance(ms); },
      destroy: function () {
        stop();
        host.removeEventListener("pointermove", onPointer);
        host.removeEventListener("pointerleave", onLeave);
        global.removeEventListener("scroll", onScroll);
        doc.removeEventListener("visibilitychange", onVisibility);
        if (io) io.disconnect();
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
    };
  }

  global.PG = global.PG || {};
  global.PG.heroScene = { create: create };

  /* Boot: the scene plus its one-line control row. Each button does exactly
     one thing and says so; nothing here loops for decoration. */
  function boot() {
    var host = doc.getElementById("pg-hero-scene");
    if (!host || !global.PG.heroScene) return;
    var scene;
    try { scene = create(host, {}); } catch (e) { return; }
    global.PG.__heroScene = scene;

    var row = doc.querySelector(".pg-hero-controls");
    if (!row) return;
    /* The four controls answer the four questions a visitor actually asks of a
       moving picture: is it moving (Pause), how much is in it (Density), how
       deep is it (Depth), how do I get back (Reset). Each one is a public API
       call — pause/resume, setDensity, setDepth, reset — not a decorative
       switch.

       The label comes from the value, never beside it. The steps used to be
       `[1, 0.45, 1.6]` with the words `["low", "high", "mid"]` in that order,
       so at 0.45 — the sparsest setting — the button read "Density · high", and
       Depth said "far" at its closest projection. A control that reports the
       opposite of its own effect is worse than no control. */
    var STEPS = {
      // density multiplies how many cloud points are drawn (0.15–1.6)
      density: [[0.45, "low"], [1, "mid"], [1.6, "high"]],
      /* Depth divides the camera distance, so a bigger number stands nearer.
         1.2 is the closest that still fits inside the box: at 1.5 the near side
         of the icosahedron projects past the canvas edge and the "near" setting
         read as a cropped picture rather than as a closer one. */
      depth: [[0.7, "far"], [1, "mid"], [1.2, "near"]]
    };
    var at = { density: 1, depth: 1 };   // both start on the default, 1

    function stepIndex(key, dir) {
      var list = STEPS[key];
      at[key] = (at[key] + dir + list.length) % list.length;
      return list[at[key]];
    }

    var pause = row.querySelector('[data-scene="pause"]');
    if (pause) {
      pause.addEventListener("click", function () {
        var on = pause.getAttribute("aria-pressed") === "true";
        pause.setAttribute("aria-pressed", on ? "false" : "true");
        pause.textContent = on ? "Pause" : "Play";
        if (on) scene.resume(); else scene.pause();
      });
    }
    ["density", "depth"].forEach(function (key) {
      var b = row.querySelector('[data-scene="' + key + '"]');
      if (!b) return;
      b.addEventListener("click", function () {
        var step = stepIndex(key, 1);
        if (key === "density") scene.setDensity(step[0]); else scene.setDepth(step[0]);
        b.textContent = key.charAt(0).toUpperCase() + key.slice(1) + " · " + step[1];
        // Keyboard and screen-reader users read the label, so it must name the
        // value it moved to, not just the parameter.
        b.setAttribute("aria-label", (key === "density" ? "Density" : "Depth") +
          ": " + step[1] + " — press to change");
      });
    });
    var reset = row.querySelector('[data-scene="reset"]');
    if (reset) {
      reset.addEventListener("click", function () {
        scene.reset(); at.density = 1; at.depth = 1;
        var d = row.querySelector('[data-scene="density"]');
        var p2 = row.querySelector('[data-scene="depth"]');
        if (d) d.textContent = "Density";
        if (p2) p2.textContent = "Depth";
        if (pause) { pause.setAttribute("aria-pressed", "false"); pause.textContent = "Pause"; }
      });
    }
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof window !== "undefined" ? window : this);
