/*!
 * ScrollVelocityLoader — a marquee that answers the page: it drifts at its own
 * pace, and while you scroll it picks up speed in the direction you are going,
 * then eases back. A logo wall or a manifesto line that feels connected to the
 * page rather than running on a fixed loop.
 * Sibling style module, container-based. Needs only scrollvelocity.css; does
 * NOT require orbit-loader.js and does not require marquee-loader.js — the two
 * share a look but not a mechanism (MarqueeLoader is a steady loop; this one is
 * coupled to the reader).
 *
 * The technique is taken from Magic UI's `scroll-based-velocity` (MIT) and
 * rewritten from scratch: their motion values became one number here, their
 * spring became a decay term, and the copies are measured rather than guessed.
 *
 * Usage:
 *   var sv = ScrollVelocityLoader.create(box, { speed: 40, reactivity: 1.6 });
 *   sv.stop();
 *
 * Accessibility: only the first copy of the content is exposed; the rest are
 * aria-hidden. Reduced motion is read once at creation and then the row does
 * not move at all — the content simply sits there, readable.
 */
(function (global) {
  "use strict";

  var P = global.TraceLoopPalette || {};

  /**
   * Build the row in `el` (an element or a selector) from its own children.
   *
   * options:
   *   speed        (default 40)    pixels per second at rest
   *   direction    (default 'left')'left' or 'right'
   *   reactivity   (default 1.6)   how hard scrolling pushes it, 0–4; 0 makes
   *                                it a plain marquee
   *   gap          (default 40)    pixels between items and between copies
   *   pauseOnHover (default false) hover parks it so a line can be read
   *   autoStart    (default true)  start immediately
   *
   * The velocity coupling is a decay term rather than a spring: each frame the
   * scroll delta is folded into a factor that decays by 12% per frame and is
   * clamped to ±5. That is enough to feel the page move without the row ever
   * shooting off — a spring overshoots, which reads as a bug on a text row.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ScrollVelocityLoader.create: container not found");

    var speed = options.speed != null ? Math.max(0, options.speed) : 40;
    var dir = options.direction === "right" ? -1 : 1;
    var reactivity = options.reactivity != null ? Math.max(0, options.reactivity) : 1.6;
    var gap = options.gap != null ? Math.max(0, options.gap) : 40;
    var pauseOnHover = options.pauseOnHover === true;
    var autoStart = options.autoStart !== false;

    var doc = global.document;
    var reduced = false;
    try {
      var mq = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)");
      reduced = !!(mq && mq.matches);
    } catch (e) { reduced = false; }

    var original = [];
    for (var i = 0; i < el.children.length; i++) original.push(el.children[i]);
    if (!original.length) {
      throw new Error("ScrollVelocityLoader.create: the container has no children to scroll");
    }

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-scrollvelocity");

    var track = doc.createElement("div");
    track.className = "tsv-track";
    track.style.gap = gap + "px";
    var copies = [];
    var unitWidth = 0;

    function buildCopies() {
      // Remove the old copies, keeping the caller's nodes alive in `original`.
      for (var c = 0; c < copies.length; c++) {
        while (copies[c].firstChild) copies[c].removeChild(copies[c].firstChild);
        if (copies[c].parentNode) copies[c].parentNode.removeChild(copies[c]);
      }
      copies = [];
      var one = doc.createElement("div");
      one.className = "tsv-group";
      one.style.gap = gap + "px";
      for (var i = 0; i < original.length; i++) {
        one.appendChild(i === 0 ? original[i].cloneNode(true) : original[i].cloneNode(true));
      }
      track.appendChild(one);
      copies.push(one);

      // Measure one copy, then add however many the window needs plus a spare so
      // the seam is never visible on a wide screen.
      unitWidth = one.scrollWidth + gap;
      var needed = unitWidth > 0 ? Math.ceil(el.clientWidth / unitWidth) + 2 : 2;
      for (var n = 1; n < Math.max(2, needed); n++) {
        var clone = one.cloneNode(true);
        for (var k = 0; k < clone.children.length; k++) {
          clone.children[k].setAttribute("aria-hidden", "true");
        }
        track.appendChild(clone);
        copies.push(clone);
      }
      // The measured copy is the one screen readers hear; the rest are silent.
      for (var s = 1; s < copies.length; s++) {
        for (var j = 0; j < copies[s].children.length; j++) {
          copies[s].children[j].setAttribute("aria-hidden", "true");
        }
      }
    }

    buildCopies();
    el.appendChild(track);

    var offset = 0;
    var factor = 0;
    var lastScroll = global.pageYOffset || 0;
    var lastTime = 0;
    var raf = 0;
    var running = false;
    var paused = false;
    var inView = true;

    function tick(ms) {
      // Read the page's own scroll here, once per frame. Folding the delta in a
      // separate rAF callback meant the coupling went still whenever a frame was
      // dropped — which is exactly when the reader is scrolling hardest.
      var y = global.pageYOffset || 0;
      var delta = y - lastScroll;
      lastScroll = y;
      if (delta) {
        factor = Math.max(-5, Math.min(5, factor + (delta / 40) * reactivity));
      }
      // Decay toward rest; the row is only as fast as the reader is moving.
      var dt = Math.min(64, ms || 16) / 1000;
      factor *= 0.88;
      if (Math.abs(factor) < 0.002) factor = 0;
      var travel = speed * dir + speed * factor * (factor < 0 ? -1 : 1) * dir;
      if (unitWidth > 0) {
        offset -= travel * dt;
        if (offset <= -unitWidth) offset += unitWidth;
        else if (offset > 0) offset -= unitWidth;
        track.style.transform = "translate3d(" + offset.toFixed(2) + "px,0,0)";
      }
    }

    function frame(now) {
      if (!running) return;
      tick(lastTime ? now - lastTime : 16);
      lastTime = now;
      raf = global.requestAnimationFrame(frame);
    }

    function start() {
      if (reduced || running) return;
      running = true;
      lastTime = 0;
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

    function onEnter() { if (pauseOnHover) stop(); }
    function onLeave() { if (pauseOnHover && !paused && inView) start(); }

    var io = null;
    if (global.IntersectionObserver) {
      io = new global.IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView && !paused && !doc.hidden) start(); else stop();
      });
      io.observe(el);
    }

    function onVisibility() {
      if (doc.hidden) stop();
      else if (inView && !paused) start();
    }

    var ro = null;
    function onResize() {
      // The content unit's width doesn't change with the container — what
      // changes is HOW MANY copies the wider/narrower viewport needs.
      // Compare the needed count against the built count and rebuild when
      // they diverge (the old code compared unitWidth to itself, so
      // buildCopies() could never fire from here).
      if (!unitWidth) return;
      var needed = Math.max(2, Math.ceil(el.clientWidth / unitWidth) + 2);
      if (needed !== copies.length) buildCopies();
    }

    doc.addEventListener("visibilitychange", onVisibility);
    if (pauseOnHover) {
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
    }
    if (global.ResizeObserver) {
      ro = new global.ResizeObserver(onResize);
      ro.observe(el);
    } else {
      global.addEventListener("resize", onResize);
    }

    if (autoStart && !reduced) start();

    function destroy() {
      stop();
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      global.removeEventListener("resize", onResize);
      doc.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      while (track.firstChild) track.removeChild(track.firstChild);
      if (track.parentNode) track.parentNode.removeChild(track);
      for (var i = 0; i < original.length; i++) el.appendChild(original[i]);
      el.classList.remove("orbit-loader-scrollvelocity");
      el.style.color = prevColor;
    }

    return {
      el: el,
      track: track,
      start: start,
      stop: stop,
      pause: pause,
      resume: resume,
      destroy: destroy,
      isRunning: isRunning,
      reduced: reduced,
      /** Advance the row by `ms` and write the transform once. The loop calls
       *  this every frame; a test calls it directly, because a headless browser
       *  does not reliably run requestAnimationFrame. */
      step: tick,
      /** Current scroll coupling, exposed so a test can prove the row reacts. */
      velocityFactor: function () { return factor; }
    };
  }

  if (global) global.ScrollVelocityLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
