/*!
 * RevealLoader — in-view reveal: content enters the first time it is seen,
 * once, with a small stagger down the list. It is the one motion that makes
 * a long page feel assembled rather than dumped, and it stops forever after
 * the first pass.
 * Sibling style module, container-based. Needs only reveal.css.
 *
 *   var r = RevealLoader.create(el, { staggerMs: 70, from: "bottom" });
 *   r.reveal();   // play now, without waiting for the observer
 *
 * Why an observer and not a scroll handler: an intersection callback costs
 * nothing while the page is idle, where a scroll listener would run on every
 * frame of every page. Why once: content that re-animates every time it
 * scrolls back into view is the thing everyone complains about.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items      (default: the children)  elements to reveal in order
   *   from       (default "bottom")       "bottom" | "top" | "left" | "right" | "fade"
   *   distance   (default 14)             travel in px
   *   durationMs (default 420)
   *   staggerMs  (default 70)             delay between items
   *   threshold  (default 0.18)           how much must be visible
   *   rootMargin (default "0px 0px -8% 0px")
   *   once       (default true)           false re-arms after leaving the viewport
   *   autoStart  (default true)           watch immediately
   *   durationTotal                       no such option: stagger is data
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("RevealLoader.create: container not found");

    var doc = global.document;
    var items = options.items && options.items.length
      ? options.items.slice()
      : Array.prototype.slice.call(el.children);
    var from = ["bottom", "top", "left", "right", "fade"].indexOf(options.from) >= 0
      ? options.from : "bottom";
    var distance = Math.max(0, options.distance != null ? options.distance : 14);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 420);
    var staggerMs = Math.max(0, options.staggerMs != null ? options.staggerMs : 70);
    var threshold = Math.min(1, Math.max(0, options.threshold != null ? options.threshold : 0.18));
    var rootMargin = options.rootMargin != null ? options.rootMargin : "0px 0px -8% 0px";
    var once = options.once !== false;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-reveal");
    if (reducedMotion) el.classList.add("treveal-no-anim");

    var anims = [];
    var played = false;
    var observer = null;

    function offset() {
      if (from === "bottom") return "translate3d(0, " + distance + "px, 0)";
      if (from === "top") return "translate3d(0, -" + distance + "px, 0)";
      if (from === "left") return "translate3d(-" + distance + "px, 0, 0)";
      if (from === "right") return "translate3d(" + distance + "px, 0, 0)";
      return "none";
    }

    /** The play: each item fades and travels into place, in reading order. */
    function reveal() {
      played = true;
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        if (!item || !item.animate) continue;
        // The class is the opacity fallback for elements that can't
        // animate — it lands before the animate-skip below on purpose.
        item.classList.add("is-revealed");
        if (reducedMotion) continue;
        var a = item.animate(
          [{ opacity: 0, transform: offset() }, { opacity: 1, transform: "none" }],
          {
            duration: durationMs,
            delay: i * staggerMs,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "both"
          }
        );
        anims.push(a);
        (function (a) {
          a.addEventListener("finish", function () {
            var at = anims.indexOf(a);
            if (at >= 0) anims.splice(at, 1);
            // Hand the final state back to CSS so nothing stays attached.
            a.cancel();
          });
        })(a);
      }
    }

    function reset() {
      for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
      anims = [];
      played = false;
      for (var j = 0; j < items.length; j++) {
        if (items[j]) items[j].classList.remove("is-revealed");
      }
    }

    function stop() {
      for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
      anims = [];
    }

    function watch() {
      if (!global.IntersectionObserver) { reveal(); return; }
      observer = new global.IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          if (entry.isIntersecting) {
            if (!played) reveal();
          } else if (!once) {
            reset();
          }
        }
      }, { threshold: threshold, rootMargin: rootMargin });
      observer.observe(el);
    }

    if (options.autoStart !== false) watch();

    return {
      el: el,
      items: items,
      reveal: reveal,
      reset: reset,
      start: watch,
      stop: stop,
      /** Truthful: true only while a stagger is still playing. */
      isRunning: function () { return anims.length > 0; },
      destroy: function () {
        stop();
        if (observer) { observer.disconnect(); observer = null; }
        for (var i = 0; i < items.length; i++) {
          if (items[i]) items[i].classList.remove("is-revealed");
        }
        el.classList.remove("orbit-loader-reveal", "treveal-no-anim");
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.RevealLoader) {
    global.RevealLoader.create = create;
    global.RevealLoader.wrap = create;
  } else {
    global.RevealLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
