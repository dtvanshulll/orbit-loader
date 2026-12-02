/*!
 * KnobLoader — a radial drag control (OPTIMISATIONS study: primereact knob).
 * A dial for values that read as amounts, not positions: drag vertically or
 * in an arc, arrow keys step, Home/End bound. A real aria slider — role,
 * valuemin, valuemax, valuenow, keyboard — with the arc drawn as a stroke
 * path so the library can treat it like any other path.
 * Sibling style module, container-based. Needs only knob.css.
 *
 *   var k = KnobLoader.create(el, { value: 62, label: "Gain" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   value      (default 0)    0–100
   *   size       (default 84)   px, square
   *   label      (default "Value")
   *   step       (default 2)    keyboard step
   *   onInput    (default null) called with the value on change
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("KnobLoader.create: container not found");

    var doc = global.document;
    var NS = "http://www.w3.org/2000/svg";
    var size = Math.max(48, options.size != null ? options.size : 84);
    var step = Math.max(1, options.step != null ? options.step : 2);
    var value = Math.max(0, Math.min(100, Number(options.value) || 0));

    el.classList.add("orbit-loader-knob");
    el.style.width = size + "px";
    el.style.height = size + "px";
    // Same per-instance accent hook checkbox/radio/slider/switch carry:
    // the CSS paints from currentColor, so `color` themes the knob
    // without touching the stylesheet.
    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;

    var svg = doc.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.setAttribute("aria-hidden", "true");

    // The track: a 270° arc opening at the bottom, like a real dial.
    function arcPath(a0, a1) {
      // angles in degrees, 0 = up, clockwise positive; sweep 270°
      function pt(a) {
        var rad = (a - 90) * Math.PI / 180;
        return [50 + 40 * Math.cos(rad), 50 + 40 * Math.sin(rad)];
      }
      var large = (a1 - a0) > 180 ? 1 : 0;
      var p0 = pt(a0), p1 = pt(a1);
      return "M" + p0[0].toFixed(2) + "," + p0[1].toFixed(2) +
        " A40,40 0 " + large + " 1 " + p1[0].toFixed(2) + "," + p1[1].toFixed(2);
    }
    var track = doc.createElementNS(NS, "path");
    track.setAttribute("d", arcPath(-135, 135));
    track.setAttribute("class", "tlkn-track");
    track.setAttribute("stroke-width", "8");
    track.setAttribute("fill", "none");
    svg.appendChild(track);

    var fill = doc.createElementNS(NS, "path");
    fill.setAttribute("class", "tlkn-fill");
    fill.setAttribute("stroke-width", "8");
    fill.setAttribute("fill", "none");
    svg.appendChild(fill);

    var pointer = doc.createElementNS(NS, "line");
    pointer.setAttribute("class", "tlkn-pointer");
    pointer.setAttribute("stroke-width", "3");
    pointer.setAttribute("stroke-linecap", "round");
    svg.appendChild(pointer);

    el.appendChild(svg);

    var readout = doc.createElement("div");
    readout.className = "tlkn-readout";
    el.appendChild(readout);

    function paint() {
      var angle = -135 + (value / 100) * 270;
      if (value <= 0.01) {
        fill.setAttribute("d", "");
      } else {
        fill.setAttribute("d", arcPath(-135, angle));
      }
      var rad = (angle - 90) * Math.PI / 180;
      pointer.setAttribute("x1", (50 + 14 * Math.cos(rad)).toFixed(2));
      pointer.setAttribute("y1", (50 + 14 * Math.sin(rad)).toFixed(2));
      pointer.setAttribute("x2", (50 + 30 * Math.cos(rad)).toFixed(2));
      pointer.setAttribute("y2", (50 + 30 * Math.sin(rad)).toFixed(2));
      readout.textContent = String(Math.round(value));
      el.setAttribute("aria-valuenow", String(Math.round(value)));
    }

    el.setAttribute("role", "slider");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", "100");
    el.setAttribute("aria-valuenow", "0");
    el.setAttribute("aria-label", options.label || "Value");
    el.setAttribute("aria-orientation", "vertical");

    function set(v, silent) {
      v = Math.max(0, Math.min(100, Math.round(v)));
      if (v === value) return;
      value = v;
      paint();
      if (!silent && typeof options.onInput === "function") options.onInput(value);
    }

    // Drag: vertical drag maps to value (up = more), the convention every
    // dial shares. Pointer capture keeps the drag outside the element.
    var drag = null;
    el.addEventListener("pointerdown", function (e) {
      drag = { y: e.clientY, v: value };
      el.focus();
      if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (err) {} }
      e.preventDefault();
    });
    el.addEventListener("pointermove", function (e) {
      if (!drag) return;
      if (e.getCoalescedEvents) {
        var co = e.getCoalescedEvents();
        if (co && co.length) e = co[co.length - 1];
      }
      set(drag.v + (drag.y - e.clientY) * 0.7);
    });
    el.addEventListener("pointerup", function () { drag = null; });
    el.addEventListener("pointercancel", function () { drag = null; });

    el.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") next = value + step;
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft") next = value - step;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = 100;
      else if (e.key === "PageUp") next = value + 10;
      else if (e.key === "PageDown") next = value - 10;
      else return;
      e.preventDefault();
      set(next);
    });

    paint();

    return {
      el: el,
      get: function () { return value; },
      set: function (v) { set(v, true); },
      isRunning: function () { return false; },
      destroy: function () {
        el.classList.remove("orbit-loader-knob");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-valuemin");
        el.removeAttribute("aria-valuemax");
        el.removeAttribute("aria-valuenow");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-orientation");
        el.style.width = "";
        el.style.height = "";
        el.style.color = prevColor;
        if (svg.parentNode) svg.parentNode.removeChild(svg);
        if (readout.parentNode) readout.parentNode.removeChild(readout);
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.KnobLoader) {
    global.KnobLoader.create = create;
    global.KnobLoader.wrap = create;
  } else {
    global.KnobLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
