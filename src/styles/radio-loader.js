/*!
 * RadioLoader — the radio group, as motion: choosing an option draws
 * that radio's ring (once — the first selection draws it, later ones
 * just move) while its dot scales in with a slight overshoot, and the
 * previously chosen dot fades out. A lone radio is meaningless, so
 * this style is a group: pass `items` and it renders the whole set
 * with real radio semantics.
 * Sibling style module, container-based. Needs only radio.css; does
 * NOT require orbit-loader.js.
 *
 * One-shot, triggered:
 *   rd.select(i);     // choose option i
 *   rd.value();       // the current index
 * Clicks choose; ArrowUp/Down/Left/Right walk the group (roving
 * tabindex, radio convention), Space/Enter choose the focused option.
 * start() runs the demo loop (cycle through the items).
 *
 * Usage:
 *   var rd = RadioLoader.create(box, { items: ['Basic', 'Pro', 'Team'] });
 *   rd.select(1);
 *
 * Accessibility: the group is role="radiogroup", each option a
 * <button role="radio"> with aria-checked kept truthful and roving
 * tabindex — the motion is decoration, the state is announced.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * Build a radio group in `el` (an element or selector string).
   *
   * options:
   *   items      (required)          the choice labels, in order
   *   value      (default 0)         initially selected index
   *   color      (default null)      accent; omit for currentColor
   *   label      (default 'Radio group') the group's aria-label
   *   durationMs (default 240)       the ring draw / dot scale
   *   restMs     (default 1600)      the demo loop's pause per step
   *   autoStart  (default true)      run the demo loop immediately
   *
   * Reduced motion is checked once at creation: if set, the ring
   * appears without drawing and the dot snaps in.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("RadioLoader.create: container not found");
    var items = options.items;
    if (!items || !items.length || typeof items.join !== "function") {
      throw new Error("RadioLoader.create: `items` (an array of choice labels) is required — a lone radio is meaningless");
    }
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 240);
    var restMs = options.restMs != null ? options.restMs : 1600;
    var autoStart = options.autoStart !== false;

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-radio");

    // The group: role=radiogroup, options are real buttons.
    var group = document.createElement("div");
    group.setAttribute("role", "radiogroup");
    group.className = "trd-group";
    if (options.label != null) group.setAttribute("aria-label", options.label);
    el.appendChild(group);

    var buttons = [];
    var rings = [];     // the ring <circle> per option
    var drawn = [];     // whether the ring has drawn itself once
    for (var i = 0; i < items.length; i++) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.className = "trd-option";
      btn.tabIndex = -1;

      var circle = document.createElement("span");
      circle.className = "trd-circle";
      var svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("class", "trd-ring");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      var ring = document.createElementNS(SVG_NS, "circle");
      ring.setAttribute("cx", "12");
      ring.setAttribute("cy", "12");
      ring.setAttribute("r", "9");
      svg.appendChild(ring);
      var dot = document.createElement("span");
      dot.className = "trd-dot";
      circle.appendChild(svg);
      circle.appendChild(dot);

      var text = document.createElement("span");
      text.className = "trd-text";
      text.textContent = items[i];

      btn.appendChild(circle);
      btn.appendChild(text);
      // Clicks choose; keyboard is wired once on the group below.
      (function (idx) {
        btn.addEventListener("click", function () { select(idx); });
      })(i);
      group.appendChild(btn);
      buttons.push(btn);
      rings.push(ring);
      drawn.push(false);
    }

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("trd-no-anim");

    var current = -1;
    var anims = [];
    var timer = null;
    var running = false;

    function track(anim) {
      if (!anim) return null;
      anims.push(anim);
      anim.addEventListener("finish", function () {
        var i = anims.indexOf(anim);
        if (i >= 0) anims.splice(i, 1);
      });
      return anim;
    }

    /** Draw a ring the first time its radio is chosen (later choices
        only move the dot — re-drawing a settled ring reads as noise). */
    function drawRing(i) {
      if (drawn[i] || reducedMotion) return;
      drawn[i] = true;
      var ring = rings[i];
      var len = ring.getTotalLength();
      ring.style.strokeDasharray = len + " " + len;
      ring.style.strokeDashoffset = len;
      var anim = ring.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      anim.onfinish = function () { ring.style.strokeDashoffset = 0; };
      track(anim);
    }

    /** Roving tabindex: the checked (or focused) option is tabbable. */
    function retab(focusIdx) {
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].tabIndex = i === focusIdx ? 0 : -1;
      }
    }

    /** Choose option i: the old dot fades (state class), the new
        ring draws (first time) and its dot scales in. */
    function select(i) {
      if (i < 0 || i >= buttons.length || i === current) return;
      if (current >= 0) {
        buttons[current].classList.remove("is-on");
        buttons[current].setAttribute("aria-checked", "false");
      }
      current = i;
      buttons[i].classList.add("is-on");
      buttons[i].setAttribute("aria-checked", "true");
      retab(i);
      drawRing(i);
    }

    function value() { return current; }

    /** Arrow-key walking: the radio convention — arrows move both
        focus and selection, wrapping at the ends. */
    function onKey(e) {
      var delta = 0;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") delta = 1;
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") delta = -1;
      else return;
      e.preventDefault();
      var next = current < 0 ? 0 : (current + delta + buttons.length) % buttons.length;
      select(next);
      buttons[next].focus();
    }
    group.addEventListener("keydown", onKey);

    // Demo loop: cycle through the items.
    function demoStep() {
      select(current < 0 ? 0 : (current + 1) % buttons.length);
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
      while (anims.length) {
        var a = anims.pop();
        if (a && a.cancel) a.cancel();
      }
      if (group.parentNode) group.parentNode.removeChild(group);
      el.classList.remove("orbit-loader-radio");
      if (options.color != null) el.style.color = prevColor;
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running || anims.length > 0; }

    // Initial selection is applied silently — a settled state, not a
    // played animation: the ring counts as drawn and never crawls.
    var initial = options.value != null ? options.value : 0;
    if (initial >= 0 && initial < buttons.length) {
      current = initial;
      buttons[initial].classList.add("is-on");
      buttons[initial].setAttribute("aria-checked", "true");
      drawn[initial] = true;
      retab(initial);
    }

    if (autoStart) start();

    return {
      el: el,
      group: group,
      buttons: buttons,
      select: select,
      value: value,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.RadioLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
