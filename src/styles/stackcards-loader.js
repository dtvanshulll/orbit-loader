/*!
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
    // A non-EventTarget would throw a raw TypeError deep in
    // addEventListener; name the option in the error instead.
    if (!target || typeof target.addEventListener !== "function") {
      throw new Error("StackCardsLoader.create: options.target must be an EventTarget (window | element)");
    }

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
