/*!
 * SplitLoader — resizable split panes: two panels and a divider you can drag,
 * with the divider as a real keyboard control. The panes are yours; this only
 * owns the ratio.
 * Sibling style module, container-based. Needs only split.css.
 *
 *   var split = SplitLoader.create(el, { defaultSize: 38, direction: "horizontal" });
 *   split.setSize(60);  split.size();
 *
 * Why the divider is a <div role="separator" tabindex="0">: a split view is a
 * control, not decoration — a keyboard user must be able to move it, and a
 * screen reader must be told what it is and where it currently sits.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   defaultSize (default 40)          first pane's share, %
   *   min         (default 12)          smallest share either pane may take, %
   *   max         (default 88)          largest share either pane may take, %
   *   direction   (default "horizontal") "horizontal" | "vertical"
   *   step        (default 2)           keyboard nudge, %
   *   divider     (default 8)           divider thickness, px
   *   onChange    (default null)        called with the new share
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SplitLoader.create: container not found");

    var doc = global.document;
    var vertical = options.direction === "vertical";
    var min = Math.max(0, Math.min(49, options.min != null ? options.min : 12));
    var max = Math.max(51, Math.min(100, options.max != null ? options.max : 88));
    var step = Math.max(1, options.step != null ? options.step : 2);
    var thickness = Math.max(2, options.divider != null ? options.divider : 8);
    var onChange = typeof options.onChange === "function" ? options.onChange : null;

    var prevPosition = el.style.position;
    var prevDisplay = el.style.display;
    el.classList.add("orbit-loader-split");
    el.classList.add(vertical ? "tsplit-v" : "tsplit-h");

    // The two panes are the element's first two children; anything after them
    // is left alone, so a caller can keep a caption or a status row.
    var panes = [];
    for (var i = 0; i < el.children.length && panes.length < 2; i++) {
      if (el.children[i].classList.contains("tsplit-divider")) continue;
      panes.push(el.children[i]);
    }
    if (panes.length < 2) {
      // Build two empty panes for a caller that has none (a demo box).
      while (panes.length < 2) {
        var pane = doc.createElement("div");
        pane.className = "tsplit-pane";
        el.appendChild(pane);
        panes.push(pane);
      }
    }
    panes[0].classList.add("tsplit-pane");
    panes[1].classList.add("tsplit-pane");

    var divider = doc.createElement("div");
    divider.className = "tsplit-divider";
    divider.setAttribute("role", "separator");
    divider.setAttribute("tabindex", "0");
    divider.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
    divider.setAttribute("aria-label", "Resize panels");
    el.appendChild(divider);

    var size = Math.max(min, Math.min(max, options.defaultSize != null ? options.defaultSize : 40));
    var dragging = false;

    function paint() {
      var first = "calc(" + size + "% - " + (thickness / 2) + "px)";
      var second = "calc(" + (100 - size) + "% - " + (thickness / 2) + "px)";
      el.style.setProperty("--tsplit-size", first);
      el.style.setProperty("--tsplit-rest", second);
      divider.setAttribute("aria-valuenow", String(Math.round(size)));
      divider.setAttribute("aria-valuemin", String(min));
      divider.setAttribute("aria-valuemax", String(max));
    }

    function setSize(next, silent) {
      var clamped = Math.max(min, Math.min(max, next));
      if (Math.abs(clamped - size) < 0.01) return;
      size = clamped;
      paint();
      if (!silent && onChange) onChange(size);
    }

    function onDown(e) {
      dragging = true;
      el.classList.add("is-dragging");
      divider.setPointerCapture && e.pointerId != null && divider.setPointerCapture(e.pointerId);
      e.preventDefault();
    }

    function onMove(e) {
      if (!dragging) return;
      var box = el.getBoundingClientRect();
      var ratio = vertical
        ? ((e.clientY - box.top) / box.height) * 100
        : ((e.clientX - box.left) / box.width) * 100;
      setSize(ratio);
    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("is-dragging");
    }

    function onKey(e) {
      var keys = vertical ? { back: "ArrowUp", fwd: "ArrowDown" } : { back: "ArrowLeft", fwd: "ArrowRight" };
      var delta = e.shiftKey ? step * 5 : step;
      if (e.key === keys.fwd) { e.preventDefault(); setSize(size + delta); }
      else if (e.key === keys.back) { e.preventDefault(); setSize(size - delta); }
      else if (e.key === "Home") { e.preventDefault(); setSize(min); }
      else if (e.key === "End") { e.preventDefault(); setSize(max); }
    }

    divider.addEventListener("pointerdown", onDown);
    divider.addEventListener("pointermove", onMove);
    divider.addEventListener("pointerup", onUp);
    divider.addEventListener("pointercancel", onUp);
    divider.addEventListener("keydown", onKey);

    paint();

    return {
      el: el,
      divider: divider,
      panes: panes,
      setSize: function (next) { setSize(next); },
      size: function () { return size; },
      /** Truthful: nothing animates; only a live drag counts as activity. */
      isRunning: function () { return dragging; },
      destroy: function () {
        divider.removeEventListener("pointerdown", onDown);
        divider.removeEventListener("pointermove", onMove);
        divider.removeEventListener("pointerup", onUp);
        divider.removeEventListener("pointercancel", onUp);
        divider.removeEventListener("keydown", onKey);
        if (divider.parentNode) divider.parentNode.removeChild(divider);
        for (var p = 0; p < panes.length; p++) panes[p].classList.remove("tsplit-pane");
        el.classList.remove("orbit-loader-split", "tsplit-h", "tsplit-v", "is-dragging");
        el.style.removeProperty("--tsplit-size");
        el.style.removeProperty("--tsplit-rest");
        el.style.position = prevPosition || "";
        el.style.display = prevDisplay || "";
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.SplitLoader) {
    global.SplitLoader.create = create;
    global.SplitLoader.wrap = create;
  } else {
    global.SplitLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
