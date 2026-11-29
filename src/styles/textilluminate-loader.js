/*!
 * TextIlluminateLoader — a sentence that lights up as it crosses the viewport.
 * Each word is a span whose opacity climbs on its own slice of the scroll
 * range, so the line reads left to right the way a highlighter would, driven by
 * the reader's own scrolling instead of a timer.
 *
 * Technique from Magic UI's `text-reveal` (MIT), rewritten from scratch: their
 * version maps a Motion value per word; this one computes the same ramp from
 * one progress number on scroll, so it needs no animation library and no
 * per-word subscription.
 *
 * Text is split into words, never into characters: a character split breaks
 * screen readers, copy-paste and text selection, and a word is the smallest
 * unit that still reads as language.
 *
 * Usage:
 *   var ti = TextIlluminateLoader.create(el, { spread: 0.35 });
 *   ti.reveal();   // force the lit state (a hero that is already on screen)
 *
 * Accessibility: words keep their text; only opacity changes, so the sentence
 * is present and selectable at every stage. Reduced motion is read once at
 * creation and then every word starts lit.
 */
(function (global) {
  "use strict";

  var P = global.TraceLoopPalette || {};

  /**
   * Mount the illumination on `el` (an element or a selector).
   *
   * options:
   *   dim        (default 0.18)  opacity of a word that has not lit yet
   *   lit        (default 1)     opacity of a word that has
   *   spread     (default 0.32)  how much of the box's travel each word takes,
   *                              as a fraction of one word's width of progress;
   *                              below 1 words overlap, above 1 they arrive in
   *                              strict sequence
   *   dir        (default 'up')  'up' lights as the box rises, 'down' as it
   *                              descends
   *   autoStart  (default true)  follow the scroll (false reveals immediately)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TextIlluminateLoader.create: element not found");

    var doc = global.document;
    var dim = options.dim != null ? Math.max(0, Math.min(1, options.dim)) : 0.18;
    var lit = options.lit != null ? Math.max(0, Math.min(1, options.lit)) : 1;
    var spread = options.spread != null ? Math.max(0.05, options.spread) : 0.32;
    var dir = options.dir === "down" ? -1 : 1;
    var autoStart = options.autoStart !== false;

    var reduced = false;
    try {
      var mq = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)");
      reduced = !!(mq && mq.matches);
    } catch (e) { reduced = false; }

    // Walk the element's own text nodes; element children are left alone so
    // links and emphasis inside the sentence keep working.
    var words = [];
    function splitNode(node) {
      var parts = node.nodeValue.split(/(\s+)/);
      var frag = doc.createDocumentFragment();
      for (var i = 0; i < parts.length; i++) {
        var part = parts[i];
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          frag.appendChild(doc.createTextNode(part));
        } else {
          var span = doc.createElement("span");
          span.className = "tti-word";
          span.textContent = part;
          span.style.opacity = dim;
          frag.appendChild(span);
          words.push(span);
        }
      }
      node.parentNode.replaceChild(frag, node);
    }
    var walker = doc.createTreeWalker(el, 4 /* NodeFilter.SHOW_TEXT */, null, false);
    var texts = [];
    var n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue && n.nodeValue.replace(/\s+/g, "")) texts.push(n);
    }
    for (var i = 0; i < texts.length; i++) splitNode(texts[i]);

    el.classList.add("orbit-loader-illuminate");
    var count = words.length;

    // One number drives every word: 0 at the bottom edge, 1 at the top, so the
    // ramp is the same for a one-line label and a five-line statement.
    function progress() {
      var r = el.getBoundingClientRect();
      var vh = global.innerHeight || doc.documentElement.clientHeight || 1;
      var p = (vh - r.top) / (vh + r.height);
      return Math.max(0, Math.min(1, p)) * dir;
    }

    function apply(p) {
      for (var i = 0; i < count; i++) {
        // Each word owns a window of the ramp; `spread` widens or tightens it.
        var start = (i / count) * (1 - spread);
        var local = (p - start) / spread;
        local = local < 0 ? 0 : local > 1 ? 1 : local;
        // Smoothstep, so a word fades in instead of stepping.
        local = local * local * (3 - 2 * local);
        words[i].style.opacity = (dim + (lit - dim) * local).toFixed(3);
      }
    }

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      (global.requestAnimationFrame || function (fn) { fn(); })(function () {
        ticking = false;
        apply(progress());
      });
    }

    function reveal() {
      for (var i = 0; i < count; i++) words[i].style.opacity = lit;
    }

    function start() {
      global.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    function destroy() {
      global.removeEventListener("scroll", onScroll);
      global.removeEventListener("resize", onScroll);
      el.classList.remove("orbit-loader-illuminate");
      // Put the sentence back as plain text so a destroyed instance leaves no
      // scaffolding behind.
      for (var i = words.length - 1; i >= 0; i--) {
        var w = words[i];
        if (w.parentNode) w.parentNode.replaceChild(doc.createTextNode(w.textContent), w);
      }
      words = [];
      el.normalize();
    }

    if (reduced || !autoStart) {
      reveal();
    } else {
      start();
      global.addEventListener("resize", onScroll, { passive: true });
    }

    return {
      el: el,
      words: function () { return words.slice(); },
      reveal: reveal,
      apply: apply,
      progress: progress,
      destroy: destroy,
      isRunning: function () { return !reduced && autoStart; },
      reduced: reduced
    };
  }

  if (global) global.TextIlluminateLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
