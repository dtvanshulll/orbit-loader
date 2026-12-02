/*!
 * SparklineLoader — a tiny trend line that draws itself once, left to right,
 * then holds. Charts in a UI are judged by their shape; the draw is only there
 * to say "these are the last twelve readings", so it plays once and stops.
 * Sibling style module, container-based. Needs only sparkline.css.
 *
 *   var s = SparklineLoader.create(el, { values: [3, 5, 4, 8, 7, 11] });
 */
(function (global) {
  "use strict";
  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * options:
   *   values     (default [2,4,3,6,5,8,7])  numbers, any range
   *   width      (default 96)  px
   *   height     (default 28)  px
   *   durationMs (default 700)
   *   color      (default null)
   *   area       (default true)  a faint fill under the line
   *   label      (default auto)  aria-label; defaults to a
   *                              "Trend: a to b" summary of values
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SparklineLoader.create: container not found");

    var doc = global.document;
    var values = options.values && options.values.length > 1 ? options.values.slice() : [2, 4, 3, 6, 5, 8, 7];
    var width = Math.max(12, options.width != null ? options.width : 96);
    var height = Math.max(8, options.height != null ? options.height : 28);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 700);
    var area = options.area !== false;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-sparkline");
    // The chart is aria-hidden, so the container must carry the meaning
    // in text — every other value-bearing style in the group does. A
    // caller-supplied label wins; the default summarizes the trend.
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", options.label != null ? String(options.label) :
      "Trend: " + values[0] + " to " + values[values.length - 1]);

    var svg = doc.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("tsp2-svg");
    el.appendChild(svg);

    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    var span = max - min || 1;
    var pad = 2;
    var step = (width - pad * 2) / (values.length - 1);
    var pts = [];
    for (var i = 0; i < values.length; i++) {
      pts.push([pad + i * step, height - pad - ((values[i] - min) / span) * (height - pad * 2)]);
    }
    var d = "M" + pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" L");

    if (area) {
      var fill = doc.createElementNS(SVG_NS, "path");
      fill.setAttribute("d", d + " L" + (width - pad) + "," + (height - pad) + " L" + pad + "," + (height - pad) + " Z");
      fill.setAttribute("class", "tsp2-area");
      svg.appendChild(fill);
    }

    var line = doc.createElementNS(SVG_NS, "path");
    line.setAttribute("d", d);
    line.setAttribute("class", "tsp2-line");
    svg.appendChild(line);

    var anim = null;

    function play() {
      if (reducedMotion) return;
      var len = 0;
      try { len = line.getTotalLength(); } catch (err) { len = width * 2; }
      line.style.strokeDasharray = len + " " + len;
      line.style.strokeDashoffset = len;
      anim = line.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    if (options.autoStart !== false) play();

    return {
      el: el,
      svg: svg,
      play: play,
      /** The rendered data, so a consumer building its own accessible
          table/tooltip doesn't keep a second copy of the same array. */
      values: function () { return values.slice(); },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        if (svg.parentNode) svg.parentNode.removeChild(svg);
        el.classList.remove("orbit-loader-sparkline");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.style.color = prevColor;
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.SparklineLoader) {
    global.SparklineLoader.create = create;
    global.SparklineLoader.wrap = create;
  } else {
    global.SparklineLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
