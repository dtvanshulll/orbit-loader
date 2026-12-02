/*!
 * Solid3DLoader — an interactive 3D object: a real mesh, lit by a real light,
 * turned by dragging it. Icosahedron, sphere, torus or box, in four materials
 * (matte, metal, glass, wire), with the object's own light rig and a camera that
 * answers the scroll.
 *
 * WebGL2 (falling back to WebGL1) through TraceLoop's own foundation —
 * src/webgl/gl-core.js and gl-shell.js. No dependency, no model file: the mesh
 * is generated, so the whole scene is source.
 *
 * Why a GL style at all, when the library's loaders draw in 2D: a wireframe in
 * 2D is a picture of an object; this is an object. Depth sorting, specular
 * highlights and a fresnel rim are what make it read as solid rather than drawn.
 *
 * Usage:
 *   var s = Solid3DLoader.create(box, { shape: "icosahedron", material: "metal" });
 *   s.pause();  s.resume();  s.reset();
 *
 * Accessibility: the canvas is aria-hidden and takes no meaning from the page.
 * Reduced motion is read once at creation — the object is shown at its resting
 * angle, lit, and never spins. Pointer dragging still works there, because that
 * is the user asking for movement.
 */
(function (global) {
  "use strict";

  var Core = global.TraceLoopGLCore;
  var Geo = global.TraceLoopGLGeometry;
  var P = (Core && Core.palette) || {};

  var VERT = [
    "attribute vec3 position;",
    "attribute vec3 normal;",
    "uniform mat4 uProj;",
    "uniform mat4 uView;",
    "uniform mat4 uModel;",
    "uniform mat3 uNormal;",
    "varying vec3 vN;",
    "varying vec3 vV;",
    "void main() {",
    "  vec4 world = uModel * vec4(position, 1.0);",
    "  vN = normalize(uNormal * normal);",
    "  vV = normalize(-world.xyz);",
    "  gl_Position = uProj * uView * world;",
    "}"
  ].join("\n");

  /* One light rig, three lobes: a key light that gives the form its shading, a
     specular lobe whose tightness is the material, and a fresnel rim that picks
     the silhouette out of a dark page. The rim is what stops a matte object
     sinking into the background — it is the cheapest depth cue there is. */
  var FRAG = [
    "precision highp float;",
    "uniform vec3 uBase;",
    "uniform vec3 uRim;",
    "uniform vec3 uKey;",
    "uniform float uLight;",
    "uniform float uSpec;",
    "uniform float uShine;",
    "uniform float uWire;",
    "uniform float uAlpha;",
    "uniform float uEnv;",
    "uniform float uRimW;",
    "varying vec3 vN;",
    "varying vec3 vV;",
    "void main() {",
    "  vec3 n = normalize(vN);",
    "  vec3 v = normalize(vV);",
    "  vec3 l = normalize(uKey);",
    "  float lambert = max(dot(n, l), 0.0);",
    "  vec3 h = normalize(l + v);",
    "  float spec = pow(max(dot(n, h), 0.0), uShine) * uSpec;",
    "  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);",
    "  float fill = 0.06 + max(dot(n, normalize(vec3(-0.6, -0.4, 0.5))), 0.0) * 0.16;",
    "  vec3 col = uBase * (fill + lambert * uLight) + vec3(spec) + uRim * fres * uRimW;",
    /* A metal needs something to reflect. Sampling the sky by the *normal* was
       the wrong variable: n.y barely changes across a sphere facing the camera,
       so every metal object shaded as a flat vertical gradient and read as clay.
       The reflection vector is what moves — reflect the view about the normal
       and the bright band travels across the form as it turns, which is the cue
       the eye reads as polished. */
    "  vec3 r = reflect(-v, n);",
    "  float sky = smoothstep(0.05, 0.85, r.y);",
    "  vec3 env = uRim * uEnv * (0.05 + 0.55 * sky + 0.55 * smoothstep(0.30, 0.42, r.y));",
    "  float spec2 = pow(max(dot(n, normalize(vec3(-0.7, 0.25, 0.6))), 0.0), uShine * 1.6) * uSpec * 0.35;",
    "  col = col + env + vec3(spec2);",
    /* Reinhard tone map. Without it a metal's specular plus its reflection clip
       straight to white and the form disappears into a blown-out blob — which is
       what the first metal frame did. This keeps the highlight bright while
       leaving the shading readable underneath it. */
    "  col = col / (1.0 + col * 0.62);",
    "  if (uWire > 0.5) col = uRim;",
    /* One bit of blue-noise dither. A dark scene on an 8-bit framebuffer bands
       its gradients into visible steps — the glass sphere showed three of them —
       and half a level of noise costs nothing and removes the steps. */
    "  float dn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);",
    "  col += (dn - 0.5) / 191.0;",
    "  gl_FragColor = vec4(col, uAlpha);",
    "}"
  ].join("\n");

  var SHAPES = { icosahedron: 1, sphere: 1, torus: 1, box: 1 };
  var MATERIALS = {
    // base tone, specular strength, specular tightness, rim strength, alpha
    matte: { base: 0.62, spec: 0.05, shine: 10, rim: 0.30, alpha: 1, env: 0.05, rimW: 0.22 },
    metal: { base: 0.10, spec: 2.4, shine: 210, rim: 0.95, alpha: 1, env: 0.62, rimW: 0.30 },
    glass: { base: 0.13, spec: 1.8, shine: 140, rim: 1.0, alpha: 0.88, env: 0.24, rimW: 0.95 },
    wire: { base: 0.10, spec: 0.0, shine: 8, rim: 1.0, alpha: 0.9, env: 0 }
  };

  /**
   * Build the object in `el` (an element or a selector).
   *
   * options:
   *   shape     (default 'icosahedron') 'icosahedron' | 'sphere' | 'torus' | 'box'
   *   detail    (default 1)    subdivision / tessellation, 0–3
   *   material  (default 'matte') 'matte' | 'metal' | 'glass' | 'wire'
   *   speed     (default 0.18) idle rotation, radians per second (0 stops it)
   *   light     (default 1.0)  key-light intensity, 0–2
   *   zoom      (default 1.0)  camera distance factor, 0.6–1.8
   *   scroll    (default 0.6)  how far the scroll tips the object, 0–2
   *   pointer   (default true) drag to turn
   *   tone      (default null)  override the base tone (0–1 grey)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("Solid3DLoader.create: container not found");
    if (!Core || !Geo) throw new Error("Solid3DLoader.create: load src/webgl/gl-core.js and gl-geometry.js first");

    var shape = SHAPES[options.shape] ? options.shape : "icosahedron";
    var detail = Math.max(0, Math.min(3, options.detail != null ? options.detail : 1));
    var material = MATERIALS[options.material] ? options.material : "matte";
    var speed = options.speed != null ? Math.max(0, options.speed) : 0.18;
    var light = options.light != null ? Math.max(0, options.light) : 1;
    var zoom = options.zoom != null ? Math.max(0.6, Math.min(1.8, options.zoom)) : 1;
    var scroll = options.scroll != null ? Math.max(0, options.scroll) : 0.6;
    var pointerOn = options.pointer !== false;
    var tone = options.tone != null ? Math.max(0, Math.min(1, options.tone)) : MATERIALS[material].base;
    var keyDir = options.key || [0.55, 0.7, 0.45];

    el.classList.add("orbit-loader-solid3d");

    var dragger = null;
    var program = null, uni = null, mesh = null, wire = null;
    var proj = Core.mat4(), view = Core.mat4(), model = Core.mat4();
    var tilt = 0;
    // The shell draws one frame while it is still being constructed, before the
    // program and buffers exist. `ready` makes that first frame a no-op instead
    // of a throw.
    var ready = false;

    var shell = Core.shell(el, {
      antialias: true,
      onResize: function () {},
      draw: function (t, dt) { drawFrame(t, dt); }
    });

    if (shell.unsupported) {
      // No WebGL: leave a quiet fallback rather than a dead rectangle.
      var note = global.document.createElement("div");
      note.className = "tl-gl-fallback";
      note.textContent = "3D needs WebGL";
      el.appendChild(note);
      return {
        el: el, unsupported: true, isRunning: function () { return false; },
        pause: function () {}, resume: function () {}, reset: function () {},
        start: function () {}, stop: function () {}, destroy: function () { el.removeChild(note); el.classList.remove("orbit-loader-solid3d"); }
      };
    }

    var gl = shell.gl;
    program = Core.program(gl, VERT, FRAG);
    uni = Core.uniforms(gl, program, [
      "uProj", "uView", "uModel", "uNormal", "uBase", "uRim", "uKey",
      "uLight", "uSpec", "uShine", "uWire", "uAlpha", "uEnv", "uRimW"
    ]);

    function buildMesh() {
      var g;
      if (shape === "sphere") g = Geo.sphere(16 + detail * 12);
      else if (shape === "torus") g = Geo.torus(24 + detail * 20, 12 + detail * 6, 0.72, 0.3);
      else if (shape === "box") g = Geo.box();
      else g = Geo.icosahedron(detail);
      if (mesh) mesh.dispose();
      mesh = Core.geometry(gl, program, g.data, [{ name: "position", size: 3 }, { name: "normal", size: 3 }], g.indices);
      // One edge buffer, built from whichever mesh is current — the wire
      // material and the outline pass both draw it as lines.
      if (wire) wire.dispose();
      var edgeIdx = Geo.edges(new Uint16Array(g.indices));
      wire = Core.geometry(gl, program, g.data, [{ name: "position", size: 3 }, { name: "normal", size: 3 }], edgeIdx);
    }
    buildMesh();

    if (pointerOn) {
      dragger = Core.orbit(el, {
        idle: speed,
        pitchLimit: 1.15,
        sensitivity: 0.007
      });
    }

    function onScrollTilt() {
      var r = el.getBoundingClientRect();
      var mid = r.top + r.height / 2;
      var vh = global.innerHeight || 1;
      tilt = ((mid - vh / 2) / vh) * 0.5 * scroll;
    }
    global.addEventListener("scroll", onScrollTilt, { passive: true });
    onScrollTilt();

        // Reusable uniform buffers: the draw loop ran four `new
    // Float32Array` constructions per frame, the one per-frame
    // allocation the canvas styles' own standard forbids.
    var keyBuf = new Float32Array(keyDir);
    var baseBuf = new Float32Array(3);
    var rimBuf = new Float32Array(3);

function drawFrame(t, dt) {
      if (!ready) return;
      var gl = shell.gl;
      if (dragger) dragger.update(dt || 0);
      var yaw = dragger ? dragger.state.yaw : t * speed;
      var pitch = (dragger ? dragger.state.pitch : 0) + tilt;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      var w = shell.width(), h = shell.height();
      Core.perspective(proj, 0.78, w / Math.max(1, h), 0.1, 40);
      var dist = 3.05 / zoom;
      Core.lookAt(view, [0, 0, dist], [0, 0, 0], [0, 1, 0]);
      Core.rotY(model, yaw);
      var mx = Core.rotX(Core.mat4(), pitch);
      Core.multiply(model, mx, model);

      gl.useProgram(program);
      uni.set("uProj", proj, "4fv");
      uni.set("uView", view, "4fv");
      uni.set("uModel", model, "4fv");
      uni.set("uNormal", Core.normalMatrix(model), "3fm");
      keyBuf[0] = keyDir[0]; keyBuf[1] = keyDir[1]; keyBuf[2] = keyDir[2];
      uni.set("uKey", keyBuf, "3fv");
      uni.set("uLight", light, "1f");

      var m = MATERIALS[material];
      baseBuf[0] = tone; baseBuf[1] = tone * 0.995; baseBuf[2] = tone * 0.985;
      var pr = P.paper ? hexNorm(P.paper) : 0.98;
      rimBuf[0] = pr; rimBuf[1] = pr; rimBuf[2] = P.paper ? hexNorm(P.paper) : 0.96;
      uni.set("uBase", baseBuf, "3fv");
      uni.set("uRim", rimBuf, "3fv");
      uni.set("uSpec", m.spec, "1f");
      uni.set("uShine", m.shine, "1f");
      uni.set("uAlpha", m.alpha, "1f");
      uni.set("uEnv", m.env, "1f");
      uni.set("uRimW", m.rimW != null ? m.rimW : 0.28, "1f");

      /* attribute state is global per context: each geometry re-binds its
         own pointers before its draw (mesh and wire share vertex DATA but
         not buffer objects — relying on that coincidence is how shapes
         silently vanish) */
      if (material === "wire") {
        uni.set("uWire", 1, "1f");
        wire.bind();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, wire.indexBuffer);
        gl.drawElements(gl.LINES, wire.count, gl.UNSIGNED_SHORT, 0);
      } else {
        uni.set("uWire", 0, "1f");
        mesh.bind();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indexBuffer);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
        /* A hairline edge keeps a faceted form legible where the shading goes
           flat — the same reason a technical drawing has an outline. It is drawn
           only for the faceted shapes: on a sphere or a torus every latitude
           line shows and the object reads as an unfinished mesh preview. */
        if ((shape === "icosahedron" || shape === "box") && material !== "metal" && material !== "glass") {
          uni.set("uWire", 1, "1f");
          uni.set("uAlpha", Math.min(0.18, m.alpha * 0.2), "1f");
          wire.bind();
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, wire.indexBuffer);
          gl.drawElements(gl.LINES, wire.count, gl.UNSIGNED_SHORT, 0);
          uni.set("uAlpha", m.alpha, "1f");
        }
      }
    }

    function hexNorm(hex) {
      var h = String(hex).replace("#", "");
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h, 16);
      return ((n >> 16) & 255) / 255;
    }

    ready = true;
    shell.step(0);
    shell.start();

    function destroy() {
      shell.destroy();
      global.removeEventListener("scroll", onScrollTilt);
      if (dragger) dragger.dispose();
      if (mesh) mesh.dispose();
      if (wire) wire.dispose();
      el.classList.remove("orbit-loader-solid3d");
    }

    return {
      el: el,
      unsupported: false,
      canvas: shell.canvas,
      start: shell.start,
      stop: shell.stop,
      pause: shell.pause,
      resume: shell.resume,
      /** One frame at `ms` — the deterministic path for tests and captures. */
      step: shell.step,
      isRunning: shell.isRunning,
      reduced: shell.reduced,
      setShape: function (next) {
        if (!SHAPES[next]) return;
        shape = next;
        buildMesh();
        shell.step(0);
      },
      setMaterial: function (next) {
        if (!MATERIALS[next]) return;
        material = next;
        tone = MATERIALS[next].base;
        shell.step(0);
      },
      setSpeed: function (v) {
        speed = Math.max(0, Number(v) || 0);
        if (dragger) dragger.update(0);
      },
      setLight: function (v) { light = Math.max(0, Number(v) || 0); },
      setZoom: function (v) { zoom = Math.max(0.6, Math.min(1.8, Number(v) || 1)); },
      reset: function () {
        if (dragger) dragger.reset();
        tilt = 0;
        onScrollTilt();
        shell.step(0);
      },
      destroy: destroy
    };
  }

  if (global) global.Solid3DLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
