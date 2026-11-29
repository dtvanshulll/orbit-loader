/*!
 * TraceLoop internals — shared rAF ticker (OPTIMISATIONS.md #1).
 *
 * One requestAnimationFrame loop for the whole library instead of one per
 * animated instance. Styles with a genuine per-frame need (path measurement,
 * canvas fields, physics) subscribe here; the ticker starts on the first
 * subscriber and stops itself when the last leaves, so an idle page runs no
 * loop at all and a page with forty animated instances runs exactly one.
 *
 * The browser already pauses rAF for hidden tabs, so offscreen cost falls
 * out of this for free; styles that pause explicitly keep doing so by
 * unsubscribing rather than by guarding a flag.
 *
 * Vanilla ES5, window-global, no dependencies.
 */
(function (global) {
  "use strict";
  var api = global.TraceLoopInternals = global.TraceLoopInternals || {};

  var subs = [];
  var rafId = null;
  var last = 0;

  function frame(now) {
    rafId = null;
    // One dt for everyone: a subscriber that runs long cannot skew its
    // neighbours' clocks, and a synthetic now (tests) moves the whole
    // system together.
    var dt = last ? Math.min(100, now - last) : 16.7;
    last = now;
    // Copy: a subscriber may unsubscribe (or subscribe) during dispatch.
    var batch = subs.slice();
    for (var i = 0; i < batch.length; i++) {
      try { batch[i](now, dt); }
      catch (e) { /* one broken subscriber must not stop the others */ }
    }
    if (subs.length) rafId = (global.requestAnimationFrame || global.setTimeout)(frame);
    else last = 0;
  }

  function ensure() {
    if (rafId == null && subs.length) {
      last = 0;
      rafId = (global.requestAnimationFrame || global.setTimeout)(frame);
    }
  }

  /**
   * Subscribe a per-frame callback. It receives (nowMs, dtMs) each frame.
   * Returns an unsubscribe function; calling it twice is harmless.
   */
  api.tickerAdd = function (fn) {
    if (typeof fn !== "function") throw new Error("tickerAdd: fn must be a function");
    if (subs.indexOf(fn) < 0) subs.push(fn);
    ensure();
    var done = false;
    return function () {
      if (done) return;
      done = true;
      var i = subs.indexOf(fn);
      if (i >= 0) subs.splice(i, 1);
      if (!subs.length && rafId != null) {
        (global.cancelAnimationFrame || global.clearTimeout)(rafId);
        rafId = null;
        last = 0;
      }
    };
  };

  /** Number of live subscribers — introspection for tests and the MCP. */
  api.tickerCount = function () { return subs.length; };

  /**
   * Advance every subscriber once with a synthetic timestamp — the
   * deterministic path for headless runs, where rAF is starved. Mirrors
   * the style-level step(ms) contract at the system level.
   */
  api.tickerStep = function (ms) {
    var now = ms != null ? ms : (global.performance ? global.performance.now() : Date.now());
    frame(now);
  };
})(typeof window !== "undefined" ? window : this);
