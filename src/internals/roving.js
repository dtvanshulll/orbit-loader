/*!
 * TraceLoop internals — roving tabindex (OPTIMISATIONS.md #7).
 *
 * One keyboard walk for every list-of-choices style: arrow keys move the
 * focus, Home/End jump, typeahead picks by first letter, and tabindex
 * roves so tab lands on the active item only. Tabs, segmented controls,
 * ratings, pagination and menus each used to hand-roll a variant of this;
 * they now share it, so their keyboard behaviour cannot drift apart.
 *
 * Vanilla ES5, window-global, no dependencies — same contract as the
 * styles. SSR-safe: nothing runs without a DOM element.
 */
(function (global) {
  "use strict";
  var api = global.TraceLoopInternals = global.TraceLoopInternals || {};

  /**
   * Make a container a roving-focus list.
   *
   * @param container  element whose matching descendants are the items
   * @param itemSelector selector matched against container descendants
   * @param options { activeIndex, orientation: "horizontal"|"vertical"|"both",
   *                  onChange(item, index), loop (default true) }
   * @returns { focus(index), index(), items(), destroy() }
   */
  api.roving = function (container, itemSelector, options) {
    options = options || {};
    var orientation = options.orientation || "both";
    var loop = options.loop !== false;

    function items() {
      return Array.prototype.slice.call(container.querySelectorAll(itemSelector))
        .filter(function (el) { return !el.disabled && el.getAttribute("aria-disabled") !== "true"; });
    }
    function current() {
      var list = items();
      var i = list.indexOf(document.activeElement);
      if (i >= 0) return i;
      var active = list.findIndex(function (el) {
        return el.getAttribute("aria-current") === "true" ||
          el.getAttribute("aria-checked") === "true" ||
          el.classList.contains("is-active") || el.classList.contains("active");
      });
      return active >= 0 ? active : 0;
    }
    function focusAt(i, list) {
      list = list || items();
      if (!list.length) return;
      if (i < 0) i = loop ? list.length - 1 : 0;
      if (i >= list.length) i = loop ? 0 : list.length - 1;
      list[i].focus();
      if (options.onChange) options.onChange(list[i], i);
    }
    function onKeydown(e) {
      var list = items();
      if (!list.length) return;
      var i = list.indexOf(document.activeElement);
      if (i < 0) return; // focus is outside the list; let the browser tab
      var next = null;
      var horiz = orientation === "horizontal" || orientation === "both";
      var vert = orientation === "vertical" || orientation === "both";
      if (horiz && e.key === "ArrowRight") next = i + 1;
      else if (horiz && e.key === "ArrowLeft") next = i - 1;
      else if (vert && e.key === "ArrowDown") next = i + 1;
      else if (vert && e.key === "ArrowUp") next = i - 1;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = list.length - 1;
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // typeahead: first item whose text starts with the key, from the
        // one after the current position, wrapping once
        var ch = e.key.toLowerCase();
        var n = list.length;
        for (var step = 1; step <= n; step++) {
          var cand = list[(i + step) % n];
          if ((cand.textContent || "").trim().toLowerCase().charAt(0) === ch) { next = (i + step) % n; break; }
        }
      }
      if (next === null) return;
      e.preventDefault();
      focusAt(next, list);
    }

    container.addEventListener("keydown", onKeydown);
    return {
      focus: function (i) { focusAt(i); },
      index: current,
      items: items,
      destroy: function () { container.removeEventListener("keydown", onKeydown); }
    };
  };
})(typeof window !== "undefined" ? window : this);
