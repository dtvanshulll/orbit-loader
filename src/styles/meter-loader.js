/*!
 * MeterLoader — a level meter: a determinate bar for a value that is not
 * progress (disk used, signal strength, stock level). ProgressLoader animates
 * toward a goal; this one simply shows where a quantity sits, and fills once
 * when it appears.
 * Sibling style module, container-based. Needs only meter.css.
 *
 *   var m = MeterLoader.create(el, { value: 68, tone: "warn" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   value      (default 0)     0–100
   *   tone       (default "auto") "auto" | "ok" | "warn" | "bad"
   *   warnAt     (default 70)    auto-tone warn threshold, 0-100
   *   badAt      (default 90)    auto-tone bad threshold, 0-100
   *   thickness  (default 6)     px
   *   durationMs (default 600)
   *   label      (default "Level")
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("MeterLoader.create: container not found");

    var doc = global.document;
    var value = Math.max(0, Math.min(100, Number(options.value) || 0));
    var tone = ["auto", "ok", "warn", "bad"].indexOf(options.tone) >= 0 ? options.tone : "auto";
    // Thresholds were hardcoded 70/90; a "disk used" meter wants warn-at-80,
        // so they are options now (countdown's warnAt set the precedent).
    var warnAt = Math.min(100, Math.max(0, options.warnAt != null ? options.warnAt : 70));
    var badAt = Math.min(100, Math.max(0, options.badAt != null ? options.badAt : 90));
    var thickness = Math.max(2, options.thickness != null ? options.thickness : 6);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 600);
    var label = options.label != null ? options.label : "Level";

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-meter");
    el.setAttribute("role", "meter");
    el.setAttribute("aria-label", label);
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", "100");
    el.style.setProperty("--tmeter-thickness", thickness + "px");

    var fill = doc.createElement("span");
    fill.className = "tmeter-fill";
    fill.setAttribute("aria-hidden", "true");
    el.appendChild(fill);

    var anim = null;

    function effectiveTone(v) {
      if (tone !== "auto") return tone;
      return v >= badAt ? "bad" : v >= warnAt ? "warn" : "ok";
    }

    function paint(animate) {
      el.setAttribute("data-tone", effectiveTone(value));
      el.setAttribute("aria-valuenow", String(Math.round(value)));
      var target = "scaleX(" + (value / 100).toFixed(4) + ")";
      if (anim) { anim.cancel(); anim = null; }
      if (animate && !reducedMotion) {
        var from = fill.style.transform || "scaleX(0)";
        fill.style.transform = target;
        anim = fill.animate([{ transform: from }, { transform: target }],
          { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" });
        var mine = anim;
        anim.onfinish = function () { if (anim === mine) anim = null; };
      } else {
        fill.style.transform = target;
      }
    }

    paint(options.autoStart !== false);

    return {
      el: el,
      fill: fill,
      value: function () { return value; },
      set: function (next) {
        var v = Math.max(0, Math.min(100, Number(next) || 0));
        if (v === value) return;
        value = v;
        paint(true);
      },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        if (fill.parentNode) fill.parentNode.removeChild(fill);
        el.classList.remove("orbit-loader-meter");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-valuenow");
        el.removeAttribute("aria-valuemin");
        el.removeAttribute("aria-valuemax");
        el.removeAttribute("data-tone");
        el.style.removeProperty("--tmeter-thickness");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.MeterLoader) {
    global.MeterLoader.create = create;
    global.MeterLoader.wrap = create;
  } else {
    global.MeterLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
