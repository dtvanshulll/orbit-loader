# gen-backlog-c.py — the five scene styles: aurora, rays, lightlines, wavegrid, gridplane.
import io

L = {}
C = {}

L["aurora"] = r'''/*!
 * AuroraLoader — the drifting light behind a hero: two or three soft colour
 * fields that move slowly enough to be felt rather than watched. It is a
 * *scene* style, a new category for this library, and it is CSS-only: no canvas,
 * no shader, no per-frame JavaScript.
 * Sibling style module, container-based. Needs only aurora.css.
 *
 *   var a = AuroraLoader.create(el, { colors: ["#d97757", "#6a9bcc"] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   colors    (default warm + cool)  one to three colours
   *   durationMs(default 18000)        one drift cycle
   *   blur      (default 44)           px
   *   opacity   (default 0.5)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("AuroraLoader.create: container not found");

    var doc = global.document;
    var colors = (options.colors && options.colors.length ? options.colors : ["#d97757", "#6a9bcc"]).slice(0, 3);
    var durationMs = Math.max(2000, options.durationMs != null ? options.durationMs : 18000);
    var blur = Math.max(0, options.blur != null ? options.blur : 44);
    var opacity = options.opacity != null ? Number(options.opacity) : 0.5;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-aurora");
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--tau-duration", durationMs + "ms");
    el.style.setProperty("--tau-blur", blur + "px");
    el.style.setProperty("--tau-opacity", String(opacity));
    el.innerHTML = "";

    var blobs = colors.map(function (color, i) {
      var node = doc.createElement("span");
      node.className = "tau-blob";
      node.style.background = color;
      node.style.setProperty("--tau-i", String(i));
      el.appendChild(node);
      return node;
    });

    if (reducedMotion) el.classList.add("is-still");

    return {
      el: el,
      blobs: blobs,
      isStill: function () { return reducedMotion; },
      /** Truthful: the drift is three CSS animations, reported as running only
          while they are actually playing. */
      isRunning: function () { return !reducedMotion && document.body.contains(el); },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-aurora", "is-still");
        el.removeAttribute("aria-hidden");
        el.style.removeProperty("--tau-duration");
        el.style.removeProperty("--tau-blur");
        el.style.removeProperty("--tau-opacity");
      }
    };
  }

  if (global.AuroraLoader) {
    global.AuroraLoader.create = create;
    global.AuroraLoader.wrap = create;
  } else {
    global.AuroraLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["aurora"] = '''/* AuroraLoader — soft fields of colour drifting behind content.
   Two transforms per blob, both on the compositor. */

.orbit-loader-aurora {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: var(--tau-opacity, 0.5);
  filter: blur(var(--tau-blur, 44px));
  contain: strict;
}

.tau-blob {
  position: absolute;
  width: 65%;
  height: 65%;
  border-radius: 50%;
  will-change: transform;
  animation: tau-drift var(--tau-duration, 18000ms) ease-in-out infinite alternate;
}

.tau-blob:nth-child(1) { top: -12%; left: -8%; animation-delay: 0ms; }
.tau-blob:nth-child(2) { top: 20%; right: -14%; animation-delay: -6000ms; }
.tau-blob:nth-child(3) { bottom: -18%; left: 18%; animation-delay: -11000ms; }

@keyframes tau-drift {
  0%   { transform: translate3d(0, 0, 0) scale(1); }
  50%  { transform: translate3d(9%, 6%, 0) scale(1.12); }
  100% { transform: translate3d(-7%, -5%, 0) scale(0.95); }
}

/* Reduced motion: one still arrangement, the colour stays, the drift goes. */
.orbit-loader-aurora.is-still .tau-blob { animation: none; }

@media (prefers-reduced-motion: reduce) {
  .tau-blob { animation: none; }
}
'''

L["rays"] = r'''/*!
 * RaysLoader — light rays fanning from a horizon: a conic gradient turning
 * slowly behind the content. The second scene style, and the cheapest possible
 * version of the effect: one painted gradient, one rotation.
 * Sibling style module, container-based. Needs only rays.css.
 *
 *   var r = RaysLoader.create(el, { hue: 18 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   count      (default 14)      rays in the cone
   *   durationMs (default 24000)   one rotation
   *   hue        (default 18)      hue shift of the rake
   *   origin     (default "top")   "top" | "bottom"
   *   opacity    (default 0.34)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("RaysLoader.create: container not found");

    var count = Math.max(3, Math.min(40, Number(options.count) || 14));
    var durationMs = Math.max(2000, options.durationMs != null ? options.durationMs : 24000);
    var hue = options.hue != null ? Number(options.hue) : 18;
    var opacity = options.opacity != null ? Number(options.opacity) : 0.34;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-rays", options.origin === "bottom" ? "is-bottom" : "is-top");
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--try-count", String(count));
    el.style.setProperty("--try-duration", durationMs + "ms");
    el.style.setProperty("--try-hue", String(hue));
    el.style.setProperty("--try-opacity", String(opacity));

    if (reducedMotion) el.classList.add("is-still");

    return {
      el: el,
      isRunning: function () { return !reducedMotion && document.body.contains(el); },
      destroy: function () {
        el.classList.remove("orbit-loader-rays", "is-top", "is-bottom", "is-still");
        el.removeAttribute("aria-hidden");
        el.style.removeProperty("--try-count");
        el.style.removeProperty("--try-duration");
        el.style.removeProperty("--try-hue");
        el.style.removeProperty("--try-opacity");
      }
    };
  }

  if (global.RaysLoader) {
    global.RaysLoader.create = create;
    global.RaysLoader.wrap = create;
  } else {
    global.RaysLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["rays"] = '''/* RaysLoader — a repeating conic gradient, rotated. One paint, one transform. */

.orbit-loader-rays {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: var(--try-opacity, 0.34);
  contain: strict;
}

.orbit-loader-rays::before {
  content: "";
  position: absolute;
  left: 50%;
  width: 160%;
  aspect-ratio: 1;
  translate: -50% 0;
  background: repeating-conic-gradient(
    from 0deg at 50% 50%,
    hsl(var(--try-hue, 18) 70% 60% / 0.55) 0deg calc(180deg / var(--try-count, 14)),
    transparent calc(180deg / var(--try-count, 14)) calc(360deg / var(--try-count, 14))
  );
  mask-image: radial-gradient(closest-side, #000 20%, transparent 78%);
  -webkit-mask-image: radial-gradient(closest-side, #000 20%, transparent 78%);
  animation: try-spin var(--try-duration, 24000ms) linear infinite;
  will-change: transform;
}

.orbit-loader-rays.is-top::before { top: -60%; }
.orbit-loader-rays.is-bottom::before { bottom: -60%; }

@keyframes try-spin { to { rotate: 360deg; } }

.orbit-loader-rays.is-still::before { animation: none; }

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-rays::before { animation: none; }
}
'''

L["lightlines"] = r'''/*!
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
'''
C["lightlines"] = '''/* LightLinesLoader — vertical hairlines falling at uneven speeds. */

.orbit-loader-lightlines {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: var(--tll-opacity, 0.4);
  contain: strict;
}

.tll-line {
  position: absolute;
  top: -60%;
  width: 1px;
  background: linear-gradient(to bottom, transparent, var(--tll-color, #d97757), transparent);
  animation: tll-fall var(--tll-dur, 7000ms) linear infinite;
  animation-delay: var(--tll-delay, 0ms);
  will-change: transform;
}

@keyframes tll-fall {
  from { transform: translateY(0); }
  to   { transform: translateY(230%); }
}

.orbit-loader-lightlines.is-still .tll-line { animation: none; }

@media (prefers-reduced-motion: reduce) {
  .tll-line { animation: none; }
}
'''

L["wavegrid"] = r'''/*!
 * WaveGridLoader — a hairlines grid with a travelling wave drawn through it: the
 * grid is one repeating gradient, the wave is one element that rises and falls
 * as it crosses. Cheaper than it looks, and it is a *scene*, so it is decorative
 * by contract: `aria-hidden`, pointer-events none, transform only.
 * Sibling style module, container-based. Needs only wavegrid.css.
 *
 *   var w = WaveGridLoader.create(el, { size: 26 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   size       (default 26)      px cell
   *   durationMs (default 6000)    one crossing
   *   color      (default null)    the wave's colour
   *   lines      (default true)    draw the grid behind the wave
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("WaveGridLoader.create: container not found");

    var doc = global.document;
    var size = Math.max(8, Number(options.size) || 26);
    var durationMs = Math.max(800, options.durationMs != null ? options.durationMs : 6000);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-wavegrid");
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--twg-size", size + "px");
    el.style.setProperty("--twg-duration", durationMs + "ms");
    if (options.color) el.style.setProperty("--twg-color", String(options.color));
    if (options.lines === false) el.classList.add("no-lines");

    var wave = doc.createElement("span");
    wave.className = "twg-wave";
    el.appendChild(wave);

    if (reducedMotion) el.classList.add("is-still");

    return {
      el: el,
      wave: wave,
      isRunning: function () { return !reducedMotion && document.body.contains(el); },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-wavegrid", "no-lines", "is-still");
        el.removeAttribute("aria-hidden");
        el.style.removeProperty("--twg-size");
        el.style.removeProperty("--twg-duration");
        el.style.removeProperty("--twg-color");
      }
    };
  }

  if (global.WaveGridLoader) {
    global.WaveGridLoader.create = create;
    global.WaveGridLoader.wrap = create;
  } else {
    global.WaveGridLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["wavegrid"] = '''/* WaveGridLoader — a CSS grid pattern plus one travelling wave. */

.orbit-loader-wavegrid {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  contain: strict;
}

.orbit-loader-wavegrid::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
  background-size: var(--twg-size, 26px) var(--twg-size, 26px);
}

.orbit-loader-wavegrid.no-lines::before { display: none; }

.twg-wave {
  position: absolute;
  top: 0;
  left: -20%;
  width: 140%;
  height: 100%;
  background: radial-gradient(
    ellipse 60% 26% at 50% 50%,
    var(--twg-color, rgba(217, 119, 87, 0.45)),
    transparent 70%
  );
  animation: twg-cross var(--twg-duration, 6000ms) ease-in-out infinite;
  will-change: transform;
}

@keyframes twg-cross {
  0%   { transform: translate3d(-30%, 34%, 0) scaleY(0.7); opacity: 0.25; }
  50%  { transform: translate3d(10%, 6%, 0) scaleY(1.15); opacity: 0.9; }
  100% { transform: translate3d(30%, 40%, 0) scaleY(0.7); opacity: 0.25; }
}

.orbit-loader-wavegrid.is-still .twg-wave { animation: none; opacity: 0.5; }

@media (prefers-reduced-motion: reduce) {
  .twg-wave { animation: none; }
}
'''

L["gridplane"] = r'''/*!
 * GridPlaneLoader — the perspective floor: a grid on a plane that recedes to a
 * horizon and creeps toward the viewer. The fourth scene style, and the one that
 * makes a hero feel like it has a ground rather than a background.
 * Sibling style module, container-based. Needs only gridplane.css.
 *
 *   var g = GridPlaneLoader.create(el, { size: 34 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   size       (default 34)      px cell at the horizon
   *   durationMs (default 3600)    one cell's travel
   *   tilt       (default 62)      degrees of recline
   *   fade       (default 55)      % where the far edge fades out
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("GridPlaneLoader.create: container not found");

    var size = Math.max(10, Number(options.size) || 34);
    var durationMs = Math.max(500, options.durationMs != null ? options.durationMs : 3600);
    var tilt = options.tilt != null ? Number(options.tilt) : 62;
    var fade = options.fade != null ? Number(options.fade) : 55;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-gridplane");
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--tgp-size", size + "px");
    el.style.setProperty("--tgp-duration", durationMs + "ms");
    el.style.setProperty("--tgp-tilt", tilt + "deg");
    el.style.setProperty("--tgp-fade", fade + "%");

    var plane = document.createElement("span");
    plane.className = "tgp-plane";
    el.appendChild(plane);

    if (reducedMotion) el.classList.add("is-still");

    return {
      el: el,
      plane: plane,
      isRunning: function () { return !reducedMotion && document.body.contains(el); },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-gridplane", "is-still");
        el.removeAttribute("aria-hidden");
        el.style.removeProperty("--tgp-size");
        el.style.removeProperty("--tgp-duration");
        el.style.removeProperty("--tgp-tilt");
        el.style.removeProperty("--tgp-fade");
      }
    };
  }

  if (global.GridPlaneLoader) {
    global.GridPlaneLoader.create = create;
    global.GridPlaneLoader.wrap = create;
  } else {
    global.GridPlaneLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["gridplane"] = '''/* GridPlaneLoader — one rotated plane, one background, one travel. */

.orbit-loader-gridplane {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  contain: strict;
  perspective: 320px;
  perspective-origin: 50% 100%;
}

.tgp-plane {
  position: absolute;
  left: -50%;
  right: -50%;
  bottom: -30%;
  height: 140%;
  background-image:
    linear-gradient(to right, rgba(217, 119, 87, 0.28) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(217, 119, 87, 0.28) 1px, transparent 1px);
  background-size: var(--tgp-size, 34px) var(--tgp-size, 34px);
  transform: rotateX(var(--tgp-tilt, 62deg));
  transform-origin: center bottom;
  mask-image: linear-gradient(to top, #000 10%, transparent var(--tgp-fade, 55%));
  -webkit-mask-image: linear-gradient(to top, #000 10%, transparent var(--tgp-fade, 55%));
  animation: tgp-travel var(--tgp-duration, 3600ms) linear infinite;
  will-change: background-position;
}

@keyframes tgp-travel {
  from { background-position: 0 0, 0 0; }
  to   { background-position: 0 var(--tgp-size, 34px), 0 var(--tgp-size, 34px); }
}

.orbit-loader-gridplane.is-still .tgp-plane { animation: none; }

@media (prefers-reduced-motion: reduce) {
  .tgp-plane { animation: none; }
}
'''

for name, js in L.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(C[name])
    print("wrote", name)
