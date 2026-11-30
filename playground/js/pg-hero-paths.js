/*!
 * pg-hero-paths — the hero's swept paths and their crawlers, split from the
 * renderer by responsibility (a 3D curve sampled through the camera, split
 * around the solid's centre plane so the far side passes behind and the near
 * side in front, each traced by a travelling dash — the library's own
 * signature move, now in depth).
 *
 * Replaces the flat orbit rings: the library is path-driven motion, so the
 * hero's decoration is paths being traced, not dots circling. Pure canvas
 * painting, no state: the renderer hands in its rotate/project closures and
 * the current spin. ES5 IIFE like every playground module.
 */
(function (global) {
  "use strict";

  var PG = global.PG = global.PG || {};

  /* Sample every path into a projected polyline. Each point carries its
     camera-space z (BEFORE the camera distance is added) so the layer split
     and the depth shading both read real position, not projected offset.
     Precession: the path's plane turns about Y at its own slow rate, so the
     whole sweep slowly changes its inclination over time. */
  function sample(paths, samples, spin, rotate, project) {
    var out = [];
    for (var i = 0; i < paths.length; i++) {
      var ob = paths[i];
      var prec = spin * ob.prec;
      var cp = Math.cos(prec), sp = Math.sin(prec);
      var ct = Math.cos(ob.tilt), st = Math.sin(ob.tilt);
      var pts = [];
      for (var s = 0; s <= samples; s++) {
        var th = (s / samples) * Math.PI * 2;
        var r = ob.r * (1 + ob.wobble * Math.sin(2 * th + ob.wobPhase));
        var x = Math.cos(th) * r;
        var z0 = Math.sin(th) * r;
        var y = ob.bob * Math.sin(th + ob.bobPhase);
        // yaw0 aims the ellipse's long axis its own way, so the four paths do
        // not stack into horizontal bands
        var cy0 = Math.cos(ob.yaw0 || 0), sy0 = Math.sin(ob.yaw0 || 0);
        var x0 = x * cy0 - z0 * sy0;
        z0 = x * sy0 + z0 * cy0;
        x = x0;
        var y1 = y * ct - z0 * st;
        var z1 = y * st + z0 * ct;
        var x2 = x * cp - z1 * sp;
        var z2 = x * sp + z1 * cp;
        var rp = rotate([x2, y1, z2]);
        var pp = project(rp);
        if (pp) pts.push([pp[0], pp[1], pp[2], rp[2]]);
        else pts.push(null);
      }
      out.push({ cfg: ob, pts: pts });
    }
    return out;
  }

  /* Stroke one layer's path segments: `behind` draws only the segments whose
     midpoint sits behind the solid's centre plane. Camera z is positive going
     AWAY from the camera (the projection divides by z + dist), so behind is
     mid > 0. Far segments are fainter — the same depth rule the edges use. */
  function drawLines(ctx, sampled, behind) {
    for (var q = 0; q < sampled.length; q++) {
      var pts = sampled[q].pts;
      for (var w = 1; w < pts.length; w++) {
        var a = pts[w - 1], b = pts[w];
        if (!a || !b) continue;
        var mid = (a[3] + b[3]) / 2;
        if ((behind && mid <= 0) || (!behind && mid > 0)) continue;
        var near = 1 - Math.min(1, Math.abs(mid) / 2.4);
        ctx.strokeStyle = "rgba(250,250,250," +
          ((behind ? 0.09 : 0.20) + near * 0.08).toFixed(3) + ")";
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
    }
  }

  /* Draw one layer's crawlers: each path's travelling head with a short
     fading tail, plus a satellite riding ahead on the paths that carry one.
     Every element lands in the layer its own camera z says it belongs to, so
     a crawler crossing behind the solid disappears into the far pass and
     re-emerges — the occlusion that makes the depth real. */
  function drawCrawlers(ctx, sampled, spin, samples, behind) {
    var TRAIL = 18;
    for (var q = 0; q < sampled.length; q++) {
      var ob = sampled[q].cfg;
      var pts = sampled[q].pts;
      var head = Math.floor(((spin * ob.speed * 0.35 + ob.phase) % 1) * samples);
      for (var k = 0; k < TRAIL; k++) {
        var i0 = (head - k + samples * 2) % samples;
        var a = pts[i0], b = pts[i0 + 1];
        if (!a || !b) continue;
        var mid = (a[3] + b[3]) / 2;
        if ((behind && mid <= 0) || (!behind && mid > 0)) continue;
        var fade = 1 - k / TRAIL;
        var near = 1 - Math.min(1, Math.abs(mid) / 2.4);
        ctx.strokeStyle = "rgba(250,250,250," +
          ((behind ? 0.12 : 0.38) * fade * (0.45 + near * 0.55)).toFixed(3) + ")";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      ctx.lineWidth = 1;
      var hp = pts[head];
      if (hp) {
        var hNear = 1 - Math.min(1, Math.abs(hp[3]) / 2.4);
        if ((behind && hp[3] > 0) || (!behind && hp[3] <= 0)) {
          ctx.fillStyle = "rgba(250,250,250," +
            ((behind ? 0.40 : 0.95) * (0.5 + hNear * 0.5)).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(hp[0], hp[1], behind ? 1.4 : 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (ob.sat) {
        var sp2 = pts[(head + 6) % samples];
        if (sp2 && ((behind && sp2[3] > 0) || (!behind && sp2[3] <= 0))) {
          ctx.fillStyle = "rgba(250,250,250," + (behind ? 0.30 : 0.85).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(sp2[0], sp2[1], behind ? 1.5 : 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  PG.heroPaths = { sample: sample, drawLines: drawLines, drawCrawlers: drawCrawlers };
})(typeof window !== "undefined" ? window : this);
