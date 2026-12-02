/*!
 * LinkUnderlineLoader — a link whose underline draws in from the left on
 * hover or focus, instead of appearing all at once. It is the whole of the
 * library's "text affordance" vocabulary, and it is enough.
 * Sibling style module, container-based. Needs only linkunderline.css.
 *
 *   LinkUnderlineLoader.create(anchor, { durationMs: 240 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   durationMs (default 240)
   *   thickness  (default 1.5) px
   *   from       (default "left") "left" | "right" | "center"
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("LinkUnderlineLoader.create: container not found");

    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 240);
    var thickness = Math.max(0.5, options.thickness != null ? options.thickness : 1.5);
    var from = ["left", "right", "center"].indexOf(options.from) >= 0 ? options.from : "left";

    el.classList.add("orbit-loader-linkunderline", "tlu-" + from);
    el.style.setProperty("--tlu-thickness", thickness + "px");
    el.style.setProperty("--tlu-duration", durationMs + "ms");

    /** Why: a hover-only underline is invisible to a keyboard user, so focus
        is treated exactly like hover and the class is shared. */
    return {
      el: el,
      // `:focus-visible` throws in a selector list on engines that don't
      // recognize it, instead of simply not matching — guard the same
      // way textilluminate guards its own matchMedia call.
      isActive: function () {
        try { return el.matches(":hover, :focus-visible"); }
        catch (e) { return el.matches(":hover"); }
      },
      isRunning: function () { return false; },
      destroy: function () {
        el.classList.remove("orbit-loader-linkunderline", "tlu-left", "tlu-right", "tlu-center");
        el.style.removeProperty("--tlu-thickness");
        el.style.removeProperty("--tlu-duration");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.LinkUnderlineLoader) {
    global.LinkUnderlineLoader.create = create;
    global.LinkUnderlineLoader.wrap = create;
  } else {
    global.LinkUnderlineLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
