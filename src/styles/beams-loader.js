/*!
 * BeamsLoader — node to node: draws the connecting path between two DOM
 * elements (or pairs of them) and sends a light along it. Where DotLoader
 * travels a path you already have, this one *measures two elements* and
 * builds the path between them, which is the only way a beam can join a
 * card in one corner to a card in another.
 * Sibling style module, container-based. Needs only beams.css.
 *
 *   var beams = BeamsLoader.create(el, {
 *     pairs: [{ from: "#a", to: "#b" }],
 *     curvature: 0.3, durationMs: 1800
 *   });
 *
 * Why measure instead of take a `d`: the endpoints move with layout, and a
 * hardcoded path is wrong the moment the viewport changes. `refresh()`
 * re-measures; the loader also re-measures on resize.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * options:
   *   pairs       (default [])    [{ from, to }] selectors or elements
   *   from / to                   shorthand for a single pair
   *   curvature   (default 0.28)  how far the quadratic control point bows
   *   durationMs  (default 1800)  one light's travel
   *   delayMs     (default 400)   rest between passes
   *   color       (default null)  stroke color, else currentColor
   *   width       (default 1.5)   stroke width
   *   guide       (default true)  draw the faint path too
   *   autoStart   (default true)
   *   loop        (default true)  keep sending lights
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("BeamsLoader.create: container not found");

    var doc = global.document;
    var curvature = Math.max(0, Math.min(0.9, options.curvature != null ? options.curvature : 0.28));
    var durationMs = Math.max(120, options.durationMs != null ? options.durationMs : 1800);
    var delayMs = Math.max(0, options.delayMs != null ? options.delayMs : 400);
    var width = Math.max(0.5, options.width != null ? options.width : 1.5);
    var guide = options.guide !== false;
    var loop = options.loop !== false;

    var pairs = [];
    if (options.pairs && options.pairs.length) pairs = options.pairs.slice();
    else if (options.from && options.to) pairs = [{ from: options.from, to: options.to }];

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var prevPosition = el.style.position;
    var computed = global.getComputedStyle ? global.getComputedStyle(el).position : "static";
    if (computed === "static") el.style.position = "relative";
    el.classList.add("orbit-loader-beams");
    if (options.color != null) el.style.color = options.color;

    var svg = doc.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "tbeam-layer");
    svg.setAttribute("aria-hidden", "true");
    el.appendChild(svg);

    var beams = [];       // { path, light, len }
    var timer = null;
    var running = false;
    var observers = [];

    function nodeOf(ref) {
      if (!ref) return null;
      if (typeof ref !== "string") return ref;
      // Strictly scoped: two instances can carry the same class names,
      // and the old global-querySelector fallback silently lit up the
      // FIRST instance's endpoints from the second. A ref that isn't
      // inside this box is a caller mistake — skip the pair, don't
      // guess page-wide.
      return el.querySelector(ref);
    }

    /** Both endpoints in the container's own coordinate space. */
    function pointsFor(pair) {
      var a = nodeOf(pair.from), b = nodeOf(pair.to);
      if (!a || !b) return null;
      var box = el.getBoundingClientRect();
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return {
        x1: ra.left + ra.width / 2 - box.left,
        y1: ra.top + ra.height / 2 - box.top,
        x2: rb.left + rb.width / 2 - box.left,
        y2: rb.top + rb.height / 2 - box.top
      };
    }

    function dOf(p) {
      var mx = (p.x1 + p.x2) / 2;
      var my = (p.y1 + p.y2) / 2;
      // Bow the path away from the straight line, so two beams between the
      // same pair of cards never sit on top of each other.
      var dx = p.x2 - p.x1, dy = p.y2 - p.y1;
      var cx = mx - dy * curvature;
      var cy = my + dx * curvature;
      return "M" + p.x1.toFixed(1) + "," + p.y1.toFixed(1) +
        " Q" + cx.toFixed(1) + "," + cy.toFixed(1) +
        " " + p.x2.toFixed(1) + "," + p.y2.toFixed(1);
    }

    function build() {
      svg.innerHTML = "";
      beams = [];
      var w = el.clientWidth || 1, h = el.clientHeight || 1;
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      for (var i = 0; i < pairs.length; i++) {
        var p = pointsFor(pairs[i]);
        if (!p) continue;
        var d = dOf(p);
        if (guide) {
          var g = doc.createElementNS(SVG_NS, "path");
          g.setAttribute("class", "tbeam-guide");
          g.setAttribute("d", d);
          g.style.strokeWidth = width;
          svg.appendChild(g);
        }
        var light = doc.createElementNS(SVG_NS, "path");
        light.setAttribute("class", "tbeam-light");
        light.setAttribute("d", d);
        light.style.strokeWidth = Math.max(1.5, width + 0.5);
        svg.appendChild(light);
        var len = 0;
        try { len = light.getTotalLength(); } catch (err) { len = 200; }
        // A travelling dash: a short lit segment moving along the same path.
        light.style.strokeDasharray = Math.max(8, len * 0.16) + " " + len;
        light.style.strokeDashoffset = String(len);
        beams.push({ light: light, len: len });
      }
    }

    function animateLight(beam, delay) {
      var a = beam.light.animate(
        [{ strokeDashoffset: beam.len }, { strokeDashoffset: -beam.len }],
        { duration: durationMs, delay: delay, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "none" }
      );
      return a;
    }

    function cycle() {
      for (var i = 0; i < beams.length; i++) animateLight(beams[i], i * 120);
      if (loop) {
        timer = global.setTimeout(function () {
          timer = null;
          if (running) cycle();
        }, durationMs + delayMs);
      }
    }

    function start() {
      if (reducedMotion) return;
      running = true;
      if (!beams.length) build();
      cycle();
    }

    function stop() {
      running = false;
      if (timer != null) { global.clearTimeout(timer); timer = null; }
      for (var i = 0; i < beams.length; i++) {
        var anims = beams[i].light.getAnimations ? beams[i].light.getAnimations() : [];
        for (var j = 0; j < anims.length; j++) anims[j].cancel();
      }
    }

    /** Re-measure after layout changed (the caller's job, or the resize). */
    function refresh() {
      stop();
      build();
      if (options.autoStart !== false) start();
    }

    if (global.ResizeObserver) {
      var ro = new global.ResizeObserver(function () {
        var box = el.getBoundingClientRect();
        if (Math.abs(box.width - (svg.getAttribute("width") | 0)) > 1 ||
            Math.abs(box.height - (svg.getAttribute("height") | 0)) > 1) refresh();
      });
      ro.observe(el);
      observers.push(ro);
    }

    build();
    if (reducedMotion) {
      // Static paths only: the guide stays, the lights never travel.
      svg.classList.add("tbeam-no-anim");
    } else if (options.autoStart !== false) {
      start();
    }

    return {
      el: el,
      svg: svg,
      beams: beams,
      refresh: refresh,
      start: start,
      stop: stop,
      isRunning: function () { return running && timer != null; },
      destroy: function () {
        stop();
        for (var i = 0; i < observers.length; i++) observers[i].disconnect();
        observers = [];
        if (svg.parentNode) svg.parentNode.removeChild(svg);
        el.classList.remove("orbit-loader-beams");
        el.style.position = prevPosition || "";
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.BeamsLoader) {
    global.BeamsLoader.create = create;
    global.BeamsLoader.wrap = create;
  } else {
    global.BeamsLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
