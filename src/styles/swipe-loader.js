/*!
 * SwipeLoader — a row you drag to reveal its action, and dismiss past a
 * threshold. The action is a real button underneath, so it is reachable
 * without the gesture; the gesture only shortens the route.
 * Sibling style module, container-based. Needs only swipe.css.
 *
 *   var s = SwipeLoader.create(el, { actionLabel: "Archive", onAction: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   actionLabel (default "Delete")
   *   threshold   (default 0.45)  fraction of the row width that commits
   *   onAction    (default null)
   *   direction   (default "left")  "left" | "right"
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SwipeLoader.create: container not found");

    var doc = global.document;
    var threshold = options.threshold != null ? options.threshold : 0.45;
    var sign = options.direction === "right" ? 1 : -1;

    el.classList.add("orbit-loader-swipe");
    el.setAttribute("data-direction", options.direction === "right" ? "right" : "left");

    var content = doc.createElement("div");
    content.className = "tsw-content";
    while (el.firstChild) content.appendChild(el.firstChild);
    el.appendChild(content);

    var action = doc.createElement("button");
    action.type = "button";
    action.className = "tsw-action";
    action.textContent = options.actionLabel || "Delete";
    el.appendChild(action);

    var offset = 0;
    var startX = 0;
    var dragging = false;

    function setOffset(px) {
      offset = sign < 0 ? Math.min(0, Math.max(-el.offsetWidth, px)) : Math.max(0, Math.min(el.offsetWidth, px));
      content.style.transform = "translateX(" + offset + "px)";
      el.classList.toggle("is-open", Math.abs(offset) > el.offsetWidth * 0.2);
    }

    content.addEventListener("pointerdown", function (ev) {
      if (ev.target !== content && ev.target.closest("button, a, input")) return;
      dragging = true;
      startX = ev.clientX;
      content.style.transition = "none";
      content.setPointerCapture(ev.pointerId);
    });

    content.addEventListener("pointermove", function (ev) {
      if (!dragging) return;
      setOffset(ev.clientX - startX + offset);
    });

    function end() {
      if (!dragging) return;
      dragging = false;
      content.style.transition = "";
      var width = el.offsetWidth || 1;
      if (Math.abs(offset) > width * threshold) {
        setOffset(sign * width);
        if (typeof options.onAction === "function") options.onAction();
      } else {
        setOffset(0);
      }
    }

    content.addEventListener("pointerup", end);
    content.addEventListener("pointercancel", end);
    // If the window loses focus mid-drag (alt-tab, OS gesture) no
    // pointerup ever fires and the row freezes at a rubber-banded
    // offset — settle it the way dock's own leave-fallback does.
    function onBlur() { if (dragging) end(); }
    global.addEventListener("blur", onBlur);

    action.addEventListener("click", function () {
      setOffset(sign * el.offsetWidth);
      if (typeof options.onAction === "function") options.onAction();
    });

    return {
      el: el,
      open: function () { setOffset(sign * el.offsetWidth); },
      close: function () { setOffset(0); },
      offset: function () { return offset; },
      isOpen: function () { return Math.abs(offset) > 0; },
      isRunning: function () { return false; },
      destroy: function () {
        global.removeEventListener("blur", onBlur);
        content.style.transform = "";
        content.style.transition = "";
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-swipe", "is-open");
        el.removeAttribute("data-direction");
      }
    };
  }

  if (global.SwipeLoader) {
    global.SwipeLoader.create = create;
    global.SwipeLoader.wrap = create;
  } else {
    global.SwipeLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
