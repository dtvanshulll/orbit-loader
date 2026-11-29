# gen-backlog-d.py — gooeymorph, cornerbrackets, scattersettle, stackcards.
import io

L = {}
C = {}

L["gooeymorph"] = r'''/*!
 * GooeyMorphLoader — a search that morphs: the round button stretches into a
 * field, its border-radius unwinding from a circle to a rounded rectangle, and
 * folds back when it is dismissed. SearchLoader widens a field that already
 * looks like a field; this one changes *shape*.
 * Sibling style module, container-based. Needs only gooeymorph.css.
 *
 *   var g = GooeyMorphLoader.create(el, { placeholder: "Search…" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   placeholder (default "Search…")
   *   durationMs  (default 460)
   *   width       (default 200)   open width, px
   *   onSubmit    (default null)  called with the query
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("GooeyMorphLoader.create: container not found");

    var doc = global.document;
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 460);
    var openWidth = Math.max(80, options.width != null ? options.width : 200);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-gooeymorph");
    el.style.setProperty("--tgm-duration", durationMs + "ms");
    el.style.setProperty("--tgm-width", openWidth + "px");
    el.innerHTML = "";

    var input = doc.createElement("input");
    input.type = "search";
    input.className = "tgm-input";
    input.setAttribute("aria-label", options.label || "Search");
    input.placeholder = options.placeholder || "Search\u2026";
    input.tabIndex = -1;

    var button = doc.createElement("button");
    button.type = "button";
    button.className = "tgm-button";
    button.setAttribute("aria-label", options.label || "Search");
    button.setAttribute("aria-expanded", "false");
    button.innerHTML = "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor'" +
      " stroke-width='2.1' stroke-linecap='round' aria-hidden='true'><circle cx='11' cy='11' r='6.5'/>" +
      "<path d='M16 16l4.5 4.5'/></svg>";

    el.appendChild(input);
    el.appendChild(button);

    var open = false;

    function set(next) {
      open = !!next;
      el.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", open ? "true" : "false");
      input.tabIndex = open ? 0 : -1;
      if (open) {
        input.focus();
        if (!reducedMotion) {
          input.animate([{ opacity: 0 }, { opacity: 1 }],
            { duration: Math.min(220, durationMs), easing: "ease-out" });
        }
      } else if (input.value) {
        input.value = "";
      }
    }

    function submit() {
      if (typeof options.onSubmit === "function") options.onSubmit(input.value);
      if (input.value) set(false);
    }

    button.addEventListener("click", function () { open ? submit() : set(true); });
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { ev.preventDefault(); set(false); button.focus(); }
      else if (ev.key === "Enter") { ev.preventDefault(); submit(); }
    });

    return {
      el: el,
      input: input,
      button: button,
      open: function () { set(true); },
      close: function () { set(false); },
      isOpen: function () { return open; },
      query: function () { return input.value; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-gooeymorph", "is-open");
        el.style.removeProperty("--tgm-duration");
        el.style.removeProperty("--tgm-width");
      }
    };
  }

  if (global.GooeyMorphLoader) {
    global.GooeyMorphLoader.create = create;
    global.GooeyMorphLoader.wrap = create;
  } else {
    global.GooeyMorphLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["gooeymorph"] = '''/* GooeyMorphLoader — a circle that unwinds into a field.
   Width and radius transition together; the input fades in behind them. */

.orbit-loader-gooeymorph {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  overflow: hidden;
  transition: width var(--tgm-duration, 460ms) cubic-bezier(0.34, 1.3, 0.64, 1),
              border-radius var(--tgm-duration, 460ms) cubic-bezier(0.34, 1.3, 0.64, 1);
}

.orbit-loader-gooeymorph.is-open {
  width: var(--tgm-width, 200px);
  border-radius: 9px;
}

.tgm-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  padding: 0 4px 0 11px;
  border: 0;
  background: transparent;
  color: var(--tl-text, #faf9f5);
  font: 400 11px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  opacity: 0;
  transition: opacity 160ms ease 60ms;
}

.orbit-loader-gooeymorph.is-open .tgm-input { opacity: 1; }
.tgm-input:focus { outline: none; }
.tgm-input::placeholder { color: #6f6d65; }
.tgm-input::-webkit-search-cancel-button { display: none; }

.tgm-button {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--tl-muted, #8f8d84);
  cursor: pointer;
  transition: color 140ms ease;
}

.tgm-button:hover { color: var(--tl-text, #faf9f5); }
.tgm-button:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: -2px; }

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-gooeymorph, .tgm-input { transition: none; }
}
'''

L["cornerbrackets"] = r'''/*!
 * CornerBracketsLoader — four corner brackets that draw themselves in when the
 * pointer arrives and let go when it leaves: dots at the corners, then the lines
 * growing toward each other. It is the cheapest way to say "this panel is the
 * target" without a border or a glow.
 * Sibling style module, container-based. Needs only cornerbrackets.css.
 *
 *   var c = CornerBracketsLoader.create(el, { length: 14 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   length     (default 14)   px arm of each bracket
   *   thickness  (default 1.5)  px
   *   color      (default null)
   *   dots       (default true) a dot at each corner's end
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CornerBracketsLoader.create: container not found");

    var length = Math.max(4, options.length != null ? options.length : 14);
    var thickness = Math.max(1, options.thickness != null ? options.thickness : 1.5);

    el.classList.add("orbit-loader-cornerbrackets");
    el.style.setProperty("--tcb-length", length + "px");
    el.style.setProperty("--tcb-thickness", thickness + "px");
    if (options.color) el.style.setProperty("--tcb-color", String(options.color));

    var corners = ["tl", "tr", "bl", "br"].map(function (key) {
      var span = document.createElement("span");
      span.className = "tcb-corner tcb-" + key;
      span.setAttribute("aria-hidden", "true");
      if (options.dots !== false) span.classList.add("has-dot");
      el.appendChild(span);
      return span;
    });

    return {
      el: el,
      corners: corners,
      /** Truthful: the brackets are CSS transitions, nothing loops. */
      isRunning: function () { return false; },
      destroy: function () {
        for (var i = 0; i < corners.length; i++) {
          if (corners[i].parentNode) corners[i].parentNode.removeChild(corners[i]);
        }
        el.classList.remove("orbit-loader-cornerbrackets");
        el.style.removeProperty("--tcb-length");
        el.style.removeProperty("--tcb-thickness");
        el.style.removeProperty("--tcb-color");
      }
    };
  }

  if (global.CornerBracketsLoader) {
    global.CornerBracketsLoader.create = create;
    global.CornerBracketsLoader.wrap = create;
  } else {
    global.CornerBracketsLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["cornerbrackets"] = '''/* CornerBracketsLoader — four L shapes, grown from a dot on hover/focus. */

.orbit-loader-cornerbrackets {
  position: relative;
}

.tcb-corner {
  position: absolute;
  width: 0;
  height: 0;
  border: 0 solid var(--tcb-color, var(--tl-accent, #d97757));
  opacity: 0;
  transition: width 180ms cubic-bezier(0.22, 1, 0.36, 1),
              height 180ms cubic-bezier(0.22, 1, 0.36, 1),
              opacity 140ms ease;
  pointer-events: none;
}

.tcb-tl { top: 0; left: 0; border-top-width: var(--tcb-thickness, 1.5px); border-left-width: var(--tcb-thickness, 1.5px); border-top-left-radius: 3px; }
.tcb-tr { top: 0; right: 0; border-top-width: var(--tcb-thickness, 1.5px); border-right-width: var(--tcb-thickness, 1.5px); border-top-right-radius: 3px; }
.tcb-bl { bottom: 0; left: 0; border-bottom-width: var(--tcb-thickness, 1.5px); border-left-width: var(--tcb-thickness, 1.5px); border-bottom-left-radius: 3px; }
.tcb-br { bottom: 0; right: 0; border-bottom-width: var(--tcb-thickness, 1.5px); border-right-width: var(--tcb-thickness, 1.5px); border-bottom-right-radius: 3px; }

/* the dot that the arm grows out of */
.tcb-corner.has-dot::after {
  content: "";
  position: absolute;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--tcb-color, var(--tl-accent, #d97757));
  transition: opacity 140ms ease;
}

.tcb-tl.has-dot::after { top: -1.5px; left: -1.5px; }
.tcb-tr.has-dot::after { top: -1.5px; right: -1.5px; }
.tcb-bl.has-dot::after { bottom: -1.5px; left: -1.5px; }
.tcb-br.has-dot::after { bottom: -1.5px; right: -1.5px; }

.orbit-loader-cornerbrackets:hover .tcb-corner,
.orbit-loader-cornerbrackets:focus-within .tcb-corner {
  width: var(--tcb-length, 14px);
  height: var(--tcb-length, 14px);
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .tcb-corner { transition: opacity 140ms ease; }
}
'''

L["scattersettle"] = r'''/*!
 * ScattersettleLoader — photos arrive scattered, rotated and offset, and settle
 * into a grid as the section comes into view. It is the "gallery assembles"
 * entrance: one observer, per-item transforms, and the scattered state is the
 * *initial* state, so nothing jumps before it plays.
 * Sibling style module, container-based. Needs only scattersettle.css.
 *
 *   var s = ScattersettleLoader.create(el, { items: 6, rot: 8 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items      (default the children)
   *   rot        (default 8)      max degrees of scatter
   *   offset     (default 26)     max px of scatter
   *   durationMs (default 620)
   *   staggerMs  (default 70)
   *   threshold  (default 0.25)   visibility before it settles
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ScattersettleLoader.create: container not found");

    var rot = options.rot != null ? Number(options.rot) : 8;
    var offset = options.offset != null ? Number(options.offset) : 26;
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 620);
    var staggerMs = Math.max(0, options.staggerMs != null ? options.staggerMs : 70);
    var threshold = options.threshold != null ? Number(options.threshold) : 0.25;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-scattersettle");
    var items = Array.prototype.slice.call(el.children);

    /** Seeded, not random: the same card is out of place the same way every
        load, so a returning visitor sees the same composition. */
    function seed(i) {
      var x = Math.sin(i * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    }

    items.forEach(function (node, i) {
      var a = seed(i) * 2 - 1;
      var b = seed(i + 7) * 2 - 1;
      node.style.setProperty("--tss2-rot", (a * rot).toFixed(2) + "deg");
      node.style.setProperty("--tss2-x", (b * offset).toFixed(1) + "px");
      node.style.setProperty("--tss2-y", (a * offset * 0.6).toFixed(1) + "px");
      node.style.setProperty("--tss2-dur", durationMs + "ms");
      node.style.setProperty("--tss2-delay", (i * staggerMs) + "ms");
    });

    var settled = false;
    var observer = null;
    var timer = null;

    function settle() {
      if (settled) return;
      settled = true;
      el.classList.add("is-settled");
      if (observer) { observer.disconnect(); observer = null; }
    }

    function reset() {
      settled = false;
      el.classList.remove("is-settled");
      observe();
    }

    function observe() {
      if (reducedMotion || typeof global.IntersectionObserver !== "function") {
        if (reducedMotion) settle();
        return;
      }
      observer = new global.IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) settle();
        }
      }, { threshold: threshold });
      observer.observe(el);
    }

    observe();
    if (reducedMotion) settle();

    return {
      el: el,
      items: items,
      settle: settle,
      reset: reset,
      settled: function () { return settled; },
      isRunning: function () { return !!timer; },
      destroy: function () {
        if (observer) { observer.disconnect(); observer = null; }
        if (timer) { global.clearTimeout(timer); timer = null; }
        el.classList.remove("orbit-loader-scattersettle", "is-settled");
        items.forEach(function (node) {
          node.style.removeProperty("--tss2-rot");
          node.style.removeProperty("--tss2-x");
          node.style.removeProperty("--tss2-y");
          node.style.removeProperty("--tss2-dur");
          node.style.removeProperty("--tss2-delay");
        });
      }
    };
  }

  if (global.ScattersettleLoader) {
    global.ScattersettleLoader.create = create;
    global.ScattersettleLoader.wrap = create;
  } else {
    global.ScattersettleLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["scattersettle"] = '''/* ScattersettleLoader — items start scattered, and one class settles them. */

.orbit-loader-scattersettle {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.orbit-loader-scattersettle > * {
  transform: translate(var(--tss2-x, 0), var(--tss2-y, 0)) rotate(var(--tss2-rot, 0deg));
  opacity: 0.55;
  transition: transform var(--tss2-dur, 620ms) cubic-bezier(0.22, 1, 0.36, 1),
              opacity var(--tss2-dur, 620ms) ease;
  transition-delay: var(--tss2-delay, 0ms);
  will-change: transform;
}

.orbit-loader-scattersettle.is-settled > * {
  transform: translate(0, 0) rotate(0deg);
  opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-scattersettle > * { transition: opacity 200ms ease; transform: none; opacity: 1; }
}
'''

L["stackcards"] = r'''/*!
 * StackCardsLoader — cards that stack as you scroll: each one pins, the one
 * behind shrinks and dims, and the next slides over it. The section reads as a
 * deck being dealt rather than a list being scrolled.
 *
 * Why JS here when CSS scroll-driven animations exist: `animation-timeline:
 * scroll()` is not in every browser a consumer supports, so the loader measures
 * each card's offset against the viewport on one rAF and sets a single custom
 * property per card. The CSS does the rest.
 *
 * Sibling style module, container-based. Needs only stackcards.css.
 *
 *   var s = StackCardsLoader.create(el, { sticky: 24 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   sticky     (default 24)    px from the top where a card pins
   *   scaleStep  (default 0.04)  shrink per card behind
   *   fadeStep   (default 0.12)  dim per card behind
   *   target     (default window) the scroller
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("StackCardsLoader.create: container not found");

    var sticky = options.sticky != null ? Number(options.sticky) : 24;
    var scaleStep = options.scaleStep != null ? Number(options.scaleStep) : 0.04;
    var fadeStep = options.fadeStep != null ? Number(options.fadeStep) : 0.12;
    var target = options.target || global;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-stackcards");
    el.style.setProperty("--tsc-sticky", sticky + "px");

    var cards = Array.prototype.slice.call(el.children);
    cards.forEach(function (card) {
      card.classList.add("tsc-card");
      card.style.setProperty("--tsc-scale-step", String(scaleStep));
      card.style.setProperty("--tsc-fade-step", String(fadeStep));
    });

    var ticking = false;

    /** One measurement pass per frame of scrolling: how far past the top of the
        stack each card is, normalised to 0–1. */
    function measure() {
      ticking = false;
      if (reducedMotion) return;
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var rect = card.getBoundingClientRect();
        var past = (sticky - rect.top) / Math.max(1, rect.height);
        var p = Math.max(0, Math.min(1, past));
        card.style.setProperty("--tsc-p", p.toFixed(3));
        card.style.setProperty("--tsc-i", String(i));
      }
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      global.requestAnimationFrame(measure);
    }

    target.addEventListener("scroll", onScroll, { passive: true });
    global.addEventListener("resize", onScroll);
    measure();

    return {
      el: el,
      cards: cards,
      measure: measure,
      isRunning: function () { return ticking; },
      destroy: function () {
        target.removeEventListener("scroll", onScroll);
        global.removeEventListener("resize", onScroll);
        cards.forEach(function (card) {
          card.classList.remove("tsc-card");
          card.style.removeProperty("--tsc-p");
          card.style.removeProperty("--tsc-i");
          card.style.removeProperty("--tsc-scale-step");
          card.style.removeProperty("--tsc-fade-step");
        });
        el.classList.remove("orbit-loader-stackcards");
        el.style.removeProperty("--tsc-sticky");
      }
    };
  }

  if (global.StackCardsLoader) {
    global.StackCardsLoader.create = create;
    global.StackCardsLoader.wrap = create;
  } else {
    global.StackCardsLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["stackcards"] = '''/* StackCardsLoader — sticky cards that scale back as the next one covers them. */

.orbit-loader-stackcards {
  display: block;
  width: 100%;
}

.tsc-card {
  position: sticky;
  top: calc(var(--tsc-sticky, 24px) + var(--tsc-i, 0) * 6px);
  border-radius: 10px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
  /* p goes 0 → 1 as the card passes the pin line */
  transform: scale(calc(1 - var(--tsc-p, 0) * var(--tsc-scale-step, 0.04)));
  opacity: calc(1 - var(--tsc-p, 0) * var(--tsc-fade-step, 0.12));
  transform-origin: center top;
  will-change: transform, opacity;
}

.tsc-card + .tsc-card { margin-top: 10px; }

@media (prefers-reduced-motion: reduce) {
  .tsc-card { position: static; transform: none; opacity: 1; will-change: auto; }
}
'''

for name, js in L.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(C[name])
    print("wrote", name)
