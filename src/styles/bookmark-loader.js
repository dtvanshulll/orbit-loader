/*!
 * BookmarkLoader — a save toggle. Pressing it fills the outline from the tip
 * down and pops once; pressing again empties it quietly. State is carried by
 * aria-pressed, not by the fill alone.
 * Sibling style module, container-based. Needs only bookmark.css.
 *
 *   var b = BookmarkLoader.create(el, { saved: false, onChange: fn });
 */
(function (global) {
  "use strict";
  var PATH = "M7 4h10a1 1 0 011 1v15l-6-4-6 4V5a1 1 0 011-1z";

  /**
   * options:
   *   saved     (default false)
   *   color     (default null)  the saved state's accent; omit for --tl-gold
   *   label     (default "Save")
   *   onChange  (default null)  called with the new boolean
   *   durationMs(default 150)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("BookmarkLoader.create: container not found");

    var doc = global.document;
    var saved = !!options.saved;
    var label = options.label || "Save";
    // Per-instance saved accent, the way like/checkbox carry  —
    // the saved colour was hardcoded to --tl-gold in the stylesheet.
    if (options.color != null) el.style.setProperty("--tbm-color", String(options.color));
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 150);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-bookmark");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", label);

    var svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "tbm-svg");
    var outline = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    outline.setAttribute("d", PATH);
    outline.setAttribute("class", "tbm-outline");
    var fill = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    fill.setAttribute("d", PATH);
    fill.setAttribute("class", "tbm-fill");
    svg.appendChild(fill);
    svg.appendChild(outline);
    el.appendChild(svg);

    var anim = null;

    function paint(animate) {
      el.setAttribute("aria-pressed", saved ? "true" : "false");
      el.classList.toggle("is-saved", saved);
      if (!animate || reducedMotion) { fill.style.opacity = saved ? "1" : "0"; return; }
      fill.style.opacity = saved ? "1" : "0";
      anim = svg.animate(
        saved ? [{ transform: "scale(0.86)" }, { transform: "scale(1.12)", offset: 0.55 }, { transform: "scale(1)" }]
              : [{ transform: "scale(1)" }, { transform: "scale(0.92)" }, { transform: "scale(1)" }],
        { duration: durationMs, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    function toggle() {
      saved = !saved;
      paint(true);
      if (typeof options.onChange === "function") options.onChange(saved);
    }

    function onKey(ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { ev.preventDefault(); toggle(); }
    }

    el.addEventListener("click", toggle);
    el.addEventListener("keydown", onKey);
    paint(false);

    return {
      el: el,
      svg: svg,
      toggle: toggle,
      set: function (next) { if (!!next !== saved) { saved = !!next; paint(true); } },
      value: function () { return saved; },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        el.removeEventListener("click", toggle);
        el.removeEventListener("keydown", onKey);
        if (svg.parentNode) svg.parentNode.removeChild(svg);
        el.classList.remove("orbit-loader-bookmark", "is-saved");
        el.style.removeProperty("--tbm-color");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-pressed");
      }
    };
  }

  if (global.BookmarkLoader) {
    global.BookmarkLoader.create = create;
    global.BookmarkLoader.wrap = create;
  } else {
    global.BookmarkLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
