/*!
 * LightLinesLoader — thin vertical lines travelling past, like a hairline curtain
 * with depth. The third scene style: a few absolutely positioned rules whose
 * heights and speeds differ, so the field never looks periodic.
 * Sibling style module, container-based. Needs only lightlines.css.
 *
 *   var l = LightLinesLoader.create(el, { count: 7 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   count      (default 7)       lines
   *   durationMs (default 7000)    one fall
   *   color      (default null)
   *   opacity    (default 0.4)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("LightLinesLoader.create: container not found");

    var doc = global.document;
    var count = Math.max(1, Math.min(24, Number(options.count) || 7));
    var durationMs = Math.max(600, options.durationMs != null ? options.durationMs : 7000);
    var opacity = options.opacity != null ? Number(options.opacity) : 0.4;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-lightlines");
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--tll-opacity", String(opacity));
    if (options.color) el.style.setProperty("--tll-color", String(options.color));
    el.innerHTML = "";

    var lines = [];
    for (var i = 0; i < count; i++) {
      var line = doc.createElement("span");
      line.className = "tll-line";
      // uneven placement and speed: a periodic field reads as a pattern, an
      // uneven one reads as light
      var seed = (i * 37 % 100) / 100;
      line.style.left = (6 + seed * 88).toFixed(2) + "%";
      line.style.setProperty("--tll-dur", Math.round(durationMs * (0.7 + seed * 0.9)) + "ms");
      line.style.setProperty("--tll-delay", "-" + Math.round(seed * durationMs) + "ms");
      line.style.height = (30 + seed * 55).toFixed(0) + "%";
      el.appendChild(line);
      lines.push(line);
    }

    if (reducedMotion) el.classList.add("is-still");

    return {
      el: el,
      lines: lines,
      isRunning: function () { return !reducedMotion && document.body.contains(el); },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-lightlines", "is-still");
        el.removeAttribute("aria-hidden");
        el.style.removeProperty("--tll-opacity");
        el.style.removeProperty("--tll-color");
      }
    };
  }

  if (global.LightLinesLoader) {
    global.LightLinesLoader.create = create;
    global.LightLinesLoader.wrap = create;
  } else {
    global.LightLinesLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
