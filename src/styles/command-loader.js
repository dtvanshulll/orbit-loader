/*!
 * CommandLoader — the command palette (⌘K), as motion: the overlay
 * fades, the panel rises while its border traces itself, the rows
 * stagger in, typing filters live, the arrow keys walk a highlight
 * whose accent bar snaps in from the row's left edge, Enter selects
 * and closes, Escape dismisses. Sibling style module, container-based.
 * Needs only command.css; does NOT require orbit-loader.js.
 *
 * One-shot, triggered:
 *   cmd.open();      // backdrop + rise + border trace + rows stagger
 *   cmd.query('ne'); // filter (also driven by typing in the input)
 *   cmd.close();
 *   cmd.toggle();
 * The built-in trigger button toggles; `triggerKey: true` also wires
 * ⌘K / Ctrl+K on the document. start() runs the demo loop (open,
 * walk the highlight, select, close).
 *
 * Usage:
 *   var cmd = CommandLoader.create(box, {
 *     items: ['Add file', 'New note', 'Search docs'],
 *     onSelect: function (i, item) { console.log(item); }
 *   });
 *
 * Accessibility: the panel is a role="dialog" with aria-modal, the
 * input drives a real listbox (role=option rows, aria-selected,
 * aria-activedescendant), focus moves into the input on open and
 * returns to the trigger on close, and Escape always works.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * Build a command palette rooted at `el` (an element or selector).
   *
   * options:
   *   items        (default 4 generic rows) strings or {label, hint}
   *   placeholder  (default 'Type a command…')  input placeholder
   *   trigger      (default 'Search…')          the built-in button's label
   *   triggerKey   (default false)  also wire ⌘K / Ctrl+K on the document
   *   color        (default null)   accent; omit for currentColor
   *   durationMs   (default 360)    one open or close
   *   restMs       (default 1600)   the demo loop's pause per state
   *   backdropPosition (default 'fixed') 'fixed' for real pages;
   *                                     'absolute' for preview stages
   *   onSelect     (default null)   callback (index, item) on Enter/click
   *   autoStart    (default true)   run the demo loop immediately
   *
   * Reduced motion is checked once at creation: if set, open/close
   * snap and the demo loop never starts.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("CommandLoader.create: container not found");
    var items = options.items && options.items.length ? options.items.slice(0)
      : ["Add file", "New note", "Search docs", "Toggle theme"];
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 360);
    var restMs = options.restMs != null ? options.restMs : 1600;
    var color = options.color != null ? options.color : null;
    var backdropPosition = options.backdropPosition === "absolute" ? "absolute" : "fixed";
    var autoStart = options.autoStart !== false;

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    if (options.color != null) el.style.color = options.color;

    // The trigger: built here, so the component is self-contained.
    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "orbit-loader-command-trigger";
    trigger.textContent = options.trigger != null ? options.trigger : "Search…";
    var kbd = document.createElement("span");
    kbd.className = "orbit-loader-command-kbd";
    kbd.textContent = "⌘K";
    trigger.appendChild(kbd);
    el.appendChild(trigger);
    trigger.addEventListener("click", function () { toggle(); });

    // The overlay: a backdrop sibling plus a centered dialog panel,
    // both inside the container so previews stay contained.
    var backdrop = document.createElement("div");
    backdrop.className = "orbit-loader-command-backdrop";
    backdrop.style.position = backdropPosition;
    var panel = document.createElement("div");
    panel.className = "orbit-loader-command-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", "Command palette");
    var input = document.createElement("input");
    input.className = "orbit-loader-command-input";
    input.type = "text";
    input.placeholder = options.placeholder != null ? options.placeholder : "Type a command…";
    input.setAttribute("aria-autocomplete", "list");
    var listId = "tl-command-list-" + Math.floor(Math.random() * 1e9);
    input.setAttribute("aria-controls", listId);
    var list = document.createElement("div");
    list.className = "orbit-loader-command-list";
    list.id = listId;
    list.setAttribute("role", "listbox");
    panel.appendChild(input);
    panel.appendChild(list);
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "orbit-loader-command-trace");
    svg.setAttribute("aria-hidden", "true");
    var frame = document.createElementNS(SVG_NS, "path");
    frame.setAttribute("class", "orbit-loader-command-frame");
    frame.style.strokeWidth = 2;
    svg.appendChild(frame);
    panel.appendChild(svg);
    el.appendChild(backdrop);
    el.appendChild(panel);
    // Clicking the dimmed area dismisses — modal's backdrop does this and
    // every real palette does too; command was the one silent backdrop.
    backdrop.addEventListener("pointerdown", function (ev) {
      if (isOpen) { ev.preventDefault(); close(); }
    });
    // aria-modal is asserted, so enforce it: Tab must not walk out of the
    // palette into the page behind it (modal and drawer both trap).
    var trap = null;

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var isOpen = false;
    var query = "";
    var highlight = 0;      // index into the FILTERED rows
    var anims = [];
    var timer = null;
    var running = false;
    var phase = 0;

    function track(anim) {
      if (!anim) return null;
      anims.push(anim);
      anim.addEventListener("finish", function () {
        var i = anims.indexOf(anim);
        if (i >= 0) anims.splice(i, 1);
      });
      return anim;
    }

    function labelOf(item) {
      return typeof item === "string" ? item : (item && item.label) || "";
    }
    function hintOf(item) {
      return typeof item === "string" ? "" : (item && item.hint) || "";
    }

    /** The filtered row source: live substring match on the label. */
    function filtered() {
      if (!query) return items;
      var q = query.toLowerCase();
      var out = [];
      for (var i = 0; i < items.length; i++) {
        if (labelOf(items[i]).toLowerCase().indexOf(q) >= 0) out.push(items[i]);
      }
      return out;
    }

    /** Rebuild the row DOM for the current query. `stagger` is true
        on open (rows cascade in) and false per keystroke (filtering
        must feel instant, not animated). */
    function renderRows(stagger) {
      var rows = filtered();
      list.innerHTML = "";
      if (!rows.length) {
        var empty = document.createElement("div");
        empty.className = "orbit-loader-command-row is-empty";
        empty.textContent = "No results";
        list.appendChild(empty);
        highlight = -1;
        input.removeAttribute("aria-activedescendant");
        return;
      }
      if (highlight >= rows.length) highlight = rows.length - 1;
      if (highlight < 0) highlight = 0;
      for (var i = 0; i < rows.length; i++) {
        (function (idx) {
          var row = document.createElement("div");
          row.className = "orbit-loader-command-row";
          row.id = listId + "-row-" + idx;
          row.setAttribute("role", "option");
          var bar = document.createElement("span");
          bar.className = "orbit-loader-command-bar";
          var lab = document.createElement("span");
          lab.className = "orbit-loader-command-label";
          lab.textContent = labelOf(rows[idx]);
          row.appendChild(bar);
          row.appendChild(lab);
          var hint = hintOf(rows[idx]);
          if (hint) {
            var h = document.createElement("span");
            h.className = "orbit-loader-command-hint";
            h.textContent = hint;
            row.appendChild(h);
          }
          if (idx === highlight) {
            row.classList.add("is-active");
            row.setAttribute("aria-selected", "true");
            input.setAttribute("aria-activedescendant", row.id);
          }
          row.addEventListener("click", function () { choose(idx); });
          list.appendChild(row);
          if (stagger && !reducedMotion) {
            row.style.opacity = 0;
            track(row.animate(
              [{ opacity: 0, transform: "translateY(-4px)" },
               { opacity: 1, transform: "translateY(0)" }],
              { duration: durationMs * 0.5, delay: 80 + idx * 45,
                easing: "cubic-bezier(0.2, 0, 0.2, 1)", fill: "forwards" }));
          }
        })(i);
      }
    }

    /** Move the highlight to `idx` and draw the accent bar in. */
    function setHighlight(idx) {
      var rows = filtered();
      if (!rows.length) return;
      idx = (idx + rows.length) % rows.length;   // wrap at both ends
      var current = list.querySelector(".orbit-loader-command-row.is-active");
      if (current) {
        current.classList.remove("is-active");
        current.removeAttribute("aria-selected");
      }
      highlight = idx;
      var row = list.querySelectorAll(".orbit-loader-command-row")[idx];
      if (!row) return;
      row.classList.add("is-active");
      row.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", row.id);
      row.scrollIntoView({ block: "nearest" });
    }

    /** Measure the panel's rounded-rect border for the trace. */
    function measureFrame() {
      var w = panel.clientWidth, h = panel.clientHeight;
      var inset = 1.5, r = 10;
      var iw = Math.max(1, w - inset * 2), ih = Math.max(1, h - inset * 2);
      r = Math.min(r, iw / 2, ih / 2);
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      var x = inset, y = inset;
      frame.setAttribute("d",
        "M" + (x + r) + "," + y +
        " L" + (x + iw - r) + "," + y +
        " A" + r + "," + r + " 0 0 1 " + (x + iw) + "," + (y + r) +
        " L" + (x + iw) + "," + (y + ih - r) +
        " A" + r + "," + r + " 0 0 1 " + (x + iw - r) + "," + (y + ih) +
        " L" + (x + r) + "," + (y + ih) +
        " A" + r + "," + r + " 0 0 1 " + x + "," + (y + ih - r) +
        " L" + x + "," + (y + r) +
        " A" + r + "," + r + " 0 0 1 " + (x + r) + "," + y);
      return frame.getTotalLength ? frame.getTotalLength() : 1;
    }

    function open() {
      if (isOpen) return;
      isOpen = true;
      if (global.TraceLoopInternals && global.TraceLoopInternals.trapFocus && !trap) {
        trap = global.TraceLoopInternals.trapFocus(panel);
      }
      backdrop.classList.add("tl-open");
      panel.classList.add("tl-open");
      query = "";
      input.value = "";
      highlight = 0;
      renderRows(true);
      trigger.classList.add("tl-open");
      try { input.focus(); } catch (e) { /* previews may be inert */ }
      if (reducedMotion) return;
      var total = measureFrame();
      frame.style.opacity = 1;
      track(frame.animate(
        [{ strokeDasharray: "0 " + total }, { strokeDasharray: total + " 0" }],
        { duration: durationMs + 160, easing: "cubic-bezier(0.2, 0, 0.2, 1)",
          fill: "forwards" }));
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      if (trap) { trap.destroy(); trap = null; }
      backdrop.classList.remove("tl-open");
      panel.classList.remove("tl-open");
      trigger.classList.remove("tl-open");
      frame.style.opacity = 0;
      // Focus returns to the palette's own trigger — the standard
      // dialog pattern (Radix/shadcn do the same); the pre-open focus
      // may be anywhere, often body.
      try { trigger.focus(); } catch (e) { /* gone; ignore */ }
    }

    function toggle() { if (isOpen) close(); else open(); }

    /** Programmatic filter — the same path typing takes. */
    function queryRows(q) {
      query = String(q == null ? "" : q);
      input.value = query;
      highlight = 0;
      renderRows(false);
    }

    /** Select the highlighted row: callback, then close. */
    function choose(idx) {
      var rows = filtered();
      if (idx == null) idx = highlight;
      if (idx < 0 || idx >= rows.length) return;
      if (typeof options.onSelect === "function") {
        options.onSelect(idx, rows[idx]);
      }
      close();
    }

    // Keyboard: the input owns arrows/enter/escape while open; the
    // document owns ⌘K when triggerKey is set.
    function onInputKey(e) {
      if (!isOpen) return;
      if (e.key === "ArrowDown") { e.preventDefault(); setHighlight(highlight + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setHighlight(highlight - 1); }
      else if (e.key === "Enter") { e.preventDefault(); choose(); }
      else if (e.key === "Escape") { e.preventDefault(); close(); }
    }
    function onDocKey(e) {
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        toggle();
      }
    }
    input.addEventListener("keydown", onInputKey);
    input.addEventListener("input", function () {
      query = input.value;
      highlight = 0;
      renderRows(false);
    });
    if (options.triggerKey) global.addEventListener("keydown", onDocKey);

    // Demo loop: open, walk down, filter live, walk the filtered
    // rows, select, close — the full interaction in one pass.
    function demoStep() {
      phase = (phase + 1) % 6;
      if (phase === 1) open();
      else if (phase === 2) setHighlight(highlight + 1);
      else if (phase === 3) queryRows("e");
      else if (phase === 4) setHighlight(highlight + 1);
      else if (phase === 5) choose();
      else close();
    }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      timer = global.setInterval(demoStep, durationMs + restMs / 2);
    }

    function stop() {
      running = false;
      if (timer != null) { global.clearInterval(timer); timer = null; }
    }

    function destroy() {
      stop();
      if (trap) { trap.destroy(); trap = null; }
      while (anims.length) {
        var a = anims.pop();
        if (a && a.cancel) a.cancel();
      }
      input.removeEventListener("keydown", onInputKey);
      if (options.triggerKey) global.removeEventListener("keydown", onDocKey);
      if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      if (panel.parentNode) panel.parentNode.removeChild(panel);
      if (trigger.parentNode) trigger.parentNode.removeChild(trigger);
      if (options.color != null) el.style.color = "";
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running || isOpen; }

    if (autoStart) start();

    return {
      el: el,
      panel: panel,
      backdrop: backdrop,
      trigger: trigger,
      input: input,
      list: list,
      open: open,
      close: close,
      toggle: toggle,
      query: queryRows,
      choose: choose,
      highlight: function () { return highlight; },
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.CommandLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
