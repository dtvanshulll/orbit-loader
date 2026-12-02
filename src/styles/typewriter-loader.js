/*!
 * TypewriterLoader — the typewriter reveal: characters arrive one at a
 * time, left to right, each fading up a couple of pixels as it lands,
 * while a caret waits at the end of the line. Distinct from
 * ShuffleLoader: this one reveals IN ORDER (the text is being written),
 * that one settles out of noise (the text is being resolved).
 * Sibling style module, container-based. Needs only typewriter.css;
 * does NOT require orbit-loader.js.
 *
 * One-shot, triggered:
 *   tw.type();      // write the text, left to right
 *   tw.finish();    // reveal everything at once
 *   tw.clear();     // empty the line
 * start() runs the demo loop (write, rest, clear, write again).
 *
 * Usage:
 *   var tw = TypewriterLoader.create(box, { text: 'Deploying…' });
 *   tw.type();
 *
 * Accessibility: the animating line is aria-hidden and the host
 * carries the full text as its aria-label, so screen readers get the
 * finished sentence once instead of every character.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * Build a typewriter in `el` (an element or selector string).
   *
   * options:
   *   text       (default el's text)   the line to write
   *   typeMs     (default 55)          milliseconds per character
   *   startDelay (default 0)           pause before the first character
   *   caret      (default true)        show the blinking caret
   *   restMs     (default 1600)        the demo loop's pause per cycle
   *   color      (default null)        accent; omit for currentColor
   *   onComplete (default null)      called once when the line finishes
   *   autoStart  (default true)        run the demo loop immediately
   *
   * Reduced motion is checked once at creation: if set, the text is
   * written instantly and the caret never blinks.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TypewriterLoader.create: container not found");
    var text = options.text != null ? String(options.text) : (el.textContent || "").trim();
    if (!text.trim()) throw new Error("TypewriterLoader.create: `text` is empty — pass the line to write");
    var typeMs = Math.max(8, options.typeMs != null ? options.typeMs : 55);
    var startDelay = Math.max(0, options.startDelay != null ? options.startDelay : 0);
    var withCaret = options.caret !== false;
    var restMs = options.restMs != null ? options.restMs : 1600;
    var onComplete = typeof options.onComplete === "function" ? options.onComplete : null;
    var autoStart = options.autoStart !== false;

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-typewriter");
    el.setAttribute("aria-label", text);
    // The original text stays as the accessible name; the animated
    // copy is decoration.
    el.textContent = "";

    var line = global.document.createElement("span");
    line.className = "ttw-line";
    line.setAttribute("aria-hidden", "true");
    el.appendChild(line);

    var caret = null, caretSvg = null, caretPath = null, caretBlink = null;
    if (withCaret) {
      caret = global.document.createElement("span");
      caret.className = "ttw-caret";
      caret.setAttribute("aria-hidden", "true");
      caretSvg = global.document.createElementNS(SVG_NS, "svg");
      caretSvg.setAttribute("viewBox", "0 0 4 24");
      caretSvg.setAttribute("preserveAspectRatio", "none");
      caretPath = global.document.createElementNS(SVG_NS, "path");
      caretPath.setAttribute("d", "M2 1 L2 23");
      caretSvg.appendChild(caretPath);
      caret.appendChild(caretSvg);
      el.appendChild(caret);
    }

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("ttw-no-anim");

    var chars = [];
    for (var i = 0; i < text.length; i++) {
      var span = global.document.createElement("span");
      span.className = "ttw-char";
      span.textContent = text.charAt(i);
      line.appendChild(span);
      chars.push(span);
    }

    var shown = 0;
    var timer = null;
    var running = false;

    function clearTimer() {
      if (timer != null) { global.clearTimeout(timer); timer = null; }
    }

    /** Drop the caret's blink so a still line looks finished, not
        interrupted. */
    function stopBlink() {
      if (caretBlink && caretBlink.cancel) caretBlink.cancel();
      caretBlink = null;
      if (caret) caret.classList.remove("is-typing");
    }

    /** Reveal one character: the span's own is-on class fades it up. */
    function showNext() {
      if (shown >= chars.length) { done(); return; }
      chars[shown].classList.add("is-on");
      shown++;
      timer = global.setTimeout(showNext, typeMs);
    }

    function done() {
      clearTimer();
      stopBlink();
      running = false;
      if (onComplete) onComplete();
    }

    /** Draw the caret once, then blink it while typing. */
    function startCaret() {
      if (!caret) return;
      caret.classList.add("is-on", "is-typing");
      if (reducedMotion) return;
      if (caretPath) {
        var len = caretPath.getTotalLength();
        caretPath.style.strokeDasharray = len + " " + len;
        caretPath.style.strokeDashoffset = len;
        var draw = caretPath.animate(
          [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
          { duration: 160, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
        draw.onfinish = function () { caretPath.style.strokeDashoffset = 0; };
      }
      caretBlink = caret.animate(
        [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0.15, offset: 0.55 },
         { opacity: 0.15, offset: 0.95 }, { opacity: 1 }],
        { duration: 1000, iterations: Infinity });
    }

    /** Write the line from the start. */
    function type() {
      if (running) return;
      clearTimer();
      stopBlink();
      for (var i = 0; i < chars.length; i++) chars[i].classList.remove("is-on");
      shown = 0;
      running = true;
      startCaret();
      if (reducedMotion) {
        for (var j = 0; j < chars.length; j++) chars[j].classList.add("is-on");
        shown = chars.length;
        done();
        return;
      }
      timer = global.setTimeout(showNext, startDelay);
    }

    /** Reveal the whole line immediately. */
    function finish() {
      clearTimer();
      for (var i = 0; i < chars.length; i++) {
        if (i < shown) continue;
        chars[i].classList.add("is-on");
      }
      shown = chars.length;
      stopBlink();
      running = false;
      if (onComplete) onComplete();
    }

    /** Empty the line (caret stays, ready for the next sentence). */
    function clear() {
      clearTimer();
      stopBlink();
      for (var i = 0; i < chars.length; i++) chars[i].classList.remove("is-on");
      shown = 0;
      running = false;
    }

    var loopOn = false;
    var loopTimer = null;

    function start() {
      if (loopOn || reducedMotion) return;
      loopOn = true;
      type();
      loopTimer = global.setInterval(function () {
        if (!loopOn) return;
        clear();
        type();
      }, startDelay + chars.length * typeMs + restMs + 400);
    }

    function stop() {
      loopOn = false;
      if (loopTimer != null) { global.clearInterval(loopTimer); loopTimer = null; }
      clearTimer();
      stopBlink();
      running = false;
    }

    function destroy() {
      stop();
      if (caretBlink && caretBlink.cancel) caretBlink.cancel();
      if (line.parentNode) line.parentNode.removeChild(line);
      if (caret && caret.parentNode) caret.parentNode.removeChild(caret);
      el.classList.remove("orbit-loader-typewriter");
      el.removeAttribute("aria-label");
      el.textContent = text;
      if (options.color != null) el.style.color = prevColor;
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running || loopOn; }

    // Reduced motion: the line is simply there — no typing, no caret
    // blink, and never an empty box where text should be.
    if (reducedMotion) {
      for (var r0 = 0; r0 < chars.length; r0++) chars[r0].classList.add("is-on");
      shown = chars.length;
      if (caret) caret.classList.add("is-on");
    }

    if (autoStart) start();

    return {
      el: el,
      line: line,
      chars: chars,
      caret: caret,
      type: type,
      finish: finish,
      clear: clear,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.TypewriterLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
