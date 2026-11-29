/*!
 * StatusDotLoader — a small presence dot that reports a state: online, busy,
 * away or offline. It never pulses; a dot that breathes on a status line is
 * decoration, and the state itself is the information.
 * Sibling style module, container-based. Needs only statusdot.css.
 *
 *   var d = StatusDotLoader.create(el, { state: "online" });
 *   d.set("busy");
 */
(function (global) {
  "use strict";
  var STATES = ["online", "busy", "away", "offline"];

  /**
   * options:
   *   state (default "online")   "online" | "busy" | "away" | "offline"
   *   label (default null)       spoken state; defaults to the state name
   *   size  (default 8)          px
   *   ring  (default true)       a quiet halo in the same colour
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("StatusDotLoader.create: container not found");

    var state = STATES.indexOf(options.state) >= 0 ? options.state : "online";
    var ring = options.ring !== false;
    var size = Math.max(4, options.size != null ? options.size : 8);

    el.classList.add("orbit-loader-statusdot");
    if (ring) el.classList.add("is-ring");
    el.style.setProperty("--tsd-size", size + "px");
    el.setAttribute("role", "img");

    var dot = global.document.createElement("span");
    dot.className = "tsd-dot";
    dot.setAttribute("aria-hidden", "true");
    el.appendChild(dot);

    function paint() {
      el.setAttribute("data-state", state);
      el.setAttribute("aria-label", options.label != null ? options.label : state);
    }
    paint();

    return {
      el: el,
      dot: dot,
      state: function () { return state; },
      set: function (next) {
        if (STATES.indexOf(next) < 0 || next === state) return;
        state = next;
        paint();
      },
      /** Truthful: a status dot has no animation to report. */
      isRunning: function () { return false; },
      destroy: function () {
        if (dot.parentNode) dot.parentNode.removeChild(dot);
        el.classList.remove("orbit-loader-statusdot", "is-ring");
        el.removeAttribute("data-state");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.style.removeProperty("--tsd-size");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.StatusDotLoader) {
    global.StatusDotLoader.create = create;
    global.StatusDotLoader.wrap = create;
  } else {
    global.StatusDotLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
