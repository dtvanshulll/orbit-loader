/*!
 * gl-core — matrices and the thin WebGL plumbing under TraceLoop's 3D styles.
 *
 * Why this exists: WebGL is a browser API, so real 3D costs no dependency — but
 * every style would otherwise repeat the same two hundred lines of context
 * setup and matrix arithmetic. One copy here, and a style is geometry + a shader
 * + its own idea.
 *
 * Deliberately small: no scene graph, no model loader, no wrapper around the
 * whole GL surface. A style asks for a program, a buffer and a matrix, and
 * draws. Lifecycle (loop, resize, visibility, reduced motion) lives in
 * gl-shell.js, which is the other half of this foundation.
 *
 * Conventions: column-major mat4 in a Float32Array (the layout WebGL wants),
 * y-up right-handed, camera looking down -z, and colours passed in from
 * src/palette.js so nothing here holds a hex.
 */
(function (global) {
  "use strict";

  var P = global.TraceLoopPalette || {};

  /* ---------------- matrices ---------------- */

  function mat4() {
    var m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
  }

  function perspective(out, fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    out = out || mat4();
    out[0] = f / aspect; out[1] = 0; out[2] = 0; out[3] = 0;
    out[4] = 0; out[5] = f; out[6] = 0; out[7] = 0;
    out[8] = 0; out[9] = 0; out[10] = (far + near) * nf; out[11] = -1;
    out[12] = 0; out[13] = 0; out[14] = 2 * far * near * nf; out[15] = 0;
    return out;
  }

  function lookAt(out, eye, centre, up) {
    var zx = eye[0] - centre[0], zy = eye[1] - centre[1], zz = eye[2] - centre[2];
    var zl = Math.sqrt(zx * zx + zy * zy + zz * zz) || 1;
    zx /= zl; zy /= zl; zz /= zl;
    var xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
    var xl = Math.sqrt(xx * xx + xy * xy + xz * xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    out = out || mat4();
    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
    return out;
  }

  /** C = A × B. Aliasing-safe: the second operand's column is copied before the
   *  result overwrites it, so `multiply(m, x, m)` is legal — the obvious form of
   *  that call silently corrupted the matrix and flattened every normal. */
  function multiply(out, a, b) {
    out = out || mat4();
    var b0, b1, b2, b3;
    for (var c = 0; c < 4; c++) {
      b0 = b[c * 4]; b1 = b[c * 4 + 1]; b2 = b[c * 4 + 2]; b3 = b[c * 4 + 3];
      for (var r = 0; r < 4; r++) {
        out[c * 4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3;
      }
    }
    return out;
  }

  function rotY(out, a) {
    var c = Math.cos(a), s = Math.sin(a);
    out = out || mat4();
    out[0] = c; out[1] = 0; out[2] = -s; out[3] = 0;
    out[4] = 0; out[5] = 1; out[6] = 0; out[7] = 0;
    out[8] = s; out[9] = 0; out[10] = c; out[11] = 0;
    out[12] = 0; out[13] = 0; out[14] = 0; out[15] = 1;
    return out;
  }

  function rotX(out, a) {
    var c = Math.cos(a), s = Math.sin(a);
    out = out || mat4();
    out[0] = 1; out[1] = 0; out[2] = 0; out[3] = 0;
    out[4] = 0; out[5] = c; out[6] = s; out[7] = 0;
    out[8] = 0; out[9] = -s; out[10] = c; out[11] = 0;
    out[12] = 0; out[13] = 0; out[14] = 0; out[15] = 1;
    return out;
  }

  function scaleS(out, s) {
    out = out || mat4();
    out[0] = s; out[1] = 0; out[2] = 0; out[3] = 0;
    out[4] = 0; out[5] = s; out[6] = 0; out[7] = 0;
    out[8] = 0; out[9] = 0; out[10] = s; out[11] = 0;
    out[12] = 0; out[13] = 0; out[14] = 0; out[15] = 1;
    return out;
  }

  /* ---------------- gl helpers ---------------- */

  function context(canvas, options) {
    var opts = options || {};
    var attrs = {
      alpha: true,
      antialias: opts.antialias !== false,
      depth: opts.depth !== false,
      stencil: false,
      premultipliedAlpha: true,
      /* Keep the buffer after compositing. A scene that draws one frame and
         stops — reduced motion, a paused moment, a card scrolled out and back —
         otherwise shows an empty canvas, because the compositor may clear it
         before the next paint. The cost is one extra copy per frame; a blank
         3D scene is not worth saving it. */
      preserveDrawingBuffer: true,
      powerPreference: "default"
    };
    var gl = null;
    try { gl = canvas.getContext("webgl2", attrs); } catch (e) { gl = null; }
    if (!gl) {
      try {
        gl = canvas.getContext("webgl", attrs) || canvas.getContext("experimental-webgl", attrs);
      } catch (e2) { gl = null; }
    }
    return gl;
  }

  function shader(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error("TraceLoopGLCore: shader compile failed — " + log);
    }
    return s;
  }

  /** Link a program from source strings; throws with the driver's own log, so a
   *  broken shader fails where it is written rather than as a blank canvas. */
  function program(gl, vertSrc, fragSrc) {
    var p = gl.createProgram();
    var vs = shader(gl, gl.VERTEX_SHADER, vertSrc);
    var fs = shader(gl, gl.FRAGMENT_SHADER, fragSrc);
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      var log = gl.getProgramInfoLog(p);
      gl.deleteProgram(p);
      throw new Error("TraceLoopGLCore: program link failed — " + log);
    }
    return p;
  }

  /** Upload an interleaved vertex buffer and a (possibly null) index buffer.
   *  `layout` is [{name, size}, …] in stride order — attributes are located by
   *  name, so a shader can drop one without the buffer being renumbered. */
  function geometry(gl, prog, data, layout, indices, strideOverride) {
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    /* Layout entries may carry an explicit byte-sourced `offset` (in floats)
       for a packed multi-attribute vertex — CubeField packs position, normal,
       centre and phase into one 10-float vertex. Without offsets the layout
       stays tightly packed, exactly as before. */
    var hasOffset = false, i;
    for (i = 0; i < layout.length; i++) {
      if (layout[i].offset != null) { hasOffset = true; break; }
    }
    var stride = 0;
    for (i = 0; i < layout.length; i++) stride += layout[i].size;
    /* Attribute state is GLOBAL per context, not per draw: the pointers set
       here stay until the next geometry() call overwrites them. A style with
       two geometries (a solid and its wireframe, rings and a core) must call
       bind() before EACH draw or the later geometry's buffer silently serves
       the earlier one — out-of-range indices, draws skipped, shapes missing. */
    var pointers = [];
    var offsetBytes = 0;
    for (i = 0; i < layout.length; i++) {
      var loc = gl.getAttribLocation(prog, layout[i].name);
      if (loc >= 0) {
        pointers.push({ loc: loc, size: layout[i].size,
          offset: hasOffset ? layout[i].offset * 4 : offsetBytes });
      }
      if (!hasOffset) offsetBytes += layout[i].size * 4;
    }
    function bind() {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      for (var p = 0; p < pointers.length; p++) {
        gl.enableVertexAttribArray(pointers[p].loc);
        gl.vertexAttribPointer(pointers[p].loc, pointers[p].size, gl.FLOAT,
          false, stride * 4, pointers[p].offset);
      }
    }
    bind();
    var ibo = null, count = data.length / stride;
    if (indices) {
      ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
      count = indices.length;
    }
    return {
      buffer: buf,
      indexBuffer: ibo,
      count: count,
      indexed: !!indices,
      bind: bind,
      dispose: function () {
        gl.deleteBuffer(buf);
        if (ibo) gl.deleteBuffer(ibo);
      }
    };
  }

  /** Uniform locations, cached by name. A name the compiler removed resolves to
   *  null, which the setters quietly accept — that is how a shader variant can
   *  drop a parameter without every call site changing. */
  function uniforms(gl, prog, names) {
    var map = {};
    for (var i = 0; i < names.length; i++) map[names[i]] = gl.getUniformLocation(prog, names[i]);
    return {
      set: function (name, value, type) {
        var loc = map[name];
        if (!loc) return;
        if (type === "4fv") gl.uniformMatrix4fv(loc, false, value);
        else if (type === "3fm") gl.uniformMatrix3fv(loc, false, value);
        else if (type === "3fv" || type === "3f") gl.uniform3fv(loc, value);
        else if (type === "2fv") gl.uniform2fv(loc, value);
        else gl.uniform1f(loc, value);
      },
      loc: function (name) { return map[name]; }
    };
  }

  global.TraceLoopGLCore = {
    mat4: mat4,
    perspective: perspective,
    lookAt: lookAt,
    multiply: multiply,
    rotX: rotX,
    rotY: rotY,
    scale: scaleS,
    context: context,
    program: program,
    geometry: geometry,
    uniforms: uniforms,
    /** Upper-left 3x3 of a mat4 — the normal matrix for pure rotations. */
    normalMatrix: function (m) {
      return new Float32Array([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
    },
    palette: P
  };
})(typeof window !== "undefined" ? window : this);
