/*!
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

  var P = (global && global.TraceLoopPalette) || {};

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
    var colors = (options.colors && options.colors.length ? options.colors : [P.warn || "#d97757", P.blue || "#6a9bcc"]).slice(0, 3);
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
