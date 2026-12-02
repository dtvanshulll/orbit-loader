/*!
 * DepthStackLoader — floating panels in real perspective: stacked sheets
 * translated apart on the z axis, drifting slowly, parting further when the
 * pointer moves. Pure CSS 3D transforms — no canvas, no WebGL — so it is the
 * cheap way to give a surface depth, and it doubles as a background layer
 * behind content.
 *
 * Why CSS rather than GL: the effect IS the transform. Perspective plus
 * translateZ plus a pointer-driven rotation is a few lines of style the
 * browser composites for free; a GL framebuffer would spend a context to
 * draw rectangles.
 *
 *   var s = DepthStackLoader.create(el, { layers: 5, spread: 60 });
 *   s.pause();  s.resume();
 *
 * Accessibility: the layers are aria-hidden decoration inside a container
 * that takes no meaning. Reduced motion is read once at creation — the
 * stack is shown parted at rest and never drifts; pointer parallax still
 * works, because that is the user asking for movement.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   layers   (default 5)   panel count, 2–8
   *   spread   (default 46)  z distance between panels, px
   *   drift    (default 1)   idle drift speed, 0–3
   *   pointer  (default 1)   pointer parallax strength, 0–2
   *   tone     (default null) panel fill tone, 0–1 grey (default near-page)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("DepthStackLoader.create: container not found");

    var doc = global.document;
    var count = Math.max(2, Math.min(8, options.layers || 5));
    var spread = Math.max(12, Math.min(140, options.spread || 46));
    var drift = options.drift != null ? Math.max(0, Math.min(3, options.drift)) : 1;
    var pointerAmt = options.pointer != null ? Math.max(0, Math.min(2, options.pointer)) : 1;
    var tone = options.tone != null ? Math.max(0, Math.min(1, options.tone)) : 0.08;

    el.classList.add("orbit-loader-depthstack");
    /* idempotent create: a re-render without destroy must not stack a
       second scene beside the first */
    if (el.dataset.tlds3Built) { el.innerHTML = ""; }
    el.dataset.tlds3Built = "1";

    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var scene = doc.createElement("div");
    scene.className = "tlds3-scene";
    scene.setAttribute("aria-hidden", "true");
    el.appendChild(scene);

    var panels = [];
    for (var i = 0; i < count; i++) {
      var p = doc.createElement("div");
      p.className = "tlds3-panel";
      var t = i / (count - 1 || 1);
      // the paper tone at a low, depth-ramped alpha: the nearest panel reads
      // strongest, the far ones sink toward the page — tone scales the whole
      // stack's presence
      var alpha = (0.05 + t * 0.20) * (0.5 + tone * 2.2);
      p.style.background = "rgba(250,249,245," + alpha.toFixed(3) + ")";
      scene.appendChild(p);
      panels.push(p);
    }

    var raf = 0, running = false, t0 = 0;
    var rotX = 0, rotY = 0, targetX = 0, targetY = 0;

    function layout() {
      var mid = (count - 1) / 2;
      for (var i = 0; i < count; i++) {
        var z = (i - mid) * spread;
        var wob = drift && !reduced
          ? Math.sin(t0 * 0.00042 * drift + i * 0.9) * spread * 0.14 : 0;
        panels[i].style.transform =
          "translateZ(" + (z + wob).toFixed(1) + "px)";
      }
      scene.style.transform =
        "rotateX(" + rotX.toFixed(2) + "deg) rotateY(" + rotY.toFixed(2) + "deg)";
    }

    /* One rAF for the idle drift; the pointer only retargets the rotation,
       which the same loop eases toward. A paused stack still answers the
       pointer through a single draw — see onPointer. */
    function frame(now) {
      if (!running) return;
      t0 = now;
      rotX += (targetX - rotX) * 0.06;
      rotY += (targetY - rotY) * 0.06;
      layout();
      raf = global.requestAnimationFrame(frame);
    }
    function start() {
      if (running || reduced) { layout(); return; }
      running = true;
      raf = global.requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (raf) global.cancelAnimationFrame(raf);
      raf = 0;
    }

    function onPointer(e) {
      if (!pointerAmt) return;
      var r = el.getBoundingClientRect();
      var nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      var ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      targetY = nx * 10 * pointerAmt;
      targetX = -ny * 7 * pointerAmt;
      if (!running) layout(); // a paused stack still answers, one draw
    }
    function onLeave() { targetX = 0; targetY = 0; }
    el.addEventListener("pointermove", onPointer);
    el.addEventListener("pointerleave", onLeave);

    layout();
    if (!reduced) start();

    // Stop animating when scrolled offscreen, like dither/particlefield/
    // gl-shell all do — depthstack was the one scene style whose rAF
    // ran forever once out of view.
    var io = null;
    if (typeof global.IntersectionObserver === "function") {
      io = new global.IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { if (!running && !reduced) start(); }
        else if (running) stop();
      }, { threshold: 0 });
      io.observe(el);
    }

    return {
      el: el,
      reduced: reduced,
      setSpread: function (v) {
        spread = Math.max(12, Math.min(140, Number(v) || 46));
        if (!running) layout();
      },
      setPointer: function (v) { pointerAmt = Math.max(0, Math.min(2, Number(v) || 0)); },
      pause: function () { stop(); },
      resume: function () { start(); },
      isRunning: function () { return running; },
      // one eased iteration, exactly what a live frame does — the
      // deterministic path tests use where rAF is starved
      step: function (ms) {
        t0 += ms;
        rotX += (targetX - rotX) * 0.06;
        rotY += (targetY - rotY) * 0.06;
        layout();
      },
      destroy: function () {
        stop();
        if (io) { io.disconnect(); io = null; }
        el.removeEventListener("pointermove", onPointer);
        el.removeEventListener("pointerleave", onLeave);
        if (scene.parentNode) scene.parentNode.removeChild(scene);
        delete el.dataset.tlds3Built;
        el.classList.remove("orbit-loader-depthstack");
      }
    };
  }

  var api = { create: create };
  api.wrap = create;
  global.DepthStackLoader = api;
})(typeof window !== "undefined" ? window : this);
