/*!
 * DragHandleLoader — the grip affordance: a six-dot handle that marks
 * an element as draggable, drags it with the pointer, and settles it
 * back with a small spring on release.
 *
 *   var dh = DragHandleLoader.create(cardEl, { axis: "y" });
 *   // the grip is a real button; arrows nudge, pointer drags
 *
 * Why a standalone style when sortable exists: sortable reorders a
 * list — it owns the *order*. This owns the *affordance*: the grip
 * that says "you can move me", attachable to any element (a card, a
 * panel, a floating tool) whether or not anything is being reordered.
 * A drag affordance that only exists inside a list component is why
 * single draggable cards end up with no grip at all.
 *
 * The grip is a real button with an accessible name, and dragging has
 * a keyboard path: arrow keys nudge by a step, Home returns the
 * element to where it started. A drag that only a mouse can start is
 * a locked door for keyboard users.
 *
 * Reduced motion: the pointer drag still follows the pointer exactly
 * (that is the feature, not decoration), but the settle is instant
 * and the lift scale is skipped.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   axis       (default "both") "both" | "x" | "y"
   *   position   (default "left")  where the grip sits: "left"|"right"
   *   label      (default "Drag")  the grip's accessible name
   *   step       (default 8)       one keyboard nudge, px
   *   durationMs (default 260)     the settle on release
   *   onDrop     (default null)    called with (x, y) — the offset
   *                                from the element's start position
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("DragHandleLoader.create: element not found");

    var doc = global.document;
    var axis = options.axis === "x" || options.axis === "y" ? options.axis : "both";
    var position = options.position === "right" ? "right" : "left";
    var label = options.label != null ? String(options.label) : "Drag";
    var step = Math.max(1, options.step != null ? options.step : 8);
    var durationMs = Math.max(60, options.durationMs != null ? options.durationMs : 260);
    var onDrop = typeof options.onDrop === "function" ? options.onDrop : null;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-draghandle");
    el.style.position = el.style.position || "relative";

    var grip = doc.createElement("button");
    grip.type = "button";
    grip.className = "tdh-grip tdh-" + position;
    grip.setAttribute("aria-label", label);
    grip.setAttribute("aria-describedby", "");
    /* The grip dots: three columns of two, the universal grip geometry. */
    grip.innerHTML =
      "<svg viewBox='0 0 10 16' width='10' height='16' fill='currentColor' aria-hidden='true'>" +
      "<circle cx='2.5' cy='3' r='1.4'/><circle cx='7.5' cy='3' r='1.4'/>" +
      "<circle cx='2.5' cy='8' r='1.4'/><circle cx='7.5' cy='8' r='1.4'/>" +
      "<circle cx='2.5' cy='13' r='1.4'/><circle cx='7.5' cy='13' r='1.4'/></svg>";
    el.appendChild(grip);

    var startX = 0, startY = 0, offX = 0, offY = 0;
    var dragging = false;
    var anim = null;

    function apply() {
      var t = "translate(" + offX + "px," + offY + "px)";
      el.style.transform = t;
    }

    function settle() {
      if (reduced || !el.animate) {
        if (onDrop) onDrop(offX, offY);
        return;
      }
      if (anim) anim.cancel();
      var fromX = offX, fromY = offY;
      anim = el.animate(
        [{ transform: "translate(" + fromX + "px," + fromY + "px)" },
         { transform: "translate(0,0)" }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      anim.onfinish = function () {
        anim = null;
        offX = 0; offY = 0;
        el.style.transform = "";
        if (onDrop) onDrop(fromX, fromY);
      };
    }

    function onPointerDown(e) {
      if (e.button !== 0) return;
      e.preventDefault();
      grip.setPointerCapture && grip.setPointerCapture(e.pointerId);
      startX = e.clientX - offX;
      startY = e.clientY - offY;
      dragging = true;
      el.classList.add("is-lifted");
      if (!reduced) el.style.willChange = "transform";
    }

    function onPointerMove(e) {
      if (!dragging) return;
      if (anim) { anim.cancel(); anim = null; }
      var nx = axis === "y" ? offX : e.clientX - startX;
      var ny = axis === "x" ? offY : e.clientY - startY;
      offX = nx; offY = ny;
      apply();
    }

    function onPointerUp() {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("is-lifted");
      el.style.willChange = "";
      settle();
    }

    function onKey(e) {
      var dx = 0, dy = 0;
      if (e.key === "ArrowLeft") dx = -step;
      else if (e.key === "ArrowRight") dx = step;
      else if (e.key === "ArrowUp") dy = -step;
      else if (e.key === "ArrowDown") dy = step;
      else if (e.key === "Home") { offX = 0; offY = 0; apply(); if (onDrop) onDrop(0, 0); e.preventDefault(); return; }
      else return;
      e.preventDefault();
      if (anim) { anim.cancel(); anim = null; }
      if (axis !== "y") offX += dx;
      if (axis !== "x") offY += dy;
      apply();
      if (onDrop) onDrop(offX, offY);
    }

    grip.addEventListener("pointerdown", onPointerDown);
    grip.addEventListener("pointermove", onPointerMove);
    grip.addEventListener("pointerup", onPointerUp);
    grip.addEventListener("pointercancel", onPointerUp);
    grip.addEventListener("keydown", onKey);
    /* Losing the pointer mid-drag (alt-tab, gesture) must not freeze
       the element mid-air — release it where it is. */
    global.addEventListener("blur", onPointerUp);

    return {
      el: el,
      grip: grip,
      reset: function () {
        offX = 0; offY = 0;
        if (anim) { anim.cancel(); anim = null; }
        el.style.transform = "";
      },
      destroy: function () {
        global.removeEventListener("blur", onPointerUp);
        grip.removeEventListener("pointerdown", onPointerDown);
        grip.removeEventListener("pointermove", onPointerMove);
        grip.removeEventListener("pointerup", onPointerUp);
        grip.removeEventListener("pointercancel", onPointerUp);
        grip.removeEventListener("keydown", onKey);
        if (anim) anim.cancel();
        if (grip.parentNode) grip.parentNode.removeChild(grip);
        el.style.transform = "";
        el.style.willChange = "";
        el.classList.remove("orbit-loader-draghandle", "is-lifted");
      },
      isRunning: function () { return dragging || !!anim; }
    };
  }

  global.DragHandleLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
