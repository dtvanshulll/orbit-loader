/*!
 * pg-hero-geo — the hero scene's geometry, split from the renderer so each
 * file stays under the 400-line ceiling and the maths can be read alone.
 *
 * Everything here is derivation, not tables: the icosahedron comes from the
 * golden ratio, its edges from "pairs at the shortest vertex distance", its
 * faces from "every triangle the edges close". No face table to maintain, and
 * the counts assert themselves (12 vertices, 30 edges, 20 faces — Euler).
 *
 * Exposed as `PG.heroGeo` for pg-hero-3d.js. Pure data, no DOM.
 */
(function (global) {
  "use strict";

  var PG = global.PG = global.PG || {};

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

  // Faces: every triangle the edges close. Shaded and painter-sorted these
  // give the solid actual volume — a wireframe alone reads as a drawing, not
  // an object (audit follow-up: "home page doesn't feel 3D enough").
  var FACES = (function () {
    var seen = {}, out = [], i, j, k;
    for (i = 0; i < EDGES.length; i++) {
      for (j = i + 1; j < EDGES.length; j++) {
        var e1 = EDGES[i], e2 = EDGES[j], shared = -1;
        if (e1[0] === e2[0] || e1[0] === e2[1]) shared = e1[0];
        if (e1[1] === e2[0] || e1[1] === e2[1]) shared = (shared >= 0 ? -2 : e1[1]);
        if (shared < 0) continue; // disjoint pair, or the same edge twice
        var u = e1[0] === shared ? e1[1] : e1[0];
        var v = e2[0] === shared ? e2[1] : e2[0];
        var closes = false;
        for (k = 0; k < EDGES.length; k++) {
          if ((EDGES[k][0] === u && EDGES[k][1] === v) ||
              (EDGES[k][0] === v && EDGES[k][1] === u)) { closes = true; break; }
        }
        if (!closes) continue;
        var key = [shared, u, v].sort().join(",");
        if (seen[key]) continue;
        seen[key] = 1;
        out.push([shared, u, v]);
      }
    }
    return out; // 20 triangles
  })();

  // Four sweeping paths around the solid — the hero now demos what the
  // library sells: a path, traced. Each is a closed 3D curve (radius
  // modulated by a wobble, lifted by a vertical bob, tilted, then precessed
  // about Y at render time), sampled into a polyline the renderer strokes and
  // crawls. Two carry a satellite riding just ahead of the crawler.
  var PATHS = [
    { r: 1.35, tilt: 0.50, wobble: 0.16, wobPhase: 0.0, bob: 0.22, bobPhase: 0.0,
      speed: 0.90, phase: 0.00, prec: 0.11, sat: true, yaw0: 0.0 },
    { r: 1.60, tilt: -0.34, wobble: 0.12, wobPhase: 1.7, bob: 0.30, bobPhase: 2.1,
      speed: 0.62, phase: 0.40, prec: -0.07, sat: false, yaw0: 0.9 },
    { r: 1.90, tilt: 0.18, wobble: 0.20, wobPhase: 3.1, bob: 0.16, bobPhase: 4.0,
      speed: 0.45, phase: 0.80, prec: 0.05, sat: true, yaw0: 1.8 },
    { r: 2.20, tilt: -0.62, wobble: 0.10, wobPhase: 5.0, bob: 0.34, bobPhase: 1.2,
      speed: 1.25, phase: 0.60, prec: -0.09, sat: false, yaw0: 2.7 }
  ];
  var PATH_SAMPLES = 72;

  // A fine star field replaces the coarse cloud annulus: many small points
  // through a deep shell read as parallax space, where fewer large ones read
  // as a pattern. Same seeded PRNG — the scene must be identical every load
  // for review and screenshot comparison.
  var STARS = (function () {
    var seed = 20261202;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }
    var out = [];
    for (var c = 0; c < 280; c++) {
      var u = rnd() * 2 - 1, th = rnd() * Math.PI * 2;
      var r = 1.4 + Math.pow(rnd(), 0.8) * 1.8; // kept out of the solid's air
      var sr = Math.sqrt(1 - u * u);
      out.push([sr * Math.cos(th) * r, u * r, sr * Math.sin(th) * r]);
    }
    return out;
  })();

  // The far ghost: a second, larger icosahedron behind the solid — edges only,
  // much fainter, turning slower. It is the cheapest remaining depth cue: a
  // layer that answers the pointer late and dimly reads as *further away*.
  var GHOST = { scale: 1.9, spinRate: 0.0006, ease: 0.028, amp: 0.55, alpha: 0.10 };

  PG.heroGeo = { BASE: BASE, EDGES: EDGES, FACES: FACES, PATHS: PATHS,
    PATH_SAMPLES: PATH_SAMPLES, STARS: STARS, GHOST: GHOST };
})(typeof window !== "undefined" ? window : this);
