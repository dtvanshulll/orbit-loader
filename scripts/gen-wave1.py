# gen-wave1.py — writes the first six simple visual components.
# Each loader is a standalone ES5 IIFE, one CSS file, one job.
import io

LOADERS = {}
CSS = {}

LOADERS["statusdot"] = r'''/*!
 * StatusDotLoader — a small presence dot that reports a state: online, busy,
 * away or offline. It never pulses; a dot that breathes on a status line is
 * decoration, and the state itself is the information.
 * Sibling style module, container-based. Needs only statusdot.css.
 *
 *   var d = StatusDotLoader.create(el, { state: "online" });
 *   d.set("busy");
 */
(function (global) {
  "use strict";
  var STATES = ["online", "busy", "away", "offline"];

  /**
   * options:
   *   state (default "online")   "online" | "busy" | "away" | "offline"
   *   label (default null)       spoken state; defaults to the state name
   *   size  (default 8)          px
   *   ring  (default true)       a quiet halo in the same colour
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("StatusDotLoader.create: container not found");

    var state = STATES.indexOf(options.state) >= 0 ? options.state : "online";
    var ring = options.ring !== false;
    var size = Math.max(4, options.size != null ? options.size : 8);

    el.classList.add("orbit-loader-statusdot");
    if (ring) el.classList.add("is-ring");
    el.style.setProperty("--tsd-size", size + "px");
    el.setAttribute("role", "img");

    var dot = global.document.createElement("span");
    dot.className = "tsd-dot";
    dot.setAttribute("aria-hidden", "true");
    el.appendChild(dot);

    function paint() {
      el.setAttribute("data-state", state);
      el.setAttribute("aria-label", options.label != null ? options.label : state);
    }
    paint();

    return {
      el: el,
      dot: dot,
      state: function () { return state; },
      set: function (next) {
        if (STATES.indexOf(next) < 0 || next === state) return;
        state = next;
        paint();
      },
      /** Truthful: a status dot has no animation to report. */
      isRunning: function () { return false; },
      destroy: function () {
        if (dot.parentNode) dot.parentNode.removeChild(dot);
        el.classList.remove("orbit-loader-statusdot", "is-ring");
        el.removeAttribute("data-state");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.style.removeProperty("--tsd-size");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.StatusDotLoader) {
    global.StatusDotLoader.create = create;
    global.StatusDotLoader.wrap = create;
  } else {
    global.StatusDotLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["statusdot"] = '''/* StatusDotLoader — the dot carries the state in colour and a word. */

.orbit-loader-statusdot {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--tsd-size, 8px);
  height: var(--tsd-size, 8px);
  flex: none;
}

.tsd-dot {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: var(--tl-muted, #8f8d84);
  transition: background-color 120ms ease;
}

.orbit-loader-statusdot[data-state="online"] .tsd-dot { background: #788c5d; }
.orbit-loader-statusdot[data-state="busy"] .tsd-dot { background: #e5484d; }
.orbit-loader-statusdot[data-state="away"] .tsd-dot { background: #d9a757; }

/* The halo is static: it marks the dot as live without moving. */
.orbit-loader-statusdot.is-ring::after {
  content: "";
  position: absolute;
  inset: -3px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.18;
}

.orbit-loader-statusdot[data-state="online"] { color: #788c5d; }
.orbit-loader-statusdot[data-state="busy"] { color: #e5484d; }
.orbit-loader-statusdot[data-state="away"] { color: #d9a757; }
.orbit-loader-statusdot[data-state="offline"] { color: #8f8d84; }
'''

LOADERS["alert"] = r'''/*!
 * AlertLoader — an inline alert that draws its accent edge once when it
 * appears, then holds. Where BannerLoader is a one-shot announcement that
 * slides in, this is the static message that lives inside a form.
 * Sibling style module, container-based. Needs only alert.css.
 *
 *   var a = AlertLoader.create(el, { tone: "warning", text: "Your card expires soon." });
 */
(function (global) {
  "use strict";
  var SVG_NS = "http://www.w3.org/2000/svg";
  var TONES = { info: 1, success: 1, warning: 1, error: 1 };

  /**
   * options:
   *   tone      (default "info")    "info" | "success" | "warning" | "error"
   *   title     (default "")        bold first line
   *   text      (default "")        the message
   *   durationMs(default 420)       the edge draw
   *   autoStart (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("AlertLoader.create: container not found");

    var doc = global.document;
    var tone = TONES[options.tone] ? options.tone : "info";
    var title = options.title != null ? String(options.title) : "";
    var text = options.text != null ? String(options.text) : "";
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 420);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-alert", "talert-" + tone);
    el.setAttribute("role", tone === "error" || tone === "warning" ? "alert" : "status");

    var edge = doc.createElementNS(SVG_NS, "svg");
    edge.setAttribute("class", "talert-edge");
    edge.setAttribute("aria-hidden", "true");
    var path = doc.createElementNS(SVG_NS, "path");
    edge.appendChild(path);
    el.appendChild(edge);

    var body = doc.createElement("div");
    body.className = "talert-body";
    if (title) {
      var h = doc.createElement("div");
      h.className = "talert-title";
      h.textContent = title;
      body.appendChild(h);
    }
    if (text) {
      var p = doc.createElement("div");
      p.className = "talert-text";
      p.textContent = text;
      body.appendChild(p);
    }
    el.appendChild(body);

    var anim = null;

    /** The edge draws once, top to bottom: the only motion an alert needs. */
    function play() {
      var h = Math.max(1, el.offsetHeight);
      edge.setAttribute("viewBox", "0 0 3 " + h);
      edge.setAttribute("width", 3);
      edge.setAttribute("height", h);
      path.setAttribute("d", "M1.5,0 L1.5," + h);
      if (reducedMotion) return;
      path.style.strokeDasharray = h + " " + h;
      path.style.strokeDashoffset = h;
      anim = path.animate([{ strokeDashoffset: h }, { strokeDashoffset: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    if (options.autoStart !== false) play();

    return {
      el: el,
      play: play,
      setText: function (next) { if (body.lastChild && text) body.lastChild.textContent = String(next); },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-alert", "talert-info", "talert-success", "talert-warning", "talert-error");
        el.removeAttribute("role");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.AlertLoader) {
    global.AlertLoader.create = create;
    global.AlertLoader.wrap = create;
  } else {
    global.AlertLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["alert"] = '''/* AlertLoader — an inline message whose accent edge draws once. */

.orbit-loader-alert {
  position: relative;
  display: block;
  padding: 10px 12px 10px 16px;
  border: 1px solid var(--tl-border, #33312c);
  border-radius: 8px;
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  overflow: hidden;
}

.talert-edge {
  position: absolute;
  top: 0;
  left: 0;
  display: block;
  overflow: visible;
}

.talert-edge path {
  fill: none;
  stroke-width: 3;
  stroke-linecap: round;
}

.talert-info { --talert-accent: #6a9bcc; }
.talert-success { --talert-accent: #788c5d; }
.talert-warning { --talert-accent: #d9a757; }
.talert-error { --talert-accent: #e5484d; }

.talert-edge path { stroke: var(--talert-accent, #6a9bcc); }

.talert-title {
  font: 600 12px/1.4 var(--tl-font-display, "Poppins", Arial, sans-serif);
  margin-bottom: 2px;
}

.talert-text {
  font: 400 11.5px/1.55 var(--tl-font-body, "Lora", Georgia, serif);
  color: var(--tl-muted, #8f8d84);
}
'''

LOADERS["lift"] = r'''/*!
 * LiftLoader — a card that lifts toward the pointer: it rises a few pixels and
 * its shadow deepens, then settles. The quietest possible hover feedback, and
 * the one every product page uses.
 * Sibling style module, container-based. Needs only lift.css.
 *
 *   var l = LiftLoader.create(card, { rise: 4, shadow: 0.35 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   rise      (default 4)     how far it rises, px
   *   scale     (default 1)     optional growth (1.01 is plenty)
   *   shadow    (default 0.35)  shadow strength while lifted
   *   spring    (default 220)   ms to settle back
   *   touch     (default false) treat a tap as a lift (mobile lists)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("LiftLoader.create: container not found");

    var rise = Math.max(0, options.rise != null ? options.rise : 4);
    var scale = Math.max(1, options.scale != null ? options.scale : 1);
    var spring = Math.max(60, options.spring != null ? options.spring : 220);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var prevTransform = el.style.transform;
    el.classList.add("orbit-loader-lift");
    if (reducedMotion) el.classList.add("tlift-no-anim");

    function up() {
      if (reducedMotion) return;
      el.style.transform = "translate3d(0, -" + rise + "px, 0)" + (scale > 1 ? " scale(" + scale + ")" : "");
      el.classList.add("is-lifted");
    }

    function down() {
      el.classList.remove("is-lifted");
      if (reducedMotion) return;
      el.style.transform = prevTransform || "";
    }

    el.addEventListener("pointerenter", up);
    el.addEventListener("pointerleave", down);
    el.addEventListener("focusin", up);
    el.addEventListener("focusout", down);

    return {
      el: el,
      lift: up,
      settle: down,
      isLifted: function () { return el.classList.contains("is-lifted"); },
      /** Truthful: the settle is a CSS transition, nothing runs on its own. */
      isRunning: function () { return false; },
      destroy: function () {
        el.removeEventListener("pointerenter", up);
        el.removeEventListener("pointerleave", down);
        el.removeEventListener("focusin", up);
        el.removeEventListener("focusout", down);
        el.classList.remove("orbit-loader-lift", "is-lifted", "tlift-no-anim");
        el.style.transform = prevTransform || "";
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.LiftLoader) {
    global.LiftLoader.create = create;
    global.LiftLoader.wrap = create;
  } else {
    global.LiftLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["lift"] = '''/* LiftLoader — rise and shadow on hover. Transform + shadow only, so it
   never nudges the layout around it. */

.orbit-loader-lift {
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 180ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.orbit-loader-lift.is-lifted {
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.38), 0 3px 8px rgba(0, 0, 0, 0.24);
}

/* Reduced motion keeps the shadow (a lift without travel is still feedback). */
.orbit-loader-lift.tlift-no-anim { transition: box-shadow 180ms ease; }
.orbit-loader-lift.tlift-no-anim { will-change: auto; }
'''

LOADERS["linkunderline"] = r'''/*!
 * LinkUnderlineLoader — a link whose underline draws in from the left on
 * hover or focus, instead of appearing all at once. It is the whole of the
 * library's "text affordance" vocabulary, and it is enough.
 * Sibling style module, container-based. Needs only linkunderline.css.
 *
 *   LinkUnderlineLoader.create(anchor, { durationMs: 240 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   durationMs (default 240)
   *   thickness  (default 1.5) px
   *   from       (default "left") "left" | "right" | "center"
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("LinkUnderlineLoader.create: container not found");

    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 240);
    var thickness = Math.max(0.5, options.thickness != null ? options.thickness : 1.5);
    var from = ["left", "right", "center"].indexOf(options.from) >= 0 ? options.from : "left";

    el.classList.add("orbit-loader-linkunderline", "tlu-" + from);
    el.style.setProperty("--tlu-thickness", thickness + "px");
    el.style.setProperty("--tlu-duration", durationMs + "ms");

    /** Why: a hover-only underline is invisible to a keyboard user, so focus
        is treated exactly like hover and the class is shared. */
    return {
      el: el,
      isActive: function () { return el.matches(":hover, :focus-visible"); },
      isRunning: function () { return false; },
      destroy: function () {
        el.classList.remove("orbit-loader-linkunderline", "tlu-left", "tlu-right", "tlu-center");
        el.style.removeProperty("--tlu-thickness");
        el.style.removeProperty("--tlu-duration");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.LinkUnderlineLoader) {
    global.LinkUnderlineLoader.create = create;
    global.LinkUnderlineLoader.wrap = create;
  } else {
    global.LinkUnderlineLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["linkunderline"] = '''/* LinkUnderlineLoader — the underline is a pseudo-element that scales from
   one edge, so the text never reflows when it appears. */

.orbit-loader-linkunderline {
  position: relative;
  text-decoration: none;
  color: inherit;
}

.orbit-loader-linkunderline::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -2px;
  height: var(--tlu-thickness, 1.5px);
  background: currentColor;
  border-radius: 2px;
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform var(--tlu-duration, 240ms) cubic-bezier(0.22, 1, 0.36, 1);
}

.orbit-loader-linkunderline.tlu-right::after { transform-origin: right center; }
.orbit-loader-linkunderline.tlu-center::after { transform-origin: center center; }

.orbit-loader-linkunderline:hover::after,
.orbit-loader-linkunderline:focus-visible::after {
  transform: scaleX(1);
}

.orbit-loader-linkunderline:focus-visible {
  outline: 2px solid var(--tl-accent, #d97757);
  outline-offset: 3px;
  border-radius: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-linkunderline::after { transition: none; }
  .orbit-loader-linkunderline:hover::after,
  .orbit-loader-linkunderline:focus-visible::after { transform: scaleX(1); }
}
'''

LOADERS["ticker"] = r'''/*!
 * TickerLoader — a row of equalizer bars that move out of step, the "audio is
 * playing" gesture. Distinct from TypingLoader (three dots in a wave) and from
 * MarqueeLoader (content travelling): this one reports a stream.
 * Sibling style module, container-based. Needs only ticker.css.
 *
 *   var t = TickerLoader.create(el, { bars: 5 });
 *   t.stop();
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   bars       (default 5)
   *   durationMs (default 900)   one bar's cycle
   *   staggerMs  (default 90)
   *   color      (default null)
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TickerLoader.create: container not found");

    var doc = global.document;
    var count = Math.max(1, Math.min(24, options.bars != null ? options.bars : 5));
    var durationMs = Math.max(80, options.durationMs != null ? options.durationMs : 900);
    var staggerMs = Math.max(0, options.staggerMs != null ? options.staggerMs : 90);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-ticker");
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", options.label != null ? options.label : "Audio playing");

    var bars = [];
    for (var i = 0; i < count; i++) {
      var b = doc.createElement("span");
      b.className = "ttk-bar";
      el.appendChild(b);
      bars.push(b);
    }

    var anims = [];
    var running = false;

    function start() {
      if (running || reducedMotion) return;
      running = true;
      for (var i = 0; i < bars.length; i++) {
        var anim = bars[i].animate(
          [{ transform: "scaleY(0.28)" }, { transform: "scaleY(1)" }, { transform: "scaleY(0.28)" }],
          { duration: durationMs, delay: i * staggerMs, iterations: Infinity,
            easing: "cubic-bezier(0.45, 0, 0.55, 1)" }
        );
        anims.push(anim);
      }
    }

    function stop() {
      running = false;
      for (var i = 0; i < anims.length; i++) anims[i].cancel();
      anims = [];
      for (var j = 0; j < bars.length; j++) bars[j].style.transform = "scaleY(0.32)";
    }

    if (options.autoStart !== false) start();

    return {
      el: el,
      bars: bars,
      start: start,
      stop: stop,
      isRunning: function () { return running && anims.length > 0; },
      destroy: function () {
        stop();
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-ticker");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.style.color = prevColor;
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.TickerLoader) {
    global.TickerLoader.create = create;
    global.TickerLoader.wrap = create;
  } else {
    global.TickerLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["ticker"] = '''/* TickerLoader — bars that stand on a shared baseline and stretch upward. */

.orbit-loader-ticker {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: 22px;
}

.ttk-bar {
  display: block;
  width: 3px;
  height: 100%;
  border-radius: 2px;
  background: currentColor;
  transform: scaleY(0.32);
  transform-origin: bottom center;
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .ttk-bar { will-change: auto; }
}
'''

LOADERS["sparkline"] = r'''/*!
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
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        if (svg.parentNode) svg.parentNode.removeChild(svg);
        el.classList.remove("orbit-loader-sparkline");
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
'''
CSS["sparkline"] = '''/* SparklineLoader — a tiny chart that draws once. */

.orbit-loader-sparkline {
  display: inline-block;
  line-height: 0;
}

.tsp2-svg { display: block; overflow: visible; }

.tsp2-line {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.tsp2-area {
  fill: currentColor;
  opacity: 0.12;
  stroke: none;
}
'''

for name, js in LOADERS.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8").write(CSS[name])
    print("wrote", name)
