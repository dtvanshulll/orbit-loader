# gen-wave1b.py — six more simple visual components (wave 1, part 2).
import io

LOADERS = {}
CSS = {}

LOADERS["meter"] = r'''/*!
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
      return v >= 90 ? "bad" : v >= 70 ? "warn" : "ok";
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
'''
CSS["meter"] = '''/* MeterLoader — a level bar. The fill scales from the left edge, so the
   container never reflows when the value changes. */

.orbit-loader-meter {
  position: relative;
  display: block;
  width: 100%;
  height: var(--tmeter-thickness, 6px);
  border-radius: 999px;
  background: var(--tl-border, #33312c);
  overflow: hidden;
}

.tmeter-fill {
  position: absolute;
  inset: 0;
  display: block;
  border-radius: inherit;
  background: #788c5d;
  transform: scaleX(0);
  transform-origin: left center;
  will-change: transform;
}

.orbit-loader-meter[data-tone="warn"] .tmeter-fill { background: #d9a757; }
.orbit-loader-meter[data-tone="bad"] .tmeter-fill { background: #e5484d; }

@media (prefers-reduced-motion: reduce) {
  .tmeter-fill { will-change: auto; }
}
'''

LOADERS["progressring"] = r'''/*!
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
'''
CSS["progressring"] = '''/* ProgressRingLoader — the arc is the same circle with a dash offset. */

.orbit-loader-progressring {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
}

.tpr-track {
  fill: none;
  stroke: var(--tl-border, #33312c);
}

.tpr-arc {
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  transform: rotate(-90deg);
  transform-origin: center;
}

.tpr-value {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font: 600 10.5px/1 var(--tl-font-display, "Poppins", Arial, sans-serif);
  color: var(--tl-text, #faf9f5);
  letter-spacing: 0.01em;
}
'''

LOADERS["notificationbadge"] = r'''/*!
 * NotificationBadgeLoader — a count that bumps once when it changes, then
 * rests. The bump is the whole point: a badge that animates forever is a
 * demand for attention, while a badge that bumps when something arrives is
 * information.
 * Sibling style module, container-based. Needs only notificationbadge.css.
 *
 *   var b = NotificationBadgeLoader.create(el, { count: 3 });
 *   b.set(4);
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   count      (default 0)        number shown; 0 hides the badge
   *   max        (default 99)       above this it reads "99+"
   *   dot        (default false)    no number, just a dot
   *   durationMs (default 260)
   *   label      (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("NotificationBadgeLoader.create: container not found");

    var doc = global.document;
    var count = Math.max(0, Math.round(Number(options.count) || 0));
    var max = Math.max(1, options.max != null ? options.max : 99);
    var dot = !!options.dot;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 260);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-notificationbadge");
    if (dot) el.classList.add("is-dot");

    var badge = doc.createElement("span");
    badge.className = "tnb-badge";
    badge.setAttribute("aria-hidden", "true");
    el.appendChild(badge);

    var anim = null;

    function paint(bump) {
      var shown = count === 0 ? "" : (count > max ? max + "+" : String(count));
      badge.textContent = shown;
      badge.hidden = count === 0 && !dot;
      el.setAttribute("aria-label", options.label != null
        ? options.label + (count ? ": " + count : "")
        : (count ? count + " new" : "No new items"));
      el.setAttribute("data-count", String(count));
      if (!bump || reducedMotion || count === 0) return;
      anim = badge.animate(
        [{ transform: "scale(0.7)", opacity: 0.4 }, { transform: "scale(1.15)", opacity: 1, offset: 0.6 },
         { transform: "scale(1)", opacity: 1 }],
        { duration: durationMs, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "none" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    paint(false);

    return {
      el: el,
      badge: badge,
      value: function () { return count; },
      set: function (next) {
        var n = Math.max(0, Math.round(Number(next) || 0));
        if (n === count) return;
        count = n;
        paint(true);
      },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        if (badge.parentNode) badge.parentNode.removeChild(badge);
        el.classList.remove("orbit-loader-notificationbadge", "is-dot");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-count");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.NotificationBadgeLoader) {
    global.NotificationBadgeLoader.create = create;
    global.NotificationBadgeLoader.wrap = create;
  } else {
    global.NotificationBadgeLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["notificationbadge"] = '''/* NotificationBadgeLoader — a count pinned to the corner of its host. */

.orbit-loader-notificationbadge {
  position: relative;
  display: inline-flex;
}

.tnb-badge {
  position: absolute;
  top: -6px;
  right: -8px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: #d97757;
  color: #141413;
  font: 600 9.5px/1 var(--tl-font-display, "Poppins", Arial, sans-serif);
  box-shadow: 0 0 0 2px var(--tl-raised, #262420);
  will-change: transform;
}

.orbit-loader-notificationbadge.is-dot .tnb-badge {
  top: -2px;
  right: -2px;
  min-width: 8px;
  height: 8px;
  width: 8px;
  padding: 0;
  box-shadow: 0 0 0 2px var(--tl-raised, #262420);
}

.tnb-badge[hidden] { display: none; }

@media (prefers-reduced-motion: reduce) {
  .tnb-badge { will-change: auto; }
}
'''

LOADERS["countdown"] = r'''/*!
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
'''
CSS["countdown"] = '''/* CountdownLoader — tabular digits so the time never jitters. */

.orbit-loader-countdown {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  color: var(--tl-text, #faf9f5);
}

.tcd-value {
  font: 600 13px/1 var(--tl-font-display, "Poppins", Arial, sans-serif);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

.orbit-loader-countdown.is-low .tcd-value { color: #d9a757; }
.orbit-loader-countdown.is-done .tcd-value { color: #e5484d; }
'''

LOADERS["quotefade"] = r'''/*!
 * QuoteFadeLoader — a testimonial that rotates: one quote leaves as the next
 * arrives, with the author under it. The slot's height is reserved from the
 * tallest quote, so a longer testimonial never shoves the page.
 * Sibling style module, container-based. Needs only quotefade.css.
 *
 *   var q = QuoteFadeLoader.create(el, { quotes: [{ text, author }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   quotes     (default [])        [{ text, author }] or strings
   *   intervalMs (default 4200)
   *   durationMs (default 520)
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("QuoteFadeLoader.create: container not found");

    var raw = options.quotes && options.quotes.length ? options.quotes : ["A quote belongs here."];
    var quotes = raw.map(function (q) {
      return typeof q === "string" ? { text: q, author: "" } : { text: String(q.text || ""), author: String(q.author || "") };
    });
    var intervalMs = Math.max(600, options.intervalMs != null ? options.intervalMs : 4200);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 520);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var doc = global.document;
    el.classList.add("orbit-loader-quotefade");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", "Testimonial");

    var stage = doc.createElement("div");
    stage.className = "tqf-stage";
    el.appendChild(stage);

    var heightProbe = doc.createElement("div");
    heightProbe.className = "tqf-probe";
    heightProbe.setAttribute("aria-hidden", "true");
    el.appendChild(heightProbe);

    var index = 0;
    var current = null;
    var anims = [];
    var timer = null;

    function build(q) {
      var box = doc.createElement("div");
      box.className = "tqf-quote";
      var text = doc.createElement("p");
      text.className = "tqf-text";
      text.textContent = q.text;
      box.appendChild(text);
      if (q.author) {
        var who = doc.createElement("p");
        who.className = "tqf-author";
        who.textContent = q.author;
        box.appendChild(who);
      }
      return box;
    }

    /** Reserve the tallest quote's height once, so the block never jumps. */
    function reserve() {
      var tallest = 0;
      for (var i = 0; i < quotes.length; i++) {
        heightProbe.textContent = "";
        var probe = build(quotes[i]);
        probe.style.position = "static";
        probe.style.visibility = "hidden";
        heightProbe.appendChild(probe);
        tallest = Math.max(tallest, probe.offsetHeight);
      }
      heightProbe.style.height = tallest + "px";
      stage.style.minHeight = tallest + "px";
    }

    function show(next) {
      var going = current;
      index = (next + quotes.length) % quotes.length;
      var arriving = build(quotes[index]);
      arriving.classList.add("is-arriving");
      stage.appendChild(arriving);
      current = arriving;

      if (reducedMotion || !going) {
        if (going && going.parentNode) going.parentNode.removeChild(going);
        arriving.classList.remove("is-arriving");
        return;
      }
      var out = going.animate([{ opacity: 1 }, { opacity: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
      var into = arriving.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      anims.push(out, into);
      out.onfinish = function () {
        if (going.parentNode) going.parentNode.removeChild(going);
        var i = anims.indexOf(out); if (i >= 0) anims.splice(i, 1);
      };
      into.onfinish = function () {
        arriving.classList.remove("is-arriving");
        var i = anims.indexOf(into); if (i >= 0) anims.splice(i, 1);
      };
    }

    function start() {
      if (timer != null || reducedMotion || quotes.length < 2) return;
      timer = global.setInterval(function () { show(index + 1); }, intervalMs);
    }

    function stop() {
      if (timer != null) { global.clearInterval(timer); timer = null; }
    }

    current = build(quotes[0]);
    stage.appendChild(current);
    reserve();
    if (options.autoStart !== false) start();

    return {
      el: el,
      next: function () { show(index + 1); },
      start: start,
      stop: stop,
      index: function () { return index; },
      isRunning: function () { return anims.length > 0; },
      destroy: function () {
        stop();
        for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
        anims = [];
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-quotefade");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.QuoteFadeLoader) {
    global.QuoteFadeLoader.create = create;
    global.QuoteFadeLoader.wrap = create;
  } else {
    global.QuoteFadeLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["quotefade"] = '''/* QuoteFadeLoader — one quote in the stage at a time; the stage keeps the
   tallest quote's height so nothing below it moves. */

.orbit-loader-quotefade {
  position: relative;
  display: block;
}

.tqf-stage {
  position: relative;
  display: block;
}

.tqf-probe {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  visibility: hidden;
  pointer-events: none;
}

.tqf-quote { display: block; }

.tqf-quote.is-arriving {
  position: absolute;
  inset: 0;
}

.tqf-text {
  margin: 0;
  font: 400 12.5px/1.6 var(--tl-font-body, "Lora", Georgia, serif);
  color: var(--tl-text, #faf9f5);
}

.tqf-author {
  margin: 6px 0 0;
  font: 500 10px/1.4 var(--tl-font-display, "Poppins", Arial, sans-serif);
  color: var(--tl-muted, #8f8d84);
}
'''

for name, js in LOADERS.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8").write(CSS[name])
    print("wrote", name)
