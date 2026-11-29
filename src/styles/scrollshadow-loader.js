/*!
 * ScrollShadowLoader — the two soft edges that tell you a scroll container
 * continues both ways. They exist only while there is more in that direction,
 * which is the whole point: a permanent fade is a lie.
 * Sibling style module, container-based. Needs only scrollshadow.css.
 *
 *   var s = ScrollShadowLoader.create(el, { target: el });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   target (default the element)  the scroller
   *   size   (default 14)           px of fade
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ScrollShadowLoader.create: container not found");

    var doc = global.document;
    var target = options.target || el;
    if (typeof target === "string") target = doc.querySelector(target);
    var size = Math.max(2, options.size != null ? options.size : 14);

    el.classList.add("orbit-loader-scrollshadow");
    el.style.setProperty("--tss-size", size + "px");

    var top = doc.createElement("span");
    top.className = "tss-top";
    top.setAttribute("aria-hidden", "true");
    var bottom = doc.createElement("span");
    bottom.className = "tss-bottom";
    bottom.setAttribute("aria-hidden", "true");
    el.appendChild(top);
    el.appendChild(bottom);

    var ticking = false;

    function apply() {
      ticking = false;
      var scrollable = target.scrollHeight > target.clientHeight + 1;
      var atTop = target.scrollTop <= 1;
      var atEnd = target.scrollTop + target.clientHeight >= target.scrollHeight - 1;
      el.classList.toggle("has-top", scrollable && !atTop);
      el.classList.toggle("has-bottom", scrollable && !atEnd);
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
      isRunning: function () { return ticking; },
      destroy: function () {
        target.removeEventListener("scroll", onScroll);
        if (top.parentNode) top.parentNode.removeChild(top);
        if (bottom.parentNode) bottom.parentNode.removeChild(bottom);
        el.classList.remove("orbit-loader-scrollshadow", "has-top", "has-bottom");
        el.style.removeProperty("--tss-size");
      }
    };
  }

  if (global.ScrollShadowLoader) {
    global.ScrollShadowLoader.create = create;
    global.ScrollShadowLoader.wrap = create;
  } else {
    global.ScrollShadowLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
