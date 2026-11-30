/*!
 * SkeletonLoader — the skeleton placeholder, as motion: gray blocks
 * stand in for not-yet-loaded content while a highlight band sweeps
 * across each of them, staggered — the classic "content is coming"
 * state. Ambient/looping: it plays until you stop it or destroy it.
 * Sibling style module, container-based. Needs only skeleton.css;
 * does NOT require orbit-loader.js.
 *
 * Looping, ambient:
 *   sk.start();  sk.stop();
 * start() runs at creation by default (an ambient state, like the
 * pulse); stop() freezes the blocks in place — a stopped skeleton
 * still reads as a placeholder.
 *
 * Usage:
 *   var sk = SkeletonLoader.create(box, { rows: 3, avatar: true });
 *   sk.stop();
 *
 * Accessibility: the host is marked aria-busy="true" while running
 * and the blocks are aria-hidden — announce the loading state in
 * your app's own markup, don't make screen readers listen to a
 * shimmer.
 */
(function (global) {
  "use strict";

  /**
   * Build a skeleton in `el` (an element or selector string).
   *
   * options:
   *   rows       (default 3)         how many bars to render
   *   avatar     (default false)     lead with a round avatar block
   *   shortLast  (default true)      the last bar ends short — the
   *                                  classic skeleton silhouette
   *   color      (default null)      accent; tints the shimmer band
   *   durationMs (default 1400)      one sweep across a bar
   *   staggerMs  (default 180)       the delay between bars' sweeps
   *   autoStart  (default true)      run the shimmer immediately
   *
   * Reduced motion is checked once at creation: if set, the blocks
   * render as static placeholders with no sweep at all.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("SkeletonLoader.create: container not found");
    var rows = Math.max(1, options.rows != null ? options.rows : 3);
    var withAvatar = !!options.avatar;
    var shortLast = options.shortLast !== false;
    var durationMs = Math.max(200, options.durationMs != null ? options.durationMs : 1400);
    var staggerMs = Math.max(0, options.staggerMs != null ? options.staggerMs : 180);
    var autoStart = options.autoStart !== false;

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-skeleton");
    el.setAttribute("aria-busy", "true");

    var frame = document.createElement("div");
    frame.className = "tsk-frame";
    if (withAvatar) frame.classList.add("tsk-with-avatar");
    el.appendChild(frame);

    var avatar = null;
    if (withAvatar) {
      avatar = document.createElement("span");
      avatar.className = "tsk-block tsk-avatar";
      avatar.setAttribute("aria-hidden", "true");
      frame.appendChild(avatar);
    }

    var lines = document.createElement("div");
    lines.className = "tsk-lines";
    frame.appendChild(lines);

    var bars = [];
    for (var i = 0; i < rows; i++) {
      var bar = document.createElement("span");
      bar.className = "tsk-block tsk-bar";
      if (shortLast && i === rows - 1 && rows > 1) bar.classList.add("tsk-short");
      bar.setAttribute("aria-hidden", "true");
      var band = document.createElement("span");
      band.className = "tsk-band";
      bar.appendChild(band);
      lines.appendChild(bar);
      bars.push({ bar: bar, band: band, anim: null });
    }

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("tsk-no-anim");

    var running = false;

    /** Start (or restart) the sweep on every bar, staggered down the
        column so the shimmer reads as one wave, not a flicker. */
    function start() {
      if (running || reducedMotion) return;
      running = true;
      for (var i = 0; i < bars.length; i++) {
        (function (b, idx) {
          b.anim = b.band.animate(
            [
              { transform: "translateX(-130%)" },
              { transform: "translateX(330%)" }
            ],
            { duration: durationMs, delay: idx * staggerMs,
              easing: "cubic-bezier(0.65, 0, 0.35, 1)", iterations: Infinity });
        })(bars[i], i);
      }
    }

    function stop() {
      running = false;
      for (var i = 0; i < bars.length; i++) {
        if (bars[i].anim) { bars[i].anim.cancel(); bars[i].anim = null; }
      }
    }

    function destroy() {
      stop();
      if (frame.parentNode) frame.parentNode.removeChild(frame);
      el.classList.remove("orbit-loader-skeleton");
      el.removeAttribute("aria-busy");
      if (options.color != null) el.style.color = prevColor;
    }

    function isRunning() { return running; }

    if (autoStart) start();

    return {
      el: el,
      frame: frame,
      bars: bars,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.SkeletonLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
