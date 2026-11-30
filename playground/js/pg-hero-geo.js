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

  // Two inclined orbits around the solid, sampled through the same camera as
  // everything else (a ctx.ellipse is a flat sticker; a projected polyline is
  // a ring in space). One satellite each, occluded when behind the solid.
  var ORBITS = [
    { r: 1.62, tilt: 0.42, speed: 1.0, phase: 0.0 },
    { r: 2.05, tilt: -0.31, speed: 0.62, phase: 2.4 }
  ];

  var CLOUD = (function () {
    // Deterministic sample cloud: a seeded PRNG, so the scene is the same on
    // every load (a randomised hero makes review and screenshot comparison
    // meaningless). Pure data, so it lives here with the rest of the geometry.
    var seed = 20261129;
    function rnd() {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    }
    var out = [];
    for (var c = 0; c < 220; c++) {
      var u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u);
      out.push([r * Math.cos(th), u, r * Math.sin(th)]);
    }
    return out;
  })();

  // The far ghost: a second, larger icosahedron behind the solid — edges only,
  // much fainter, turning slower. It is the cheapest remaining depth cue: a
  // layer that answers the pointer late and dimly reads as *further away*.
  var GHOST = { scale: 1.35, spinRate: 0.0006, ease: 0.028, amp: 0.55, alpha: 0.10 };

  PG.heroGeo = { BASE: BASE, EDGES: EDGES, FACES: FACES, ORBITS: ORBITS, CLOUD: CLOUD, GHOST: GHOST };
})(typeof window !== "undefined" ? window : this);
