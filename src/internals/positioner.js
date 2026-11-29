/*!
 * TraceLoop internals — positioner (OPTIMISATIONS.md #9).
 *
 * Anchored styles (tooltip, popover, dropdown) drew at fixed offsets from
 * their trigger and had no answer for the viewport edge. This positions a
 * floating element against an anchor, flipping to the opposite side when the
 * preferred placement would overflow and shifting along the edge to stay
 * inside the viewport — the small, dependency-free core of what popper does.
 *
 * Vanilla ES5, window-global, no dependencies. rAF-free: it reads layout
 * once per position() call.
 */
(function (global) {
  "use strict";
  var api = global.TraceLoopInternals = global.TraceLoopInternals || {};

  /**
   * Position `el` (position:absolute) against `anchor`.
   *
   * @param anchor trigger element (or a DOMRect)
   * @param el the floating element; must be in the document to measure
   * @param options {
   *   placement: "bottom"|"top"|"left"|"right"   (default "bottom")
   *   align: "start"|"center"|"end"              (default "center")
   *   offset: pixels between anchor and el       (default 6)
   *   flip: allow flipping to the other side     (default true)
   *   shift: slide along the edge to stay inside (default true)
   * }
   * @returns { update(), placement(), destroy() }
   */
  api.position = function (anchor, el, options) {
    options = options || {};
    var placement = options.placement || "bottom";
    var align = options.align || "center";
    var offset = options.offset != null ? options.offset : 6;
    var flip = options.flip !== false;
    var shift = options.shift !== false;
    var actual = placement;

    function rectOf(a) {
      if (a.getBoundingClientRect) return a.getBoundingClientRect();
      return a; // a plain rect (tests, synthetic anchors)
    }

    function update() {
      var r = rectOf(anchor);
      var w = el.offsetWidth;
      var h = el.offsetHeight;
      var vw = document.documentElement.clientWidth;
      var vh = document.documentElement.clientHeight;
      var scrollX = window.pageXOffset || 0;
      var scrollY = window.pageYOffset || 0;
      var x, y;

      // flip when the preferred side has no room and the opposite does
      function room(side) {
        if (side === "bottom") return vh - r.bottom >= h + offset;
        if (side === "top") return r.top >= h + offset;
        if (side === "right") return vw - r.right >= w + offset;
        return r.left >= w + offset;
      }
      actual = placement;
      if (flip && !room(placement)) {
        var opposite = { bottom: "top", top: "bottom", left: "right", right: "left" }[placement];
        if (room(opposite)) actual = opposite;
      }

      if (actual === "bottom" || actual === "top") {
        y = actual === "bottom" ? r.bottom + scrollY + offset : r.top + scrollY - h - offset;
        x = align === "start" ? r.left + scrollX
          : align === "end" ? r.right + scrollX - w
          : r.left + scrollX + (r.width - w) / 2;
      } else {
        x = actual === "right" ? r.right + scrollX + offset : r.left + scrollX - w - offset;
        y = align === "start" ? r.top + scrollY
          : align === "end" ? r.bottom + scrollY - h
          : r.top + scrollY + (r.height - h) / 2;
      }

      // shift along the edge so the panel never leaves the viewport
      if (shift) {
        if (x + w > scrollX + vw - 4) x = scrollX + vw - 4 - w;
        if (x < scrollX + 4) x = scrollX + 4;
        if (y + h > scrollY + vh - 4) y = scrollY + vh - 4 - h;
        if (y < scrollY + 4) y = scrollY + 4;
      }
      el.style.left = Math.round(x) + "px";
      el.style.top = Math.round(y) + "px";
    }

    update();
    return {
      update: update,
      placement: function () { return actual; },
      destroy: function () {}
    };
  };
})(typeof window !== "undefined" ? window : this);
