/*!
 * StickyHeaderLoader — a header that compacts once you scroll: shorter, with a
 * shadow and a smaller title. One passive listener, one rAF per burst, and the
 * threshold is crossed only once per direction so it never flutters.
 * Sibling style module, container-based. Needs only stickyheader.css.
 *
 *   var h = StickyHeaderLoader.create(el, { after: 40 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   after   (default 40)      px before it compacts
   *   target  (default window)  the scroller
   *   onToggle (default null)   called with (isCompact) when the state flips
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("StickyHeaderLoader.create: container not found");

    var doc = global.document;
    var target = options.target || global;
    if (typeof target === "string") target = doc.querySelector(target);
    var after = Math.max(1, options.after != null ? options.after : 40);

    el.classList.add("orbit-loader-stickyheader");

    var compact = false;
    var ticking = false;

    function offset() {
      return target === global
        ? (global.pageYOffset || doc.documentElement.scrollTop || 0)
        : target.scrollTop;
    }

    function apply() {
      ticking = false;
      var next = offset() > after;
      if (next === compact) return;
      compact = next;
      el.classList.toggle("is-compact", compact);
      el.setAttribute("data-compact", compact ? "true" : "false");
      // Notify on change, like tabbar/pagination/themeswitch do —
      // polling compact() was the only way to know before.
      if (typeof options.onToggle === "function") options.onToggle(compact);
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      global.requestAnimationFrame(apply);
    }

    target.addEventListener("scroll", onScroll, { passive: true });
    apply();

    return {
      el: el,
      refresh: apply,
      compact: function () { return compact; },
      isRunning: function () { return ticking; },
      destroy: function () {
        target.removeEventListener("scroll", onScroll);
        el.classList.remove("orbit-loader-stickyheader", "is-compact");
        el.removeAttribute("data-compact");
      }
    };
  }

  if (global.StickyHeaderLoader) {
    global.StickyHeaderLoader.create = create;
    global.StickyHeaderLoader.wrap = create;
  } else {
    global.StickyHeaderLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
