/*!
 * HighlightLoader — the marker sweep: a translucent band draws left
 * to right ACROSS the text like a highlighter pen, then retracts —
 * emphasis that arrives as motion instead of snapping into place.
 * Sibling style module, container-based. Needs only highlight.css;
 * does NOT require orbit-loader.js.
 *
 * The container is the text run (wrap just the text you want
 * highlighted). The loader overlays one absolutely-positioned SVG
 * holding a thick rounded stroke measured from the container's box;
 * the band draws via dashoffset — pure path math, no per-frame JS.
 * The band paints OVER the text at a translucent alpha, the way a
 * real highlighter does, so it works on any background without
 * blend-mode tricks.
 *
 * One-shot, triggered:
 *   hl.sweep();    // the band draws across
 *   hl.clear();    // it retracts back
 * start() runs the demo loop (sweep, rest, clear, rest).
 *
 * Usage:
 *   var hl = HighlightLoader.create(termEl, { color: 'rgba(217, 119, 87, 0.35)' });
 *   hl.sweep();
 *
 * Accessibility: the SVG is aria-hidden — the text itself is never
 * touched, so screen readers read it exactly as before.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * Overlay a highlighter band on `el` (an element or selector —
   * the text run's container).
   *
   * options:
   *   color      (default a neutral paper tint, --tl-accent-rule) band
   *                                     color; use rgba() for emphasis —
   *                                     the band paints OVER the text
   *   durationMs (default 500)          one sweep
   *   restMs     (default 1600)         the demo loop's pause per state
   *   coverage   (default 0.72)         band height as a fraction of
   *                                     the text box height
   *   autoStart  (default true)         run the demo loop immediately
   *
   * Reduced motion is checked once at creation: if set, the band
   * snaps on and off.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("HighlightLoader.create: container not found");
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 500);
    var restMs = options.restMs != null ? options.restMs : 1600;
    var coverage = Math.min(1, Math.max(0.2,
      options.coverage != null ? options.coverage : 0.72));
    var autoStart = options.autoStart !== false;
    // Neutral by default — a hardcoded accent hue would contradict every
    // other style's option-driven color; consumers pass an rgba() for
    // real emphasis, as every demo config already does.
    var color = options.color != null ? options.color : "var(--tl-accent-rule)";

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    el.classList.add("orbit-loader-highlight");

    // The band: one SVG, one thick rounded stroke, sized to the
    // container's box at sweep time (re-measured each sweep, so
    // reflows and resizes stay honest).
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "tl-highlight-svg");
    svg.setAttribute("aria-hidden", "true");
    var band = document.createElementNS(SVG_NS, "path");
    band.setAttribute("class", "tl-highlight-band");
    /* The band is a stroke, never a fill: a one-dimensional path drawn with the
       default fill paints nothing at all. The stylesheet says so too, but a
       stylesheet can be missing its container class, and then the marker is
       simply invisible — which is exactly how it shipped. */
    band.style.fill = "none";
    band.style.stroke = color;
    band.style.strokeLinecap = "round";
    svg.appendChild(band);
    el.appendChild(svg);

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var swept = false;
    var fraction = 0;   // the band's current drawn fraction
    var anim = null;
    var timer = null;
    var running = false;
    var len = 1;

    /** Measure the TEXT run (not the container box, and NOT the
        injected SVG — the range must cover text nodes only, or the
        overlay measures itself). Falls back to the container box
        when no text nodes exist; floors at 1 so the dash math never
        divides by zero. */
    function measure() {
      var w = el.offsetWidth || 1;
      var h = el.offsetHeight || 1;
      var elRect = el.getBoundingClientRect();
      var tx = 0, tw = w, th = h, ty = h / 2;
      var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      var found = false;
      try {
        // Text nodes only (never the injected SVG — the overlay must
        // not measure itself), at any nesting depth.
        var walker = document.createTreeWalker(el, 4 /* SHOW_TEXT */, null);
        var node;
        while ((node = walker.nextNode())) {
          if (!node.nodeValue.trim()) continue;
          if (svg && (node.parentNode === svg ||
            (svg.contains && svg.contains(node)))) continue;
          var r = document.createRange();
          r.selectNode(node);
          var rect = r.getBoundingClientRect();
          if (rect && rect.width > 0) {
            found = true;
            minX = Math.min(minX, rect.left);
            minY = Math.min(minY, rect.top);
            maxX = Math.max(maxX, rect.right);
            maxY = Math.max(maxY, rect.bottom);
          }
        }
      } catch (e) { /* keep the container-box fallback */ }
      if (found) {
        tx = minX - elRect.left;
        tw = maxX - minX;
        th = maxY - minY;
        ty = minY - elRect.top + th / 2;
      }
      var sw = Math.max(4, th * coverage);
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      band.style.strokeWidth = sw;
      var bleed = sw * 0.18;
      var x0 = Math.max(0, tx - bleed);
      var x1 = Math.min(w, tx + tw + bleed);
      if (x1 <= x0) { x0 = 0; x1 = Math.max(1, w); }
      band.setAttribute("d", "M" + x0 + "," + ty + " L" + x1 + "," + ty);
      len = Math.max(1, x1 - x0);
      return len;
    }

    /** Draw the band to `fraction` (1 = across, 0 = retracted).
        Animates from the CURRENT fraction, so a mid-flight call
        retargets smoothly and clear() genuinely retracts the way the
        band came instead of snapping off. */
    function sweepTo(target, ms) {
      if (anim) { anim.cancel(); anim = null; }
      measure();
      var from = fraction;
      var to = len * target;
      band.style.strokeDasharray = len + " " + len;
      if (reducedMotion) {
        band.style.strokeDashoffset = len - to;
        fraction = target;
        return null;
      }
      band.style.strokeDashoffset = len - len * from;
      anim = band.animate(
        [{ strokeDashoffset: len - len * from },
         { strokeDashoffset: len - to }],
        { duration: ms, easing: "cubic-bezier(0.65, 0, 0.35, 1)",
          fill: "forwards" });
      anim.onfinish = function () {
        band.style.strokeDashoffset = len - to;
        fraction = target;
        anim = null;
      };
      return anim;
    }

    /** The band draws across the text. */
    function sweep() {
      if (swept) return;
      swept = true;
      sweepTo(1, durationMs);
    }

    /** The band retracts back the way it came. */
    function clear() {
      if (!swept) return;
      swept = false;
      sweepTo(0, durationMs * 0.7);
    }

    /** Toggle — handy for emphasis that follows selection state. */
    function toggle() { if (swept) clear(); else sweep(); }

    // Demo loop: sweep, rest, clear, rest.
    function demoStep() { if (swept) clear(); else sweep(); }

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
      if (anim) { anim.cancel(); anim = null; }
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      el.classList.remove("orbit-loader-highlight");
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running || anim != null; }

    if (autoStart) start();

    return {
      el: el,
      svg: svg,
      band: band,
      sweep: sweep,
      clear: clear,
      toggle: toggle,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.HighlightLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
