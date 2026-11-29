/*!
 * EmptyStateLoader — the screen with nothing on it yet: a small stroke drawing
 * of the thing that will be here, a line saying what goes here, and one action.
 * The icon is a real SVG path so it can be drawn rather than pasted.
 * Sibling style module, container-based. Needs only emptystate.css.
 *
 *   var e = EmptyStateLoader.create(el, { title: "No boards yet" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   icon      (default a folder path "" )  an SVG path d
   *   title     (default "Nothing here yet")
   *   text      (default "")
   *   action    (default "Create one")
   *   onAction  (default null)
   *   durationMs(default 700)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("EmptyStateLoader.create: container not found");

    var doc = global.document;
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 700);
    var d = options.icon || "M3 7a1 1 0 011-1h5l2 2h9a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1z";

    el.classList.add("orbit-loader-emptystate");
    el.innerHTML = "";

    var svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "30");
    svg.setAttribute("height", "30");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "tes-icon");
    var path = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    svg.appendChild(path);

    var title = doc.createElement("p");
    title.className = "tes-title";
    title.textContent = options.title || "Nothing here yet";

    var text = doc.createElement("p");
    text.className = "tes-text";
    text.textContent = options.text || "";
    text.hidden = !options.text;

    var action = doc.createElement("button");
    action.type = "button";
    action.className = "tes-action";
    action.textContent = options.action || "Create one";
    action.addEventListener("click", function () {
      if (typeof options.onAction === "function") options.onAction();
    });

    el.appendChild(svg);
    el.appendChild(title);
    el.appendChild(text);
    el.appendChild(action);

    var anim = null;

    function play() {
      if (reducedMotion) return;
      var len = 0;
      try { len = path.getTotalLength(); } catch (err) { len = 40; }
      path.style.strokeDasharray = len + " " + len;
      path.style.strokeDashoffset = len;
      anim = path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    play();

    return {
      el: el,
      play: play,
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-emptystate");
      }
    };
  }

  if (global.EmptyStateLoader) {
    global.EmptyStateLoader.create = create;
    global.EmptyStateLoader.wrap = create;
  } else {
    global.EmptyStateLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
