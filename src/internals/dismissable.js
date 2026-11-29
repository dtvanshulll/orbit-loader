/*!
 * TraceLoop internals — dismissable layer (OPTIMISATIONS.md #6).
 *
 * One owner for the "close it from outside" contract every overlay shares:
 * pointerdown outside the layer, Escape, and (optionally) focus leaving for
 * good. Dropdown, context menu, popover, menubar and tooltip each kept their
 * own listener set with slightly different edge cases; the shared layer fixes
 * them once — notably nested overlays, where an inner layer's outside-click
 * must not close the outer one.
 *
 * Vanilla ES5, window-global, no dependencies.
 */
(function (global) {
  "use strict";
  var api = global.TraceLoopInternals = global.TraceLoopInternals || {};

  /**
   * Watch for dismissal of an open layer.
   *
   * @param el the layer's panel element (pointerdowns inside never count)
   * @param options {
   *   onEscape()      — Escape was pressed
   *   onOutside(e)    — pointerdown landed outside el (and outside any
   *                     other live layer, so nested overlays close inward)
   *   onOutsideIf(e)  — optional extra guard; return false to ignore
   * }
   * @returns { destroy() }
   */
  var live = [];

  api.dismissable = function (el, options) {
    options = options || {};
    var entry = { el: el, options: options };
    live.push(entry);

    function isInside(target, root) {
      return root && target && root.contains(target);
    }
    function onPointerdown(e) {
      if (!options.onOutside) return;
      var t = e.target;
      // inside this layer: not a dismissal
      if (isInside(t, el)) return;
      // inside a NESTED layer (opened after this one): the inner layer
      // owns the event; closing this layer too would slam the whole stack
      for (var i = live.length - 1; i >= 0; i--) {
        if (live[i] === entry) continue;
        if (live.indexOf(entry) < live.indexOf(live[i]) && isInside(t, live[i].el)) return;
      }
      if (options.onOutsideIf && !options.onOutsideIf(e)) return;
      options.onOutside(e);
    }
    function onKeydown(e) {
      if (e.key !== "Escape" || !options.onEscape) return;
      // Escape closes the topmost layer only
      if (live[live.length - 1] !== entry) return;
      e.preventDefault();
      options.onEscape();
    }

    document.addEventListener("pointerdown", onPointerdown, true);
    document.addEventListener("keydown", onKeydown, true);
    return {
      destroy: function () {
        document.removeEventListener("pointerdown", onPointerdown, true);
        document.removeEventListener("keydown", onKeydown, true);
        var i = live.indexOf(entry);
        if (i >= 0) live.splice(i, 1);
      }
    };
  };
})(typeof window !== "undefined" ? window : this);
