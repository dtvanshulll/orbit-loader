/*!
 * CheckboxLoader — the checkbox, as motion: the Lucide check draws
 * itself inside the box on tick while the border shifts to the accent
 * color, and fades quickly on untick — un-drawing a check reads as
 * flicker, a fade reads as state (same reasoning as the switch).
 * Sibling style module, container-based. Needs only checkbox.css; does
 * NOT require orbit-loader.js.
 *
 * One-shot, triggered:
 *   cb.check();       // draw the check
 *   cb.uncheck();     // fade it out
 *   cb.toggle();      // the common case — or just click the box
 * The box is a real button (role="checkbox", aria-checked), so Space
 * and Enter work natively.
 * start() runs the demo loop (tick, rest, untick, rest).
 *
 * Usage:
 *   var cb = CheckboxLoader.create(box, { color: '#788c5d' });
 *   cb.toggle();
 *
 * Accessibility: the box is a <button role="checkbox"> with
 * aria-checked kept truthful; the check SVG is aria-hidden — the
 * motion is decoration, the state is announced by the role.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /* Lucide `check` geometry — the same stroke the switch draws, so
     the two controls read as one family on a settings page. */
  var CHECK_D = "M5 12 L10 17 L19 7";

  /**
   * Build a checkbox in `el` (an element or selector string).
   *
   * options:
   *   checked    (default false)      initial state
   *   color      (default null)       accent; omit for currentColor
   *   check      (default true)       draw a check inside the box
   *   label      (default 'Checkbox') the box's aria-label
   *   durationMs (default 260)        the check draw (the border
   *                                    color rides a CSS transition)
   *   restMs     (default 1600)       the demo loop's pause per state
   *   autoStart  (default true)       run the demo loop immediately
   *
   * Reduced motion is checked once at creation: if set, the border
   * snaps and the check appears without drawing.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("CheckboxLoader.create: container not found");
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 260);
    var restMs = options.restMs != null ? options.restMs : 1600;
    var withCheck = options.check !== false;
    var autoStart = options.autoStart !== false;

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-checkbox");

    // The box: a real button, so Space/Enter tick it natively.
    var box = document.createElement("button");
    box.type = "button";
    box.setAttribute("role", "checkbox");
    box.setAttribute("aria-checked", "false");
    box.className = "tcb-box";
    if (options.label != null) box.setAttribute("aria-label", options.label);
    var checkSvg = document.createElementNS(SVG_NS, "svg");
    checkSvg.setAttribute("class", "tcb-check");
    checkSvg.setAttribute("viewBox", "0 0 24 24");
    checkSvg.setAttribute("aria-hidden", "true");
    var checkPath = document.createElementNS(SVG_NS, "path");
    checkPath.setAttribute("d", CHECK_D);
    checkSvg.appendChild(checkPath);
    box.appendChild(checkSvg);
    // Clicks tick — Space/Enter already work via the native button.
    box.addEventListener("click", function () { toggle(); });
    el.appendChild(box);

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("tcb-no-anim");

    var isChecked = false;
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

    /** Draw the check inside the box (tick only; untick fades it via
        the state class — un-drawing reads as flicker). */
    function drawCheck() {
      if (!withCheck || reducedMotion) return;
      var len = checkPath.getTotalLength();
      checkPath.style.strokeDasharray = len + " " + len;
      checkPath.style.strokeDashoffset = len;
      var anim = checkPath.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      anim.onfinish = function () { checkPath.style.strokeDashoffset = 0; };
      track(anim);
    }

    /** Tick: state class drives the border color (a CSS transition
        retargets cleanly mid-flight); the check draws. */
    function check() {
      if (isChecked) return;
      isChecked = true;
      box.classList.add("is-on");
      box.setAttribute("aria-checked", "true");
      drawCheck();
    }

    /** Untick: border color out, check fades. */
    function uncheck() {
      if (!isChecked) return;
      isChecked = false;
      box.classList.remove("is-on");
      box.setAttribute("aria-checked", "false");
      checkPath.style.strokeDasharray = "";
      checkPath.style.strokeDashoffset = "";
    }

    /** Toggle — the common case, and what clicks/Space/Enter hit. */
    function toggle() { if (isChecked) uncheck(); else check(); }
    function setChecked(v) { if (v) check(); else uncheck(); }
    function isOnNow() { return isChecked; }

    // Demo loop: tick, rest, untick, rest.
    function demoStep() { toggle(); }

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
      if (box.parentNode) box.parentNode.removeChild(box);
      el.classList.remove("orbit-loader-checkbox");
      if (options.color != null) el.style.color = prevColor;
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running || anims.length > 0; }

    if (options.checked) check();
    if (autoStart) start();

    return {
      el: el,
      box: box,
      checkEl: checkSvg,
      check: check,
      uncheck: uncheck,
      toggle: toggle,
      setChecked: setChecked,
      isChecked: isOnNow,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.CheckboxLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
