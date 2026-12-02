/*!
 * RangeSliderLoader — the dual-handle range: two thumbs on one track,
 * the band between them lit, each thumb draggable and clamped so min
 * never crosses max.
 *
 *   var rs = RangeSliderLoader.create(box, { min: 0, max: 100 });
 *   rs.setRange(20, 80);
 *
 * Why a standalone style when slider exists: slider is one thumb
 * picking one value. A range is two values and a constraint between
 * them — price brackets, date windows, zoom extents — and the
 * interaction is genuinely different: the thumbs push against each
 * other, the band is the selection, and "which thumb does this drag
 * move" is a real question a single-thumb slider never asks.
 *
 * The thumbs are real sliders (role=slider each, arrow keys, Home/End
 * to the bounds of that thumb's reachable range) inside a group, so
 * the pair reads as one control with two grips. Dragging follows the
 * pointer exactly — a state change, not an animation.
 *
 * Reduced motion: no demo sweep; dragging and keyboard are unchanged
 * (they are the feature).
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   min        (default 0)     the low bound
   *   max        (default 100)   the high bound
   *   start      (default null)  [lo, hi] starting values; omit for
   *                              the outer quartiles
   *   step       (default 1)     the snap granularity
   *   color      (default null)  band color; omit for currentColor
   *   label      (default 'Range') the group's accessible name
   *   sweepMs    (default 5200)  the demo loop's traverse
   *   restMs     (default 1000)  the demo loop's pause at the ends
   *   onRange    (default null)  called with (lo, hi) after a change
   *   autoStart  (default true)  run the demo sweep immediately
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("RangeSliderLoader.create: container not found");

    var doc = global.document;
    var min = options.min != null ? options.min : 0;
    var max = options.max != null ? options.max : 100;
    var step = Math.max(0.01, options.step != null ? options.step : 1);
    var color = options.color != null ? options.color : null;
    var label = options.label != null ? String(options.label) : "Range";
    var sweepMs = Math.max(500, options.sweepMs != null ? options.sweepMs : 5200);
    var restMs = Math.max(0, options.restMs != null ? options.restMs : 1000);
    var onRange = typeof options.onRange === "function" ? options.onRange : null;
    var autoStart = options.autoStart !== false;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-rangeslider");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", label);
    if (color != null) el.style.setProperty("--trs-band", color);

    var track = doc.createElement("span");
    track.className = "trs-track";
    var band = doc.createElement("span");
    band.className = "trs-band";
    var thumbLo = doc.createElement("span");
    thumbLo.className = "trs-thumb";
    thumbLo.setAttribute("role", "slider");
    thumbLo.setAttribute("aria-label", label + " minimum");
    thumbLo.tabIndex = 0;
    var thumbHi = doc.createElement("span");
    thumbHi.className = "trs-thumb";
    thumbHi.setAttribute("role", "slider");
    thumbHi.setAttribute("aria-label", label + " maximum");
    thumbHi.tabIndex = 0;
    track.appendChild(band);
    track.appendChild(thumbLo);
    track.appendChild(thumbHi);
    el.appendChild(track);

    var lo = min, hi = max;
    if (options.start && options.start.length === 2) {
      lo = clamp(options.start[0], min, max);
      hi = clamp(options.start[1], min, max);
    } else {
      lo = min + (max - min) * 0.25;
      hi = min + (max - min) * 0.75;
    }

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function snap(v) { return Math.round((v - min) / step) * step + min; }
    function pct(v) { return ((v - min) / (max - min) * 100).toFixed(2) + "%"; }

    function paint() {
      band.style.left = pct(lo);
      band.style.right = "calc(" + (100 - (hi - min) / (max - min) * 100).toFixed(2) + "% - 0px)";
      band.style.width = "auto";
      thumbLo.style.left = pct(lo);
      thumbHi.style.left = pct(hi);
      thumbLo.setAttribute("aria-valuemin", String(min));
      thumbLo.setAttribute("aria-valuemax", String(hi));
      thumbLo.setAttribute("aria-valuenow", String(lo));
      thumbHi.setAttribute("aria-valuemin", String(lo));
      thumbHi.setAttribute("aria-valuemax", String(max));
      thumbHi.setAttribute("aria-valuenow", String(hi));
    }

    function setRange(newLo, newHi, notify) {
      lo = clamp(snap(newLo), min, max);
      hi = clamp(snap(newHi), min, max);
      if (lo > hi) { var t = lo; lo = hi; hi = t; }
      paint();
      if (notify && onRange) onRange(lo, hi);
    }

    var active = null; /* "lo" | "hi" while dragging */

    function thumbFromEvent(e) {
      var r = track.getBoundingClientRect();
      var v = min + (max - min) * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      /* the nearer thumb moves; a tie moves the one that keeps the
         range widest — which is the nearer one by definition here */
      return Math.abs(v - lo) <= Math.abs(v - hi) ? "lo" : "hi";
    }

    function applyDrag(e) {
      var r = track.getBoundingClientRect();
      var v = min + (max - min) * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      if (active === "lo") setRange(Math.min(v, hi), hi, true);
      else setRange(lo, Math.max(v, lo), true);
    }

    function onDown(e) {
      if (e.button !== 0) return;
      active = thumbFromEvent(e);
      el.classList.add("is-dragging");
      applyDrag(e);
      e.preventDefault();
    }

    function onDragMove(e) { if (active) applyDrag(e); }

    function onUp() {
      if (!active) return;
      active = null;
      el.classList.remove("is-dragging");
    }

    function thumbKey(which) {
      return function (e) {
        var cur = which === "lo" ? lo : hi;
        var span = max - min;
        var next = cur;
        if (e.key === "ArrowRight" || e.key === "ArrowUp") next = cur + step * (e.shiftKey ? 10 : 1);
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = cur - step * (e.shiftKey ? 10 : 1);
        else if (e.key === "Home") next = which === "lo" ? min : lo;
        else if (e.key === "End") next = which === "lo" ? hi : max;
        else return;
        e.preventDefault();
        if (which === "lo") setRange(Math.min(next, hi), hi, true);
        else setRange(lo, Math.max(next, lo), true);
      };
    }

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onDragMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    thumbLo.addEventListener("keydown", thumbKey("lo"));
    thumbHi.addEventListener("keydown", thumbKey("hi"));
    global.addEventListener("blur", onUp);

    paint();

    /* The demo sweep: the range widens and narrows — the two thumbs
       breathing apart is what makes "this is a range" legible. */
    var raf = 0, t0 = 0, running = false, repeatTimer = null;
    function sweep(now) {
      if (!running) return;
      if (!t0) t0 = now;
      var t = (now - t0) / sweepMs;
      var mid = (min + max) / 2;
      var half = (max - min) * (0.12 + 0.38 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2 - Math.PI / 2)));
      setRange(mid - half, mid + half, false);
      if (t >= 1) {
        running = false;
        raf = 0;
        if (restMs > 0) repeatTimer = global.setTimeout(function () { play(); }, restMs);
        return;
      }
      raf = global.requestAnimationFrame(sweep);
    }
    function play() {
      if (reduced || running) return;
      running = true;
      t0 = 0;
      raf = global.requestAnimationFrame(sweep);
    }
    function stopSweep() {
      running = false;
      if (raf) { global.cancelAnimationFrame(raf); raf = 0; }
      if (repeatTimer != null) { global.clearTimeout(repeatTimer); repeatTimer = null; }
    }
    if (autoStart) play();

    return {
      el: el,
      thumbs: [thumbLo, thumbHi],
      setRange: function (a, b) { stopSweep(); setRange(a, b, false); },
      values: function () { return [lo, hi]; },
      destroy: function () {
        stopSweep();
        global.removeEventListener("blur", onUp);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-rangeslider", "is-dragging");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      },
      isRunning: function () { return running || !!active; }
    };
  }

  global.RangeSliderLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
