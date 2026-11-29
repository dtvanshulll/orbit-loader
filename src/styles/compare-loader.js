/*!
 * CompareLoader — the before/after comparison: two layers of content
 * share the frame and a divider decides how much of each you see. The
 * divider draws itself in on arrival, sweeps to its starting position,
 * then hands over to you — drag it, or use the arrow keys.
 * Sibling style module, container-based. Needs only compare.css; does
 * NOT require orbit-loader.js.
 *
 * One-shot per reveal, then interactive:
 *   cmp.set(35);      // move the divider to 35%
 *   cmp.value();      // where it is now
 *   cmp.play();       // re-run the entrance (draw + sweep to start)
 * Drag anywhere on the frame or press the arrow keys (2% nudges,
 * Home/End jump to the edges).
 *
 * Usage:
 *   var cmp = CompareLoader.create(box, { start: 50 });
 *   // box needs exactly two children: the "before" then the "after"
 *
 * Accessibility: the frame is role="slider" with aria-valuemin/max/now
 * kept truthful and a caller-supplied aria-label — the divider is
 * decoration, the position is the state.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * Build a comparison in `el` (an element or selector string). The
   * element must have exactly two children: the first is the "before"
   * layer (bottom), the second the "after" layer (clipped, on top).
   *
   * options:
   *   start      (default 50)       the divider position, 0–100
   *   color      (default null)     accent; omit for currentColor
   *   label      (default 'Compare images')  the frame's aria-label
   *   durationMs (default 520)      the entrance draw + sweep
   *   autoStart  (default true)     play the entrance immediately
   *
   * Reduced motion is checked once at creation: the divider appears at
   * its start position with no draw and no sweep.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CompareLoader.create: container not found");
    var kids = el.children;
    if (kids.length < 2) {
      throw new Error("CompareLoader.create: needs two children — the before layer, then the after layer");
    }
    var before = kids[0];
    var after = kids[1];
    var pct = Math.max(0, Math.min(100, options.start != null ? Number(options.start) : 50));
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 520);
    var autoStart = options.autoStart !== false;

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-compare");

    before.classList.add("tcmp-before");
    after.classList.add("tcmp-after");

    // The handle: a vertical line plus a knob with two chevrons, all
    // stroke paths so the same draw-in language applies.
    var handle = global.document.createElement("div");
    handle.className = "tcmp-handle";
    handle.setAttribute("aria-hidden", "true");
    var svg = global.document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 40 40");
    svg.setAttribute("aria-hidden", "true");
    var line = global.document.createElementNS(SVG_NS, "path");
    line.setAttribute("d", "M20 -40 L20 80");
    line.setAttribute("class", "tcmp-line");
    var knob = global.document.createElementNS(SVG_NS, "circle");
    knob.setAttribute("cx", "20");
    knob.setAttribute("cy", "20");
    knob.setAttribute("r", "12");
    knob.setAttribute("class", "tcmp-knob");
    var left = global.document.createElementNS(SVG_NS, "path");
    left.setAttribute("d", "M17 17 L13 20 L17 23");
    left.setAttribute("class", "tcmp-chev");
    var right = global.document.createElementNS(SVG_NS, "path");
    right.setAttribute("d", "M23 17 L27 20 L23 23");
    right.setAttribute("class", "tcmp-chev");
    svg.appendChild(line);
    svg.appendChild(knob);
    svg.appendChild(left);
    svg.appendChild(right);
    handle.appendChild(svg);
    el.appendChild(handle);

    el.setAttribute("role", "slider");
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", "100");
    el.setAttribute("tabindex", "0");
    if (options.label != null) el.setAttribute("aria-label", options.label);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("tcmp-no-anim");

    var value = pct;
    var running = false;
    var sweepTimer = null;
    var lineLen = 0;

    function place(v) {
      value = Math.max(0, Math.min(100, v));
      // The after layer shows the LEFT share: clip everything to the
      // right of the divider.
      after.style.clipPath = "inset(0 0 0 " + value + "%)";
      before.style.clipPath = "inset(0 " + (100 - value) + "% 0 0)";
      handle.style.left = value + "%";
      el.setAttribute("aria-valuenow", String(Math.round(value)));
    }

    /** Escape the divider's draw-in: dash the line so the sweep timer
        can grow it. One driver for both the draw and the sweep keeps
        isRunning() honest. */
    function prepDraw() {
      if (!reducedMotion) {
        lineLen = line.getTotalLength();
        line.style.strokeDasharray = lineLen + " " + lineLen;
        line.style.strokeDashoffset = String(lineLen);
      }
      handle.classList.add("is-in");
    }

    /** Entrance: the divider draws itself in while the value sweeps from
        0 to the start position. One 16ms timer drives both — rAF is not
        used, because it does not fire until the page's first paint, so a
        component created during page load would sit at 0 (verified in the
        harness); timers tick regardless of paint. */
    function play() {
      prepDraw();
      if (reducedMotion) { place(value); running = false; return; }
      running = true;
      // Capture the target before place() rewrites `value`.
      var target = value;
      var from = 0;
      var drawMs = Math.round(durationMs * 0.7);
      place(from);
      var t0 = (global.performance && global.performance.now) ? global.performance.now() : Date.now();
      if (sweepTimer) global.clearInterval(sweepTimer);
      sweepTimer = global.setInterval(function () {
        var now = (global.performance && global.performance.now) ? global.performance.now() : Date.now();
        var elapsed = now - t0;
        // The line grows first, then holds drawn.
        var dp = Math.min(1, elapsed / drawMs);
        var de = 1 - Math.pow(1 - dp, 3);
        line.style.strokeDashoffset = String(lineLen * (1 - de));
        var p = Math.min(1, elapsed / durationMs);
        var e = 1 - Math.pow(1 - p, 3); // ease-out-cubic
        place(from + (target - from) * e);
        if (p >= 1) {
          global.clearInterval(sweepTimer);
          sweepTimer = null;
          line.style.strokeDashoffset = "0";
          running = false;
          place(target);
        }
      }, 16);
    }

    /** Set the divider directly (no animation — dragging must be exact). */
    function set(v) {
      place(Number(v));
    }

    function valueNow() { return value; }

    /* ---- drag: anywhere on the frame, plus the handle ---- */
    var dragging = false;
    function fromEvent(e) {
      var r = el.getBoundingClientRect();
      var p = ((e.clientX - r.left) / r.width) * 100;
      place(p);
    }
    function onDown(e) {
      dragging = true;
      fromEvent(e);
      if (e.preventDefault) e.preventDefault();
    }
    function onMove(e) { if (dragging) fromEvent(e); }
    function onUp() { dragging = false; }
    el.addEventListener("pointerdown", onDown);
    global.addEventListener("pointermove", onMove);
    global.addEventListener("pointerup", onUp);

    el.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 10 : 2;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); place(value + step); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); place(value - step); }
      else if (e.key === "Home") { e.preventDefault(); place(0); }
      else if (e.key === "End") { e.preventDefault(); place(100); }
    });

    function destroy() {
      running = false;
      if (sweepTimer) { global.clearInterval(sweepTimer); sweepTimer = null; }
      global.removeEventListener("pointermove", onMove);
      global.removeEventListener("pointerup", onUp);
      if (handle.parentNode) handle.parentNode.removeChild(handle);
      before.style.clipPath = "";
      after.style.clipPath = "";
      before.classList.remove("tcmp-before");
      after.classList.remove("tcmp-after");
      el.classList.remove("orbit-loader-compare");
      el.removeAttribute("role");
      el.removeAttribute("aria-valuemin");
      el.removeAttribute("aria-valuemax");
      el.removeAttribute("aria-valuenow");
      el.removeAttribute("aria-label");
      el.removeAttribute("tabindex");
      if (options.color != null) el.style.color = prevColor;
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running; }

    if (autoStart) play();
    else { place(pct); handle.classList.add("is-in"); }

    return {
      el: el,
      handle: handle,
      set: set,
      value: valueNow,
      play: play,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.CompareLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
