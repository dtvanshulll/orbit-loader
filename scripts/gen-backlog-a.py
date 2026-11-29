# gen-backlog-a.py — charflip, wordmorph, letterstagger, coverflow, kinetictext.
import io

L = {}
C = {}

L["charflip"] = r'''/*!
 * CharFlipLoader — per-character 3D flip: each letter turns on its own axis, one
 * after another, so a word arrives like a split-flap board rather than sliding.
 * TextRotateLoader slides a whole word; Shuffle scrambles glyphs; this turns
 * individual characters in space.
 * Sibling style module, container-based. Needs only charflip.css.
 *
 *   var c = CharFlipLoader.create(el, { text: "TRACELOOP" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   text       (default the element's text)
   *   durationMs (default 420)
   *   staggerMs  (default 45)
   *   intervalMs (default 0)     repeat every n ms, 0 = once
   *   axis       (default "x")   "x" | "y"
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CharFlipLoader.create: container not found");

    var doc = global.document;
    var text = options.text != null ? String(options.text) : el.textContent.trim();
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 420);
    var staggerMs = Math.max(0, options.staggerMs != null ? options.staggerMs : 45);
    var intervalMs = Math.max(0, options.intervalMs != null ? options.intervalMs : 0);
    var axis = options.axis === "y" ? "rotateY" : "rotateX";

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-charflip");
    el.setAttribute("aria-label", text);
    el.innerHTML = "";

    var glyphs = [];
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      var span = doc.createElement("span");
      span.className = "tcf-char";
      span.setAttribute("aria-hidden", "true");
      span.textContent = ch === " " ? "\u00a0" : ch;
      el.appendChild(span);
      glyphs.push(span);
    }

    var anims = [];
    var timer = null;

    function cancel() {
      for (var i = 0; i < anims.length; i++) anims[i].cancel();
      anims = [];
    }

    function play() {
      cancel();
      if (reducedMotion) return;
      for (var i = 0; i < glyphs.length; i++) {
        var a = glyphs[i].animate(
          [{ transform: axis + "(-90deg)", opacity: 0.2 },
           { transform: axis + "(0deg)", opacity: 1 }],
          { duration: durationMs, delay: i * staggerMs,
            easing: "cubic-bezier(0.34, 1.4, 0.64, 1)", fill: "both" });
        anims.push(a);
      }
      if (intervalMs > 0) {
        var total = durationMs + staggerMs * Math.max(0, glyphs.length - 1);
        timer = global.setTimeout(play, total + intervalMs);
      }
    }

    function stop() {
      if (timer) { global.clearTimeout(timer); timer = null; }
      cancel();
    }

    play();

    return {
      el: el,
      glyphs: glyphs,
      play: play,
      stop: stop,
      setText: function (next) {
        text = String(next);
        el.setAttribute("aria-label", text);
        stop();
        el.innerHTML = "";
        glyphs = [];
        for (var i = 0; i < text.length; i++) {
          var span = doc.createElement("span");
          span.className = "tcf-char";
          span.setAttribute("aria-hidden", "true");
          span.textContent = text.charAt(i) === " " ? "\u00a0" : text.charAt(i);
          el.appendChild(span);
          glyphs.push(span);
        }
        play();
      },
      isRunning: function () { return anims.length > 0 || !!timer; },
      destroy: function () {
        stop();
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-charflip");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.CharFlipLoader) {
    global.CharFlipLoader.create = create;
    global.CharFlipLoader.wrap = create;
  } else {
    global.CharFlipLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["charflip"] = '''/* CharFlipLoader — glyphs on a shared baseline, each with its own perspective. */

.orbit-loader-charflip {
  display: inline-flex;
  align-items: baseline;
  perspective: 500px;
  font: inherit;
  color: inherit;
}

.tcf-char {
  display: inline-block;
  transform-origin: center 60%;
  backface-visibility: hidden;
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .tcf-char { will-change: auto; }
}
'''

L["wordmorph"] = r'''/*!
 * WordMorphLoader — one word blurs out as the next blurs in, in the same slot.
 * The third way to change a word: TextRotateLoader slides it, Shuffle scrambles
 * it, this dissolves its focus.
 * Sibling style module, container-based. Needs only wordmorph.css.
 *
 *   var w = WordMorphLoader.create(el, { words: ["CREATE", "DESIGN"] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   words      (default [])
   *   intervalMs (default 2200)
   *   durationMs (default 520)
   *   blur       (default 8)    px of defocus, each way
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("WordMorphLoader.create: container not found");

    var doc = global.document;
    var words = (options.words && options.words.length ? options.words : ["MOTION"]).map(String);
    var intervalMs = Math.max(400, options.intervalMs != null ? options.intervalMs : 2200);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 520);
    var blur = Math.max(0, options.blur != null ? options.blur : 8);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-wordmorph");
    el.innerHTML = "";

    var stack = doc.createElement("span");
    stack.className = "twm-stack";
    var a = doc.createElement("span");
    a.className = "twm-word is-live";
    var b = doc.createElement("span");
    b.className = "twm-word";
    stack.appendChild(a);
    stack.appendChild(b);
    el.appendChild(stack);

    var front = a;
    var back = b;
    var index = 0;
    var timer = null;
    var anims = [];

    function swap() {
      index = (index + 1) % words.length;
      back.textContent = words[index];
      back.classList.add("is-live");
      front.classList.remove("is-live");
      if (!reducedMotion) {
        var out = front.animate(
          [{ opacity: 1, filter: "blur(0)", transform: "scale(1)" },
           { opacity: 0, filter: "blur(" + blur + "px)", transform: "scale(1.04)" }],
          { duration: durationMs, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
        var into = back.animate(
          [{ opacity: 0, filter: "blur(" + blur + "px)", transform: "scale(0.97)" },
           { opacity: 1, filter: "blur(0)", transform: "scale(1)" }],
          { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
        anims = [out, into];
      }
      var t = front;
      front = back;
      back = t;
    }

    function start() {
      if (timer) return;
      timer = global.setInterval(swap, intervalMs);
    }

    function stop() {
      if (timer) { global.clearInterval(timer); timer = null; }
    }

    a.textContent = words[0];
    if (options.autoStart !== false) start();

    return {
      el: el,
      next: swap,
      start: start,
      stop: stop,
      index: function () { return index; },
      isRunning: function () {
        for (var i = 0; i < anims.length; i++) if (anims[i].playState === "running") return true;
        return false;
      },
      destroy: function () {
        stop();
        for (var i = 0; i < anims.length; i++) anims[i].cancel();
        anims = [];
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-wordmorph");
      }
    };
  }

  if (global.WordMorphLoader) {
    global.WordMorphLoader.create = create;
    global.WordMorphLoader.wrap = create;
  } else {
    global.WordMorphLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["wordmorph"] = '''/* WordMorphLoader — two words in one grid cell, only one visible at a time. */

.orbit-loader-wordmorph {
  display: inline-block;
  vertical-align: bottom;
}

.twm-stack {
  display: inline-grid;
  grid-template-areas: "word";
  place-items: center;
}

.twm-word {
  grid-area: word;
  display: block;
  white-space: nowrap;
  opacity: 0;
  filter: blur(8px);
  will-change: opacity, filter, transform;
}

.twm-word.is-live { opacity: 1; filter: blur(0); }

@media (prefers-reduced-motion: reduce) {
  .twm-word { will-change: auto; }
}
'''

L["letterstagger"] = r'''/*!
 * LetterStaggerLoader — a line that assembles letter by letter, each glyph
 * rising into place with its own small overshoot. RevealLoader staggers
 * elements; this staggers the letters *inside* one line, which is what a hero
 * headline usually needs.
 * Sibling style module, container-based. Needs only letterstagger.css.
 *
 *   var s = LetterStaggerLoader.create(el, { text: "Made of parts" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   text       (default the element's text)
   *   staggerMs  (default 28)
   *   durationMs (default 460)
   *   rise       (default 12)    px
   *   byWord     (default false) stagger words instead of letters
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("LetterStaggerLoader.create: container not found");

    var doc = global.document;
    var text = options.text != null ? String(options.text) : el.textContent.trim();
    var staggerMs = Math.max(0, options.staggerMs != null ? options.staggerMs : 28);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 460);
    var rise = Math.max(0, options.rise != null ? options.rise : 12);
    var byWord = !!options.byWord;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-letterstagger");
    el.setAttribute("aria-label", text);
    el.innerHTML = "";

    var units = [];
    var pieces = byWord ? text.split(/(\s+)/) : text.split("");
    for (var i = 0; i < pieces.length; i++) {
      var piece = pieces[i];
      if (!piece) continue;
      if (byWord && /^\s+$/.test(piece)) { el.appendChild(doc.createTextNode(piece)); continue; }
      var span = doc.createElement("span");
      span.className = "tls-unit";
      span.setAttribute("aria-hidden", "true");
      span.textContent = piece === " " ? "\u00a0" : piece;
      el.appendChild(span);
      units.push(span);
    }

    var anims = [];

    function play() {
      for (var i = 0; i < anims.length; i++) anims[i].cancel();
      anims = [];
      if (reducedMotion) return;
      for (var k = 0; k < units.length; k++) {
        anims.push(units[k].animate(
          [{ opacity: 0, transform: "translateY(" + rise + "px)" },
           { opacity: 1, transform: "none" }],
          { duration: durationMs, delay: k * staggerMs,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }));
      }
    }

    if (options.autoStart !== false) play();

    return {
      el: el,
      units: units,
      play: play,
      isRunning: function () {
        for (var i = 0; i < anims.length; i++) if (anims[i].playState === "running") return true;
        return false;
      },
      destroy: function () {
        for (var i = 0; i < anims.length; i++) anims[i].cancel();
        anims = [];
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-letterstagger");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.LetterStaggerLoader) {
    global.LetterStaggerLoader.create = create;
    global.LetterStaggerLoader.wrap = create;
  } else {
    global.LetterStaggerLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["letterstagger"] = '''/* LetterStaggerLoader — inline glyphs, each lifted on entrance. */

.orbit-loader-letterstagger {
  display: inline-block;
}

.tls-unit {
  display: inline-block;
  will-change: transform, opacity;
}

@media (prefers-reduced-motion: reduce) {
  .tls-unit { will-change: auto; }
}
'''

L["coverflow"] = r'''/*!
 * CoverflowLoader — a 3D carousel: the centre item faces you, its neighbours
 * turn away into the depth of the container. Three geometries behind one style:
 * `perspective` (the Apple cover flow), `cylinder` (a ring you spin) and
 * `diagonal` (a staircase that recedes). Drag, arrows and dots all move it.
 * Sibling style module, container-based. Needs only coverflow.css.
 *
 *   var c = CoverflowLoader.create(el, { items: [...], shape: "cylinder" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items      (default the children)
   *   shape      (default "perspective")  "perspective" | "cylinder" | "diagonal"
   *   value      (default 0)
   *   gap        (default 46)   px between item centres
   *   depth      (default 120)  px pushed back per step
   *   maxTurn    (default 52)   degrees of rotation per step
   *   durationMs (default 380)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CoverflowLoader.create: container not found");

    var doc = global.document;
    var shape = ["perspective", "cylinder", "diagonal"].indexOf(options.shape) >= 0
      ? options.shape : "perspective";
    var gap = Math.max(6, options.gap != null ? options.gap : 46);
    var depth = Math.max(0, options.depth != null ? options.depth : 120);
    var maxTurn = Math.max(0, options.maxTurn != null ? options.maxTurn : 52);
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 380);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-coverflow", "tcv-" + shape);
    el.style.setProperty("--tcv-duration", durationMs + "ms");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", options.label || "Carousel");

    var items = Array.prototype.slice.call(el.children);
    if (options.items && options.items.length) {
      el.innerHTML = "";
      items = options.items.map(function (it) {
        var slide = doc.createElement("div");
        slide.className = "tcv-item";
        slide.innerHTML = it.image
          ? "<img src='" + it.image + "' alt='" + String(it.alt || "") + "'>"
          : "<span>" + String(it.label || "") + "</span>";
        el.appendChild(slide);
        return slide;
      });
    }
    items.forEach(function (n, i) {
      n.classList.add("tcv-item");
      n.setAttribute("data-index", String(i));
      n.addEventListener("click", function () { set(i); });
    });

    var value = Math.max(0, Math.min(items.length - 1, Number(options.value) || 0));
    var dragStart = null;
    var dragFrom = 0;

    function place() {
      items.forEach(function (node, i) {
        var off = i - value;
        var abs = Math.abs(off);
        var x = off * gap;
        var z = -abs * depth;
        var turn = -off * maxTurn;
        var y = shape === "diagonal" ? off * 18 : 0;
        var scale = shape === "cylinder" ? 1 - abs * 0.06 : 1;
        var distance = abs > 4 ? 0 : 1;
        node.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px," + z.toFixed(1) +
          "px) rotateY(" + turn.toFixed(1) + "deg) scale(" + scale.toFixed(3) + ")";
        node.style.zIndex = String(100 - abs);
        node.style.opacity = String(distance);
        node.setAttribute("aria-hidden", abs === 0 ? "false" : "true");
      });
      el.setAttribute("data-value", String(value));
    }

    function set(i) {
      var next = Math.max(0, Math.min(items.length - 1, i));
      if (next === value && el.hasAttribute("data-value")) return;
      value = next;
      place();
    }

    function onKey(ev) {
      if (ev.key === "ArrowRight") { ev.preventDefault(); set(value + 1); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); set(value - 1); }
      else if (ev.key === "Home") { ev.preventDefault(); set(0); }
      else if (ev.key === "End") { ev.preventDefault(); set(items.length - 1); }
    }

    function down(ev) {
      dragStart = ev.clientX;
      dragFrom = value;
      el.classList.add("is-dragging");
      if (el.setPointerCapture) el.setPointerCapture(ev.pointerId);
    }

    function move(ev) {
      if (dragStart == null) return;
      var dx = ev.clientX - dragStart;
      var steps = Math.round(-dx / (gap * 1.4));
      set(dragFrom + steps);
    }

    function up() {
      dragStart = null;
      el.classList.remove("is-dragging");
    }

    el.addEventListener("keydown", onKey);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    el.tabIndex = 0;
    place();
    if (!reducedMotion) el.classList.add("is-animated");

    return {
      el: el,
      items: items,
      set: set,
      next: function () { set(value + 1); },
      prev: function () { set(value - 1); },
      value: function () { return value; },
      refresh: place,
      isRunning: function () { return false; },
      destroy: function () {
        el.removeEventListener("keydown", onKey);
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-coverflow", "tcv-" + shape, "is-animated", "is-dragging");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-value");
        el.removeAttribute("tabindex");
        el.style.removeProperty("--tcv-duration");
      }
    };
  }

  if (global.CoverflowLoader) {
    global.CoverflowLoader.create = create;
    global.CoverflowLoader.wrap = create;
  } else {
    global.CoverflowLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["coverflow"] = '''/* CoverflowLoader — items stacked on one centre, turned by their offset. */

.orbit-loader-coverflow {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  min-height: 90px;
  perspective: 800px;
  perspective-origin: 50% 50%;
  touch-action: pan-y;
  overflow: hidden;
}

.tcv-item {
  position: absolute;
  top: 50%;
  left: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 64px;
  margin: -32px 0 0 -48px;
  border-radius: 7px;
  border: 1px solid var(--tl-border, #33312c);
  background: #2c2a25;
  color: var(--tl-text, #faf9f5);
  font: 500 10px/1.3 var(--tl-font-head, "Poppins", Arial, sans-serif);
  overflow: hidden;
  cursor: pointer;
  backface-visibility: hidden;
  will-change: transform;
  transform-origin: center center;
}

.orbit-loader-coverflow.is-animated .tcv-item {
  transition: transform var(--tcv-duration, 380ms) cubic-bezier(0.22, 1, 0.36, 1),
              opacity var(--tcv-duration, 380ms) ease;
}

.orbit-loader-coverflow.is-dragging .tcv-item { transition-duration: 80ms; }

.tcv-item img { width: 100%; height: 100%; object-fit: cover; display: block; }

.orbit-loader-coverflow.tcv-cylinder { perspective: 1100px; }
.orbit-loader-coverflow.tcv-diagonal { perspective: 900px; }

.orbit-loader-coverflow:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-coverflow.is-animated .tcv-item { transition: none; }
}
'''

L["kinetictext"] = r'''/*!
 * KineticTextLoader — a loader made of type: the word's letters bob out of step
 * with a slight skew, so the loading state reads as a rhythm rather than a
 * spinner. Geometric loaders are the other family; this one uses the words the
 * product already speaks.
 * Sibling style module, container-based. Needs only kinetictext.css.
 *
 *   var k = KineticTextLoader.create(el, { text: "Loading" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   text       (default "Loading")
   *   durationMs (default 900)   one letter's cycle
   *   staggerMs  (default 90)
   *   lift       (default 6)     px
   *   skew       (default 8)     degrees
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("KineticTextLoader.create: container not found");

    var doc = global.document;
    var text = options.text != null ? String(options.text) : "Loading";
    var durationMs = Math.max(120, options.durationMs != null ? options.durationMs : 900);
    var staggerMs = Math.max(0, options.staggerMs != null ? options.staggerMs : 90);
    var lift = Math.max(0, options.lift != null ? options.lift : 6);
    var skew = options.skew != null ? Number(options.skew) : 8;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-kinetictext");
    el.setAttribute("role", "status");
    el.setAttribute("aria-label", text);
    el.innerHTML = "";

    var letters = [];
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      var span = doc.createElement("span");
      span.className = "tkt-letter";
      span.setAttribute("aria-hidden", "true");
      span.textContent = ch === " " ? "\u00a0" : ch;
      el.appendChild(span);
      letters.push(span);
    }

    var anims = [];
    var running = false;

    function start() {
      if (running || reducedMotion) return;
      running = true;
      letters.forEach(function (node, i) {
        anims.push(node.animate(
          [{ transform: "translateY(0) skewX(0deg)" },
           { transform: "translateY(-" + lift + "px) skewX(" + skew + "deg)", offset: 0.5 },
           { transform: "translateY(0) skewX(0deg)" }],
          { duration: durationMs, delay: i * staggerMs, iterations: Infinity,
            easing: "cubic-bezier(0.45, 0, 0.55, 1)" }));
      });
    }

    function stop() {
      running = false;
      for (var i = 0; i < anims.length; i++) anims[i].cancel();
      anims = [];
    }

    if (options.autoStart !== false) start();

    return {
      el: el,
      letters: letters,
      start: start,
      stop: stop,
      isRunning: function () { return running && anims.length > 0; },
      destroy: function () {
        stop();
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-kinetictext");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.KineticTextLoader) {
    global.KineticTextLoader.create = create;
    global.KineticTextLoader.wrap = create;
  } else {
    global.KineticTextLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["kinetictext"] = '''/* KineticTextLoader — letters on a baseline, each in its own rhythm. */

.orbit-loader-kinetictext {
  display: inline-flex;
  align-items: baseline;
  gap: 1px;
  color: inherit;
}

.tkt-letter {
  display: inline-block;
  transform-origin: center bottom;
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .tkt-letter { will-change: auto; }
}
'''

for name, js in L.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(C[name])
    print("wrote", name)
