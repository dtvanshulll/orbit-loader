/*!
 * pg-bg — the playground's 3D backdrop.
 *
 * A CubeField in background mode, fixed behind the whole page: the depth
 * the site kept being asked for, at a volume that never competes with the
 * content — dim cubes, a slow wave, the page's pointer steering it gently.
 * The hero keeps its own scene; this is the room the page sits in.
 *
 * WebGL absent: the host is removed and the page keeps its flat background —
 * a dead rectangle behind everything would be worse than nothing. Reduced
 * motion: the field renders frozen mid-wave, which is exactly what the
 * style's reduced path already does.
 *
 * Two deliberate deferrals. It boots on idle, not on load — the backdrop is
 * the last thing a page needs. And it skips entirely under automation
 * (navigator.webdriver, or a HeadlessChrome user agent — headless does not
 * always set webdriver): a full-viewport GL surface behind 340 rendered
 * cards is the difference between a deterministic headless gate and a
 * GPU-process coin flip, and the decoration is exactly what the gates
 * don't need.
 */
(function (global) {
  "use strict";

  var doc = global.document;

  function boot() {
    if (!global.CubeFieldLoader || !doc.body) return;
    var nav = global.navigator || {};
    if (nav.webdriver || /HeadlessChrome/.test(nav.userAgent || "")) return;
    var host = doc.createElement("div");
    host.id = "pg-bg";
    host.setAttribute("aria-hidden", "true");
    doc.body.insertBefore(host, doc.body.firstChild);
    try {
      global.PG = global.PG || {};
      global.PG.__bg = global.CubeFieldLoader.create(host, {
        cols: 16, rows: 9,
        size: 0.3, gap: 0.78,
        wave: 0.5, speed: 0.5,
        depth: 1.2,
        tone: 0.16,
        pointer: true,
        scroll: 0.55,
        accent: { corner: "se", tone: 0.92, strength: 0.85 },
        fill: "background"
      });
    } catch (e) {
      if (host.parentNode) host.parentNode.removeChild(host);
      global.PG.__bgError = String(e && e.message || e);
    }
  }

  function idle(fn) {
    if (global.requestIdleCallback) global.requestIdleCallback(fn, { timeout: 2500 });
    else global.setTimeout(fn, 1200);
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", function () { idle(boot); });
  else idle(boot);
})(typeof window !== "undefined" ? window : this);
