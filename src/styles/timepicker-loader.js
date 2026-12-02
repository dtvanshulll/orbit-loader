/*!
 * TimePickerLoader — the time input the audit's P2 list named, built in the
 * stepper-input vocabulary: an hour and a minute stepper either side of a
 * colon, each a real spinbutton (role, valuemin, valuemax, valuenow, arrow
 * keys, typed entry), with the live HH:MM value line under them. Minutes
 * step in fives by default. Sibling style module, container-based. Needs
 * only timepicker.css.
 *
 *   var t = TimePickerLoader.create(el, { value: "09:45", onChange: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   value      (default '09:00')  'HH:MM' or a Date (local time used)
   *   minuteStep (default 5)        minute stepper increment, 1-30
   *   format24   (default true)     24-hour value line; false adds AM/PM
   *   label      (default 'Time')   accessible group name
   *   onChange   (default null)     called with 'HH:MM'
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TimePickerLoader.create: container not found");

    var doc = global.document;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var minuteStep = Math.max(1, Math.min(30, options.minuteStep || 5));
    var format24 = options.format24 !== false;

    var h = 9, m = 0;
    var parsed = parseValue(options.value != null ? options.value : "09:00");
    if (parsed) { h = parsed.h; m = parsed.m; }

    function parseValue(v) {
      if (v instanceof Date && !isNaN(v.getTime())) return { h: v.getHours(), m: v.getMinutes() };
      var match = /^(\d{1,2})[:.](\d{1,2})$/.exec(String(v == null ? "" : v).trim());
      if (!match) return null;
      var hh = +match[1], mm = +match[2];
      if (hh > 23 || mm > 59) return null;
      return { h: hh, m: mm };
    }

    el.classList.add("orbit-loader-timepicker");
    if (reduced) el.classList.add("tltp-no-anim");
    if (el.dataset.tltpBuilt) { el.innerHTML = ""; }
    el.dataset.tltpBuilt = "1";

    /* Row-major structure: the grid reads up-row, field-row, down-row, so
       the DOM order IS the visual order IS the tab order — a column-per-
       stepper layout would tab down one stepper before reaching the other
       (the polish audit's tab-order rule). */
    var row = doc.createElement("div");
    row.className = "tltp-row";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", options.label || "Time");

    var valueLine = doc.createElement("div");
    valueLine.className = "tltp-value";
    valueLine.setAttribute("aria-live", "polite");

    /* One stepper: up/down buttons flanking a spinbutton field. */
    function stepper(kind, min, max, step, width) {
      /* three separate wrappers: the row-major grid places them in
         different rows, so the stepper is not one column element */
      var wrapUp = doc.createElement("div");
      wrapUp.className = "tltp-step";
      var wrapField = doc.createElement("div");
      wrapField.className = "tltp-step";
      var wrapDown = doc.createElement("div");
      wrapDown.className = "tltp-step";

      var up = doc.createElement("button");
      up.type = "button";
      up.className = "tltp-btn";
      up.setAttribute("aria-label", "Increase " + kind);
      up.innerHTML = "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='m18 15-6-6-6 6'/></svg>";

      var field = doc.createElement("input");
      field.type = "text";
      field.className = "tltp-field";
      field.inputMode = "numeric";
      field.style.width = width + "px";
      field.setAttribute("role", "spinbutton");
      field.setAttribute("aria-valuemin", String(min));
      field.setAttribute("aria-valuemax", String(max));
      field.setAttribute("aria-label", kind);

      var down = doc.createElement("button");
      down.type = "button";
      down.className = "tltp-btn";
      down.setAttribute("aria-label", "Decrease " + kind);
      down.innerHTML = "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='m6 9 6 6 6-6'/></svg>";

      wrapUp.appendChild(up);
      wrapField.appendChild(field);
      wrapDown.appendChild(down);

      function clamp(v) { return Math.max(min, Math.min(max, v)); }
      function commit(v, silent) {
        v = clamp(v);
        if (kind === "hour") h = v; else m = v;
        paint();
        if (!silent && typeof options.onChange === "function") options.onChange(value());
      }
      function bump(n) {
        if (kind === "minute") {
          /* carry: minutes wrap within the hour AND roll the hour over,
             the way every real time control behaves */
          var total = h * 60 + m + n * step;
          total = ((total % 1440) + 1440) % 1440;
          h = Math.floor(total / 60);
          m = total % 60;
          commit(m);
        } else {
          var v = h + n * step;
          commit(v === 24 ? 0 : v === -1 ? 23 : v);
        }
      }

      up.addEventListener("click", function () { bump(1); });
      down.addEventListener("click", function () { bump(-1); });
      field.addEventListener("keydown", function (e) {
        if (e.key === "ArrowUp") { e.preventDefault(); bump(1); }
        else if (e.key === "ArrowDown") { e.preventDefault(); bump(-1); }
        else if (e.key === "Enter") { e.preventDefault(); read(); }
      });
      field.addEventListener("blur", read);
      function read() {
        var v = parseInt(field.value, 10);
        if (isNaN(v)) { paint(); return; }
        commit(v);
      }

      return {
        field: field,
        parts: { up: wrapUp, field: wrapField, down: wrapDown },
        paint: function () {
          var v = kind === "hour" ? h : m;
          field.value = (v < 10 && kind === "minute" ? "0" : "") + v;
          field.setAttribute("aria-valuenow", String(v));
          field.setAttribute("aria-valuetext", kind === "hour"
            ? (format24 ? v + " hours" : ((h % 12) || 12) + " " + (h < 12 ? "AM" : "PM"))
            : v + " minutes");
        },
        bump: bump
      };
    }

    var hourStep = stepper("hour", 0, 23, 1, 34);
    var minuteStepCtl = stepper("minute", 0, 59, minuteStep, 34);

    var colon = doc.createElement("span");
    colon.className = "tltp-colon";
    colon.textContent = ":";
    colon.setAttribute("aria-hidden", "true");

    var ampm = null;
    if (!format24) {
      ampm = doc.createElement("button");
      ampm.type = "button";
      ampm.className = "tltp-ampm";
      ampm.addEventListener("click", function () {
        h = (h + 12) % 24;
        paint();
        if (typeof options.onChange === "function") options.onChange(value());
      });
    }

    /* row-major assembly: the grid's three rows are built explicitly */
    row.appendChild(hourStep.parts.up);
    row.appendChild(minuteStepCtl.parts.up);
    row.appendChild(doc.createElement("span")); // grid slot for the colon row

    var midRow = doc.createElement("div");
    midRow.className = "tltp-mid";
    midRow.appendChild(hourStep.parts.field);
    midRow.appendChild(colon);
    midRow.appendChild(minuteStepCtl.parts.field);
    if (ampm) midRow.appendChild(ampm);

    row.appendChild(midRow);
    row.appendChild(hourStep.parts.down);
    row.appendChild(minuteStepCtl.parts.down);
    el.appendChild(row);
    el.appendChild(valueLine);

    function value() {
      return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
    }

    function paint() {
      hourStep.paint();
      minuteStepCtl.paint();
      if (ampm) ampm.textContent = h < 12 ? "AM" : "PM";
      valueLine.textContent = format24 ? value() :
        (((h % 12) || 12) + ":" + (m < 10 ? "0" : "") + m + " " + (h < 12 ? "AM" : "PM"));
    }

    paint();

    return {
      el: el,
      get: value,
      set: function (v) {
        var p = parseValue(v);
        if (!p) return;
        h = p.h; m = p.m;
        paint();
      },
      bumpHour: hourStep.bump,
      bumpMinute: minuteStepCtl.bump,
      isRunning: function () { return false; },
      destroy: function () {
        el.classList.remove("orbit-loader-timepicker", "tltp-no-anim");
        delete el.dataset.tltpBuilt;
        el.innerHTML = "";
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.TimePickerLoader) {
    global.TimePickerLoader.create = create;
    global.TimePickerLoader.wrap = create;
  } else {
    global.TimePickerLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
