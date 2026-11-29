/*!
 * StepperInputLoader — a quantity field with - and + beside it. The field is a
 * real input (type it or nudge it), the buttons clamp to min/max, and the value
 * is announced through aria-live so a screen-reader user hears the change.
 * Sibling style module, container-based. Needs only stepperinput.css.
 *
 *   var s = StepperInputLoader.create(el, { value: 1, min: 1, max: 9 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   value  (default 1)
   *   min    (default 0)
   *   max    (default 99)
   *   step   (default 1)
   *   label  (default "Quantity")
   *   onChange(default null)  called with the clamped number
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("StepperInputLoader.create: container not found");

    var doc = global.document;
    var min = Number(options.min != null ? options.min : 0);
    var max = Number(options.max != null ? options.max : 99);
    var step = Math.max(0.01, Number(options.step) || 1);
    var label = options.label || "Quantity";

    function clamp(n) {
      n = Number(n);
      if (isNaN(n)) n = min;
      return Math.max(min, Math.min(max, n));
    }

    var value = clamp(options.value != null ? options.value : 1);

    el.classList.add("orbit-loader-stepperinput");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", label);

    var minus = doc.createElement("button");
    minus.type = "button";
    minus.className = "tsi-btn tsi-minus";
    minus.setAttribute("aria-label", "Decrease " + label.toLowerCase());
    minus.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
      " stroke-width='2.4' stroke-linecap='round' aria-hidden='true'><path d='M5 12h14'/></svg>";

    var field = doc.createElement("input");
    field.className = "tsi-field";
    field.type = "text";
    field.inputMode = "numeric";
    field.setAttribute("aria-label", label);

    var plus = doc.createElement("button");
    plus.type = "button";
    plus.className = "tsi-btn tsi-plus";
    plus.setAttribute("aria-label", "Increase " + label.toLowerCase());
    plus.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
      " stroke-width='2.4' stroke-linecap='round' aria-hidden='true'><path d='M12 5v14M5 12h14'/></svg>";

    el.appendChild(minus);
    el.appendChild(field);
    el.appendChild(plus);

    function paint() {
      field.value = String(value);
      minus.disabled = value <= min;
      plus.disabled = value >= max;
      el.setAttribute("data-value", String(value));
    }

    function set(next, announce) {
      var v = clamp(next);
      var changed = v !== value;
      value = v;
      paint();
      if (changed && typeof options.onChange === "function") options.onChange(value);
      if (announce) field.setAttribute("aria-live", "polite");
    }

    minus.addEventListener("click", function () { set(value - step, false); });
    plus.addEventListener("click", function () { set(value + step, false); });

    field.addEventListener("input", function () {
      var digits = field.value.replace(/[^\d.-]/g, "");
      if (digits !== field.value) field.value = digits;
    });

    field.addEventListener("blur", function () { set(field.value, true); });

    field.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowUp") { ev.preventDefault(); set(value + step, true); }
      else if (ev.key === "ArrowDown") { ev.preventDefault(); set(value - step, true); }
      else if (ev.key === "Enter") { ev.preventDefault(); set(field.value, true); }
    });

    paint();

    return {
      el: el,
      field: field,
      value: function () { return value; },
      set: function (next) { set(next, true); },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-stepperinput");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-value");
      }
    };
  }

  if (global.StepperInputLoader) {
    global.StepperInputLoader.create = create;
    global.StepperInputLoader.wrap = create;
  } else {
    global.StepperInputLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
