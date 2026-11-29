/*!
 * gl-geometry — the shapes TraceLoop's WebGL styles draw, generated rather than
 * loaded. No model files, no binary assets: a style asks for an icosahedron and
 * gets interleaved position+normal vertices with triangle indices, in the layout
 * gl-core's `geometry()` expects.
 *
 * Every generator is deterministic and takes a detail/segment count, so a scene
 * looks the same on every mount and a screenshot means something. Index counts
 * stay under 65 536 so a style can use UNSIGNED_SHORT and not think about it.
 */
(function (global) {
  "use strict";

  function build(pos, nrm, idx) {
    var n = pos.length / 3;
    var data = new Float32Array(n * 6);
    for (var i = 0; i < n; i++) {
      data[i * 6] = pos[i * 3];
      data[i * 6 + 1] = pos[i * 3 + 1];
      data[i * 6 + 2] = pos[i * 3 + 2];
      data[i * 6 + 3] = nrm[i * 3];
      data[i * 6 + 4] = nrm[i * 3 + 1];
      data[i * 6 + 5] = nrm[i * 3 + 2];
    }
    return { data: data, indices: new Uint16Array(idx), layout: ["position", "normal"] };
  }

  /** A sphere of radius 1 with smooth normals. `seg` is the longitudinal count;
   *  the latitude count is half of it, which is the ratio that keeps quads
   *  roughly square. */
  function sphere(seg) {
    seg = Math.max(6, Math.min(96, seg || 32));
    var rings = Math.max(4, Math.round(seg / 2));
    var pos = [], nrm = [], idx = [];
    for (var y = 0; y <= rings; y++) {
      var v = y / rings, phi = v * Math.PI;
      var sy = Math.cos(phi), sr = Math.sin(phi);
      for (var x = 0; x <= seg; x++) {
        var u = x / seg, th = u * Math.PI * 2;
        var px = sr * Math.cos(th), py = sy, pz = sr * Math.sin(th);
        pos.push(px, py, pz);
        nrm.push(px, py, pz);
      }
    }
    for (var r = 0; r < rings; r++) {
      for (var c = 0; c < seg; c++) {
        var a = r * (seg + 1) + c, b = a + seg + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    return build(pos, nrm, idx);
  }

  /** Box with per-face normals (a shared-vertex box would shade like a blob). */
  function box() {
    var faces = [
      [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
      [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
      [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
      [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
      [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
      [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]
    ];
    var pos = [], nrm = [], idx = [], v = 0;
    for (var f = 0; f < 6; f++) {
      var n = faces[f][0], u = faces[f][1], w = faces[f][2];
      for (var i = 0; i < 4; i++) {
        var su = (i === 1 || i === 2) ? 1 : -1;
        var sw = (i >= 2) ? 1 : -1;
        pos.push(n[0] + u[0] * su + w[0] * sw,
                 n[1] + u[1] * su + w[1] * sw,
                 n[2] + u[2] * su + w[2] * sw);
        nrm.push(n[0], n[1], n[2]);
      }
      idx.push(v, v + 1, v + 2, v, v + 2, v + 3);
      v += 4;
    }
    return build(pos, nrm, idx);
  }

  /** An icosahedron, optionally subdivided `detail` times and projected onto the
   *  sphere — the geodesic look a wireframe scene wants. Normals come from the
   *  direction, so a subdivided one shades exactly like a sphere. */
  function icosahedron(detail) {
    var t = (1 + Math.sqrt(5)) / 2;
    var v = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
    ];
    var f = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];
    function norm(p) {
      var l = Math.sqrt(p[0] * p[0] + p[1] * p[1] + p[2] * p[2]) || 1;
      return [p[0] / l, p[1] / l, p[2] / l];
    }
    for (var d = 0; d < Math.max(0, Math.min(3, detail || 0)); d++) {
      var mid = {}, nv = v.slice(0), nf = [];
      function midOf(a, b) {
        var k = a < b ? a + ":" + b : b + ":" + a;
        if (mid[k] != null) return mid[k];
        var p = norm([(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2]);
        nv.push(p);
        mid[k] = nv.length - 1;
        return mid[k];
      }
      for (var i = 0; i < f.length; i++) {
        var a = f[i][0], b = f[i][1], c = f[i][2];
        var ab = midOf(a, b), bc = midOf(b, c), ca = midOf(c, a);
        nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
      }
      v = nv; f = nf;
    }
    var pos = [], nrm = [], idx = [];
    for (var p = 0; p < v.length; p++) {
      var np = norm(v[p]);
      pos.push(np[0], np[1], np[2]);
      nrm.push(np[0], np[1], np[2]);
    }
    for (var q = 0; q < f.length; q++) idx.push.apply(idx, f[q]);
    return build(pos, nrm, idx);
  }

  /** Torus in the xy plane: R the ring radius, r the tube, (segU × segV) quads. */
  function torus(segU, segV, R, r) {
    segU = Math.max(8, Math.min(160, segU || 64));
    segV = Math.max(6, Math.min(64, segV || 20));
    R = R != null ? R : 0.72;
    r = r != null ? r : 0.3;
    var pos = [], nrm = [], idx = [];
    for (var i = 0; i <= segU; i++) {
      var u = (i / segU) * Math.PI * 2;
      var cu = Math.cos(u), su = Math.sin(u);
      for (var j = 0; j <= segV; j++) {
        var vv = (j / segV) * Math.PI * 2;
        var cv = Math.cos(vv), sv = Math.sin(vv);
        var nx = cv * cu, ny = cv * su, nz = sv;
        pos.push((R + r * cv) * cu, (R + r * cv) * su, r * sv);
        nrm.push(nx, ny, nz);
      }
    }
    for (var a = 0; a < segU; a++) {
      for (var b = 0; b < segV; b++) {
        var p0 = a * (segV + 1) + b, p1 = p0 + segV + 1;
        idx.push(p0, p1, p0 + 1, p1, p1 + 1, p0 + 1);
      }
    }
    return build(pos, nrm, idx);
  }

  /**
   * Surface of revolution from a 2-D profile [[radius, y], …] — the shape a
   * product showcase needs (bottle, vase, can, lamp body) without shipping a
   * model file. Normals are derived from the profile's tangent, so the silhouette
   * shades correctly where the curve turns.
   */
  function lathe(profile, seg) {
    profile = profile && profile.length > 1 ? profile : [[0.0, -1], [0.55, -0.85], [0.62, -0.2], [0.42, 0.5], [0.2, 0.9], [0.18, 1]];
    seg = Math.max(8, Math.min(96, seg || 40));
    var pos = [], nrm = [], idx = [];
    var i, j;
    for (i = 0; i < profile.length; i++) {
      var p = profile[i];
      var prev = profile[Math.max(0, i - 1)], next = profile[Math.min(profile.length - 1, i + 1)];
      var dr = next[0] - prev[0], dy = next[1] - prev[1];
      var len = Math.sqrt(dr * dr + dy * dy) || 1;
      // The outward normal of a profile tangent (dr, dy) is (dy, -dr).
      var nr = dy / len, ny = -dr / len;
      for (j = 0; j <= seg; j++) {
        var a = (j / seg) * Math.PI * 2;
        var ca = Math.cos(a), sa = Math.sin(a);
        pos.push(p[0] * ca, p[1], p[0] * sa);
        nrm.push(nr * ca, ny, nr * sa);
      }
    }
    for (i = 0; i < profile.length - 1; i++) {
      for (j = 0; j < seg; j++) {
        var q0 = i * (seg + 1) + j, q1 = q0 + seg + 1;
        idx.push(q0, q1, q0 + 1, q1, q1 + 1, q0 + 1);
      }
    }
    return build(pos, nrm, idx);
  }

  /** A flat grid in the xz plane, used as a floor: normals point up, and `seg`
   *  is the number of cells per side. */
  function plane(seg) {
    seg = Math.max(1, Math.min(64, seg || 1));
    var pos = [], nrm = [], idx = [];
    for (var y = 0; y <= seg; y++) {
      for (var x = 0; x <= seg; x++) {
        pos.push(x / seg * 2 - 1, 0, y / seg * 2 - 1);
        nrm.push(0, 1, 0);
      }
    }
    for (var r = 0; r < seg; r++) {
      for (var c = 0; c < seg; c++) {
        var a = r * (seg + 1) + c, b = a + seg + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    return build(pos, nrm, idx);
  }

  /** Point-cloud positions for the particle styles: `shape` names a distribution
   *  and the result is a flat Float32Array of xyz, radius ~1. */
  function cloud(shape, count, seed) {
    count = Math.max(16, Math.min(40000, count || 1200));
    var out = new Float32Array(count * 3);
    var s = seed || 0x9e3779b9;
    function rnd() {
      s |= 0; s = (s + 0x6d2b79f5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    for (var i = 0; i < count; i++) {
      var x, y, z;
      if (shape === "cube") {
        x = rnd() * 2 - 1; y = rnd() * 2 - 1; z = rnd() * 2 - 1;
      } else if (shape === "disc") {
        var a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
        x = Math.cos(a) * r; y = (rnd() - 0.5) * 0.06; z = Math.sin(a) * r;
      } else if (shape === "wave") {
        x = (rnd() - 0.5) * 2; z = (rnd() - 0.5) * 2;
        y = Math.sin(x * 3.4) * Math.cos(z * 3.1) * 0.22;
      } else if (shape === "helix") {
        var t2 = rnd(), an = t2 * Math.PI * 8;
        x = Math.cos(an) * (0.55 + rnd() * 0.1);
        z = Math.sin(an) * (0.55 + rnd() * 0.1);
        y = (t2 - 0.5) * 1.8;
      } else if (shape === "shell") {
        var zz = rnd() * 2 - 1, th = rnd() * Math.PI * 2, rr = Math.sqrt(Math.max(0, 1 - zz * zz));
        x = Math.cos(th) * rr; y = zz; z = Math.sin(th) * rr;
      } else {
        // ball: uniform in volume, so a projection is dense in the middle
        var zb = rnd() * 2 - 1, tb = rnd() * Math.PI * 2, rb = Math.sqrt(Math.max(0, 1 - zb * zb));
        var rad = Math.cbrt(rnd());
        x = Math.cos(tb) * rb * rad; y = zb * rad; z = Math.sin(tb) * rb * rad;
      }
      out[i * 3] = x; out[i * 3 + 1] = y; out[i * 3 + 2] = z;
    }
    return out;
  }

  /** Unique edges from a triangle index list, for a wireframe draw — sharing
   *  the same vertices keeps the wire on the surface instead of doubling it. */
  function edges(indices) {
    var seen = {}, out = [];
    for (var i = 0; i < indices.length; i += 3) {
      var tri = [indices[i], indices[i + 1], indices[i + 2]];
      for (var e = 0; e < 3; e++) {
        var a = tri[e], b = tri[(e + 1) % 3];
        var k = a < b ? a + ":" + b : b + ":" + a;
        if (seen[k]) continue;
        seen[k] = 1;
        out.push(a, b);
      }
    }
    return new Uint16Array(out);
  }

  global.TraceLoopGLGeometry = {
    edges: edges,
    sphere: sphere,
    box: box,
    icosahedron: icosahedron,
    torus: torus,
    lathe: lathe,
    plane: plane,
    cloud: cloud
  };
})(typeof window !== "undefined" ? window : this);
