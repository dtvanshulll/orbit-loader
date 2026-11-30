/*!
 * GyroLoader — the gyroscope: concentric rings, each rotating about its
 * own axis, with a bright core and dots riding the rings. A flat spinner
 * reads as a 2D drawing; this one tumbles in depth — ring planes sweep
 * through each other, dots pass in front of and behind the core, and the
 * far side of every ring sinks into the page. The depth fade is the whole
 * point, exactly as in WireGlobe.
 *
 * WebGL through TraceLoop's own foundation (src/webgl/gl-core.js). Each
 * ring is one buffer: a 64-segment circle line loop plus its riding dots
 * as trailing point vertices, drawn with the ring's own model matrix —
 * two draw calls per ring, one for the core. No model file, no rAF math
 * beyond composing three rotation matrices per frame.
 *
 *   var g = GyroLoader.create(el, { rings: 3, speed: 1 });
 *   g.pause();  g.resume();
 *
 * A perfect circle spinning about its own normal shows nothing — the
 * visible motion is each ring's PLANE rotating about a different world
 * axis, which is what the dots accent: they reveal direction and speed.
 *
 * Accessibility: the canvas is aria-hidden. Reduced motion is read once
 * at creation — the rings hold at staggered resting angles and never
 * tumble; the frame is complete on the first paint.
 */
(function (global) {
  "use strict";

  var Core = global.TraceLoopGLCore;

  var VERT = [
    "attribute vec3 position;",
    "attribute float shade;",
    "uniform mat4 uProj;",
    "uniform mat4 uView;",
    "uniform mat4 uModel;",
    "uniform float uSize;",
    "varying float vShade;",
    "void main() {",
    "  vec4 world = uModel * vec4(position, 1.0);",
    "  gl_Position = uProj * uView * world;",
    "  float d = clamp((gl_Position.w - 2.0) / 2.4, 0.0, 1.0);",
    "  vShade = mix(1.0, 0.14, d);",
    "  gl_PointSize = uSize * (0.6 + 0.4 * vShade);",
    "}"
  ].join("\n");

  /* One rule for everything: brightness is depth. Near arcs read, far arcs
     sink — a uniform wireframe reads as a diagram, a faded one reads as a
     machine in space. Dots shrink slightly with depth for the same reason. */
  var FRAG = [
    "precision highp float;",
    "uniform vec3 uBase;",
    "uniform float uAlpha;",
    "varying float vShade;",
    "void main() {",
    "  float dn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);",
    "  vec3 col = uBase + (dn - 0.5) / 191.0;",
    "  gl_FragColor = vec4(col, uAlpha * vShade);",
    "}"
  ].join("\n");

  /* rotZ is the one axis the foundation does not ship; the gyroscope needs
     all three. Same column-major layout as Core.rotX / Core.rotY. */
  function rotZ(out, a) {
    var c = Math.cos(a), s = Math.sin(a);
    out = out || Core.mat4();
    out[0] = c; out[1] = s; out[2] = 0; out[3] = 0;
    out[4] = -s; out[5] = c; out[6] = 0; out[7] = 0;
    out[8] = 0; out[9] = 0; out[10] = 1; out[11] = 0;
    out[12] = 0; out[13] = 0; out[14] = 0; out[15] = 1;
    return out;
  }

  /**
   * Build the gyroscope in `el` (an element or a selector).
   *
   * options:
   *   rings  (default 3)   concentric rings, 2–4
   *   speed  (default 1)   rate multiplier for every ring, 0–3
   *   dots   (default true) riding dots that reveal each ring's spin
   *   zoom   (default 1)   camera distance factor, 0.7–1.8
   *   tone   (default null) override the ring tone (0–1 grey)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("GyroLoader.create: container not found");
    if (!Core) throw new Error("GyroLoader.create: load src/webgl/gl-core.js first");

    var ringCount = Math.max(2, Math.min(4, options.rings || 3));
    var speed = options.speed != null ? Math.max(0, Math.min(3, options.speed)) : 1;
    var dotsOn = options.dots !== false;
    var zoom = options.zoom != null ? Math.max(0.7, Math.min(1.8, options.zoom)) : 1;
    var tone = options.tone != null ? Math.max(0, Math.min(1, options.tone)) : 0.78;

    el.classList.add("orbit-loader-gyro");

    var program = null, uni = null, rings = [], core = null;
    var proj = Core.mat4(), view = Core.mat4(), model = Core.mat4();
    var tmp = Core.mat4(), tmp2 = Core.mat4();
    var ready = false;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var shell = Core.shell(el, {
      antialias: true,
      draw: function (t, dt) { drawFrame(t, dt); }
    });

    if (shell.unsupported) {
      var note = global.document.createElement("div");
      note.className = "tl-gl-fallback";
      note.textContent = "3D needs WebGL";
      el.appendChild(note);
      return {
        el: el, unsupported: true, isRunning: function () { return false; },
        pause: function () {}, resume: function () {},
        start: function () {}, stop: function () {},
        destroy: function () {
          if (note.parentNode) note.parentNode.removeChild(note);
          el.classList.remove("orbit-loader-gyro");
        }
      };
    }

    var gl = shell.gl;
    program = Core.program(gl, VERT, FRAG);
    uni = Core.uniforms(gl, program, ["uProj", "uView", "uModel", "uSize", "uBase", "uAlpha"]);

    /* Ring radii step down toward the core; each ring gets its own spin
       rate so the assembly never falls into lockstep. */
    var RADII = [1.0, 0.74, 0.5, 0.3];
    var RATES = [1.1, -0.7, 1.55, -1.9]; // radians per second, per ring
    var SEG = 64;

    /* One buffer per ring: the circle as a line loop, then the riding dots
       appended as plain points the same matrix carries around. */
    function buildRing(radius) {
      var pos = [], shade = [], idx = [], i;
      for (i = 0; i < SEG; i++) {
        var a0 = (i / SEG) * Math.PI * 2;
        var a1 = ((i + 1) / SEG) * Math.PI * 2;
        pos.push(radius * Math.cos(a0), 0, radius * Math.sin(a0));
        pos.push(radius * Math.cos(a1), 0, radius * Math.sin(a1));
        shade.push(1, 1);
        idx.push(i * 2, i * 2 + 1);
      }
      var lineVerts = pos.length / 3;
      if (dotsOn) {
        for (i = 0; i < 2; i++) {
          var da = i * Math.PI;
          pos.push(radius * Math.cos(da), 0, radius * Math.sin(da));
          shade.push(1.3);
        }
      }
      var data = new Float32Array(pos.length * 4 / 3);
      for (i = 0; i < pos.length / 3; i++) {
        data[i * 4] = pos[i * 3];
        data[i * 4 + 1] = pos[i * 3 + 1];
        data[i * 4 + 2] = pos[i * 3 + 2];
        data[i * 4 + 3] = shade[i];
      }
      return {
        geo: Core.geometry(gl, program, data,
          [{ name: "position", size: 3 }, { name: "shade", size: 1 }],
          new Uint16Array(idx)),
        lineVerts: lineVerts,
        dotVerts: dotsOn ? 2 : 0
      };
    }

    function buildCore() {
      var data = new Float32Array([0, 0, 0, 1.5]);
      return Core.geometry(gl, program, data,
        [{ name: "position", size: 3 }, { name: "shade", size: 1 }], null);
    }

    for (var ri = 0; ri < ringCount; ri++) rings.push(buildRing(RADII[ri]));
    core = buildCore();

    /* Ring i's plane rotates about its own world axis; the whole assembly
       precesses slowly about Y and holds a fixed tilt so the default view
       already reads as depth. Resting angles give reduced motion a
       complete, composed first frame rather than a collapse. */
    function ringMatrix(i, t, out) {
      /* shell time t is SECONDS; the rates are radians per second */
      var a = reduced ? [0.6, -0.4, 0.9, -0.7][i] || 0.5 : RATES[i] * t * speed;
      if (i % 2 === 0) Core.rotX(out, a);
      else rotZ(out, a);
      return out;
    }

    function drawFrame(t) {
      if (!ready) return;
      var g = shell.gl;
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.enable(g.DEPTH_TEST);
      g.enable(g.BLEND);
      g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA);

      var w = shell.width(), h = shell.height();
      Core.perspective(proj, 0.78, w / Math.max(1, h), 0.1, 40);
      Core.lookAt(view, [0, 0, 3.1 / zoom], [0, 0, 0], [0, 1, 0]);

      g.useProgram(program);
      uni.set("uProj", proj, "4fv");
      uni.set("uView", view, "4fv");
      uni.set("uSize", Math.max(2, Math.min(6, shell.dpr() * 3.2)), "1f");
      uni.set("uBase", new Float32Array([tone, tone, tone]), "3fv");
      uni.set("uAlpha", 0.85, "1f");

      var precess = reduced ? 0.3 : t * 0.12 * speed;
      Core.rotY(tmp2, precess);
      Core.rotX(tmp, 0.35);
      Core.multiply(tmp2, tmp, tmp2); // assembly tilt under precession

      var i, ring;
      for (i = 0; i < rings.length; i++) {
        ring = rings[i];
        ringMatrix(i, t, model);
        Core.multiply(model, tmp2, model); // world = assembly × ring spin
        uni.set("uModel", model, "4fv");
        g.lineWidth = 1;
        /* attribute state is global: each ring re-binds its own pointers */
        ring.geo.bind();
        g.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ring.geo.indexBuffer);
        g.drawElements(gl.LINES, ring.geo.count, gl.UNSIGNED_SHORT, 0);
        if (ring.dotVerts) {
          g.drawArrays(gl.POINTS, ring.lineVerts, ring.dotVerts);
        }
      }
      uni.set("uModel", tmp2, "4fv");
      core.bind();
      g.drawArrays(gl.POINTS, 0, core.count);
    }
    ready = true;

    return {
      el: el,
      reduced: reduced,
      isRunning: function () { return shell.isRunning(); },
      setSpeed: function (v) { speed = Math.max(0, Math.min(3, Number(v) || 0)); },
      pause: function () { shell.pause(); },
      resume: function () { if (!reduced) shell.resume(); },
      start: function () { if (!reduced) shell.start(); },
      stop: function () { shell.stop(); },
      step: function (ms) { shell.step(ms); },
      destroy: function () {
        shell.destroy();
        el.classList.remove("orbit-loader-gyro");
      }
    };
  }

  var api = { create: create };
  api.wrap = create;
  global.GyroLoader = api;
})(typeof window !== "undefined" ? window : this);
