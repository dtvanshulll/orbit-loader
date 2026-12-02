/*!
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
        // Prune on completion rather than only on the next swap() call,
        // mirroring textrotate/quotefade so `anims` never holds a stale
        // reference between a finished animation and the next swap.
        out.onfinish = function () {
          var i = anims.indexOf(out);
          if (i >= 0) anims.splice(i, 1);
        };
        into.onfinish = function () {
          var i = anims.indexOf(into);
          if (i >= 0) anims.splice(i, 1);
        };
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
