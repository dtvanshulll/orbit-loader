/*!
 * gl-shell — the lifecycle half of TraceLoop's WebGL foundation.
 *
 * A 3D scene is easy to draw and easy to get wrong: a canvas sized before its
 * host has layout, a loop that keeps running behind another section, a tab left
 * hidden burning frames, a device-pixel ratio of 3 halving the frame rate, and
 * reduced-motion users given a spinning object they did not ask for. This file
 * is the one place that handles all of it, so a style only writes geometry and
 * a draw function.
 *
 * Depends on gl-core.js (matrices, programs, buffers) and nothing else.
 */
(function (global) {
  "use strict";

  var Core = global.TraceLoopGLCore;

  /* ---------------- lifecycle ---------------- */

  /**
   * Mount a WebGL surface inside `host` and run `draw(t, dt)` until stopped.
   *
   *   var shell = TraceLoopGLCore.shell(host, { draw: draw, antialias: true });
   *   shell.step(16);   // one frame, for tests and captures
   *   shell.start();    // run at the display's rate
   *
   * Returns {canvas, gl, width(), height(), dpr(), resize(), start(), stop(),
   * pause(), resume(), step(ms), isRunning(), reduced, unsupported, destroy()}.
   *
   * Where WebGL is unavailable the host is left empty and `unsupported` is true;
   * a black rectangle that never draws would be worse than nothing.
   */
  function shell(host, options) {
    var opts = options || {};
    var doc = global.document;
    var reduced = false;
    try {
      var mq = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)");
      reduced = !!(mq && mq.matches);
    } catch (e) { reduced = false; }

    var canvas = doc.createElement("canvas");
    canvas.className = "tl-gl-canvas";
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);
    var gl = Core.context(canvas, opts);
    if (!gl) {
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      return { canvas: null, gl: null, unsupported: true, reduced: reduced, destroy: function () {} };
    }

    var w = 1, h = 1, dpr = 1;
    var raf = 0, running = false, paused = false, inView = true;
    var t = 0, last = 0;

    function resize() {
      var box = host.getBoundingClientRect();
      dpr = Math.min(opts.maxDpr || 2, global.devicePixelRatio || 1);
      w = Math.max(1, Math.round(box.width));
      h = Math.max(1, Math.round(box.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (opts.onResize) opts.onResize(w, h, dpr);
    }

    function frame(now) {
      if (!running) return;
      var dt = last ? Math.min(64, now - last) : 16;
      last = now;
      t += dt / 1000;
      opts.draw(t, dt / 1000);
      raf = global.requestAnimationFrame(frame);
    }

    function start() {
      if (reduced || running) { if (opts.draw) opts.draw(t, 0); return; }
      running = true;
      last = 0;
      raf = global.requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (raf) global.cancelAnimationFrame(raf);
      raf = 0;
    }
    function pause() { paused = true; stop(); }
    function resume() { paused = false; if (inView && !doc.hidden) start(); }
    function isRunning() { return running && !paused && !reduced; }

    /** Advance by `ms` and draw once — the deterministic path a test or a frame
     *  capture uses where requestAnimationFrame is starved. */
    function step(ms) {
      var dt = (ms || 16) / 1000;
      t += dt;
      if (opts.draw) opts.draw(t, dt);
    }

    var io = null;
    if (global.IntersectionObserver) {
      io = new global.IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView && !paused && !doc.hidden) start(); else stop();
      }, { threshold: 0.02 });
      io.observe(host);
    }

    function onVisibility() {
      if (doc.hidden) stop();
      else if (inView && !paused) start();
    }
    doc.addEventListener("visibilitychange", onVisibility);

    var ro = null;
    function onWindowResize() { resize(); if (opts.draw) opts.draw(t, 0); }
    if (global.ResizeObserver) {
      ro = new global.ResizeObserver(onWindowResize);
      ro.observe(host);
    } else {
      global.addEventListener("resize", onWindowResize);
    }

    resize();
    if (opts.draw) opts.draw(0, 0);

    function destroy() {
      stop();
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      global.removeEventListener("resize", onWindowResize);
      doc.removeEventListener("visibilitychange", onVisibility);
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      var lose = gl.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext();
    }

    return {
      canvas: canvas,
      gl: gl,
      unsupported: false,
      width: function () { return w; },
      height: function () { return h; },
      dpr: function () { return dpr; },
      reduced: reduced,
      resize: resize,
      start: start,
      stop: stop,
      pause: pause,
      resume: resume,
      step: step,
      isRunning: isRunning,
      destroy: destroy
    };
  }

  /* ---------------- pointer drag ---------------- */

  /**
   * Drag to rotate, with inertia, shared by the object styles. The style reads
   * `state.yaw` / `state.pitch` each frame and calls `update(dt)`; touch, pen and
   * mouse all arrive as pointer events, so there is one code path.
   *
   * `idle` is the slow turn an object makes when nobody is touching it — the
   * difference between a 3D object and a 3D model viewer.
   *
   *   var drag = TraceLoopGLCore.orbit(host, { idle: 0.25, pitchLimit: 1.1 });
   *   drag.update(dt);   // in draw()
   */
  function orbit(host, options) {
    var opts = options || {};
    var state = { yaw: opts.yaw || 0, pitch: opts.pitch || 0, vy: 0, vp: 0, dragging: false };
    var lastX = 0, lastY = 0, id = null;
    var sensitivity = opts.sensitivity != null ? opts.sensitivity : 0.008;
    var limit = opts.pitchLimit != null ? opts.pitchLimit : 1.1;

    function clampPitch() {
      state.pitch = Math.max(-limit, Math.min(limit, state.pitch));
    }
    function onDown(e) {
      state.dragging = true;
      id = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      state.vy = state.vp = 0;
      if (host.setPointerCapture) {
        try { host.setPointerCapture(id); } catch (err) {}
      }
      if (opts.onGrab) opts.onGrab(true);
    }
    function onMove(e) {
      if (!state.dragging) {
        if (opts.onHover) opts.onHover(e);
        return;
      }
      if (id !== null && e.pointerId !== id) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.yaw += dx * sensitivity;
      state.pitch += dy * sensitivity;
      clampPitch();
      state.vy = dx * sensitivity;
      state.vp = dy * sensitivity;
      if (opts.onDrag) opts.onDrag(state);
    }
    function onUp(e) {
      if (!state.dragging) return;
      state.dragging = false;
      id = null;
      if (opts.onGrab) opts.onGrab(false);
    }

    function update(dt) {
      if (state.dragging) return;
      if (opts.idle != null) state.yaw += opts.idle * dt;
      state.yaw += state.vy * 60 * dt;
      state.pitch += state.vp * 60 * dt;
      // Inertia decays fast enough to stop within a beat; a long glide on a
      // product shot reads as lag rather than as momentum.
      var decay = Math.pow(0.06, dt);
      state.vy *= decay;
      state.vp *= decay;
      clampPitch();
    }
    function reset() {
      state.yaw = opts.yaw || 0;
      state.pitch = opts.pitch || 0;
      state.vy = state.vp = 0;
    }

    host.addEventListener("pointerdown", onDown);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerup", onUp);
    host.addEventListener("pointercancel", onUp);
    host.addEventListener("pointerleave", onUp);

    return {
      state: state,
      update: update,
      reset: reset,
      dispose: function () {
        host.removeEventListener("pointerdown", onDown);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerup", onUp);
        host.removeEventListener("pointercancel", onUp);
        host.removeEventListener("pointerleave", onUp);
      }
    };
  }

  Core.shell = shell;
  Core.orbit = orbit;
})(typeof window !== "undefined" ? window : this);
