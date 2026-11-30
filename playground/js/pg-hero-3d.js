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
  var GEO = global.PG && global.PG.heroGeo;
  var BASE = GEO && GEO.BASE, EDGES = GEO && GEO.EDGES,
      FACES = GEO && GEO.FACES, PATHS = GEO && GEO.PATHS,
      SAMPLES = GEO && GEO.PATH_SAMPLES, STARS = GEO && GEO.STARS,
      GHOST = GEO && GEO.GHOST;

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
    // the ghost layer's own camera state: it eases toward the same pointer
    // target but slower and shallower, which is what sells the distance
    var ghostYaw = 0.6, ghostPitch = -0.2, ghostSpin = 0;
    var scrollTilt = 0;
    var raf = 0, running = false, visible = true;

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
      /* A shorter focal length is the whole 3D-feel lever: the old 5.0
         compressed depth to about +/-24% scale across the form — telephoto,
         a flat cutout. 3.1 over a slightly nearer camera spreads that to
         about +/-45%, so near edges visibly sweep larger than far ones. */
      var fov = 3.1;
      var dist = 3.55 / settings.depth;
      var z = p[2] + dist;
      if (z < 0.2) return null;
      var s = (Math.min(W, H) * 0.30 * fov) / z;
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

    // the ghost's rotate+project in one: its own yaw/pitch/spin, pushed
    // further from the camera so it reads as behind the solid
    function ghostProject(p, cy, sy, cp, sp) {
      var x1 = p[0] * cy - p[2] * sy;
      var z1 = p[0] * sy + p[2] * cy;
      var y1 = p[1] * cp - z1 * sp;
      var z2 = p[1] * sp + z1 * cp;
      var s = GHOST.scale;
      return project([x1 * s, y1 * s, z2 * s + 1.6]);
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

      // contact shadow: grounds the object — without it the solid floats on
      // the panel instead of standing in the space
      var shadowY = H / 2 + Math.min(W, H) * 0.27;
      var shadowR = Math.min(W, H) * 0.18 * (1 + pitch * 0.35);
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.beginPath();
      ctx.ellipse(W / 2, shadowY, shadowR, shadowR * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      var i;
      var pts = [];
      for (i = 0; i < BASE.length; i++) {
        pts.push(project(rotate(BASE[i])));
      }

      // the swept paths: sampled once per frame, then painted in two passes —
      // far segments and crawlers before the solid (it occludes them), near
      // ones after. The travelling dash is the library's own signature move.
      var sampled = global.PG.heroPaths.sample(PATHS, SAMPLES, spin, rotate, project);
      global.PG.heroPaths.drawLines(ctx, sampled, true);
      global.PG.heroPaths.drawCrawlers(ctx, sampled, spin, SAMPLES, true);

      // the far ghost: drawn before the solid so every near face occludes it,
      // edges only, its own slower spin and shallower pointer ease
      if (GHOST) {
        var gYaw = ghostYaw + ghostSpin;
        var gcy = Math.cos(gYaw), gsy = Math.sin(gYaw);
        var gcp = Math.cos(ghostPitch), gsp = Math.sin(ghostPitch);
        ctx.lineWidth = 1;
        for (i = 0; i < EDGES.length; i++) {
          var ga = ghostProject(BASE[EDGES[i][0]], gcy, gsy, gcp, gsp);
          var gb = ghostProject(BASE[EDGES[i][1]], gcy, gsy, gcp, gsp);
          if (!ga || !gb) continue;
          var gNear = 1 - Math.min(1, Math.max(0, (ga[2] + gb[2]) / 2 - 4.6) / 2.8);
          ctx.strokeStyle = "rgba(250,250,250," +
            (GHOST.alpha * (0.4 + gNear * 0.6)).toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(ga[0], ga[1]);
          ctx.lineTo(gb[0], gb[1]);
          ctx.stroke();
        }
      }

      // faces: painter-sorted far to near, lit from one fixed direction and
      // fogged by depth — this is what turns the drawing into a solid
      var faces = [];
      for (i = 0; i < FACES.length; i++) {
        var f = FACES[i];
        var pa = pts[f[0]], pb = pts[f[1]], pc = pts[f[2]];
        if (!pa || !pb || !pc) continue;
        var zAvg = (pa[2] + pb[2] + pc[2]) / 3;
        faces.push({ z: zAvg, p: [pa, pb, pc], i: f });
      }
      faces.sort(function (a, b) { return b.z - a.z; });
      var LX = -0.44, LY = -0.62, LZ = -0.65; // fixed light, normalised below
      var LLen = Math.sqrt(LX * LX + LY * LY + LZ * LZ);
      LX /= LLen; LY /= LLen; LZ /= LLen;
      for (i = 0; i < faces.length; i++) {
        var fc = faces[i];
        var A = BASE[fc.i[0]], B = BASE[fc.i[1]], C = BASE[fc.i[2]];
        var ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
        var vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
        var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        var nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        var lit = (nx * LX + ny * LY + nz * LZ) / nl; // -1..1
        var facing = -lit; // normal may point either way; take the lit side
        if (facing < 0) facing = -facing * 0.25; // back faces: faint subsurface
        var fog = 1 - Math.min(1, Math.max(0, fc.z - 3.0) / 3.6);
        /* fresnel rim: a face whose normal runs perpendicular to the view
           axis sits on the silhouette — brightening it is what makes a
           shaded solid read as a volume instead of a flat facets diagram */
        var nxr = rotate([nx / nl, ny / nl, nz / nl]);
        var nlen = Math.sqrt(nxr[0] * nxr[0] + nxr[1] * nxr[1] + nxr[2] * nxr[2]) || 1;
        var rim = 1 - Math.abs(nxr[2] / nlen);
        var alpha = (0.08 + facing * 0.22 + rim * 0.10) * (0.35 + fog * 0.65);
        ctx.fillStyle = "rgba(250,250,250," + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.moveTo(fc.p[0][0], fc.p[0][1]);
        ctx.lineTo(fc.p[1][0], fc.p[1][1]);
        ctx.lineTo(fc.p[2][0], fc.p[2][1]);
        ctx.closePath();
        ctx.fill();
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
        // depth shading: near edges read white, far edges fall to charcoal —
        // plus a camera-facing factor: an edge whose endpoints sit on the
        // front hemisphere of the form reads brighter than one at the same
        // depth on the rim, which is what turns the wireframe into glass
        var va = BASE[order[i][0]], vb = BASE[order[i][1]];
        var ra = rotate(va), rb = rotate(vb);
        var la = Math.sqrt(ra[0] * ra[0] + ra[1] * ra[1] + ra[2] * ra[2]) || 1;
        var lb = Math.sqrt(rb[0] * rb[0] + rb[1] * rb[1] + rb[2] * rb[2]) || 1;
        var facing = ((ra[2] / la) + (rb[2] / lb)) / 2; // -1..1, + = toward camera
        var near = 1 - Math.min(1, Math.max(0, (a[2] + b[2]) / 2 - 3.0) / 3.4);
        var glow = 0.5 + 0.5 * Math.max(0, facing);
        ctx.strokeStyle = "rgba(250,250,250," + (0.14 + near * glow * 0.62).toFixed(3) + ")";
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }

      // the star field: many small points through a deep shell, same shading
      // rule as everything else so depth reads as brightness. The field lags
      // the solid's pointer response — parallax that reads as distance.
      var count = Math.round(STARS.length * Math.min(1.6, Math.max(0.15, settings.density)));
      var parX = (targetYaw - 0.6) * -15 + spin * 14; // the stars lag the solid: parallax
      var starScale = 0.75 + Math.min(1.6, Math.max(0.15, settings.density)) * 0.35;
      for (i = 0; i < STARS.length; i++) {
        var p = rotate(STARS[i]);
        var sp3 = project([p[0], p[1], p[2]]);
        if (!sp3) continue;
        sp3[0] += parX;
        if (i >= count) continue;
        var near2 = 1 - Math.min(1, Math.max(0, sp3[2] - 3.4) / 3.8);
        // density scales the dots as well as the count: a control you cannot
        // see work is a dead control
        var rr = (0.5 + near2 * 1.0) * starScale;
        ctx.fillStyle = "rgba(250,250,250," + (0.08 + near2 * 0.45).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(sp3[0], sp3[1], rr, 0, Math.PI * 2);
        ctx.fill();
      }

      // near path segments and crawlers pass in front of the solid
      global.PG.heroPaths.drawLines(ctx, sampled, false);
      global.PG.heroPaths.drawCrawlers(ctx, sampled, spin, SAMPLES, false);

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
      spin += 0.0038 * settings.speed * dt;
      yaw += (targetYaw - yaw) * Math.min(1, 0.06 * dt);
      pitch += (targetPitch + scrollTilt - pitch) * Math.min(1, 0.06 * dt);
      // the ghost answers late and shallow — the parallax that reads as depth
      if (GHOST) {
        ghostSpin += GHOST.spinRate * 2.0 * settings.speed * dt;
        ghostYaw += (0.6 + (targetYaw - 0.6) * GHOST.amp - ghostYaw) * Math.min(1, GHOST.ease * dt);
        ghostPitch += (-0.2 + (targetPitch + 0.2) * GHOST.amp - ghostPitch) * Math.min(1, GHOST.ease * dt);
      }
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
        ghostYaw = 0.6; ghostPitch = -0.2; ghostSpin = 0;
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

  /* Boot: the scene, and nothing else. The hero is decoration — it plays, and
     it is not a settings panel. Every parameter it has (speed, density, depth,
     pointer) is still on the controller and documented, for the playground
     cards that do offer Tune controls; the landing page itself just runs. */
  function boot() {
    var host = doc.getElementById("pg-hero-scene");
    if (!host || !global.PG.heroScene) return;
    try { global.PG.__heroScene = create(host, {}); } catch (e) { global.PG.__heroBootError = String(e && e.message || e); return; }
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof window !== "undefined" ? window : this);
