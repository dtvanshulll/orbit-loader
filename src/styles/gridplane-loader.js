/*!
 * GridPlaneLoader — the perspective floor: a grid on a plane that recedes to a
 * horizon and creeps toward the viewer. The fourth scene style, and the one that
 * makes a hero feel like it has a ground rather than a background.
 * Sibling style module, container-based. Needs only gridplane.css.
 *
 *   var g = GridPlaneLoader.create(el, { size: 34 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   size       (default 34)      px cell at the horizon
   *   durationMs (default 3600)    one cell's travel
   *   tilt       (default 62)      degrees of recline
   *   fade       (default 55)      % where the far edge fades out
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("GridPlaneLoader.create: container not found");

    var size = Math.max(10, Number(options.size) || 34);
    var durationMs = Math.max(500, options.durationMs != null ? options.durationMs : 3600);
    var tilt = options.tilt != null ? Number(options.tilt) : 62;
    var fade = Math.min(100, Math.max(0, options.fade != null ? Number(options.fade) : 55));

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-gridplane");
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--tgp-size", size + "px");
    el.style.setProperty("--tgp-duration", durationMs + "ms");
    el.style.setProperty("--tgp-tilt", tilt + "deg");
    el.style.setProperty("--tgp-fade", fade + "%");

    var plane = document.createElement("span");
    plane.className = "tgp-plane";
    el.appendChild(plane);

    if (reducedMotion) el.classList.add("is-still");

    return {
      el: el,
      plane: plane,
      isRunning: function () { return !reducedMotion && document.body.contains(el); },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-gridplane", "is-still");
        el.removeAttribute("aria-hidden");
        el.style.removeProperty("--tgp-size");
        el.style.removeProperty("--tgp-duration");
        el.style.removeProperty("--tgp-tilt");
        el.style.removeProperty("--tgp-fade");
      }
    };
  }

  if (global.GridPlaneLoader) {
    global.GridPlaneLoader.create = create;
    global.GridPlaneLoader.wrap = create;
  } else {
    global.GridPlaneLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
