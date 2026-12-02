/*!
 * TextRotateLoader — one word swaps for another with a vertical slide: the
 * old word leaves upward while the new one arrives from below. It answers
 * "which of these things is this product?" without a carousel's weight.
 * Sibling style module, container-based. Needs only textrotate.css.
 *
 *   var rot = TextRotateLoader.create(el, { words: ["docs", "tests", "demos"] });
 *   rot.next();
 *
 * Why measure the widest word and fix the width: a rotating word that pushes
 * the sentence around is unreadable, so the slot takes the widest word's width
 * up front and never moves again.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   words      (default ["one","two","three"])  the words to rotate
   *   index      (default 0)
   *   intervalMs (default 2600)  dwell on each word
   *   durationMs (default 420)   the swap
   *   autoStart  (default true)  begin rotating
   *   color      (default null)
   *   label      (default null)  accessible label for the slot
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TextRotateLoader.create: container not found");

    var doc = global.document;
    var words = options.words && options.words.length ? options.words.slice() : ["one", "two", "three"];
    var intervalMs = Math.max(400, options.intervalMs != null ? options.intervalMs : 2600);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 420);
    var index = Math.max(0, Math.min(words.length - 1, Number(options.index) || 0));

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-textrotate");
    if (reducedMotion) el.classList.add("ttr-no-anim");
    if (options.label) el.setAttribute("aria-label", options.label);

    var slot = doc.createElement("span");
    slot.className = "ttr-slot";
    el.appendChild(slot);

    var measure = doc.createElement("span");
    measure.className = "ttr-measure";
    measure.setAttribute("aria-hidden", "true");
    el.appendChild(measure);

    // Reserve the widest word's width so the sentence never reflows.
    var widest = 0;
    for (var m = 0; m < words.length; m++) {
      measure.textContent = words[m];
      widest = Math.max(widest, measure.offsetWidth);
    }
    slot.style.minWidth = widest ? widest + "px" : "";
    measure.parentNode.removeChild(measure);

    var current = null;
    var timer = null;
    var anims = [];

    function makeWord(text) {
      var span = doc.createElement("span");
      span.className = "ttr-word";
      span.textContent = text;
      return span;
    }

    function paintInitial() {
      if (current && current.parentNode) current.parentNode.removeChild(current);
      current = makeWord(words[index]);
      slot.appendChild(current);
    }

    /** The swap: out up, in from below, both in the same slot. */
    function next() {
      if (words.length < 2) return;
      var going = current;
      index = (index + 1) % words.length;
      var arriving = makeWord(words[index]);
      arriving.classList.add("is-arriving");
      slot.appendChild(arriving);
      current = arriving;

      if (reducedMotion || !going || !arriving.animate) {
        if (going && going.parentNode) going.parentNode.removeChild(going);
        arriving.classList.remove("is-arriving");
        return;
      }
      var out = going.animate(
        [{ transform: "none", opacity: 1 }, { transform: "translateY(-100%)", opacity: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }
      );
      var into = arriving.animate(
        [{ transform: "translateY(100%)", opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
      );
      anims.push(out, into);
      out.onfinish = function () {
        if (going.parentNode) going.parentNode.removeChild(going);
        var i = anims.indexOf(out);
        if (i >= 0) anims.splice(i, 1);
      };
      into.onfinish = function () {
        arriving.classList.remove("is-arriving");
        var i = anims.indexOf(into);
        if (i >= 0) anims.splice(i, 1);
      };
    }

    function start() {
      if (timer != null || reducedMotion) return;
      timer = global.setInterval(next, intervalMs);
    }

    function stop() {
      if (timer != null) { global.clearInterval(timer); timer = null; }
    }

    paintInitial();
    if (options.autoStart !== false) start();

    return {
      el: el,
      next: next,
      start: start,
      stop: stop,
      index: function () { return index; },
      /** True while a swap is animating OR the rotation loop is ticking —
          matching highlight's/typewriter's semantics, so a consumer
          polling between swaps doesn't see a false "stopped". */
      isRunning: function () { return anims.length > 0 || timer != null; },
      destroy: function () {
        stop();
        for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
        anims = [];
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-textrotate", "ttr-no-anim");
        el.removeAttribute("aria-label");
        el.style.color = prevColor;
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.TextRotateLoader) {
    global.TextRotateLoader.create = create;
    global.TextRotateLoader.wrap = create;
  } else {
    global.TextRotateLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
