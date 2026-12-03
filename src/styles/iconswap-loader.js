/*!
 * IconSwapLoader — the icon cross-fade: one icon shrinks and blurs away
 * while the next grows in from the same small blur. The play/pause flip,
 * copy/copying/copied, the eye that opens and closes — state changes that
 * live inside a control too small for a slide.
 *
 *   var swap = IconSwapLoader.create('.toggle-icon', { alt: pauseSvg });
 *   swap.toggle();
 *
 * Both icons stay mounted, stacked in the same grid cell — a cross-fade
 * needs both present, and keeping them mounted means the swap never
 * reflows the control. The outgoing icon scales to 0.25 with a 4px blur,
 * the incoming grows from exactly that state: the eye reads one icon
 * becoming the other, not two icons trading places.
 *
 * Colour and opacity never spring — but scale here imitates an object
 * receding and approaching, so the settle takes the canonical spring.
 * Reduced motion: the icons still swap, instantly — the state change is
 * information, only the journey is decoration.
 *
 * The element you hand it is the stage: create() and wrap() are the same
 * call. The current icon is whatever the element first contained.
 */
(function (global) {
  "use strict";

  var EASE_OUT = "cubic-bezier(0.2, 0, 0.2, 1)";
  var SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

  /**
   * options:
   *   alt         (required)  the alternate icon: an HTML string or an element
   *   durationMs  (default 300)  one cross-fade
   *   blurPx      (default 4)    the blur the icons travel through
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("IconSwapLoader.create: element not found");
    if (!options.alt) throw new Error("IconSwapLoader.create: options.alt is required");

    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 300);
    var blurPx = Math.max(0, Math.min(12, options.blurPx != null ? options.blurPx : 4));

    el.classList.add("orbit-loader-iconswap");

    var a = global.document.createElement("span");
    a.className = "tis-face tis-a";
    while (el.firstChild) a.appendChild(el.firstChild);
    var altEl = typeof options.alt === "string"
      ? (function () {
          var d = global.document.createElement("span");
          d.innerHTML = options.alt;
          return d;
        })()
      : options.alt;
    var b = global.document.createElement("span");
    b.className = "tis-face tis-b is-alt";
    b.appendChild(altEl);
    b.setAttribute("aria-hidden", "true");
    el.textContent = "";
    el.appendChild(a);
    el.appendChild(b);

    var showingA = true;
    var animA = null, animB = null;
    // Read once at creation, like every sibling: under reduced motion the
    // state change is information, so the icons jump straight to their
    // final opacity with no journey at all.
    var reducedMotion = false;
    try {
      reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { /* no matchMedia: assume motion is fine */ }

    /* The cross-fade itself. Whichever face is leaving shrinks and blurs
       out; the other grows in from the same state. Both animations are
       cancelled and re-created per swap — an interrupt mid-flight starts
       the return journey from wherever the icons actually are. */
    function swap() {
      var out = showingA ? a : b;
      var inc = showingA ? b : a;
      showingA = !showingA;
      if (animA) animA.cancel();
      if (animB) animB.cancel();
      if (reducedMotion) {
        out.style.opacity = "0";
        out.style.transform = "scale(0.25)";
        out.style.filter = "blur(" + blurPx + "px)";
        inc.style.opacity = "1";
        inc.style.transform = "scale(1)";
        inc.style.filter = "blur(0px)";
        inc.removeAttribute("aria-hidden");
        out.setAttribute("aria-hidden", "true");
        return;
      }
      animA = out.animate(
        [{ opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
         { opacity: 0, transform: "scale(0.25)", filter: "blur(" + blurPx + "px)" }],
        { duration: durationMs, easing: EASE_OUT, fill: "forwards" });
      animB = inc.animate(
        [{ opacity: 0, transform: "scale(0.25)", filter: "blur(" + blurPx + "px)" },
         { opacity: 1, transform: "scale(1)", filter: "blur(0px)" }],
        { duration: durationMs, easing: SPRING, fill: "forwards" });
      inc.removeAttribute("aria-hidden");
      out.setAttribute("aria-hidden", "true");
    }

    function set(showAlt) {
      if (showAlt === !showingA) return;
      swap();
    }

    return {
      el: el,
      toggle: swap,
      set: set,
      isAlt: function () { return !showingA; },
      destroy: function () {
        if (animA) animA.cancel();
        if (animB) animB.cancel();
        el.classList.remove("orbit-loader-iconswap");
        /* the faces dissolve back into the element's own content: the
           original icon returns as a direct child */
        var keep = showingA ? a : b;
        el.textContent = "";
        while (keep.firstChild) el.appendChild(keep.firstChild);

      },
      isRunning: function () {
        return !!(animA && animA.effect && animA.playState === "running") ||
               !!(animB && animB.effect && animB.playState === "running");
      }
    };
  }

  global.IconSwapLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
