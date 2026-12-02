/*!
 * pg-bg — the playground's 3D backdrop.
 *
 * A tunnel of wireframe cubes, fixed behind the whole page, that dollies
 * forward as the page scrolls and keeps moving (bob, drift, slow spin, a
 * roaming accent pulse) even when nothing is scrolling. Started life as a
 * CodePen prototype (Three.js + GSAP + Lenis, with a door-cube entrance);
 * ported here with the entrance removed and GSAP/Lenis dropped entirely —
 * the dolly and idle motion don't need a tween engine, and driving them
 * off native scroll means this never fights the playground's own
 * scrollspy or anchor-nav behavior. See CLAUDE.md's scoped dependency
 * exception for why Three.js specifically is allowed here and nowhere
 * else in the project.
 *
 * WebGL or Three.js absent: the host is removed and the page keeps its
 * flat background — a dead rectangle behind everything would be worse
 * than nothing. Reduced motion: the lattice renders at rest, fully
 * assembled, with no spin/bob/drift/dolly.
 *
 * Two deliberate deferrals carried over from the previous version. It boots
 * as soon as the script evaluates — it sits directly before pg-main.js, whose
 * synchronous 349-card build hogs the main thread for seconds; waiting for
 * idle meant the backdrop appeared only AFTER that build, seconds of flat
 * background on every visit (a user-reported defect). Booting here puts the
 * lattice in the first paint. It still skips entirely under automation
 * (navigator.webdriver, or a HeadlessChrome user agent): a full-viewport GL
 * surface behind every rendered card is the difference between a
 * deterministic headless gate and a GPU-process coin flip, and the decoration
 * is exactly what the gates don't need.
 */
(function (global) {
  "use strict";

  var doc = global.document;

  function boot() {
    if (!global.THREE || !doc.body) return;
    var nav = global.navigator || {};
    if (nav.webdriver || /HeadlessChrome/.test(nav.userAgent || "")) return;

    var reduced = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var host = doc.createElement("div");
    host.id = "pg-bg";
    host.setAttribute("aria-hidden", "true");
    host.style.cssText = "position:fixed;inset:0;z-index:-1;pointer-events:none;border:0;";
    doc.body.insertBefore(host, doc.body.firstChild);

    try {
      var canvas = doc.createElement("canvas");
      canvas.style.cssText = "display:block;width:100%;height:100%;";
      host.appendChild(canvas);

      /* A much lighter touch than the old flat CubeFieldLoader's veil: this
         lattice already thins out with depth via fog and per-cube opacity,
         so it doesn't need an opaque core to keep text readable — just a
         faint hush behind the hero so the cubes never fight the headline. */
      var veil = doc.createElement("div");
      veil.setAttribute("aria-hidden", "true");
      veil.style.cssText =
        "position:absolute;inset:0;pointer-events:none;" +
        "background:radial-gradient(60% 50% at 50% 38%, rgba(20,20,19,0.5)," +
        " rgba(20,20,19,0.28) 42%, rgba(20,20,19,0) 72%);";
      host.appendChild(veil);

      var THREE = global.THREE;
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 1.5));

      var scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x141413, 0.052);

      /* Wider FOV than the CodePen prototype (which only had to fill a
         single centered hero) so the lattice reaches both edges of a
         full-width desktop viewport instead of thinning out toward them. */
      var camera = new THREE.PerspectiveCamera(58, global.innerWidth / global.innerHeight, 0.1, 100);
      var camBase = { x: 0, y: 0.6 };
      camera.position.set(camBase.x, camBase.y, 9);

      function resize() {
        var w = global.innerWidth, h = global.innerHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      global.addEventListener("resize", resize);
      resize();

      var PAPER = new THREE.Color(0xe8e6dc);
      var FILL_DIM = new THREE.Color(0x1c1b19);

      var GRID = { x: 12, y: 8, z: 7 };
      var SPACING = 1.6;
      var TUNNEL_DEPTH = GRID.z * SPACING; /* how far a cube travels when recycled */
      var cubes = [];
      var group = new THREE.Group();
      scene.add(group);

      var boxGeo = new THREE.BoxGeometry(0.62, 0.62, 0.62);
      var edgesGeo = new THREE.EdgesGeometry(boxGeo);
      var QUIET_RADIUS = 2.1;

      for (var ix = 0; ix < GRID.x; ix++) {
        for (var iy = 0; iy < GRID.y; iy++) {
          for (var iz = 0; iz < GRID.z; iz++) {
            var x = (ix - (GRID.x - 1) / 2) * SPACING + (Math.random() - 0.5) * 0.4;
            var y = (iy - (GRID.y - 1) / 2) * SPACING + (Math.random() - 0.5) * 0.4;
            var z = (iz - (GRID.z - 1) / 2) * SPACING - 4;

            var toCenter = Math.sqrt(x * x + Math.pow(y - 0.3, 2));
            if (toCenter < QUIET_RADIUS && Math.random() < 0.82) continue;

            var lineMat = new THREE.LineBasicMaterial({ color: PAPER, transparent: true, opacity: 0.2 });
            var edges = new THREE.LineSegments(edgesGeo, lineMat);

            var fillMat = new THREE.MeshBasicMaterial({ color: FILL_DIM, transparent: true, opacity: 0 });
            var fill = new THREE.Mesh(boxGeo, fillMat);
            fill.scale.setScalar(0.94);

            var holder = new THREE.Group();
            holder.add(fill);
            holder.add(edges);
            holder.position.set(x, y, z);
            holder.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
            group.add(holder);

            var accentBias = (x > 1.5 && y < -0.5) ? 0.22 : 0;

            cubes.push({
              holder: holder, lineMat: lineMat, fillMat: fillMat,
              baseX: x, baseY: y,
              spinX: (Math.random() - 0.5) * 0.5, spinY: (Math.random() - 0.5) * 0.7,
              bobAmp: 0.22 + Math.random() * 0.3, bobSpeed: 0.28 + Math.random() * 0.3,
              driftAmp: 0.12 + Math.random() * 0.14, driftSpeed: 0.18 + Math.random() * 0.22,
              phase: Math.random() * Math.PI * 2, accentBias: accentBias
            });
          }
        }
      }

      var accentCube = cubes[Math.floor(cubes.length * 0.5)];

      var pointer = { x: 0, y: 0 };
      if (!reduced) {
        global.addEventListener("pointermove", function (e) {
          pointer.x = (e.clientX / global.innerWidth - 0.5) * 2;
          pointer.y = (e.clientY / global.innerHeight - 0.5) * 2;
        });
      }

      /* Native scroll, not a smooth-scroll library: a plain ratio of how
         far down the document we are. Nothing here needs to fight or
         replace the browser's own scrolling. */
      var scrollRatio = 0;
      function readScroll() {
        var max = doc.documentElement.scrollHeight - global.innerHeight;
        scrollRatio = max > 0 ? Math.min(1, Math.max(0, global.scrollY / max)) : 0;
      }
      global.addEventListener("scroll", readScroll, { passive: true });
      readScroll();

      var clock = new THREE.Clock();

      function tick() {
        global.requestAnimationFrame(tick);
        var t = clock.getElapsedTime();

        var travel = scrollRatio * 22;
        camera.position.z = 9 - travel;
        camera.position.x += ((camBase.x + pointer.x * 0.45) - camera.position.x) * 0.04;
        camera.position.y += ((camBase.y - pointer.y * 0.28) - camera.position.y) * 0.04;

        if (!reduced) {
          group.rotation.y = Math.sin(t * 0.06) * 0.045;
          group.rotation.x = Math.sin(t * 0.045 + 1.4) * 0.02;
        }

        var camZ = camera.position.z;

        for (var i = 0; i < cubes.length; i++) {
          var c = cubes[i];
          if (!reduced) {
            c.holder.rotation.x += 0.016 * c.spinX;
            c.holder.rotation.y += 0.016 * c.spinY;
            c.holder.position.y = c.baseY + Math.sin(t * c.bobSpeed + c.phase) * c.bobAmp;
            c.holder.position.x = c.baseX + Math.cos(t * c.driftSpeed + c.phase) * c.driftAmp;
          }

          /* Recycle both directions so the tunnel is the same lattice
             whichever way the page scrolls. Forward: once a cube is
             safely behind the camera (not merely close to it), push it
             out to the far end — the relocation happens off-screen, so
             there's never a visible pop. Backward: scrolling back up
             used to leave the cubes exactly where the forward pass had
             shoved them, so the lattice never matched what you'd
             scrolled past on the way down — pulling an over-far cube
             back by the same tunnel length fixes that. */
          var signedDist = c.holder.position.z - camZ;
          if (signedDist > 1.5) {
            c.holder.position.z -= TUNNEL_DEPTH;
            signedDist -= TUNNEL_DEPTH;
          } else if (signedDist < 1.5 - TUNNEL_DEPTH) {
            c.holder.position.z += TUNNEL_DEPTH;
            signedDist += TUNNEL_DEPTH;
          }

          var dist = Math.abs(signedDist);
          var near = Math.max(0, 1 - dist / 3.2);
          var shimmer = reduced ? 0 : Math.sin(t * 0.7 + c.phase) * 0.05;
          c.lineMat.opacity = 0.14 + c.accentBias + near * 0.55 + shimmer;
          c.fillMat.opacity = near * 0.14;
        }

        if (accentCube) {
          var pulse = 0.5 + Math.sin(t * 1.6) * 0.5;
          accentCube.lineMat.opacity = Math.max(accentCube.lineMat.opacity, 0.5 + pulse * 0.5);
        }

        renderer.render(scene, camera);
      }

      tick();

      global.PG = global.PG || {};
      global.PG.__bg = { destroy: function () { if (host.parentNode) host.parentNode.removeChild(host); } };
    } catch (e) {
      if (host.parentNode) host.parentNode.removeChild(host);
      global.PG = global.PG || {};
      global.PG.__bgError = String(e && e.message || e);
    }
  }

  /* Boot now if the body exists (this script sits at the end of <body>),
     else on DOMContentLoaded — never later. The idle deferral this replaces
     put first paint of the lattice behind the catalog build. */
  if (doc.body) boot();
  else if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof window !== "undefined" ? window : this);
