/*!
 * TraceLoop internals — focus trap (OPTIMISATIONS.md #8).
 *
 * Tab cycling that stays inside an overlay: modal, drawer and command
 * palette each hand-rolled a weaker version (or skipped it); this one is
 * shared so every overlay behaves identically — Tab wraps at the edges,
 * Shift+Tab wraps backwards, and focus returns to where it was when the
 * trap started.
 *
 * Vanilla ES5, window-global, no dependencies.
 */
(function (global) {
  "use strict";
  var api = global.TraceLoopInternals = global.TraceLoopInternals || {};

  var FOCUSABLE = [
    "a[href]", "area[href]", "input:not([disabled]):not([type=hidden])",
    "select:not([disabled])", "textarea:not([disabled])",
    "button:not([disabled])", "iframe", "object", "embed",
    "[tabindex]:not([tabindex='-1'])", "[contenteditable='true']"
  ].join(",");

  function focusables(container) {
    return Array.prototype.slice.call(container.querySelectorAll(FOCUSABLE))
      .filter(function (el) {
        return el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement;
      });
  }

  /**
   * Keep Tab focus inside `container` while the overlay is open.
   *
   * @param container the overlay panel element
   * @param options { autoFocus (default true) }
   * @returns { destroy() } — restores focus to the element that had it
   */
  api.trapFocus = function (container, options) {
    options = options || {};
    var previouslyFocused = document.activeElement;

    function onKeydown(e) {
      if (e.key !== "Tab") return;
      var list = focusables(container);
      if (!list.length) {
        // nothing focusable inside: swallow the tab so it cannot escape
        e.preventDefault();
        return;
      }
      var first = list[0];
      var last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    }

    container.addEventListener("keydown", onKeydown, true);
    if (options.autoFocus !== false) {
      var list = focusables(container);
      if (list.length) list[0].focus();
    }
    return {
      destroy: function () {
        container.removeEventListener("keydown", onKeydown, true);
        if (previouslyFocused && previouslyFocused.focus &&
            document.contains(previouslyFocused)) {
          previouslyFocused.focus();
        }
      }
    };
  };
})(typeof window !== "undefined" ? window : this);
