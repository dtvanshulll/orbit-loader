/*!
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
   *   color      (default null)  accent; omit for currentColor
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
    // The one sibling in the group without a color hook — letters inherit
    // currentColor with no way to override per instance. Same pattern
    // skeleton/marquee use.
    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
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
        el.style.color = prevColor;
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
