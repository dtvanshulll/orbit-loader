/*!
 * SwitchLoader — the toggle switch, as motion: the thumb slides the
 * track while the track shifts to the accent color and a Lucide check
 * draws inside the thumb on turn-on, fading quickly on turn-off —
 * un-drawing a check reads as flicker, a fade reads as state.
 * Sibling style module, container-based. Needs only switch.css; does
 * NOT require orbit-loader.js.
 *
 * One-shot, triggered:
 *   sw.onOff(true);   // alias on()
 *   sw.toggle();      // the common case — or just click the switch
 * The switch is a real button (role="switch", aria-checked), so
 * Space and Enter work natively.
 * start() runs the demo loop (toggle, rest, toggle, rest).
 *
 * Usage:
 *   var sw = SwitchLoader.create(box, { color: '#788c5d' });
 *   sw.toggle();
 *
 * Accessibility: the track is a <button role="switch"> with
 * aria-checked kept truthful; the check SVG is aria-hidden — the
 * motion is decoration, the state is announced by the role.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /* Lucide `check` geometry, drawn inside the thumb when on. */
  var CHECK_D = "M5 12 L10 17 L19 7";

  /**
   * Build a switch in `el` (an element or selector string).
   *
   * options:
   *   on         (default false)       initial state
   *   color      (default null)        accent; omit for currentColor
   *   check      (default true)        draw a check inside the thumb
   *   label      (default 'Toggle')    the switch's aria-label
   *   durationMs (default 240)         the check draw (the thumb and
   *                                    track ride CSS transitions)
   *   restMs     (default 1600)        the demo loop's pause per state
   *   autoStart  (default true)        run the demo loop immediately
   *
   * Reduced motion is checked once at creation: if set, the thumb and
   * track snap and the check appears without drawing.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("SwitchLoader.create: container not found");
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 240);
    var restMs = options.restMs != null ? options.restMs : 1600;
    var withCheck = options.check !== false;
    var autoStart = options.autoStart !== false;

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-switch");

    // The switch: a real button, so Space/Enter toggle it natively.
    var track = document.createElement("button");
    track.type = "button";
    track.setAttribute("role", "switch");
    track.setAttribute("aria-checked", "false");
    track.className = "tsw-track";
    if (options.label != null) track.setAttribute("aria-label", options.label);
    var thumb = document.createElement("span");
    thumb.className = "tsw-thumb";
    track.appendChild(thumb);
    var check = document.createElementNS(SVG_NS, "svg");
    check.setAttribute("class", "tsw-check");
    check.setAttribute("viewBox", "0 0 24 24");
    check.setAttribute("aria-hidden", "true");
    var checkPath = document.createElementNS(SVG_NS, "path");
    checkPath.setAttribute("d", CHECK_D);
    check.appendChild(checkPath);
    thumb.appendChild(check);
    // Clicks toggle — Space/Enter already work via the native button.
    track.addEventListener("click", function () { toggle(); });
    el.appendChild(track);

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("tsw-no-anim");

    var isOn = false;
    var anims = [];
    var timer = null;
    var running = false;

    function track2(anim) {
      if (!anim) return null;
      anims.push(anim);
      anim.addEventListener("finish", function () {
        var i = anims.indexOf(anim);
        if (i >= 0) anims.splice(i, 1);
      });
      return anim;
    }

    /** Draw the check inside the thumb (turn-on only; turn-off fades
        it via the state class — un-drawing reads as flicker). */
    function drawCheck() {
      if (!withCheck || reducedMotion) return;
      var len = checkPath.getTotalLength();
      checkPath.style.strokeDasharray = len + " " + len;
      checkPath.style.strokeDashoffset = len;
      var anim = checkPath.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: durationMs, delay: durationMs * 0.4,
          easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      anim.onfinish = function () { checkPath.style.strokeDashoffset = 0; };
      track2(anim);
    }

    /** Turn on: state class drives the thumb slide and track color
        (CSS transitions retarget cleanly mid-flight); the check draws. */
    function on() {
      if (isOn) return;
      isOn = true;
      track.classList.add("is-on");
      track.setAttribute("aria-checked", "true");
      drawCheck();
    }

    /** Turn off: slide back, track color out, check fades. */
    function off() {
      if (!isOn) return;
      isOn = false;
      track.classList.remove("is-on");
      track.setAttribute("aria-checked", "false");
      checkPath.style.strokeDasharray = "";
      checkPath.style.strokeDashoffset = "";
    }

    /** Toggle — the common case, and what clicks/Space/Enter hit. */
    function toggle() { if (isOn) off(); else on(); }
    function onOff(v) { if (v) on(); else off(); }
    function isOnNow() { return isOn; }

    // Demo loop: toggle, rest, toggle, rest.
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
      if (track.parentNode) track.parentNode.removeChild(track);
      el.classList.remove("orbit-loader-switch");
      if (options.color != null) el.style.color = prevColor;
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running || anims.length > 0; }

    // The documented `on` option is the INITIAL state — apply it before
    // anything else, mirroring checkbox's `if (options.checked) check();`.
    // It was documented but never read, so `{ on: true }` rendered off.
    if (options.on) on();
    if (autoStart) start();

    return {
      el: el,
      track: track,
      thumb: thumb,
      check: check,
      on: on,
      off: off,
      toggle: toggle,
      onOff: onOff,
      isOn: isOnNow,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.SwitchLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
