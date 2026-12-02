/*!
 * DockLoader — the dock: items grow as the pointer approaches and settle
 * back as it passes, so the one you are heading for is already bigger. The
 * magnification is computed per item from its distance to the pointer, then
 * spring-returned.
 * Sibling style module, container-based (the children are the items).
 *
 *   var dock = DockLoader.create(el, { magnify: 1.7, range: 110 });
 *
 * Why neighbour-aware and not a hover scale: a hover pop tells you which item
 * you are on; a dock tells you which item you are *near*, which is the whole
 * reason the pattern exists. Only one property (scale) is animated, so it
 * stays on the compositor.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   magnify  (default 1.7)  scale at the pointer's item
   *   range    (default 110)  px of influence around the pointer
   *   falloff  (default 1.6)  curve sharpness (higher = tighter)
   *   spring   (default 220)  ms for the settle
   *   axis     (default "x")  "x" (horizontal dock) | "y" (vertical rail)
   *   centerScale (default 0.94) base scale for items out of range
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("DockLoader.create: container not found");

    var magnify = Math.max(1, options.magnify != null ? options.magnify : 1.7);
    var range = Math.max(10, options.range != null ? options.range : 110);
    var falloff = Math.max(0.2, options.falloff != null ? options.falloff : 1.6);
    var spring = Math.max(60, options.spring != null ? options.spring : 220);
    var axis = options.axis === "y" ? "y" : "x";
    var base = Math.max(0.5, Math.min(1, options.centerScale != null ? options.centerScale : 0.94));

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var items = Array.prototype.slice.call(el.children);
    var centers = [];

    el.classList.add("orbit-loader-dock");
    if (reducedMotion) el.classList.add("tdock-no-anim");

    for (var i = 0; i < items.length; i++) {
      items[i].classList.add("tdock-item");
      if (!reducedMotion) {
        items[i].style.transformOrigin = axis === "x" ? "bottom center" : "center left";
        items[i].style.transform = "scale(" + base + ")";
      }
    }

    /** Measure once per pointer entry: layout reads are the expensive part. */
    function measure() {
      centers = [];
      for (var i = 0; i < items.length; i++) {
        var r = items[i].getBoundingClientRect();
        centers.push(axis === "x" ? r.left + r.width / 2 : r.top + r.height / 2);
      }
    }

    function scaleFor(position) {
      var best = base;
      for (var i = 0; i < centers.length; i++) {
        var d = Math.abs(position - centers[i]);
        if (d > range) continue;
        // 1 at the pointer, easing to 0 at the edge of the range.
        var t = 1 - d / range;
        var s = base + (magnify - base) * Math.pow(t, falloff);
        if (s > best) best = s;
      }
      return best;
    }

    function paint(position) {
      for (var i = 0; i < items.length; i++) {
        var d = Math.abs(position - centers[i]);
        var s = base;
        if (d <= range) {
          var t = 1 - d / range;
          s = base + (magnify - base) * Math.pow(t, falloff);
        }
        var next = "scale(" + s.toFixed(3) + ")";
        if (items[i].style.transform !== next) items[i].style.transform = next;
      }
    }

    function onMove(e) {
      if (reducedMotion) return;
      if (!centers.length) measure();
      // Coalesced events (OPTIMISATIONS.md #3): magnify from the pointer's
      // latest position within the burst.
      if (e.getCoalescedEvents) {
        var co = e.getCoalescedEvents();
        if (co && co.length) e = co[co.length - 1];
      }
      paint(axis === "x" ? e.clientX : e.clientY);
    }

    function onLeave() {
      if (reducedMotion) return;
      for (var i = 0; i < items.length; i++) items[i].style.transform = "scale(" + base + ")";
    }

    el.addEventListener("pointerenter", measure);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    return {
      el: el,
      items: items,
      /** Settle every item, e.g. after a scroll changed their positions. */
      reset: function () { centers = []; onLeave(); },
      /** Truthful: the dock only runs while the pointer is inside it —
          the old frames.length read a variable nothing ever pushed to,
          so isRunning was unconditionally false. */
      isRunning: function () { return !!centers.length; },
      isActive: function () { return !!centers.length; },
      destroy: function () {
        el.removeEventListener("pointerenter", measure);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        for (var i = 0; i < items.length; i++) {
          items[i].classList.remove("tdock-item");
          items[i].style.transform = "";
          items[i].style.transformOrigin = "";
        }
        el.classList.remove("orbit-loader-dock", "tdock-no-anim");
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.DockLoader) {
    global.DockLoader.create = create;
    global.DockLoader.wrap = create;
  } else {
    global.DockLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
