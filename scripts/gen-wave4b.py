# gen-wave4b.py — blur-up image, ripple button, text mask, mask input, swatch, progress pills.
import io

LOADERS = {}
CSS = {}

LOADERS["blurup"] = r'''/*!
 * BlurUpLoader — an image that arrives softly: a tinted placeholder holds the
 * box at the right size, and when the real source loads it fades through blur
 * to sharp. It reserves the space first, so the page never jumps.
 * Sibling style module, container-based. Needs only blurup.css.
 *
 *   var b = BlurUpLoader.create(el, { src: "cover.jpg", width: 280, height: 120 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   src       (default required)  the real image
   *   width     (default 280)
   *   height    (default 140)
   *   alt       (default "")
   *   durationMs(default 700)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("BlurUpLoader.create: container not found");

    var doc = global.document;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 700);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-blurup");
    el.style.aspectRatio = (Number(options.width) || 280) + " / " + (Number(options.height) || 140);
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", options.alt || "Image");

    var img = doc.createElement("img");
    img.className = "tbu-img";
    img.alt = options.alt || "";
    img.decoding = "async";
    img.loading = "lazy";
    el.appendChild(img);

    var revealed = false;

    function reveal() {
      if (revealed) return;
      revealed = true;
      el.classList.add("is-loaded");
      if (reducedMotion) return;
      img.animate([{ filter: "blur(10px)", opacity: 0.6, transform: "scale(1.03)" },
                   { filter: "blur(0)", opacity: 1, transform: "none" }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }

    img.addEventListener("load", reveal);
    img.addEventListener("error", function () { el.classList.add("is-error"); });
    if (options.src) img.src = options.src;

    /** Clearing the source drops back to the placeholder — useful when a list
        recycles its rows. */
    function setSrc(src, alt) {
      revealed = false;
      el.classList.remove("is-loaded", "is-error");
      if (alt != null) { img.alt = alt; el.setAttribute("aria-label", alt); }
      if (src) img.src = src;
    }

    return {
      el: el,
      img: img,
      setSrc: setSrc,
      loaded: function () { return revealed; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-blurup", "is-loaded", "is-error");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.style.removeProperty("aspect-ratio");
      }
    };
  }

  if (global.BlurUpLoader) {
    global.BlurUpLoader.create = create;
    global.BlurUpLoader.wrap = create;
  } else {
    global.BlurUpLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["blurup"] = '''/* BlurUpLoader — the placeholder is the container; the image fades over it. */

.orbit-loader-blurup {
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  border-radius: 9px;
  background: linear-gradient(120deg, #2a2824, #201f1c);
}

.orbit-loader-blurup::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(100deg, transparent 30%, rgba(255, 255, 255, 0.06) 50%, transparent 70%);
  transform: translateX(-100%);
  animation: tbu-sweep 1.6s linear infinite;
  pointer-events: none;
}

.orbit-loader-blurup.is-loaded::after,
.orbit-loader-blurup.is-error::after { display: none; }

@keyframes tbu-sweep { to { transform: translateX(100%); } }

.tbu-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  filter: blur(10px);
  transition: opacity 420ms ease, filter 420ms ease;
}

.orbit-loader-blurup.is-loaded .tbu-img { opacity: 1; filter: none; }
.orbit-loader-blurup.is-error .tbu-img { opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-blurup::after { animation: none; }
  .tbu-img { transition: opacity 200ms ease; filter: none; }
}
'''

LOADERS["ripplebutton"] = r'''/*!
 * RippleButtonLoader — the material press: a wave of colour leaves the exact
 * point you pressed, once, and fades. It rides on a real button, so the click,
 * the focus ring and the keyboard all keep working.
 * Sibling style module, container-based. Needs only ripplebutton.css.
 *
 *   var r = RippleButtonLoader.create(el, { color: "rgba(255,255,255,.3)" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   color      (default null)   ripple colour
   *   durationMs (default 520)
   *   keyboard   (default true)   ripple from the centre on Enter/Space
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("RippleButtonLoader.create: container not found");

    var doc = global.document;
    var durationMs = Math.max(80, options.durationMs != null ? options.durationMs : 520);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-ripplebutton");
    if (options.color) el.style.setProperty("--trb-color", String(options.color));

    var anims = [];

    function ripple(x, y) {
      if (reducedMotion) return;
      var rect = el.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height) * 2.1;
      var span = doc.createElement("span");
      span.className = "trb-ripple";
      span.style.width = size + "px";
      span.style.height = size + "px";
      span.style.left = (x - rect.left - size / 2) + "px";
      span.style.top = (y - rect.top - size / 2) + "px";
      el.appendChild(span);
      var anim = span.animate(
        [{ transform: "scale(0)", opacity: 0.55 }, { transform: "scale(1)", opacity: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      anim.onfinish = function () {
        if (span.parentNode) span.parentNode.removeChild(span);
        var i = anims.indexOf(anim); if (i >= 0) anims.splice(i, 1);
      };
      anims.push(anim);
    }

    function onDown(ev) { ripple(ev.clientX, ev.clientY); }

    function onKey(ev) {
      if (!options.keyboard === true) return;
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
        var rect = el.getBoundingClientRect();
        ripple(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    }

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("keydown", onKey);

    return {
      el: el,
      ripple: ripple,
      isRunning: function () { return anims.length > 0; },
      destroy: function () {
        for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
        anims = [];
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("keydown", onKey);
        el.classList.remove("orbit-loader-ripplebutton");
        el.style.removeProperty("--trb-color");
      }
    };
  }

  if (global.RippleButtonLoader) {
    global.RippleButtonLoader.create = create;
    global.RippleButtonLoader.wrap = create;
  } else {
    global.RippleButtonLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["ripplebutton"] = '''/* RippleButtonLoader — clipped to the button's own radius. */

.orbit-loader-ripplebutton {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

.trb-ripple {
  position: absolute;
  border-radius: 50%;
  background: var(--trb-color, rgba(255, 255, 255, 0.35));
  pointer-events: none;
  transform: scale(0);
}
'''

LOADERS["textmask"] = r'''/*!
 * TextMaskLoader — a heading revealed by a mask travelling across it: the words
 * are already there, the light uncovers them once. Distinct from Typewriter (the
 * text being written) and Reveal (items arriving).
 * Sibling style module, container-based. Needs only textmask.css.
 *
 *   var t = TextMaskLoader.create(el, { durationMs: 620 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   durationMs (default 620)
   *   delayMs    (default 0)
   *   direction  (default "left")  "left" | "right" | "up"
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TextMaskLoader.create: container not found");

    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 620);
    var delayMs = Math.max(0, options.delayMs != null ? options.delayMs : 0);
    var dir = ["left", "right", "up"].indexOf(options.direction) >= 0 ? options.direction : "left";
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-textmask", "tmk-" + dir);
    el.style.setProperty("--tmk-duration", durationMs + "ms");

    var anim = null;

    function play() {
      if (reducedMotion) { el.classList.add("is-shown"); return; }
      el.classList.remove("is-shown");
      anim = el.animate(
        [{ clipPath: dir === "up" ? "inset(100% 0 0 0)" : (dir === "right" ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)") },
         { clipPath: "inset(0 0 0 0)" }],
        { duration: durationMs, delay: delayMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      var mine = anim;
      anim.onfinish = function () {
        if (anim === mine) { anim = null; el.classList.add("is-shown"); }
      };
    }

    if (options.autoStart !== false) play();

    return {
      el: el,
      play: play,
      reset: function () {
        if (anim) { anim.cancel(); anim = null; }
        el.classList.remove("is-shown");
      },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        el.classList.remove("orbit-loader-textmask", "tmk-" + dir, "is-shown");
        el.style.removeProperty("--tmk-duration");
      }
    };
  }

  if (global.TextMaskLoader) {
    global.TextMaskLoader.create = create;
    global.TextMaskLoader.wrap = create;
  } else {
    global.TextMaskLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["textmask"] = '''/* TextMaskLoader — a clip-path wipe over text that is already in place. */

.orbit-loader-textmask {
  display: block;
  will-change: clip-path;
}

.orbit-loader-textmask.is-shown { clip-path: inset(0 0 0 0); }

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-textmask { will-change: auto; clip-path: none; }
}
'''

LOADERS["maskinput"] = r'''/*!
 * MaskInputLoader — a field that formats as you type: phone, card, or any
 * pattern of # and separators. The caret is put back where it belongs, which is
 * the part naive masks get wrong. The raw value is what gets submitted.
 * Sibling style module, container-based. Needs only maskinput.css.
 *
 *   var m = MaskInputLoader.create(el, { pattern: "(###) ###-####" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   pattern (default "(###) ###-####")  "#" is a digit slot
   *   label   (default "Phone")
   *   onChange(default null)  called with the raw (unformatted) value
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("MaskInputLoader.create: container not found");

    var doc = global.document;
    var pattern = options.pattern || "(###) ###-####";
    var digits = (pattern.match(/#/g) || []).length;

    el.classList.add("orbit-loader-maskinput");
    if (el.tagName === "INPUT") {
      var input = el;
    } else {
      el.innerHTML = "";
      input = doc.createElement("input");
      input.type = "text";
      input.className = "tmi-field";
      el.appendChild(input);
    }
    input.setAttribute("inputmode", "numeric");
    input.setAttribute("aria-label", options.label || "Phone");
    if (input.placeholder == null || input.placeholder === "") input.placeholder = pattern.replace(/#/g, "0");

    /** Why: a mask that only appends breaks the moment someone edits the
        middle of the string, so the raw digits are the source of truth and the
        formatted string is derived on every keystroke. */
    function format(raw) {
      var out = "";
      var i = 0;
      var chars = String(raw).replace(/\D/g, "").slice(0, digits);
      for (var p = 0; p < pattern.length && i < chars.length; p++) {
        if (pattern.charAt(p) === "#") { out += chars.charAt(i); i += 1; }
        else out += pattern.charAt(p);
      }
      return out;
    }

    function raw() { return input.value.replace(/\D/g, ""); }

    input.addEventListener("input", function () {
      var before = input.value;
      var caret = input.selectionStart || 0;
      var filler = (before.slice(0, caret).replace(/\D/g, "") || "").length;
      var next = format(before);
      input.value = next;
      var pos = 0, seen = 0;
      while (pos < next.length && seen < filler) { if (/\d/.test(next.charAt(pos))) seen += 1; pos += 1; }
      try { input.setSelectionRange(pos, pos); } catch (err) { /* no caret on some inputs */ }
      if (typeof options.onChange === "function") options.onChange(raw());
    });

    return {
      el: el,
      input: input,
      value: raw,
      formatted: function () { return input.value; },
      set: function (next) { input.value = format(next); },
      isRunning: function () { return false; },
      destroy: function () {
        if (el.tagName !== "INPUT") while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-maskinput");
        input.removeAttribute("inputmode");
        input.removeAttribute("aria-label");
      }
    };
  }

  if (global.MaskInputLoader) {
    global.MaskInputLoader.create = create;
    global.MaskInputLoader.wrap = create;
  } else {
    global.MaskInputLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["maskinput"] = '''/* MaskInputLoader — one field, monospaced so the mask does not jitter. */

.orbit-loader-maskinput { display: inline-block; width: 100%; }

.tmi-field {
  width: 100%;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--tl-border, #33312c);
  border-radius: 7px;
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  font: 500 11.5px/1 ui-monospace, monospace;
  letter-spacing: 0.03em;
}

.tmi-field:focus { outline: none; border-color: var(--tl-accent, #d97757); }
.tmi-field::placeholder { color: #6f6d65; letter-spacing: 0.02em; }
'''

LOADERS["swatch"] = r'''/*!
 * SwatchLoader — a colour picker as a row of chips: one selected, a ring drawn
 * around it, names for a screen reader. Radiogroup semantics, arrows to move.
 * Sibling style module, container-based. Needs only swatch.css.
 *
 *   var s = SwatchLoader.create(el, { colors: ["#d97757", "#6a9bcc"], value: 0 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   colors   (default [])      hex strings or { value, name }
   *   value    (default 0)       selected index
   *   size     (default 22)      px
   *   onChange (default null)    called with (value, index)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SwatchLoader.create: container not found");

    var doc = global.document;
    var colors = (options.colors || ["#d97757", "#6a9bcc", "#788c5d", "#d9a757", "#e5484d"]).map(function (c) {
      return typeof c === "string" ? { value: c, name: c } : { value: String(c.value), name: String(c.name || c.value) };
    });
    var value = Math.max(0, Math.min(colors.length - 1, Number(options.value) || 0));
    var size = Math.max(10, options.size != null ? options.size : 22);

    el.classList.add("orbit-loader-swatch");
    el.setAttribute("role", "radiogroup");
    el.setAttribute("aria-label", options.label || "Colour");
    el.style.setProperty("--tsw-size", size + "px");
    el.innerHTML = "";

    var buttons = colors.map(function (c, i) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "tsw-btn";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-label", c.name);
      b.style.background = c.value;
      b.addEventListener("click", function () { select(i); });
      b.addEventListener("keydown", onKey);
      el.appendChild(b);
      return b;
    });

    function onKey(ev) {
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") { ev.preventDefault(); select((value + 1) % colors.length); }
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") { ev.preventDefault(); select((value - 1 + colors.length) % colors.length); }
      else if (ev.key === "Home") { ev.preventDefault(); select(0); }
      else if (ev.key === "End") { ev.preventDefault(); select(colors.length - 1); }
    }

    function paint() {
      buttons.forEach(function (b, i) {
        var on = i === value;
        b.setAttribute("aria-checked", on ? "true" : "false");
        b.setAttribute("tabindex", on ? "0" : "-1");
        b.classList.toggle("is-selected", on);
      });
      el.setAttribute("data-value", colors[value].value);
    }

    function select(i) {
      if (i === value || i < 0 || i >= colors.length) return;
      value = i;
      paint();
      buttons[value].focus();
      if (typeof options.onChange === "function") options.onChange(colors[value].value, value);
    }

    paint();

    return {
      el: el,
      buttons: buttons,
      select: select,
      value: function () { return colors[value].value; },
      index: function () { return value; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-swatch");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-value");
        el.style.removeProperty("--tsw-size");
      }
    };
  }

  if (global.SwatchLoader) {
    global.SwatchLoader.create = create;
    global.SwatchLoader.wrap = create;
  } else {
    global.SwatchLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["swatch"] = '''/* SwatchLoader — colour chips with a drawn selection ring. */

.orbit-loader-swatch {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 3px;
}

.tsw-btn {
  width: var(--tsw-size, 22px);
  height: var(--tsw-size, 22px);
  padding: 0;
  border: 0;
  border-radius: 50%;
  cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
  transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 140ms ease;
}

.tsw-btn:hover { transform: scale(1.08); }

.tsw-btn.is-selected {
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2), 0 0 0 2px #141413, 0 0 0 3.5px currentColor;
}

.tsw-btn:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 3px; }

@media (prefers-reduced-motion: reduce) {
  .tsw-btn { transition: none; }
}
'''

LOADERS["progresspills"] = r'''/*!
 * ProgressPillsLoader — "3 of 5 done" as a row of segments with connectors that
 * draw as each step completes. A wizard's status, not a bar: it shows where you
 * are in a sequence and how many are left.
 * Sibling style module, container-based. Needs only progresspills.css.
 *
 *   var p = ProgressPillsLoader.create(el, { steps: 5, done: 3 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   steps      (default 4)
   *   done       (default 0)
   *   label      (default "Progress")
   *   durationMs (default 320)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ProgressPillsLoader.create: container not found");

    var doc = global.document;
    var steps = Math.max(1, Math.min(12, Number(options.steps) || 4));
    var done = Math.max(0, Math.min(steps, Number(options.done) || 0));
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 320);

    el.classList.add("orbit-loader-progresspills");
    el.setAttribute("role", "progressbar");
    el.setAttribute("aria-label", options.label || "Progress");
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", String(steps));
    el.innerHTML = "";

    var pills = [];
    for (var i = 0; i < steps; i++) {
      if (i) {
        var link = doc.createElement("span");
        link.className = "tpp-link";
        el.appendChild(link);
      }
      var pill = doc.createElement("span");
      pill.className = "tpp-pill";
      pill.setAttribute("aria-hidden", "true");
      el.appendChild(pill);
      pills.push(pill);
    }

    function paint(animate) {
      pills.forEach(function (p, i) {
        var on = i < done;
        p.classList.toggle("is-done", on);
        p.classList.toggle("is-current", i === done && done < steps);
      });
      el.setAttribute("aria-valuenow", String(done));
      el.setAttribute("aria-valuetext", done + " of " + steps + " complete");
      if (!animate) return;
      var reduce = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;
      pills.forEach(function (p, i) {
        if (i >= done) return;
        p.animate([{ transform: "scaleX(0.4) scaleY(0.6)", opacity: 0.4 }, { transform: "none", opacity: 1 }],
          { duration: durationMs, delay: i * 50, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      });
    }

    paint(true);

    return {
      el: el,
      pills: pills,
      set: function (n) { done = Math.max(0, Math.min(steps, Number(n) || 0)); paint(true); },
      done: function () { return done; },
      total: function () { return steps; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-progresspills");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-valuenow");
        el.removeAttribute("aria-valuemin");
        el.removeAttribute("aria-valuemax");
        el.removeAttribute("aria-valuetext");
      }
    };
  }

  if (global.ProgressPillsLoader) {
    global.ProgressPillsLoader.create = create;
    global.ProgressPillsLoader.wrap = create;
  } else {
    global.ProgressPillsLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["progresspills"] = '''/* ProgressPillsLoader — segments and the connectors between them. */

.orbit-loader-progresspills {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 0;
}

.tpp-pill {
  flex: 1 1 0;
  height: 5px;
  border-radius: 999px;
  background: var(--tl-border, #33312c);
  transform-origin: left center;
  transition: background-color 200ms ease;
}

.tpp-pill.is-done { background: var(--tl-accent, #d97757); }
.tpp-pill.is-current { background: linear-gradient(90deg, var(--tl-accent, #d97757) 50%, #33312c 50%); }

.tpp-link { width: 4px; flex: none; height: 1px; background: transparent; }
'''

for name, js in LOADERS.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(CSS[name])
    print("wrote", name)
