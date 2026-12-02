/*!
 * ColorPickerLoader — the color picker: a trigger swatch that opens a
 * small panel with a saturation-value pad, a hue strip and a hex
 * readout. Pick a color, see it, take its hex.
 *
 *   var cp = ColorPickerLoader.create(box, { value: "#788c5d" });
 *   cp.onChange = function (hex) { ... };
 *
 * Why a standalone style when swatch exists: swatch is a row of
 * preset chips — choosing from a menu. A picker is choosing from a
 * *space*: two dimensions of saturation and brightness over a hue,
 * which is how design tools have done it since before the web. The
 * pad's gradients are the instrument itself (the SV square IS a
 * gradient by definition), not decoration.
 *
 * The trigger is a real button with aria-expanded; the panel closes on
 * Escape and outside click; the hex readout is a live region. HSV math
 * is local and tiny — no dependencies.
 *
 * Reduced motion: the panel opens instantly; dragging the pad and
 * strip is pointer-driven and unchanged.
 */
(function (global) {
  "use strict";

  /* --- tiny HSV <-> hex, local on purpose --- */
  function hexToHsv(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return { h: 0, s: 0, v: 0.55 };
    var n = parseInt(m[1], 16);
    var r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    var h = 0;
    if (d) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return { h: h, s: max ? d / max : 0, v: max };
  }
  function hsvToHex(hsv) {
    var h = hsv.h / 60, s = hsv.s, v = hsv.v;
    var i = Math.floor(h), f = h - i;
    var p = v * (1 - s), q = v * (1 - s * f), t = v * (1 - s * (1 - f));
    var r, g, b;
    switch (i % 6) {
      case 0: r = v; g = t; b = p; break;
      case 1: r = q; g = v; b = p; break;
      case 2: r = p; g = v; b = t; break;
      case 3: r = p; g = q; b = v; break;
      case 4: r = t; g = p; b = v; break;
      default: r = v; g = p; b = q;
    }
    var to = function (c) {
      var n = Math.round(Math.max(0, Math.min(1, c)) * 255).toString(16);
      return n.length < 2 ? "0" + n : n;
    };
    return "#" + to(r) + to(g) + to(b);
  }

  /**
   * options:
   *   value     (default "#788c5d") the starting color, hex
   *   swatches  (default null)     preset chips shown above the pad
   *   onChange  (default null)     called with (hex) on every change
   *   autoStart (default true)     open the panel on create — a picker
   *                                 closed in a preview teaches nothing
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ColorPickerLoader.create: container not found");

    var doc = global.document;
    var onChange = typeof options.onChange === "function" ? options.onChange : null;
    var autoStart = options.autoStart !== false;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-colorpicker");
    el.style.position = el.style.position || "relative";

    var hsv = hexToHsv(options.value != null ? options.value : "#788c5d");

    var trigger = doc.createElement("button");
    trigger.type = "button";
    trigger.className = "tcp-trigger";
    trigger.setAttribute("aria-haspopup", "true");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-label", "Pick a color");
    el.appendChild(trigger);

    var panel = doc.createElement("span");
    panel.className = "tcp-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Color picker");
    panel.hidden = true;
    panel.innerHTML =
      "<span class='tcp-pad'><span class='tcp-cursor'></span></span>" +
      "<span class='tcp-hue'><span class='tcp-huecursor'></span></span>" +
      "<span class='tcp-hex' aria-live='polite'></span>";
    el.appendChild(panel);

    if (options.swatches && options.swatches.length) {
      var chips = doc.createElement("span");
      chips.className = "tcp-swatches";
      for (var i = 0; i < options.swatches.length; i++) {
        (function (hex) {
          var chip = doc.createElement("button");
          chip.type = "button";
          chip.className = "tcp-chip";
          chip.style.background = hex;
          chip.setAttribute("aria-label", hex);
          chip.addEventListener("click", function () {
            hsv = hexToHsv(hex);
            apply(true);
          });
          chips.appendChild(chip);
        })(options.swatches[i]);
      }
      panel.insertBefore(chips, panel.firstChild);
    }

    var pad = panel.querySelector(".tcp-pad");
    var cursor = panel.querySelector(".tcp-cursor");
    var hue = panel.querySelector(".tcp-hue");
    var hueCursor = panel.querySelector(".tcp-huecursor");
    var hexEl = panel.querySelector(".tcp-hex");

    var open = false;

    function paintTrigger() { trigger.style.background = hsvToHex(hsv); }
    function paintPanel() {
      pad.style.background = "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), " + hsvToHex({ h: hsv.h, s: 1, v: 1 });
      cursor.style.left = (hsv.s * 100).toFixed(1) + "%";
      cursor.style.top = ((1 - hsv.v) * 100).toFixed(1) + "%";
      hueCursor.style.left = (hsv.h / 360 * 100).toFixed(1) + "%";
      hexEl.textContent = hsvToHex(hsv);
    }

    function apply(notify) {
      paintTrigger();
      paintPanel();
      if (notify && onChange) onChange(hsvToHex(hsv));
    }

    function padFromEvent(e) {
      var r = pad.getBoundingClientRect();
      hsv.s = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      hsv.v = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height));
      apply(true);
    }
    function hueFromEvent(e) {
      var r = hue.getBoundingClientRect();
      hsv.h = Math.max(0, Math.min(359, (e.clientX - r.left) / r.width * 360));
      apply(true);
    }

    var padDrag = false, hueDrag = false;
    pad.addEventListener("pointerdown", function (e) { padDrag = true; pad.setPointerCapture && pad.setPointerCapture(e.pointerId); padFromEvent(e); e.preventDefault(); });
    pad.addEventListener("pointermove", function (e) { if (padDrag) padFromEvent(e); });
    pad.addEventListener("pointerup", function () { padDrag = false; });
    pad.addEventListener("pointercancel", function () { padDrag = false; });
    hue.addEventListener("pointerdown", function (e) { hueDrag = true; hue.setPointerCapture && hue.setPointerCapture(e.pointerId); hueFromEvent(e); e.preventDefault(); });
    hue.addEventListener("pointermove", function (e) { if (hueDrag) hueFromEvent(e); });
    hue.addEventListener("pointerup", function () { hueDrag = false; });
    hue.addEventListener("pointercancel", function () { hueDrag = false; });

    function openPanel() {
      open = true;
      panel.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
      apply(false);
    }
    function closePanel() {
      open = false;
      panel.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    }
    function togglePanel() { if (open) closePanel(); else openPanel(); }

    trigger.addEventListener("click", togglePanel);
    panel.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closePanel(); trigger.focus(); }
    });
    function onDocClick(e) {
      if (open && !el.contains(e.target)) closePanel();
    }
    doc.addEventListener("click", onDocClick);

    apply(false);
    if (autoStart) openPanel();

    return {
      el: el,
      trigger: trigger,
      panel: panel,
      open: openPanel,
      close: closePanel,
      toggle: togglePanel,
      isOpen: function () { return open; },
      value: function () { return hsvToHex(hsv); },
      setValue: function (hex) { hsv = hexToHsv(hex); apply(false); },
      destroy: function () {
        doc.removeEventListener("click", onDocClick);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-colorpicker");
      },
      isRunning: function () { return false; }
    };
  }

  global.ColorPickerLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
