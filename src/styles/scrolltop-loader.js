/*!
 * ScrollTopLoader — a back-to-top button that exists only once you have
 * scrolled past a threshold, and gets you back with one press. It listens
 * passively, checks on one rAF, and unlistens on destroy.
 * Sibling style module, container-based. Needs only scrolltop.css.
 *
 *   var s = ScrollTopLoader.create(el, { target: window, after: 480 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   target   (default window)  the scroller
   *   after    (default 480)     px scrolled before it appears
   *   label    (default "Back to top")
   *   smooth   (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ScrollTopLoader.create: container not found");

    var doc = global.document;
    var target = options.target || global;
    if (typeof target === "string") target = doc.querySelector(target);
    var after = Math.max(1, options.after != null ? options.after : 480);
    var smooth = options.smooth !== false;
    // The user's OS-level motion preference outranks the option: with
    // prefers-reduced-motion set, an animated smooth scroll is exactly
    // the motion they asked not to see.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-scrolltop");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", options.label || "Back to top");
    if (!el.querySelector("svg")) {
      el.innerHTML = "<svg viewBox='0 0 24 24' width='15' height='15' fill='none' stroke='currentColor'" +
        " stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" +
        "<path d='M12 19V5M5 12l7-7 7 7'/></svg>";
    }

    var shown = false;
    var ticking = false;

    function offset() {
      return target === global
        ? (global.pageYOffset || doc.documentElement.scrollTop || 0)
        : target.scrollTop;
    }

    function apply() {
      ticking = false;
      var next = offset() > after;
      // the tab order is set even when the state has not changed: the first
      // pass must remove the control from it, not leave it as it was written
      el.tabIndex = next ? 0 : -1;
      el.setAttribute("aria-hidden", next ? "false" : "true");
      if (next === shown) return;
      shown = next;
      el.classList.toggle("is-shown", shown);
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      global.requestAnimationFrame(apply);
    }

    function goUp() {
      if (target === global) {
        global.scrollTo({ top: 0, behavior: smooth && !reducedMotion ? "smooth" : "auto" });
      } else if (typeof target.scrollTo === "function") {
        target.scrollTo({ top: 0, behavior: smooth && !reducedMotion ? "smooth" : "auto" });
      } else {
        target.scrollTop = 0;
      }
    }

    function onKey(ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { ev.preventDefault(); goUp(); }
    }

    target.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("click", goUp);
    el.addEventListener("keydown", onKey);
    apply();

    return {
      el: el,
      goUp: goUp,
      visible: function () { return shown; },
      isRunning: function () { return ticking; },
      destroy: function () {
        target.removeEventListener("scroll", onScroll);
        el.removeEventListener("click", goUp);
        el.removeEventListener("keydown", onKey);
        el.classList.remove("orbit-loader-scrolltop", "is-shown");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-hidden");
      }
    };
  }

  if (global.ScrollTopLoader) {
    global.ScrollTopLoader.create = create;
    global.ScrollTopLoader.wrap = create;
  } else {
    global.ScrollTopLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
