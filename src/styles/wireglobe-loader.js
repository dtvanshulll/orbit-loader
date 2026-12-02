/*!
 * WireGlobeLoader — a wireframe globe: latitude rings and longitude
 * meridians as real GL lines, node points at their crossings, turning
 * slowly in depth. Drag to steer; the pointer eases the spin. Where a 2D
 * circle-with-crosshairs is a drawing of a globe, this one has a far side
 * that sinks into the page — the depth fade is the whole point.
 *
 * WebGL through TraceLoop's own foundation (src/webgl/gl-core.js). The
 * globe is generated: rings and meridians sampled on a sphere, no model
 * file, and the whole thing draws as two calls (lines, then points).
 *
 *   var g = WireGlobeLoader.create(el, { rings: 9, meridians: 12 });
 *   g.pause();  g.resume();
 *
 * Accessibility: the canvas is aria-hidden. Reduced motion is read once at
 * creation — the globe is shown at its resting angle and never spins;
 * dragging still works, because that is the user asking for movement.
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
    "  vShade = mix(0.95, 0.10, d);",
    "  gl_PointSize = uSize;",
    "}"
  ].join("\n");

  /* One rule for everything: brightness is depth. Near lines read, far lines
     sink — a uniform wireframe reads as a diagram, a faded one reads as a
     sphere in space. */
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

  /**
   * Build the globe in `el` (an element or a selector).
   *
   * options:
   *   rings     (default 9)   latitude rings (incl. equator), 3–18
   *   meridians (default 12)  longitude meridians, 3–24
   *   nodes     (default true) points at the ring/meridian crossings
   *   speed     (default 0.16) idle spin, radians per second (0 stops it)
   *   zoom      (default 1)    camera distance factor, 0.7–1.8
   *   pointer   (default true) drag to steer
   *   tone      (default null) override the line tone (0–1 grey)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("WireGlobeLoader.create: container not found");
    if (!Core) throw new Error("WireGlobeLoader.create: load src/webgl/gl-core.js first");

    var rings = Math.max(3, Math.min(18, options.rings || 9));
    var meridians = Math.max(3, Math.min(24, options.meridians || 12));
    var nodesOn = options.nodes !== false;
    var speed = options.speed != null ? Math.max(0, options.speed) : 0.16;
    var zoom = options.zoom != null ? Math.max(0.7, Math.min(1.8, options.zoom)) : 1;
    var pointerOn = options.pointer !== false;
    var tone = options.tone != null ? Math.max(0, Math.min(1, options.tone)) : 0.78;

    el.classList.add("orbit-loader-wireglobe");

    var program = null, uni = null, lines = null, points = null;
    var proj = Core.mat4(), view = Core.mat4(), model = Core.mat4();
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
          el.classList.remove("orbit-loader-wireglobe");
        }
      };
    }

    var gl = shell.gl;
    program = Core.program(gl, VERT, FRAG);
    uni = Core.uniforms(gl, program, ["uProj", "uView", "uModel", "uSize", "uBase", "uAlpha"]);

    /* The globe as two buffers. Lines: every ring sampled east-west, every
       meridian north-south, each vertex carrying its depth shade. Points: the
       crossings, slightly brighter, drawn as gl.POINTS. */
    function buildGlobe() {
      var pos = [], shade = [], idx = [];
      var SEG = 48;
      var r, m, s;
      for (r = 1; r <= rings; r++) {
        var phi = (r / (rings + 1)) * Math.PI;
        var sy = Math.cos(phi), sr = Math.sin(phi);
        for (s = 0; s < SEG; s++) {
          var a0 = (s / SEG) * Math.PI * 2;
          var a1 = ((s + 1) / SEG) * Math.PI * 2;
          pos.push(sr * Math.cos(a0), sy, sr * Math.sin(a0));
          pos.push(sr * Math.cos(a1), sy, sr * Math.sin(a1));
          shade.push(1, 1);
          idx.push(pos.length / 3 - 2, pos.length / 3 - 1);
        }
      }
      for (m = 0; m < meridians; m++) {
        var th = (m / meridians) * Math.PI * 2;
        for (s = 0; s < SEG; s++) {
          var p0 = (s / SEG) * Math.PI;
          var p1 = ((s + 1) / SEG) * Math.PI;
          pos.push(Math.sin(p0) * Math.cos(th), Math.cos(p0), Math.sin(p0) * Math.sin(th));
          pos.push(Math.sin(p1) * Math.cos(th), Math.cos(p1), Math.sin(p1) * Math.sin(th));
          shade.push(1, 1);
          idx.push(pos.length / 3 - 2, pos.length / 3 - 1);
        }
      }
      var lineData = new Float32Array(pos.length * 2);
      for (var i = 0; i < pos.length / 3; i++) {
        lineData[i * 4] = pos[i * 3];
        lineData[i * 4 + 1] = pos[i * 3 + 1];
        lineData[i * 4 + 2] = pos[i * 3 + 2];
        lineData[i * 4 + 3] = shade[i];
      }
      lines = Core.geometry(gl, program, lineData,
        [{ name: "position", size: 3 }, { name: "shade", size: 1 }], new Uint16Array(idx));

      if (nodesOn) {
        var pp = [], ps = [];
        for (r = 1; r <= rings; r++) {
          var phi2 = (r / (rings + 1)) * Math.PI;
          var sy2 = Math.cos(phi2), sr2 = Math.sin(phi2);
          for (m = 0; m < meridians; m++) {
            var th2 = (m / meridians) * Math.PI * 2;
            pp.push(sr2 * Math.cos(th2), sy2, sr2 * Math.sin(th2));
            ps.push(1);
          }
        }
        var nodeData = new Float32Array(pp.length * 2);
        for (var i2 = 0; i2 < pp.length / 3; i2++) {
          nodeData[i2 * 4] = pp[i2 * 3];
          nodeData[i2 * 4 + 1] = pp[i2 * 3 + 1];
          nodeData[i2 * 4 + 2] = pp[i2 * 3 + 2];
          nodeData[i2 * 4 + 3] = ps[i2];
        }
        points = Core.geometry(gl, program, nodeData,
          [{ name: "position", size: 3 }, { name: "shade", size: 1 }], null);
      }
    }
    buildGlobe();

    var dragger = pointerOn ? Core.orbit(el, { idle: speed, pitchLimit: 1.2, sensitivity: 0.007 }) : null;

    function drawFrame(t, dt) {
      if (!ready || !lines) return;
      var g = shell.gl;
      if (dragger) dragger.update(dt || 0);
      /* t is seconds and speed is radians per second — the 0.001 here made
         the pointer-less idle spin a thousand times slower than documented */
      var yaw = dragger ? dragger.state.yaw : t * speed;
      var pitch = dragger ? dragger.state.pitch : 0;

      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.enable(g.DEPTH_TEST);
      g.enable(g.BLEND);
      g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA);

      var w = shell.width(), h = shell.height();
      Core.perspective(proj, 0.78, w / Math.max(1, h), 0.1, 40);
      Core.lookAt(view, [0, 0, 3.1 / zoom], [0, 0, 0], [0, 1, 0]);
      Core.rotY(model, yaw);
      var mx = Core.rotX(Core.mat4(), pitch);
      Core.multiply(model, mx, model);

      /* The depth shade is derived in the vertex shader from gl_Position.w —
         the view-space distance to the camera. Near lines read, far lines
         sink into the page; the attribute stays 1 and carries nothing. */
      g.useProgram(program);
      uni.set("uProj", proj, "4fv");
      uni.set("uView", view, "4fv");
      uni.set("uModel", model, "4fv");
      uni.set("uSize", Math.max(1.5, Math.min(4, shell.dpr() * 1.7)), "1f");
      uni.set("uBase", new Float32Array([tone, tone, tone]), "3fv");
      uni.set("uAlpha", 0.9, "1f");

      g.lineWidth = 1;
      /* attribute state is global: each geometry must re-bind its own
         pointers or the other's buffer serves this draw */
      lines.bind();
      g.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lines.indexBuffer);
      g.drawElements(gl.LINES, lines.count, gl.UNSIGNED_SHORT, 0);
      if (points) {
        points.bind();
        g.drawArrays(gl.POINTS, 0, points.count);
      }
    }
    ready = true;

    return {
      el: el,
      reduced: reduced,
      isRunning: function () { return shell.isRunning(); },
      setSpeed: function (v) { speed = Math.max(0, Number(v) || 0); },
      // note: the orbit helper's idle rate is fixed at construction; setSpeed
      // takes effect on the next create (documented in STYLES-UI)
      pause: function () { shell.pause(); },
      resume: function () { if (!reduced) shell.resume(); },
      start: function () { if (!reduced) shell.start(); },
      stop: function () { shell.stop(); },
      step: function (ms) { shell.step(ms); },
      destroy: function () {
        // Core.orbit() attaches five pointer listeners to el; without
        // dispose() they outlive the style (solid3d gets this right).
        if (dragger) { dragger.dispose(); dragger = null; }
        shell.destroy();
        el.classList.remove("orbit-loader-wireglobe");
      }
    };
  }

  var api = { create: create };
  api.wrap = create;
  global.WireGlobeLoader = api;
})(typeof window !== "undefined" ? window : this);
