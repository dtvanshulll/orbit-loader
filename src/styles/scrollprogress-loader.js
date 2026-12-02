/*!
 * ScrollProgressLoader — a progress bar whose fill is the scroll position of
 * a target, not a timer. Where ProgressLoader animates to a value you give
 * it, this one *is* the page: the bar is the position of the viewport.
 * Sibling style module, container-based. Needs only scrollprogress.css.
 *
 *   var sp = ScrollProgressLoader.create(el, { target: "#article" });
 *
 * Why a passive listener plus one rAF: scroll fires far more often than the
 * screen refreshes, so the work is coalesced into a single frame update. The
 * listener is removed on destroy; nothing runs while the page is still.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   target    (default window)  window | selector | element to read scroll from
   *   smooth    (default true)    ease the fill toward the position
   *   ease      (default 0.18)    smoothing factor (0–1, higher = faster)
   *   orientation (default "x")   "x" (top bar) | "y" (side rail)
   *   color     (default null)    fill color
   *   thickness (default 3)       px
   *   label     (default "Reading position")  the aria-label
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ScrollProgressLoader.create: container not found");

    var doc = global.document;
    var target = options.target === undefined || options.target === null ? global : options.target;
    // Scoped first, like BeamsLoader: a selector should name the scroller
    // inside this box before it names anything on the page.
    if (typeof target === "string") target = el.querySelector(target) || doc.querySelector(target);
    var smooth = options.smooth !== false;
    var ease = Math.max(0.02, Math.min(1, options.ease != null ? options.ease : 0.18));
    var vertical = options.orientation === "y";
    var thickness = Math.max(1, options.thickness != null ? options.thickness : 3);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var useSmooth = smooth && !reducedMotion;

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-scrollprogress");
    if (vertical) el.classList.add("tsp-vertical");
    if (!useSmooth) el.classList.add("tsp-no-anim");
    el.style.setProperty("--tsp-thickness", thickness + "px");

    var fill = doc.createElement("span");
    fill.className = "tsp-fill";
    fill.setAttribute("aria-hidden", "true");
    el.appendChild(fill);

    var from = target === global ? doc.documentElement : target;
    var shown = 0;      // what is painted
    var target_ = 0;    // what the scroll position says
    var frame = null;
    var running = false;

    /** 0 at the top, 1 at the end — measured, never assumed. */
    function read() {
      var max, pos;
      if (target === global) {
        max = (doc.documentElement.scrollHeight || 0) - (global.innerHeight || 0);
        pos = global.pageYOffset || doc.documentElement.scrollTop || 0;
      } else {
        max = from.scrollHeight - from.clientHeight;
        pos = from.scrollTop;
      }
      if (max <= 0) return 0;
      return Math.max(0, Math.min(1, pos / max));
    }

    function paint(value) {
      shown = value;
      fill.style.transform = vertical
        ? "scaleY(" + value.toFixed(4) + ")"
        : "scaleX(" + value.toFixed(4) + ")";
      el.setAttribute("aria-valuenow", String(Math.round(value * 100)));
    }

    function step() {
      var delta = target_ - shown;
      if (Math.abs(delta) < 0.0005) {
        paint(target_);
        frame = null;
        running = false;
        return;
      }
      paint(shown + delta * ease);
      frame = global.requestAnimationFrame(step);
    }

    function update() {
      target_ = read();
      if (!useSmooth) { paint(target_); running = false; return; }
      running = true;
      if (frame == null) frame = global.requestAnimationFrame(step);
    }

    paint(read());
    el.setAttribute("role", "progressbar");
    // A label option, like tabbar/pagination/themeswitch carry — a
    // vertical side-rail on a dashboard may want a different name.
    el.setAttribute("aria-label", options.label != null ? String(options.label) : "Reading position");
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", "100");

    from.addEventListener("scroll", update, { passive: true });
    global.addEventListener("resize", update);

    return {
      el: el,
      fill: fill,
      /** Read the target again (after content changed), without waiting. */
      update: update,
      value: function () { return shown; },
      isRunning: function () { return running; },
      destroy: function () {
        from.removeEventListener("scroll", update);
        global.removeEventListener("resize", update);
        if (frame != null) { global.cancelAnimationFrame(frame); frame = null; }
        if (fill.parentNode) fill.parentNode.removeChild(fill);
        el.classList.remove("orbit-loader-scrollprogress", "tsp-vertical", "tsp-no-anim");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-valuenow");
        el.removeAttribute("aria-valuemin");
        el.removeAttribute("aria-valuemax");
        el.style.color = prevColor;
        el.style.removeProperty("--tsp-thickness");
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.ScrollProgressLoader) {
    global.ScrollProgressLoader.create = create;
    global.ScrollProgressLoader.wrap = create;
  } else {
    global.ScrollProgressLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
