/*!
 * CountdownLoader — a countdown whose digits tick without a per-frame loop:
 * one timeout per second, and the last ten seconds carry a quiet emphasis.
 * It reads the clock rather than decrementing a variable, so a tab that was
 * throttled in the background still shows the right time when it returns.
 * Sibling style module, container-based. Needs only countdown.css.
 *
 *   var c = CountdownLoader.create(el, { seconds: 90, onDone: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   seconds    (default 30)     from here down to zero
   *   format     (default "mm:ss") "mm:ss" | "ss"
   *   warnAt     (default 10)     seconds at which it turns warm
   *   onDone     (default null)
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CountdownLoader.create: container not found");

    var doc = global.document;
    var total = Math.max(0, Math.round(Number(options.seconds) || 0));
    var format = options.format === "ss" ? "ss" : "mm:ss";
    var warnAt = Math.max(0, options.warnAt != null ? options.warnAt : 10);
    var onDone = typeof options.onDone === "function" ? options.onDone : null;

    el.classList.add("orbit-loader-countdown");
    el.setAttribute("role", "timer");
    el.setAttribute("aria-live", "off");

    var value = doc.createElement("span");
    value.className = "tcd-value";
    el.appendChild(value);

    var deadline = 0;
    var timer = null;
    var remaining = total;

    function fmt(secs) {
      if (format === "ss") return String(secs);
      var m = Math.floor(secs / 60);
      var s = secs % 60;
      return m + ":" + (s < 10 ? "0" + s : s);
    }

    function tick() {
      var left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      if (left !== remaining) {
        remaining = left;
        value.textContent = fmt(left);
        el.classList.toggle("is-low", left <= warnAt && left > 0);
      }
      if (left <= 0) {
        stop();
        el.classList.add("is-done");
        if (onDone) onDone();
        return;
      }
      timer = global.setTimeout(tick, 200);
    }

    function start() {
      if (timer != null) return;
      deadline = Date.now() + remaining * 1000;
      el.classList.remove("is-done");
      tick();
    }

    function stop() {
      if (timer != null) { global.clearTimeout(timer); timer = null; }
    }

    value.textContent = fmt(remaining);
    el.classList.toggle("is-low", remaining <= warnAt && remaining > 0);
    if (options.autoStart !== false && remaining > 0) start();

    return {
      el: el,
      start: start,
      stop: stop,
      remaining: function () { return remaining; },
      set: function (secs) {
        stop();
        remaining = Math.max(0, Math.round(Number(secs) || 0));
        value.textContent = fmt(remaining);
        el.classList.remove("is-done");
        el.classList.toggle("is-low", remaining <= warnAt && remaining > 0);
      },
      /** Truthful: a live countdown is running; a stopped one is not. */
      isRunning: function () { return timer != null; },
      destroy: function () {
        stop();
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-countdown", "is-low", "is-done");
        el.removeAttribute("role");
        el.removeAttribute("aria-live");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.CountdownLoader) {
    global.CountdownLoader.create = create;
    global.CountdownLoader.wrap = create;
  } else {
    global.CountdownLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
