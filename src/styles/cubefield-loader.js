/*!
 * CubeFieldLoader — a field of cubes waving in depth: real 3D geometry, one
 * merged buffer, one draw call. The cubes rise and fall on a slow wave, the
 * camera drifts, and the pointer pans the view so the field reads as space
 * you are moving through rather than a picture of cubes.
 *
 * WebGL through TraceLoop's own foundation (src/webgl/gl-core.js). The wave
 * lives in the vertex shader: every cube carries its centre and a phase as
 * attributes, so the CPU draws one static buffer and the GPU does the motion —
 * a field of 120 cubes costs one draw call, not 120.
 *
 *   var f = CubeFieldLoader.create(el, { cols: 10, rows: 6, wave: 1 });
 *   f.pause();  f.resume();
 *
 * fill: "background" mounts the canvas fixed behind the page's content —
 * the 3D backdrop the landing pages kept asking for. The consumer places the
 * host element first in body (or in a positioned ancestor) and gives the
 * page content a higher stacking context; the style only paints.
 *
 * Accessibility: the canvas is aria-hidden and takes no meaning. Reduced
 * motion is read once at creation: the field is shown frozen mid-wave and
 * never animates; pointer panning still works, because that is the user
 * asking for movement.
 */
(function (global) {
  "use strict";

  var Core = global.TraceLoopGLCore;

  var VERT = [
    "attribute vec3 position;",
    "attribute vec3 normal;",
    "attribute vec3 center;",
    "attribute float phase;",
    "attribute float tint;",
    "uniform mat4 uProj;",
    "uniform mat4 uView;",
    "uniform float uTime;",
    "uniform float uAmp;",
    "uniform vec2 uPan;",
    "varying vec3 vN;",
    "varying float vDepth;",
    "varying float vTint;",
    "void main() {",
    "  vec3 c = center;",
    "  c.y += sin(uTime * 0.9 + phase) * uAmp;",
    "  c.y += sin(uTime * 0.53 + phase * 1.7 + center.x * 0.6) * uAmp * 0.6;",
    "  vec4 world = vec4(position + c, 1.0);",
    "  vN = normalize(normal);",
    "  gl_Position = uProj * uView * world;",
    "  vDepth = gl_Position.w;",
    "  vTint = tint;",
    "}"
  ].join("\n");

  /* Monochrome light rig: a key light for the form, a soft fill so the shadow
     side is not a hole, and a depth fade that sinks far cubes into the page —
     the fade is what makes a grid read as a field rather than a wall. */
  var FRAG = [
    "precision highp float;",
    "uniform vec3 uBase;",
    "uniform vec3 uRim;",
    "uniform float uLight;",
    "uniform float uFog;",
    "uniform float uFogRange;",
    "uniform vec3 uTintCol;",
    "uniform float uTintAmt;",
    "varying vec3 vN;",
    "varying float vDepth;",
    "varying float vTint;",
    "void main() {",
    "  vec3 n = normalize(vN);",
    "  float lambert = max(dot(n, normalize(vec3(0.5, 0.75, 0.45))), 0.0);",
    "  float fillL = 0.10 + max(dot(n, normalize(vec3(-0.5, -0.3, 0.6))), 0.0) * 0.14;",
    "  vec3 col = uBase * (fillL + lambert * uLight);",
    "  col = mix(col, uTintCol * (0.55 + lambert * 0.45), vTint * uTintAmt);",
    "  float fog = clamp((vDepth - uFog) / uFogRange, 0.0, 1.0);",
    "  float alpha = mix(0.92, 0.06, fog);",
    "  float dn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);",
    "  col += (dn - 0.5) / 191.0;",
    "  gl_FragColor = vec4(col, alpha);",
    "}"
  ].join("\n");

  /**
   * Build the field in `el` (an element or a selector).
   *
   * options:
   *   cols     (default 10)   columns of cubes
   *   rows     (default 6)    rows of cubes
   *   size     (default 0.34) cube edge length
   *   gap      (default 0.72) spacing factor between cube centres
   *   wave     (default 1)    wave amplitude factor, 0–2
   *   speed    (default 1)    wave speed factor, 0–3
   *   depth    (default 1)    camera distance factor, 0.7–1.6
   *   pointer  (default true) the pointer pans the view
   *   fill     (default 'panel') 'panel' | 'background'
   *   tone     (default null) override the base tone (0–1 grey)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CubeFieldLoader.create: container not found");
    if (!Core) throw new Error("CubeFieldLoader.create: load src/webgl/gl-core.js first");

    var cols = Math.max(2, Math.min(24, options.cols || 10));
    var rows = Math.max(2, Math.min(16, options.rows || 6));
    var size = Math.max(0.1, Math.min(1.2, options.size || 0.34));
    var gap = Math.max(0.4, Math.min(2.5, options.gap || 0.72));
    var wave = options.wave != null ? Math.max(0, Math.min(2, options.wave)) : 1;
    var speed = options.speed != null ? Math.max(0, Math.min(3, options.speed)) : 1;
    var depth = options.depth != null ? Math.max(0.7, Math.min(1.6, options.depth)) : 1;
    var pointerOn = options.pointer !== false;
    var fill = options.fill === "background" ? "background" : "panel";
    var tone = options.tone != null ? Math.max(0, Math.min(1, options.tone)) : 0.62;
    // scroll: the page's progress drifts the camera down and eases the wave
    // up, so the backdrop answers reading the way the hero answers the pointer
    var scrollAmt = options.scroll != null ? Math.max(0, Math.min(1.5, options.scroll)) : 0;
    // accent: one corner of the field carries the paper tone brighter and
    // denser than the rest — the one bright element, in the palette's own
    // language (the accent is the paper ramp, not a hue)
    var accent = options.accent || null;
    // mix: a deterministic sprinkle of bright cubes through the dark field
    // (and, inside the accent corner, dark cubes through the bright cluster)
    // — a field of one tone reads as a texture; a few outliers make it read
    // as individual objects sitting in space
    var mix = options.mix != null ? Math.max(0, Math.min(0.3, options.mix)) : 0;

    el.classList.add("orbit-loader-cubefield");
    if (fill === "background") el.classList.add("orbit-loader-cubefield-bg");

    var program = null, uni = null, mesh = null;
    var proj = Core.mat4(), view = Core.mat4();
    var panX = 0, panY = 0, targetX = 0, targetY = 0;
    var ready = false;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var shell = Core.shell(el, {
      // a backdrop is dim and full-bleed: rendering it at devicePixelRatio 2
      // with MSAA quadruples a surface nobody inspects up close, and on
      // software GL that is the difference between a page and a crash
      antialias: fill !== "background",
      maxDpr: fill === "background" ? 1 : 2,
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
          el.classList.remove("orbit-loader-cubefield", "orbit-loader-cubefield-bg");
        }
      };
    }

    var gl = shell.gl;
    program = Core.program(gl, VERT, FRAG);
    uni = Core.uniforms(gl, program, [
      "uProj", "uView", "uTime", "uAmp", "uPan", "uBase", "uLight", "uFog", "uFogRange",
      "uTintCol", "uTintAmt"
    ]);

    var tintInfo = { count: 0 };
    /* One merged buffer: every cube's 24 vertices offset by its centre, with
       the centre, wave phase and accent tint as attributes. The CPU never
       touches this again — the wave is GPU-side arithmetic. */
    function buildField() {
      var pos = [], nrm = [], cen = [], pha = [], tint = [], idx = [];
      var v = 0;
      // the accent corner: cubes whose centre lands in the chosen corner's
      // zone get tint 1 — derived from the same layout, never a hand list.
      // Screen-top is the FAR rows (z recedes), so each corner is an x side
      // plus a depth side: ne/nw take the far rows, se/sw the near ones.
      var axMin = 0, axMax = 0, azMin = 0, azMax = 0;
      if (accent) {
        var C = {
          ne: { x: [0.62, 99], z: [-99, -3.5] },
          nw: { x: [-99, -0.62], z: [-99, -3.5] },
          se: { x: [0.62, 99], z: [-3.5, 99] },
          sw: { x: [-99, -0.62], z: [-3.5, 99] }
        };
        var zone = C[accent.corner] || C.se;
        axMin = zone.x[0]; axMax = zone.x[1];
        azMin = zone.z[0]; azMax = zone.z[1];
      }
      var tintCount = 0;
      var faces = [
        [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
        [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
        [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]
      ];
      var half = size / 2;
      var phase = 0;
      // rows start at -5 so the plane continues UNDER the camera: without
      // those rows the near edge floats mid-frame and the screen bottom is
      // void — a filling backdrop needs the ground to run past the viewer
      for (var r = -5; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var cx = (c - (cols - 1) / 2) * gap;
          var cz = -(r * gap * 1.35); // rows recede: the far rows are the fog
          var cy = 0;
          phase = (c * 0.7 + r * 1.31) % (Math.PI * 2);
          /* a stable hash of the cube's grid position: the same sprinkle
             every load, never a flicker between frames */
          var h = Math.sin(c * 127.1 + r * 311.7) * 43758.5453;
          h -= Math.floor(h);
          var isTint = 0;
          if (accent && cx > axMin && cx < axMax && cz > azMin && cz < azMax) {
            // inside the cluster the sprinkle inverts: a few dark cubes
            // among the bright ones give the cluster texture
            isTint = h < 0.18 ? 0 : 1;
            tintCount++;
          } else if (h < mix) {
            // bright cubes scattered through the dark field, slightly
            // quieter than the accent cluster so the cluster stays the hero
            isTint = 0.75;
          }
          for (var f = 0; f < 6; f++) {
            var n = faces[f][0], u = faces[f][1], w = faces[f][2];
            for (var i = 0; i < 4; i++) {
              var su = (i === 1 || i === 2) ? 1 : -1;
              var sw = (i >= 2) ? 1 : -1;
              pos.push(n[0] * half + u[0] * su * half + w[0] * sw * half,
                       n[1] * half + u[1] * su * half + w[1] * sw * half,
                       n[2] * half + u[2] * su * half + w[2] * sw * half);
              nrm.push(n[0], n[1], n[2]);
              cen.push(cx, cy, cz);
              pha.push(phase);
              tint.push(isTint);
            }
            idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
            v += 4;
          }
        }
      }
      // layout: position(3) normal(3) center(3) phase(1) tint(1) = 11 floats
      var packed = new Float32Array(v * 11);
      for (var i2 = 0; i2 < v; i2++) {
        packed[i2 * 11] = pos[i2 * 3];
        packed[i2 * 11 + 1] = pos[i2 * 3 + 1];
        packed[i2 * 11 + 2] = pos[i2 * 3 + 2];
        packed[i2 * 11 + 3] = nrm[i2 * 3];
        packed[i2 * 11 + 4] = nrm[i2 * 3 + 1];
        packed[i2 * 11 + 5] = nrm[i2 * 3 + 2];
        packed[i2 * 11 + 6] = cen[i2 * 3];
        packed[i2 * 11 + 7] = cen[i2 * 3 + 1];
        packed[i2 * 11 + 8] = cen[i2 * 3 + 2];
        packed[i2 * 11 + 9] = pha[i2];
        packed[i2 * 11 + 10] = tint[i2];
      }
      if (mesh) mesh.dispose();
      // offsets are in FLOATS (the core multiplies by 4 itself) — byte
      // values here read every attribute from 4x too far and the whole
      // field collapses into one origin cluster
      mesh = Core.geometry(gl, program, packed, [
        { name: "position", size: 3, offset: 0 },
        { name: "normal", size: 3, offset: 3 },
        { name: "center", size: 3, offset: 6 },
        { name: "phase", size: 1, offset: 9 },
        { name: "tint", size: 1, offset: 10 }
      ], new Uint16Array(idx), 11);
      tintInfo.count = tintCount;
    }
    buildField();

    /* In background mode the host is pointer-events:none, so the listeners
       live on the window: the whole page's pointer steers the backdrop. */
    var listenEl = fill === "background" ? global : el;
    function onPointer(e) {
      if (!pointerOn) return;
      var r = el.getBoundingClientRect();
      var nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      var ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      targetX = nx * 0.9;
      targetY = -ny * 0.5;
    }
    function onLeave() { targetX = 0; targetY = 0; }
    if (pointerOn) {
      listenEl.addEventListener("pointermove", onPointer);
      listenEl.addEventListener("pointerleave", onLeave);
    }

    /* Scroll: the page's progress (0 at top, 1 at bottom) drifts the camera
       down toward the field and eases the wave up — reading the page sinks
       you into it. Computed on scroll, eased in the draw loop like the
       pointer, so both inputs share one gentle response. */
    var scrollP = 0, scrollTarget = 0;
    function onScroll() {
      if (!scrollAmt) return;
      var doc = global.document;
      var max = Math.max(1, doc.documentElement.scrollHeight - global.innerHeight);
      scrollTarget = Math.max(0, Math.min(1, (global.scrollY || doc.documentElement.scrollTop || 0) / max));
    }
    if (scrollAmt) global.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

        // Reusable uniform buffers — three small `new Float32Array` per
    // frame was the per-frame allocation the canvas styles forbid.
    var panBuf = new Float32Array(2);
    var baseBuf = new Float32Array(3);
    var tintBuf = new Float32Array(3);

function drawFrame(t) {
      if (!ready || !mesh) return;
      var g = shell.gl;
      // the refined response: a slower ease than the hero's (a backdrop
      // should feel heavier), plus a slow idle drift so the field breathes
      // even when nothing touches it
      panX += (targetX - panX) * 0.032;
      panY += (targetY - panY) * 0.032;
      scrollP += (scrollTarget - scrollP) * 0.028;
      // Reduced motion means a motionless frame: the drift was gated on
      // speed only, so a reduced-motion user still got a slow sway.
      var idleX = Math.sin(t * 0.00021) * 0.06 * (speed > 0 && !reduced ? 1 : 0);
      var idleY = Math.cos(t * 0.00016) * 0.035 * (speed > 0 && !reduced ? 1 : 0);

      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.enable(g.DEPTH_TEST);
      g.enable(g.BLEND);
      g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA);

      var w = shell.width(), h = shell.height();
      Core.perspective(proj, 0.72, w / Math.max(1, h), 0.1, 60);
      var dist = 7.2 / depth;
      // The filling camera: a LOW eye just above the plane with a STEEP
      // down-tilt. Near rows then land at the bottom edge and exit the
      // sides (that is what fills the corners), far rows climb toward the
      // top. A high camera does the opposite — the wide field exits the
      // sides and only a far cluster stays in frame. Scroll sinks the eye
      // and tips the gaze further: reading the page descends into the field.
      var eyeY = 1.1 + panY - scrollP * 0.55 * scrollAmt;
      /* the descent is diagonal, not vertical: reading the page drifts the
         camera sideways too, which reads as moving through the field
         rather than an elevator ride */
      Core.lookAt(view,
        [panX * 1.6 + idleX + scrollP * 0.7 * scrollAmt, eyeY, dist],
        [0, -1.8 - scrollP * 0.8 * scrollAmt, -4],
        [0, 1, 0]);

      g.useProgram(program);
      uni.set("uProj", proj, "4fv");
      uni.set("uView", view, "4fv");
      uni.set("uTime", reduced ? 0 : t * 0.001 * speed, "1f");
      uni.set("uAmp", wave * 0.42 * (1 + scrollP * 0.5 * scrollAmt), "1f");
      panBuf[0] = panX; panBuf[1] = panY;
      uni.set("uPan", panBuf, "2fv");
      baseBuf[0] = tone; baseBuf[1] = tone; baseBuf[2] = tone;
      uni.set("uBase", baseBuf, "3fv");
      uni.set("uLight", 0.95, "1f");
      // the fog window tracks the FIELD's depth range, not the camera
      // distance: with the low camera the rows sit dist..dist+depthSpan
      // away, so haze must start past the mid rows or it erases the wide
      // far rows that actually fill the frame
      uni.set("uFog", dist + depth * 2.2, "1f");
      uni.set("uFogRange", Math.max(5, depth * 6), "1f");
      var at = accent && accent.tone != null ? accent.tone : null;
      tintBuf[0] = at != null ? at : 0.98;
      tintBuf[1] = at != null ? at - 0.01 : 0.97;
      tintBuf[2] = at != null ? at - 0.04 : 0.94;
      uni.set("uTintCol", tintBuf, "3fv");
      /* the tint amount serves the accent cluster AND the mix sprinkle —
         gating it on accent alone made a mix-only field multiply to zero */
      uni.set("uTintAmt",
        accent ? (accent.strength != null ? accent.strength : 0.85)
               : (mix > 0 ? 0.8 : 0), "1f");
      mesh.bind();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indexBuffer);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }
    ready = true;

    return {
      el: el,
      reduced: reduced,
      isRunning: function () { return shell.isRunning(); },
      setWave: function (v) { wave = Math.max(0, Math.min(2, Number(v) || 0)); },
      setSpeed: function (v) { speed = Math.max(0, Math.min(3, Number(v) || 0)); },
      setDepth: function (v) { depth = Math.max(0.7, Math.min(1.6, Number(v) || 1)); },
      pause: function () { shell.pause(); },
      resume: function () { if (!reduced) shell.resume(); },
      start: function () { if (!reduced) shell.start(); },
      stop: function () { shell.stop(); },
      step: function (ms) { shell.step(ms); },
      destroy: function () {
        shell.destroy();
        if (scrollAmt) global.removeEventListener("scroll", onScroll);
        if (pointerOn) {
          listenEl.removeEventListener("pointermove", onPointer);
          listenEl.removeEventListener("pointerleave", onLeave);
        }
        el.classList.remove("orbit-loader-cubefield", "orbit-loader-cubefield-bg");
      }
    };
  }

  var api = { create: create };
  api.wrap = create;
  global.CubeFieldLoader = api;
})(typeof window !== "undefined" ? window : this);
