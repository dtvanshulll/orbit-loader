/*!
 * PressLoader — the press: the element dips to 0.96 under the pointer and
 * settles back on release. The canonical touch feedback — a pressed control
 * that does not answer the hand feels broken, and a colour-only answer is
 * too quiet to read. Scale IS the acknowledgement.
 *
 *   var press = PressLoader.create('.save', {});
 *   press.press();   // one-shot dip, for demos and tests
 *
 * The element you hand it is the element that moves — create() and wrap()
 * are the same call. By default the style binds pointerdown/pointerup
 * itself and answers every press; `bind: false` leaves the element alone
 * and the controller drives it.
 *
 * A disabled control never scales: a control that cannot act must not
 * pretend to respond.
 *
 * Timing follows the house tiers: the dip is 150ms ease-out (a press is
 * instant feedback, not a transition), the release settles 220ms on the
 * canonical spring — a physical object returning to rest, not a fade.
 * Reduced motion: no dip at all; the control answers through its own
 * active styles instead.
 */
(function (global) {
  "use strict";

  var EASE_OUT = "cubic-bezier(0.2, 0, 0.2, 1)";
  var SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

  /**
   * Press `el`. `el` is an element or a selector string.
   *
   * options:
   *   scale      (default 0.96)  the pressed scale, 0.9–0.99
   *   pressMs    (default 150)   the dip down
   *   settleMs   (default 220)   the release back
   *   bind       (default true)  answer pointerdown/pointerup on the element
   *   autoStart  (default true)  with bind, listeners attach at creation
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("PressLoader.create: element not found");

    var scale = options.scale != null ? Math.max(0.9, Math.min(0.99, options.scale)) : 0.96;
    var pressMs = Math.max(1, options.pressMs != null ? options.pressMs : 150);
    var settleMs = Math.max(1, options.settleMs != null ? options.settleMs : 220);
    var bindOn = options.bind !== false;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var anim = null;
    var pressed = false;
    var running = false;

    function disabled() {
      return el.disabled === true || el.getAttribute("aria-disabled") === "true";
    }

    /* One shot: dip to the pressed scale and hold there until release()
       settles it back. Interruptible — a new press cancels whatever is
       mid-flight, the way a fast tapper never waits for the settle. */
    function press() {
      if (reduced || disabled()) return;
      if (anim) anim.cancel();
      running = true;
      pressed = true;
      anim = el.animate(
        [{ transform: "scale(1)" }, { transform: "scale(" + scale + ")" }],
        { duration: pressMs, easing: EASE_OUT, fill: "forwards" });
    }

    function release() {
      if (!pressed) return;
      pressed = false;
      if (anim) anim.cancel();
      running = false;
      anim = el.animate(
        [{ transform: "scale(" + scale + ")" }, { transform: "scale(1)" }],
        { duration: settleMs, easing: SPRING });
      anim.addEventListener("finish", function () {
        if (anim) { anim.cancel(); anim = null; }
      });
    }

    function onDown(e) {
      if (el.contains(e.target) || e.target === el) press();
    }
    function onUp() { release(); }

    if (bindOn && !reduced) {
      el.addEventListener("pointerdown", onDown);
      global.addEventListener("pointerup", onUp);
      global.addEventListener("pointercancel", onUp);
    }

    function stop() {
      if (anim) { anim.cancel(); anim = null; }
      pressed = false;
      running = false;
      el.style.transform = "";
    }

    if (options.autoStart !== false && !bindOn) press(); // drive-it-yourself mode

    return {
      el: el,
      press: press,
      release: release,
      stop: stop,
      destroy: function () {
        stop();
        if (bindOn) {
          el.removeEventListener("pointerdown", onDown);
          global.removeEventListener("pointerup", onUp);
          global.removeEventListener("pointercancel", onUp);
        }
      },
      isRunning: function () { return running; }
    };
  }

  global.PressLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
