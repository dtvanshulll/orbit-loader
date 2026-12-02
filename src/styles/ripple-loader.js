/*!
 * RippleLoader — concentric circles that grow from the center, get
 * bigger, and fade away, one after another, forever: ripples on water.
 * The "inside circle becomes big then goes" style — `rings` controls how
 * many are alive at once, so with enough rings the effect reads as
 * unlimited concentric circles chasing each other outward.
 *
 * It is a sibling style module with its own create(), like
 * dot-loader.js — but it is container-based
 * rather than path-based: rings don't trace a path, they radiate from
 * the center of whatever box you give them, so create() and wrap() are
 * the same call and both take the container. It needs only
 * orbit-loader.css and does NOT require orbit-loader.js.
 *
 * Mechanics, all browser-native: each ring is one Element.animate() on
 * transform+opacity with an infinite iteration and a per-ring delay.
 * The delays stagger the rings, and because each animation loops on the
 * same period, the stagger persists forever — no rAF, no timers.
 *
 * Usage:
 *   RippleLoader.create(document.querySelector('.loader-box'), {
 *     rings: 3, color: '#d97757'
 *   });
 *   ripple.stop();
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * Radiating rings inside `el` (an element or a selector string). The
   * injected SVG fills the element, so give the element the final size
   * you want — the rings scale with it.
   *
   * options:
   *   rings        (default 3)    how many concentric rings are alive at
   *                               once; they emerge evenly staggered, so
   *                               more rings = denser, more continuous
   *                               ripples
   *   durationMs   (default 1800) one ring's full life: emerge at the
   *                               center, grow to the edge, fade out
   *   startScale   (default 0.15) the fraction of the box a ring spans
   *                               when it's born
   *   strokeWidth  (default 3)    ring stroke width, in the SVG's 100-
   *                               unit space (3 ≈ 3% of the box)
   *   color        (default null) ring color; omit for currentColor
   *   activeClass  (default "is-active") added to the container while
   *                               running, so CSS can fade the whole
   *                               loader in/out like the other styles
   *   autoStart    (default true)
   *
   * Reduced motion is checked once at creation, like every style: if
   * set, start() is a no-op and nothing is visible.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("RippleLoader.create: container not found");
    var rings = Math.max(1, Math.round(options.rings != null ? options.rings : 3));
    var durationMs = options.durationMs != null ? options.durationMs : 1800;
    var startScale = Math.min(1, Math.max(0.01, options.startScale != null ? options.startScale : 0.15));
    var strokeWidth = Math.max(0, options.strokeWidth != null ? options.strokeWidth : 3);
    var color = options.color != null ? options.color : null;
    var activeClass = options.activeClass || "is-active";
    var autoStart = options.autoStart !== false;

    // The injected SVG is absolutely positioned; on a static container
    // it would escape to the nearest positioned ancestor. Same fixup
    // every container-based style applies; undone on destroy.
    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";

    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("class", "orbit-loader-path");
    svg.setAttribute("aria-hidden", "true");

    var circles = [];
    for (var i = 0; i < rings; i++) {
      var c = document.createElementNS(SVG_NS, "circle");
      c.setAttribute("cx", "50");
      c.setAttribute("cy", "50");
      c.setAttribute("r", "42");
      c.setAttribute("class", "orbit-loader-ring");
      c.style.strokeWidth = strokeWidth;
      if (color != null) c.style.stroke = color;
      svg.appendChild(c);
      circles.push(c);
    }
    el.appendChild(svg);

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var anims = [];

    function start() {
      if (anims.length) return;
      el.classList.add(activeClass);
      if (reducedMotion) {
        // A resting frame, not invisibility: one ring held at its birth
        // scale and opacity — "waiting" reads, a blank box doesn't.
        circles[0].style.transform = "scale(" + startScale + ")";
        circles[0].style.opacity = "0.9";
        return;
      }
      for (var i = 0; i < circles.length; i++) {
        anims.push(circles[i].animate(
          [
            { transform: "scale(" + startScale + ")", opacity: 0.9 },
            { transform: "scale(1)", opacity: 0 }
          ],
          {
            duration: durationMs,
            iterations: Infinity,
            easing: "ease-out",
            // The stagger IS the effect: ring i is born i/rings of a
            // period late, and since every animation loops on the same
            // period, the offset holds forever.
            delay: i * durationMs / circles.length
          }
        ));
      }
    }

    function stop() {
      for (var i = 0; i < anims.length; i++) anims[i].cancel();
      anims = [];
      // Under reduced motion the static ring stays visible; destroy()
      // does the full teardown.
      if (!reducedMotion) el.classList.remove(activeClass);
    }

    function destroy() {
      stop();
      el.classList.remove(activeClass);
      circles[0].style.transform = "";
      circles[0].style.opacity = "";
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (forcedPosition) el.style.position = "";
    }

    if (autoStart) start();

    return {
      el: el,
      svg: svg,
      circles: circles,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: function () { return anims.length > 0; }
    };
  }

  // Rings don't trace a path, so there's nothing for wrap() to build —
  // it's the same call as create(), kept for API symmetry with the
  // other styles so drop-in swaps stay drop-in.
  if (global) global.RippleLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : undefined);
