/*!
 * SliderLoader — the range slider, as motion: the filled portion of
 * the track is a path that crawls to the thumb's new position on
 * every change (dashoffset retargeting mid-flight), while the thumb
 * itself rides a CSS transition — the fill draws, the thumb glides.
 * Sibling style module, container-based. Needs only slider.css; does
 * NOT require orbit-loader.js.
 *
 * One-shot, triggered:
 *   sl.set(v);        // clamp + snap to step, then animate there
 *   sl.value();       // the current value
 * Click or drag anywhere on the track to set; Arrow keys nudge by
 * step, Home/End jump to the bounds — real slider semantics.
 * start() runs the demo loop (sweep to one bound, rest, sweep back).
 *
 * Usage:
 *   var sl = SliderLoader.create(box, { value: 40, color: '#788c5d' });
 *   sl.set(80);
 *
 * Accessibility: the track is a focusable element with role="slider"
 * and aria-valuemin/max/now kept truthful; the rail SVG is
 * aria-hidden — the motion is decoration, the value is announced.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * Build a slider in `el` (an element or selector string).
   *
   * options:
   *   value      (default 40)         initial value
   *   min        (default 0)          the low bound
   *   max        (default 100)        the high bound
   *   step       (default 1)          the snap granularity
   *   color      (default null)       accent; omit for currentColor
   *   label      (default 'Slider')   the slider's aria-label
   *   durationMs (default 280)        the fill crawl (the thumb
   *                                    rides a matching transition)
   *   restMs     (default 1600)       the demo loop's pause per sweep
   *   autoStart  (default true)       run the demo loop immediately
   *
   * The track width is measured once at creation (the library-wide
   * convention — hidden hosts queue a re-render instead). Reduced
   * motion is checked once at creation: if set, the fill and thumb
   * snap to every new value.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("SliderLoader.create: container not found");
    var min = Number(options.min != null ? options.min : 0);
    var max = Number(options.max != null ? options.max : 100);
    if (!(max > min)) throw new Error("SliderLoader.create: max must be greater than min");
    var step = Number(options.step != null ? options.step : 1);
    if (!(step > 0)) step = 1;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 280);
    var restMs = options.restMs != null ? options.restMs : 1600;
    var autoStart = options.autoStart !== false;

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-slider");

    // The interactive row: focusable, role=slider, click/drag/keys.
    var row = document.createElement("div");
    row.className = "tsl-row";
    row.setAttribute("role", "slider");
    row.tabIndex = 0;
    row.setAttribute("aria-valuemin", String(min));
    row.setAttribute("aria-valuemax", String(max));
    if (options.label != null) row.setAttribute("aria-label", options.label);

    // The rail: a gray track line plus the accent fill line — the
    // fill is the path that draws. Width measured once, centered.
    var W = Math.max(el.clientWidth || 0, 40);
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "tsl-rail");
    svg.setAttribute("width", W);
    svg.setAttribute("height", "28");
    svg.setAttribute("viewBox", "0 0 " + W + " 28");
    svg.setAttribute("aria-hidden", "true");
    var PAD = 7; // half the thumb, so the thumb never overhangs
    var trackLen = Math.max(W - PAD * 2, 1);
    var track = document.createElementNS(SVG_NS, "line");
    track.setAttribute("x1", PAD);
    track.setAttribute("x2", W - PAD);
    track.setAttribute("y1", "14");
    track.setAttribute("y2", "14");
    track.setAttribute("class", "tsl-track");
    var fill = document.createElementNS(SVG_NS, "line");
    fill.setAttribute("x1", PAD);
    fill.setAttribute("x2", W - PAD);
    fill.setAttribute("y1", "14");
    fill.setAttribute("y2", "14");
    fill.setAttribute("class", "tsl-fill");
    fill.style.strokeDasharray = trackLen + " " + trackLen;
    fill.style.strokeDashoffset = String(trackLen);
    svg.appendChild(track);
    svg.appendChild(fill);

    var thumb = document.createElement("span");
    thumb.className = "tsl-thumb";
    // The thumb must arrive with the fill: its transition duration
    // follows durationMs (the CSS default matches the default option).
    thumb.style.transitionDuration = durationMs + "ms";
    row.appendChild(svg);
    row.appendChild(thumb);
    el.appendChild(row);

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("tsl-no-anim");

    /** Re-measure the rail on resize — stepper and segment re-measure;
        a slider in a responsive layout otherwise keeps a stale rail
        width and a thumb that drifts off the true track. */
    function onResize() {
      var next = Math.max(el.clientWidth || 0, 40);
      if (next === W) return;
      W = next;
      trackLen = Math.max(W - PAD * 2, 1);
      svg.setAttribute("width", W);
      svg.setAttribute("viewBox", "0 0 " + W + " 28");
      track.setAttribute("x2", W - PAD);
      fill.setAttribute("x2", W - PAD);
      fill.style.strokeDasharray = trackLen + " " + trackLen;
      fill.style.strokeDashoffset = String(trackLen * (1 - fracOf(value)));
    }
    global.addEventListener("resize", onResize);

    var value = min;
    var anims = [];
    var timer = null;
    var running = false;
    var sweepingToward = null; // demo-loop target bound

    function trackAnim(anim) {
      if (!anim) return null;
      anims.push(anim);
      anim.addEventListener("finish", function () {
        var i = anims.indexOf(anim);
        if (i >= 0) anims.splice(i, 1);
      });
      return anim;
    }

    function clampSnap(v) {
      v = Math.min(max, Math.max(min, v));
      var snapped = Math.round((v - min) / step) * step + min;
      return Math.min(max, Math.max(min, snapped));
    }

    function fracOf(v) { return (v - min) / (max - min); }

    /** Current fill offset, read off the live style so a retarget
        starts from where the crawl actually is. */
    function currentOffset() {
      var off = parseFloat(fill.style.strokeDashoffset);
      if (isNaN(off)) off = trackLen;
      return off;
    }

    /** Crawl the fill to the value's position; the thumb rides the
        CSS transition (same duration/easing), so they arrive together. */
    function drawFill(frac) {
      var target = trackLen * (1 - frac);
      if (reducedMotion) {
        fill.style.strokeDashoffset = String(target);
        return;
      }
      var from = currentOffset();
      if (Math.abs(target - from) < 0.5) return;
      var anim = fill.animate(
        [{ strokeDashoffset: from }, { strokeDashoffset: target }],
        { duration: durationMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      anim.onfinish = function () { fill.style.strokeDashoffset = String(target); };
      trackAnim(anim);
    }

    /** Set the value: clamp + snap, move the thumb (CSS transition)
        and crawl the fill (WAAPI). */
    function set(v) {
      v = clampSnap(Number(v));
      if (v === value) return;
      value = v;
      var frac = fracOf(value);
      thumb.style.left = (frac * 100) + "%";
      row.setAttribute("aria-valuenow", String(value));
      drawFill(frac);
    }

    function valueNow() { return value; }

    /* Pointer: click or drag anywhere on the row sets the value. */
    var dragging = false;
    function valueFromEvent(e) {
      var rect = row.getBoundingClientRect();
      var frac = (e.clientX - rect.left - PAD) / (rect.width - PAD * 2);
      return clampSnap(min + frac * (max - min));
    }
    row.addEventListener("pointerdown", function (e) {
      dragging = true;
      set(valueFromEvent(e));
    });
    global.addEventListener("pointermove", onMove);
    global.addEventListener("pointerup", onUp);
    function onMove(e) { if (dragging) set(valueFromEvent(e)); }
    function onUp() { dragging = false; }

    /* Keyboard: arrows nudge by step, Home/End jump to the bounds. */
    row.addEventListener("keydown", function (e) {
      var d = 0;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") d = step;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") d = -step;
      else if (e.key === "Home") { e.preventDefault(); set(min); return; }
      else if (e.key === "End") { e.preventDefault(); set(max); return; }
      else return;
      e.preventDefault();
      set(value + d);
    });

    // Demo loop: sweep to one bound, rest, sweep to the other.
    function demoStep() {
      var target = sweepingToward === null ? (value >= (min + max) / 2 ? min : max) : sweepingToward;
      sweepingToward = target === min ? max : min;
      set(target);
    }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      timer = global.setInterval(demoStep, durationMs + restMs);
    }

    function stop() {
      running = false;
      if (timer != null) { global.clearInterval(timer); timer = null; }
    }

    function destroy() {
      stop();
      global.removeEventListener("resize", onResize);
      while (anims.length) {
        var a = anims.pop();
        if (a && a.cancel) a.cancel();
      }
      global.removeEventListener("pointermove", onMove);
      global.removeEventListener("pointerup", onUp);
      if (row.parentNode) row.parentNode.removeChild(row);
      el.classList.remove("orbit-loader-slider");
      if (options.color != null) el.style.color = prevColor;
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running || anims.length > 0; }

    // Initial value applied silently — a settled state, not a
    // played animation: fill and thumb placed, nothing crawls.
    var initial = clampSnap(options.value != null ? Number(options.value) : 40);
    value = initial;
    thumb.style.left = (fracOf(initial) * 100) + "%";
    row.setAttribute("aria-valuenow", String(initial));
    fill.style.strokeDashoffset = String(trackLen * (1 - fracOf(initial)));

    if (autoStart) start();

    return {
      el: el,
      row: row,
      fill: fill,
      thumb: thumb,
      set: set,
      value: valueNow,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.SliderLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
