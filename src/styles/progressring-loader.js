/*!
 * ProgressRingLoader — a determinate ring: the arc closes as the value rises.
 * The circular sibling of ProgressLoader (which fills along a path); a ring is
 * what a small dashboard tile needs when a line would be too wide.
 * Sibling style module, container-based. Needs only progressring.css.
 *
 *   var r = ProgressRingLoader.create(el, { value: 72 });
 *   r.set(100);
 */
(function (global) {
  "use strict";
  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * options:
   *   value      (default 0)      0–100
   *   size       (default 44)     px
   *   thickness  (default 4)      px
   *   color      (default null)
   *   track      (default true)   draw the empty track
   *   durationMs (default 700)
   *   label      (default "Progress")
   *   showValue  (default true)   put the number in the middle
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ProgressRingLoader.create: container not found");

    var doc = global.document;
    var value = Math.max(0, Math.min(100, Number(options.value) || 0));
    var size = Math.max(16, options.size != null ? options.size : 44);
    var thickness = Math.max(1, options.thickness != null ? options.thickness : 4);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 700);
    var label = options.label != null ? options.label : "Progress";
    var showValue = options.showValue !== false;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-progressring");
    el.setAttribute("role", "progressbar");
    el.setAttribute("aria-label", label);
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", "100");

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;

    var svg = doc.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.setAttribute("viewBox", "0 0 " + size + " " + size);
    svg.setAttribute("aria-hidden", "true");
    el.appendChild(svg);

    var cx = size / 2, r = (size - thickness) / 2;
    var circumference = 2 * Math.PI * r;

    if (options.track !== false) {
      var track = doc.createElementNS(SVG_NS, "circle");
      track.setAttribute("cx", cx); track.setAttribute("cy", cx); track.setAttribute("r", r);
      track.setAttribute("class", "tpr-track");
      track.style.strokeWidth = thickness;
      svg.appendChild(track);
    }

    var arc = doc.createElementNS(SVG_NS, "circle");
    arc.setAttribute("cx", cx); arc.setAttribute("cy", cx); arc.setAttribute("r", r);
    arc.setAttribute("class", "tpr-arc");
    arc.style.strokeWidth = thickness;
    arc.style.strokeDasharray = circumference + " " + circumference;
    svg.appendChild(arc);

    var num = null;
    if (showValue) {
      num = doc.createElement("span");
      num.className = "tpr-value";
      el.appendChild(num);
    }

    var anim = null;

    function paint(setValue, animate) {
      var offset = circumference * (1 - value / 100);
      arc.style.strokeDashoffset = String(offset);
      el.setAttribute("aria-valuenow", String(Math.round(value)));
      if (num) num.textContent = Math.round(value) + "%";
      if (!animate || reducedMotion) return;
      anim = arc.animate(
        [{ strokeDashoffset: circumference }, { strokeDashoffset: offset }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    paint(value, true);

    return {
      el: el,
      arc: arc,
      value: function () { return value; },
      set: function (next) {
        var v = Math.max(0, Math.min(100, Number(next) || 0));
        if (v === value) return;
        value = v;
        paint(v, true);
      },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-progressring");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-valuenow");
        el.removeAttribute("aria-valuemin");
        el.removeAttribute("aria-valuemax");
        el.style.color = prevColor;
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.ProgressRingLoader) {
    global.ProgressRingLoader.create = create;
    global.ProgressRingLoader.wrap = create;
  } else {
    global.ProgressRingLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
