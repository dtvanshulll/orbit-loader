/*!
 * pg-hero-orbits — the hero's orbit rings and satellites, split from the
 * renderer by responsibility (the rings are their own drawing problem:
 * sample through the camera, split each arc around the solid's centre plane
 * so the far side passes behind and the near side in front).
 *
 * Pure canvas painting, no state: the renderer hands in its rotate/project
 * closures and the current spin, this samples and strokes. ES5 IIFE like
 * every playground module.
 */
(function (global) {
  "use strict";

  var PG = global.PG = global.PG || {};

  /* Sample every orbit into a projected polyline plus its satellite's
     projected position, split by the solid's centre plane (z < 0 = behind). */
  function sample(orbits, spin, rotate, project) {
    var paths = [], satFar = [], satNear = [];
    for (var i = 0; i < orbits.length; i++) {
      var ob = orbits[i];
      var path = [];
      for (var s = 0; s <= 48; s++) {
        var ang = (s / 48) * Math.PI * 2;
        var ox = Math.cos(ang) * ob.r, oz = Math.sin(ang) * ob.r;
        var oy = -oz * Math.sin(ob.tilt);
        var rp = rotate([ox, oy, oz * Math.cos(ob.tilt)]);
        var pp = project(rp);
        if (pp) path.push(pp);
      }
      if (path.length > 2) paths.push(path);
      var sa = spin * ob.speed * 2.2 + ob.phase;
      var sx = Math.cos(sa) * ob.r, sz = Math.sin(sa) * ob.r;
      var sp = rotate([sx, -sz * Math.sin(ob.tilt), sz * Math.cos(ob.tilt)]);
      var sp3 = project(sp);
      if (sp3) (sp[2] < 0 ? satFar : satNear).push(sp3);
    }
    return { paths: paths, satFar: satFar, satNear: satNear };
  }

  /* Stroke one side's arc segments: `behind` draws only the segments whose
     midpoint sits behind the centre plane, in front otherwise. Far arcs are
     fainter — the same depth-shading rule the edges use. */
  function drawHalf(ctx, paths, behind) {
    for (var q = 0; q < paths.length; q++) {
      var path = paths[q];
      for (var w = 1; w < path.length; w++) {
        var mid = (path[w - 1][2] + path[w][2]) / 2;
        if ((behind && mid >= 0) || (!behind && mid < 0)) continue;
        ctx.strokeStyle = "rgba(250,250,250," + (behind ? 0.07 : 0.15).toFixed(3) + ")";
        ctx.beginPath();
        ctx.moveTo(path[w - 1][0], path[w - 1][1]);
        ctx.lineTo(path[w][0], path[w][1]);
        ctx.stroke();
      }
    }
  }

  PG.heroOrbits = { sample: sample, drawHalf: drawHalf };
})(typeof window !== "undefined" ? window : this);
