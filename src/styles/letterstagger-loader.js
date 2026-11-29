/*!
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
      // whitespace keeps the line readable but is never a stagger unit: a
      // space has nothing to rise
      if (/^\s+$/.test(piece)) { el.appendChild(doc.createTextNode(piece)); continue; }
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
