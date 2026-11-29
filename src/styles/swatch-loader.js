/*!
 * SwatchLoader — a colour picker as a row of chips: one selected, a ring drawn
 * around it, names for a screen reader. Radiogroup semantics, arrows to move.
 * Sibling style module, container-based. Needs only swatch.css.
 *
 *   var s = SwatchLoader.create(el, { colors: ["#d97757", "#6a9bcc"], value: 0 });
 */
(function (global) {
  "use strict";

  var P = (global && global.TraceLoopPalette) || {};

  /**
   * options:
   *   colors   (default [])      hex strings or { value, name }
   *   value    (default 0)       selected index
   *   size     (default 22)      px
   *   onChange (default null)    called with (value, index)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SwatchLoader.create: container not found");

    var doc = global.document;
    var colors = (options.colors || [P.warn || "#d97757", P.blue || "#6a9bcc", P.green || "#788c5d", "#d9a757", P.danger || "#e5484d"]).map(function (c) {
      return typeof c === "string" ? { value: c, name: c } : { value: String(c.value), name: String(c.name || c.value) };
    });
    var value = Math.max(0, Math.min(colors.length - 1, Number(options.value) || 0));
    var size = Math.max(10, options.size != null ? options.size : 22);

    el.classList.add("orbit-loader-swatch");
    el.setAttribute("role", "radiogroup");
    el.setAttribute("aria-label", options.label || "Colour");
    el.style.setProperty("--tsw-size", size + "px");
    el.innerHTML = "";

    var buttons = colors.map(function (c, i) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "tsw-btn";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-label", c.name);
      b.style.background = c.value;
      b.addEventListener("click", function () { select(i); });
      b.addEventListener("keydown", onKey);
      el.appendChild(b);
      return b;
    });

    function onKey(ev) {
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") { ev.preventDefault(); select((value + 1) % colors.length); }
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") { ev.preventDefault(); select((value - 1 + colors.length) % colors.length); }
      else if (ev.key === "Home") { ev.preventDefault(); select(0); }
      else if (ev.key === "End") { ev.preventDefault(); select(colors.length - 1); }
    }

    function paint() {
      buttons.forEach(function (b, i) {
        var on = i === value;
        b.setAttribute("aria-checked", on ? "true" : "false");
        b.setAttribute("tabindex", on ? "0" : "-1");
        b.classList.toggle("is-selected", on);
      });
      el.setAttribute("data-value", colors[value].value);
    }

    function select(i) {
      if (i === value || i < 0 || i >= colors.length) return;
      value = i;
      paint();
      buttons[value].focus();
      if (typeof options.onChange === "function") options.onChange(colors[value].value, value);
    }

    paint();

    return {
      el: el,
      buttons: buttons,
      select: select,
      value: function () { return colors[value].value; },
      index: function () { return value; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-swatch");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-value");
        el.style.removeProperty("--tsw-size");
      }
    };
  }

  if (global.SwatchLoader) {
    global.SwatchLoader.create = create;
    global.SwatchLoader.wrap = create;
  } else {
    global.SwatchLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
