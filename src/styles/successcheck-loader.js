/*!
 * SuccessCheckLoader — the post-submit confirmation: a circle draws
 * itself, a check draws inside it, and an optional label fades in
 * beside it. The "payment sent", "account created", "changes saved"
 * moment — the form is gone, something has to say it went well.
 *
 *   var sc = SuccessCheckLoader.create(box, { label: "Payment sent" });
 *   sc.play();
 *
 * Why a standalone style when like/checkbox already draw checks: those
 * draw inside a control the user is still holding; this one replaces
 * the control — it is the whole response, not a state of a widget.
 * The circle-then-check order matters: the ring is the envelope
 * arriving, the check is the message. Reversed, it reads as a tick
 * being boxed, which is paperwork, not confirmation.
 *
 * The loader builds its own DOM (svg + optional label) inside the
 * container you hand it — create() and wrap() are the same call,
 * container-based like pulse-loader.js. pathLength=100 normalization
 * keeps the dash math independent of the geometry.
 *
 * One shot, triggered; start() is not a thing here — the demo loop is
 * what restMs > 0 gives you. Reduced motion: the finished state is
 * rendered immediately at create (the confirmation is information;
 * only the journey is decoration), and play() is a no-op.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   size       (default 44)    the circle's px size
   *   color      (default null)  stroke color; omit for the success tone
   *   label      (default null)  text drawn beside the check, fading in
   *                              after it lands; null for the mark alone
   *   durationMs (default 700)   circle draw + check draw, total
   *   restMs     (default 0)     0 plays once; > 0 repeats after this
   *                              pause (demo loops)
   *   onComplete (default null)  called once the check lands
   *   autoStart  (default true)  play immediately — a confirmation that
   *                              waits for a trigger nobody sees is a
   *                              gap in the page
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SuccessCheckLoader.create: container not found");

    var doc = global.document;
    var size = Math.max(16, options.size != null ? options.size : 44);
    var color = options.color != null ? options.color : null;
    var label = options.label != null ? String(options.label) : null;
    var durationMs = Math.max(120, options.durationMs != null ? options.durationMs : 700);
    var restMs = Math.max(0, options.restMs != null ? options.restMs : 0);
    var onComplete = typeof options.onComplete === "function" ? options.onComplete : null;
    var autoStart = options.autoStart !== false;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-successcheck");

    var mark = doc.createElement("span");
    mark.className = "tsc-mark";
    if (color != null) mark.style.color = color;
    mark.innerHTML =
      "<svg viewBox='0 0 36 36' width='" + size + "' height='" + size +
      "' fill='none' aria-hidden='true'>" +
      "<circle class='tsc-ring' cx='18' cy='18' r='15.5' pathLength='100' " +
      "stroke='currentColor' stroke-width='2.5' stroke-linecap='round' " +
      "transform='rotate(-90 18 18)'/>" +
      "<path class='tsc-tick' d='M11 18.7l4.6 4.6L25 13.6' pathLength='100' " +
      "stroke='currentColor' stroke-width='2.5' stroke-linecap='round' " +
      "stroke-linejoin='round'/></svg>";
    el.appendChild(mark);

    var labelEl = null;
    if (label != null) {
      labelEl = doc.createElement("span");
      labelEl.className = "tsc-label";
      labelEl.textContent = label;
      el.appendChild(labelEl);
    }

    var ring = mark.querySelector(".tsc-ring");
    var tick = mark.querySelector(".tsc-tick");
    var anims = [];
    var repeatTimer = null;
    var running = false;

    /* The ring draws over the first 60% of the shot; the check starts at
       45% (overlapping, so the two moves read as one gesture) and lands
       at 100%. The label fades in after everything, on its own beat. */
    var RING_END = 0.6, TICK_START = 0.45;
    var ringMs = Math.round(durationMs * RING_END);
    var tickMs = Math.round(durationMs * (1 - TICK_START));
    var tickDelay = Math.round(durationMs * TICK_START);

    function paintRest() {
      ring.style.strokeDasharray = "none";
      ring.style.strokeDashoffset = "0";
      tick.style.strokeDasharray = "none";
      tick.style.strokeDashoffset = "0";
      if (labelEl) labelEl.style.opacity = "1";
    }

    function reset() {
      ring.style.strokeDasharray = "100 100";
      ring.style.strokeDashoffset = "100";
      tick.style.strokeDasharray = "100 100";
      tick.style.strokeDashoffset = "100";
      if (labelEl) labelEl.style.opacity = "0";
    }

    function play() {
      if (reduced) { paintRest(); if (onComplete) onComplete(); return; }
      stop();
      running = true;
      reset();
      void ring.getBoundingClientRect(); /* flush so the dash reset holds */
      anims.push(ring.animate(
        [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }],
        { duration: ringMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }));
      var tickAnim = tick.animate(
        [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }],
        { duration: tickMs, delay: tickDelay,
          easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      anims.push(tickAnim);
      if (labelEl) {
        anims.push(labelEl.animate(
          [{ opacity: 0, transform: "translateX(-4px)" },
           { opacity: 1, transform: "translateX(0)" }],
          { duration: 240, delay: durationMs + 60,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }));
      }
      tickAnim.addEventListener("finish", function () {
        running = false;
        if (onComplete) onComplete();
        if (restMs > 0) {
          repeatTimer = global.setTimeout(function () { play(); }, restMs);
        }
      });
    }

    function stop() {
      for (var i = 0; i < anims.length; i++) if (anims[i].cancel) anims[i].cancel();
      anims = [];
      if (repeatTimer != null) { global.clearTimeout(repeatTimer); repeatTimer = null; }
      running = false;
      if (reduced) paintRest();
    }

    if (reduced) paintRest();
    else if (autoStart) reset();
    if (autoStart) play();

    return {
      el: el,
      play: play,
      stop: stop,
      destroy: function () {
        stop();
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-successcheck");
      },
      isRunning: function () { return running; }
    };
  }

  global.SuccessCheckLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
