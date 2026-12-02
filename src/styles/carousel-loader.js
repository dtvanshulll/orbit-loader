/*!
 * CarouselLoader — a carousel that moves like a physical shelf: you can drag
 * it, let go mid-swing, and it settles on the slide the release velocity was
 * heading for. Arrows, dots and the keyboard drive the same motion.
 * Sibling style module, container-based. Needs only carousel.css.
 *
 *   var c = CarouselLoader.create(el, { slides: [a, b, c], gap: 12, loop: true });
 *   c.next();  c.go(2);  c.index();  c.isRunning();
 *
 * Why velocity and not distance: a slow drag of half a slide should snap back,
 * a flick of a quarter slide should advance. Deciding on distance alone makes
 * every carousel feel heavier than the finger. There is no autoplay loop by
 * default — a carousel that moves on its own steals attention from the page
 * (see docs/design/MOTION_AND_COMPONENT_QUALITY_RULES.md).
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   slides    (default: the children)  HTML strings or elements to mount
   *   index     (default 0)              the slide to start on
   *   gap       (default 12)             space between slides, px
   *   align     (default "start")        "start" | "center"
   *   loop      (default false)          wrap past the ends
   *   drag      (default true)           pointer drag with velocity snap
   *   arrows    (default true)           previous / next buttons
   *   dots      (default true)           one dot per slide
   *   autoPlay  (default false)          advance on a timer (off on purpose)
   *   restMs    (default 3200)           dwell time when autoPlay is on
   *   durationMs(default 320)            snap duration
   *   label     (default "Carousel")     accessible name
   *   onChange  (default null)           called with the new index
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CarouselLoader.create: container not found");

    var doc = global.document;
    var gap = Math.max(0, options.gap != null ? options.gap : 12);
    var align = options.align === "center" ? "center" : "start";
    var loop = options.loop === true;
    var drag = options.drag !== false;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 320);
    var restMs = Math.max(400, options.restMs != null ? options.restMs : 3200);
    var autoPlay = options.autoPlay === true;
    var label = options.label != null ? options.label : "Carousel";
    var onChange = typeof options.onChange === "function" ? options.onChange : null;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-carousel");
    el.setAttribute("role", "group");
    el.setAttribute("aria-roledescription", "carousel");
    el.setAttribute("aria-label", label);

    /* ---- structure: viewport > track > slides ---- */
    var viewport = doc.createElement("div");
    viewport.className = "tc-viewport";
    viewport.tabIndex = 0;
    var track = doc.createElement("div");
    track.className = "tc-track";
    viewport.appendChild(track);

    var source = options.slides;
    if (!source || !source.length) {
      // No slides handed in: adopt whatever the container already holds, so a
      // caller can author the markup and let the loader take over.
      source = [];
      while (el.firstChild) source.push(el.removeChild(el.firstChild));
    }

    var slides = [];
    for (var i = 0; i < source.length; i++) {
      var node = source[i];
      if (typeof node === "string") {
        var wrap = doc.createElement("div");
        wrap.className = "tc-slide";
        wrap.innerHTML = node;
        node = wrap;
      }
      node.classList.add("tc-slide");
      node.style.marginRight = gap + "px";
      node.setAttribute("role", "group");
      node.setAttribute("aria-roledescription", "slide");
      node.setAttribute("aria-label", (i + 1) + " of " + source.length);
      track.appendChild(node);
      slides.push(node);
    }
    // The last slide's trailing margin would make the final snap overshoot.
    if (slides.length) slides[slides.length - 1].style.marginRight = "0px";

    el.appendChild(viewport);

    var index = clampIndex(options.index != null ? options.index : 0);
    var x = 0;                 // current track offset, px (kept as a number)
    var anim = null;           // the in-flight snap
    var timer = null;          // autoPlay dwell
    var dragging = false;
    var startPointer = 0;
    var startX = 0;
    var samples = [];          // { t, x } for release velocity

    /* ---- controls ---- */
    var prevBtn = null, nextBtn = null, dotRow = null, dots = [];

    if (options.arrows !== false) {
      var nav = doc.createElement("div");
      nav.className = "tc-arrows";
      prevBtn = arrowBtn("Previous slide", "M15 18 L9 12 L15 6");
      nextBtn = arrowBtn("Next slide", "M9 18 L15 12 L9 6");
      prevBtn.addEventListener("click", prev);
      nextBtn.addEventListener("click", next);
      nav.appendChild(prevBtn);
      nav.appendChild(nextBtn);
      el.appendChild(nav);
    }

    if (options.dots !== false) {
      dotRow = doc.createElement("div");
      dotRow.className = "tc-dots";
      dotRow.setAttribute("role", "group");
      dotRow.setAttribute("aria-label", "Slides");
      for (var d = 0; d < slides.length; d++) {
        var dot = doc.createElement("button");
        dot.type = "button";
        dot.className = "tc-dot";
        dot.setAttribute("aria-label", "Go to slide " + (d + 1));
        dot.addEventListener("click", (function (target) {
          return function () { go(target); };
        })(d));
        dotRow.appendChild(dot);
        dots.push(dot);
      }
      el.appendChild(dotRow);
    }

    function arrowBtn(name, d) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "tc-arrow";
      b.setAttribute("aria-label", name);
      b.innerHTML = "<svg viewBox='0 0 24 24' width='15' height='15' aria-hidden='true' " +
        "fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' " +
        "stroke-linejoin='round'><path d='" + d + "'/></svg>";
      return b;
    }

    /* ---- geometry: measured, never assumed ---- */
    function viewWidth() { return viewport.clientWidth; }

    /** How far the track can travel before the last slide is flush. */
    function maxOffset() {
      if (!slides.length) return 0;
      var last = slides[slides.length - 1];
      return Math.max(0, last.offsetLeft + last.offsetWidth - viewWidth());
    }

    /** Offset of a slide for the current align mode, clamped to the track. */
    function targetOf(i) {
      var left = slides[i].offsetLeft;
      var t = align === "center" ? left - (viewWidth() - slides[i].offsetWidth) / 2 : left;
      return -Math.max(0, Math.min(t, maxOffset()));
    }

    function clampIndex(i) {
      if (!slides.length) return 0;
      if (loop) return ((i % slides.length) + slides.length) % slides.length;
      return Math.max(0, Math.min(slides.length - 1, i));
    }

    /* ---- the one motion: move x to a slide's offset ---- */
    function go(i, force) {
      if (!slides.length) return;
      var target = clampIndex(i);
      if (target === index && !force && x === targetOf(target)) { paint(); return; }
      index = target;
      var to = targetOf(index);
      snapTo(to);
      paint();
      if (onChange) onChange(index);
      schedule();
    }

    function snapTo(to, ms) {
      cancel();
      var from = x;
      var distance = Math.abs(to - from);
      x = to;
      if (reducedMotion || distance < 1) {
        track.style.transform = "translate3d(" + to + "px, 0, 0)";
        return;
      }
      // Short slides get a shorter snap, so a one-step move never feels slower
      // than the gesture that caused it; the curve settles without overshoot.
      var dur = Math.max(120, Math.min(ms != null ? ms : durationMs, distance * 0.9 + 120));
      track.style.transform = "translate3d(" + to + "px, 0, 0)";
      anim = track.animate(
        [{ transform: "translate3d(" + from + "px, 0, 0)" },
         { transform: "translate3d(" + to + "px, 0, 0)" }],
        { duration: dur, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" }
      );
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    function cancel() {
      if (anim) { anim.cancel(); anim = null; }
    }

    /* ---- state paint: dots, arrows, aria ---- */
    function paint() {
      for (var i = 0; i < slides.length; i++) {
        var on = i === index;
        slides[i].classList.toggle("is-on", on);
        slides[i].setAttribute("aria-hidden", on ? "false" : "true");
        if (dots[i]) {
          dots[i].classList.toggle("is-on", on);
          if (on) dots[i].setAttribute("aria-current", "true");
          else dots[i].removeAttribute("aria-current");
        }
      }
      if (prevBtn) prevBtn.disabled = !loop && index === 0;
      if (nextBtn) nextBtn.disabled = !loop && index === slides.length - 1;
    }

    function next() {
      if (!loop && index >= slides.length - 1) return;
      go(index + 1);
    }

    function prev() {
      if (!loop && index <= 0) return;
      go(index - 1);
    }

    /* ---- drag: follow the finger, then settle by velocity ---- */
    function onDown(e) {
      if (!drag || e.button != null && e.button > 0) return;
      dragging = true;
      cancel();
      startPointer = e.clientX;
      startX = x;
      samples = [{ t: now(), x: x }];
      viewport.classList.add("is-dragging");
      if (viewport.setPointerCapture && e.pointerId != null) {
        try { viewport.setPointerCapture(e.pointerId); } catch (err) { /* older engines */ }
      }
    }

    function onMove(e) {
      if (!dragging) return;
      var dx = e.clientX - startPointer;
      var raw = startX + dx;
      var limit = maxOffset();
      // Rubber-band the ends instead of stopping dead, so the edge is felt.
      if (raw > 0) raw = raw / 3;
      else if (raw < -limit) raw = -limit + (raw + limit) / 3;
      x = raw;
      track.style.transform = "translate3d(" + raw + "px, 0, 0)";
      samples.push({ t: now(), x: raw });
      if (samples.length > 6) samples.shift();
    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove("is-dragging");
      var velocity = releaseVelocity();
      // Project where the flick was going, then snap to the nearest slide.
      var projected = x + velocity * 120;
      var best = index, bestDistance = Infinity;
      for (var i = 0; i < slides.length; i++) {
        var offset = targetOf(i);
        var distance = Math.abs(offset - projected);
        if (distance < bestDistance) { bestDistance = distance; best = i; }
      }
      if (x > 20) best = Math.max(0, index - 1);
      else if (x < -maxOffset() - 20) best = Math.min(slides.length - 1, index + 1);
      go(best, true);
    }

    function releaseVelocity() {
      if (samples.length < 2) return 0;
      var first = samples[0], last = samples[samples.length - 1];
      var dt = last.t - first.t;
      if (dt <= 0) return 0;
      return (last.x - first.x) / dt;         // px per ms
    }

    function now() {
      return (global.performance && global.performance.now) ? global.performance.now() : Date.now();
    }

    /* ---- keyboard: the same three moves, no modifier needed ---- */
    function onKeyDown(e) {
      if (e.key === "ArrowRight") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
      else if (e.key === "Home") { e.preventDefault(); go(0); }
      else if (e.key === "End") { e.preventDefault(); go(slides.length - 1); }
    }

    function schedule() {
      if (!autoPlay) return;
      stop();
      if (reducedMotion) return;
      timer = global.setTimeout(function () {
        timer = null;
        go(loop ? index + 1 : (index >= slides.length - 1 ? 0 : index + 1));
      }, restMs);
    }

    function stop() {
      if (timer != null) { global.clearTimeout(timer); timer = null; }
    }

    if (drag) {
      viewport.addEventListener("pointerdown", onDown);
      viewport.addEventListener("pointermove", onMove);
      viewport.addEventListener("pointerup", onUp);
      viewport.addEventListener("pointercancel", onUp);
      // Named so destroy() can remove it — the anonymous version leaked
      // on every teardown.
      viewport.addEventListener("pointerleave", onViewportLeave);
    }
    viewport.addEventListener("keydown", onKeyDown);
    function onViewportLeave() { if (dragging) onUp(); }
    // Alt-tab mid-drag fires no pointer event; settle the shelf anyway.
    global.addEventListener("blur", onBlur);
    function onBlur() { if (dragging) onUp(); }

    // A drag must not turn into a click on the slide under the finger.
    viewport.addEventListener("click", function (e) {
      if (Math.abs(x - startX) > 6) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    x = targetOf(index);
    track.style.transform = "translate3d(" + x + "px, 0, 0)";
    paint();
    schedule();

    return {
      el: el,
      slides: slides,
      go: go,
      next: next,
      prev: prev,
      index: function () { return index; },
      /** Re-measure after the caller changes the container's size. */
      refresh: function () { snapTo(targetOf(index), 60); },
      start: schedule,
      stop: stop,
      /** Truthful: an autoPlay dwell or a snap in flight is the component working. */
      isRunning: function () { return timer != null || anim != null || dragging; },
      destroy: function () {
        stop();
        cancel();
        viewport.removeEventListener("pointerdown", onDown);
        viewport.removeEventListener("pointermove", onMove);
        viewport.removeEventListener("pointerup", onUp);
        viewport.removeEventListener("pointercancel", onUp);
        viewport.removeEventListener("pointerleave", onViewportLeave);
        global.removeEventListener("blur", onBlur);
        viewport.removeEventListener("keydown", onKeyDown);
        if (prevBtn) prevBtn.removeEventListener("click", prev);
        if (nextBtn) nextBtn.removeEventListener("click", next);
        while (el.firstChild) el.removeChild(el.firstChild);
        for (var i = 0; i < slides.length; i++) {
          slides[i].classList.remove("tc-slide", "is-on");
          slides[i].removeAttribute("role");
          slides[i].removeAttribute("aria-roledescription");
          slides[i].removeAttribute("aria-label");
          slides[i].removeAttribute("aria-hidden");
          slides[i].style.marginRight = "";
        }
        el.classList.remove("orbit-loader-carousel");
        el.removeAttribute("role");
        el.removeAttribute("aria-roledescription");
        el.removeAttribute("aria-label");
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.CarouselLoader) {
    global.CarouselLoader.create = create;
    global.CarouselLoader.wrap = create;
  } else {
    global.CarouselLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
