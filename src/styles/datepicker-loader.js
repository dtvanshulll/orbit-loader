/*!
 * DatePickerLoader — a month grid that opens from an input (audit roadmap:
 * the form family's missing primitive). The grid is a real ARIA grid with a
 * roving tabindex: arrows move focus across the weeks, Enter selects,
 * PageUp/PageDown change month. Month changes slide one column-width in the
 * direction of travel; selection is a durable state change, not motion.
 * Sibling style module, container-based. Needs only datepicker.css.
 *
 *   var d = DatePickerLoader.create(el, { value: "2026-12-08", onSelect: fn });
 *   var d = DatePickerLoader.create(el, { trigger: "#when" }); // popover mode
 */
(function (global) {
  "use strict";

  var DAY_MS = 86400000;

  /* Parse "YYYY-MM-DD" or a Date into a UTC-anchored Date — anchored so
     timezone shifts can never move a selected day to the neighbour. */
  function parseDate(v) {
    if (!v) return null;
    if (v instanceof Date && !isNaN(v.getTime())) {
      return new Date(Date.UTC(v.getFullYear(), v.getMonth(), v.getDate()));
    }
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(v));
    if (m) return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return null;
  }

  function sameDay(a, b) {
    return a && b && a.getTime() === b.getTime();
  }

  /**
   * options:
   *   value       (default null)      selected date: Date or "YYYY-MM-DD"
   *   weekStartsOn(default 1)         0 = Sunday, 1 = Monday
   *   min, max    (default null)      disable days outside the range
   *   trigger     (default null)      input element/selector; when set the
   *                                   grid becomes a popover under it
   *   onSelect    (default null)      called with the chosen Date
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("DatePickerLoader.create: container not found");

    var doc = global.document;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var value = parseDate(options.value);
    var view = value ? new Date(value.getTime()) : new Date();
    view.setUTCDate(1);
    var weekStartsOn = options.weekStartsOn === 0 ? 0 : 1;
    var min = parseDate(options.min);
    var max = parseDate(options.max);
    var open = true;

    el.classList.add("orbit-loader-datepicker");
    if (reduced) el.classList.add("tldp-no-anim");
    /* idempotent create: the playground re-renders cards without a destroy
       in between, and a second build would stack a duplicate calendar */
    if (el.dataset.tldpBuilt) { el.innerHTML = ""; }
    el.dataset.tldpBuilt = "1";

    /* the panel owns the internal layout: the container may be flex, grid or
       anything the consumer's box imposes (the SplitButton lesson) — the
       calendar must always stack head, week row and grid vertically */
    var panel = doc.createElement("div");
    panel.className = "tldp-panel";
    el.appendChild(panel);

    var trigger = null;
    if (options.trigger) {
      trigger = typeof options.trigger === "string"
        ? doc.querySelector(options.trigger) : options.trigger;
    }
    if (trigger) open = false;

    /* ---- build the static chrome ---- */
    var head = doc.createElement("div");
    head.className = "tldp-head";

    var prev = doc.createElement("button");
    prev.type = "button";
    prev.className = "tldp-nav tldp-prev";
    prev.setAttribute("aria-label", "Previous month");
    prev.innerHTML = "<svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='m15 18-6-6 6-6'/></svg>";

    var label = doc.createElement("span");
    label.className = "tldp-month";
    label.setAttribute("aria-live", "polite");

    var next = doc.createElement("button");
    next.type = "button";
    next.className = "tldp-nav tldp-next";
    next.setAttribute("aria-label", "Next month");
    next.innerHTML = "<svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='m9 6 6 6-6 6'/></svg>";

    head.appendChild(prev);
    head.appendChild(label);
    head.appendChild(next);
    panel.appendChild(head);

    var week = doc.createElement("div");
    week.className = "tldp-week";
    var dowNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    for (var d = 0; d < 7; d++) {
      var dow = doc.createElement("span");
      dow.className = "tldp-dow";
      dow.textContent = dowNames[(d + weekStartsOn) % 7];
      week.appendChild(dow);
    }
    panel.appendChild(week);

    var grid = doc.createElement("div");
    grid.className = "tldp-grid";
    grid.setAttribute("role", "grid");
    grid.setAttribute("aria-label", "Calendar");
    panel.appendChild(grid);

    var MONTHS = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"];

    function outOfRange(day) {
      return (min && day < min) || (max && day > max);
    }

    /* Paint the visible month into the grid. dir is -1/0/+1 — the slide
       direction for the month-change transition (0 = initial paint). */
    var lead = 0;
    function paint(dir) {
      var y = view.getUTCFullYear(), m = view.getUTCMonth();
      label.textContent = MONTHS[m] + " " + y;
      grid.innerHTML = "";

      var first = new Date(Date.UTC(y, m, 1));
      lead = (first.getUTCDay() - weekStartsOn + 7) % 7;
      var start = new Date(first.getTime() - lead * DAY_MS);
      var today = new Date();
      var todayUtc = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));

      for (var r = 0; r < 6; r++) {
        var row = doc.createElement("div");
        row.className = "tldp-row";
        row.setAttribute("role", "row");
        for (var c = 0; c < 7; c++) {
          var day = new Date(start.getTime() + (r * 7 + c) * DAY_MS);
          var btn = doc.createElement("button");
          btn.type = "button";
          btn.className = "tldp-day";
          btn.setAttribute("role", "gridcell");
          btn.textContent = String(day.getUTCDate());
          if (day.getUTCMonth() !== m) btn.classList.add("is-out");
          if (sameDay(day, todayUtc)) btn.classList.add("is-today");
          if (sameDay(day, value)) {
            btn.classList.add("is-selected");
            btn.setAttribute("aria-selected", "true");
          } else {
            btn.setAttribute("aria-selected", "false");
          }
          if (outOfRange(day)) {
            btn.classList.add("is-disabled");
            btn.disabled = true;
            btn.setAttribute("aria-disabled", "true");
          }
          btn.addEventListener("click", function (ev) {
            choose(ev.currentTarget);
          });
          row.appendChild(btn);
        }
        grid.appendChild(row);
      }

      // Roving tabindex, as the header promises: one tab stop in the
      // grid (the selected day, else today, else the first in-month
      // cell) instead of ~42 native button stops.
      applyRovingTabindex();

      if (dir && !reduced) {
        grid.classList.add(dir > 0 ? "tldp-slide-next" : "tldp-slide-prev");
        setTimeout(function () {
          grid.classList.remove("tldp-slide-next", "tldp-slide-prev");
        }, 170);
      }
    }

    /** One tab stop across the whole day grid: the selected day wins,
        then today, then the first in-month cell. Called after every
        repaint so the stop always lands on a visible, enabled day. */
    function applyRovingTabindex() {
      var stopSet = false;
      var cells = grid.querySelectorAll(".tldp-day");
      for (var i = 0; i < cells.length; i++) {
        var cell = cells[i];
        var take = !stopSet && !cell.disabled && !cell.classList.contains("is-out") &&
          (cell.classList.contains("is-selected") || cell.classList.contains("is-today") ||
           i === cells.length - 1);
        cell.tabIndex = take ? 0 : -1;
        if (take) stopSet = true;
      }
    }

    function dayFrom(btn) {
      /* Re-derive the date from the button's position: the grid is repainted
         wholesale, so closures would go stale. */
      var rows = grid.childNodes;
      for (var r = 0; r < rows.length; r++) {
        var cells = rows[r].childNodes;
        for (var c = 0; c < cells.length; c++) {
          if (cells[c] === btn) {
            var first = new Date(Date.UTC(view.getUTCFullYear(), view.getUTCMonth(), 1));
            var lead = (first.getUTCDay() - weekStartsOn + 7) % 7;
            return new Date(first.getTime() - lead * DAY_MS + (r * 7 + c) * DAY_MS);
          }
        }
      }
      return null;
    }

    function choose(btn) {
      if (!btn || btn.disabled) return;
      var day = dayFrom(btn);
      if (!day) return;
      value = day;
      paint(0);
      if (typeof options.onSelect === "function") options.onSelect(new Date(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate()));
      if (trigger) hide();
    }

    function shiftMonth(n) {
      view.setUTCMonth(view.getUTCMonth() + n);
      paint(n);
    }

    prev.addEventListener("click", function () { shiftMonth(-1); });
    next.addEventListener("click", function () { shiftMonth(1); });

    /* Keyboard: arrows move focus across the grid, Enter/Space select,
       PageUp/PageDown change month. Roving tabindex — one tab stop. */
    grid.addEventListener("keydown", function (e) {
      var btn = doc.activeElement;
      if (!btn || !grid.contains(btn)) return;
      var pos = dayFrom(btn);
      var step = 0;
      if (e.key === "ArrowRight") step = 1;
      else if (e.key === "ArrowLeft") step = -1;
      else if (e.key === "ArrowDown") step = 7;
      else if (e.key === "ArrowUp") step = -7;
      else if (e.key === "PageDown") { e.preventDefault(); shiftMonth(1); return; }
      else if (e.key === "PageUp") { e.preventDefault(); shiftMonth(-1); return; }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(btn); return; }
      else return;
      e.preventDefault();
      var target = new Date(pos.getTime() + step * DAY_MS);
      if (target.getUTCMonth() !== view.getUTCMonth()) shiftMonth(step > 0 ? 1 : -1);
      /* the grid was just repainted: land on the same day by its layout index */
      var idx = lead + (target.getUTCDate() - 1);
      var row2 = grid.childNodes[Math.floor(idx / 7)];
      var cell = row2 && row2.childNodes[idx % 7];
      if (cell && !cell.disabled) { applyRovingTabindex(); cell.focus(); }
    });

    /* Popover mode: hidden until the trigger focuses, placed below it by the
       shared positioner, closed by Escape and outside presses. */
    var trap = null;
    function show() {
      if (open) return;
      open = true;
      el.hidden = false;
      if (global.TraceLoopInternals && global.TraceLoopInternals.positioner && trigger) {
        var pos = global.TraceLoopInternals.positioner.position(trigger, el,
          { placement: "bottom", offset: 6 });
        pos.update();
      }
    }
    function hide() {
      if (!open) return;
      open = false;
      el.hidden = true;
    }
    if (trigger) {
      el.hidden = true;
      var toggle = function () { open ? hide() : show(); };
      var esc = function (e) { if (e.key === "Escape") hide(); };
      trigger.addEventListener("click", toggle);
      trigger.addEventListener("keydown", esc);
      if (global.TraceLoopInternals && global.TraceLoopInternals.dismissable) {
        global.TraceLoopInternals.dismissable(el, function () { hide(); });
      }
    }

    paint(0);

    return {
      el: el,
      grid: grid,
      get: function () {
        return value ? new Date(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()) : null;
      },
      set: function (v) {
        value = parseDate(v);
        view = value ? new Date(value.getTime()) : new Date();
        view.setUTCDate(1);
        paint(0);
      },
      show: show,
      hide: hide,
      isOpen: function () { return open; },
      isRunning: function () { return false; },
      destroy: function () {
        if (trigger) {
          trigger.removeEventListener("click", toggle);
          trigger.removeEventListener("keydown", esc);
        }
        el.classList.remove("orbit-loader-datepicker", "tldp-no-anim");
        delete el.dataset.tldpBuilt;
        el.innerHTML = "";
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.DatePickerLoader) {
    global.DatePickerLoader.create = create;
    global.DatePickerLoader.wrap = create;
  } else {
    global.DatePickerLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
