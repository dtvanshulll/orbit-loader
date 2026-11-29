/*!
 * CornerBracketsLoader — four corner brackets that draw themselves in when the
 * pointer arrives and let go when it leaves: dots at the corners, then the lines
 * growing toward each other. It is the cheapest way to say "this panel is the
 * target" without a border or a glow.
 * Sibling style module, container-based. Needs only cornerbrackets.css.
 *
 *   var c = CornerBracketsLoader.create(el, { length: 14 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   length     (default 14)   px arm of each bracket
   *   thickness  (default 1.5)  px
   *   color      (default null)
   *   dots       (default true) a dot at each corner's end
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CornerBracketsLoader.create: container not found");

    var length = Math.max(4, options.length != null ? options.length : 14);
    var thickness = Math.max(1, options.thickness != null ? options.thickness : 1.5);

    el.classList.add("orbit-loader-cornerbrackets");
    el.style.setProperty("--tcb-length", length + "px");
    el.style.setProperty("--tcb-thickness", thickness + "px");
    if (options.color) el.style.setProperty("--tcb-color", String(options.color));

    var corners = ["tl", "tr", "bl", "br"].map(function (key) {
      var span = document.createElement("span");
      span.className = "tcb-corner tcb-" + key;
      span.setAttribute("aria-hidden", "true");
      if (options.dots !== false) span.classList.add("has-dot");
      el.appendChild(span);
      return span;
    });

    return {
      el: el,
      corners: corners,
      /** Truthful: the brackets are CSS transitions, nothing loops. */
      isRunning: function () { return false; },
      destroy: function () {
        for (var i = 0; i < corners.length; i++) {
          if (corners[i].parentNode) corners[i].parentNode.removeChild(corners[i]);
        }
        el.classList.remove("orbit-loader-cornerbrackets");
        el.style.removeProperty("--tcb-length");
        el.style.removeProperty("--tcb-thickness");
        el.style.removeProperty("--tcb-color");
      }
    };
  }

  if (global.CornerBracketsLoader) {
    global.CornerBracketsLoader.create = create;
    global.CornerBracketsLoader.wrap = create;
  } else {
    global.CornerBracketsLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
