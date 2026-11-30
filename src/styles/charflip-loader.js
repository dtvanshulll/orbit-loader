/*!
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
            easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "both" });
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
