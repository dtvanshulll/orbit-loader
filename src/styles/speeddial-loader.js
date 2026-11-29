/*!
 * SpeedDialLoader — the speed dial: a trigger button that fans its
 * actions out along a direction with staggered scale-in — each action
 * grows out of the trigger's edge a beat after the last, so the eye
 * reads them as emerging FROM the button — and reverses the stagger
 * on close (the last out is the first home). Sibling style module,
 * container-based. Needs only speeddial.css; does NOT require
 * orbit-loader.js.
 *
 * One-shot, triggered:
 *   sd.open();     // actions stagger out from the trigger
 *   sd.close();    // they stagger home, last out first
 *   sd.toggle();
 * The built-in trigger button toggles; Escape closes; an action
 * click fires onSelect(i, action) and closes.
 * start() runs the demo loop (open, rest, close, rest).
 *
 * Usage:
 *   var sd = SpeedDialLoader.create(box, {
 *     actions: ['Edit', 'Share', 'Delete'],
 *     direction: 'up',
 *     onSelect: function (i, label) { console.log(label); }
 *   });
 *
 * Accessibility: the trigger carries aria-expanded + aria-haspopup,
 * the actions are real buttons in a role="menu" list, and Escape
 * always works.
 */
(function (global) {
  "use strict";

  /**
   * Build a speed dial in `el` (an element or selector string — the
   * positioned container the trigger and actions live in).
   *
   * options:
   *   actions     (default 3 generic actions) strings or {label}
   *   trigger     (default '+')            the trigger button's label
   *   direction   (default 'up')           'up'|'down'|'left'|'right'
   *   color       (default null)           accent; omit for currentColor
   *   durationMs  (default 300)            one action's stagger step
   *   restMs      (default 1600)           the demo loop's pause per state
   *   gap         (default 10)             spacing between actions, px
   *   onSelect    (default null)           callback (index, action)
   *   autoStart   (default true)           run the demo loop immediately
   *
   * Reduced motion is checked once at creation: if set, open/close
   * snap and the demo loop never starts.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("SpeedDialLoader.create: container not found");
    var actions = options.actions && options.actions.length ? options.actions.slice(0)
      : ["Edit", "Share", "Delete"];
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 300);
    var restMs = options.restMs != null ? options.restMs : 1600;
    var gap = Math.max(0, options.gap != null ? options.gap : 10);
    var color = options.color != null ? options.color : null;
    var autoStart = options.autoStart !== false;
    var direction = options.direction === "down" || options.direction === "left" ||
      options.direction === "right" ? options.direction : "up";

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    var prevColor = el.style.color;
    if (color != null) el.style.color = color;
    el.classList.add("orbit-loader-speeddial");

    // The trigger: a real button, pinned to the container's chosen
    // corner by CSS (bottom-right for up/left dirs, etc.). Its
    // background is the accent resolved in JS — currentColor inside
    // the button would read the button's OWN (light) text color.
    var accent = color != null ? color :
      global.getComputedStyle(el).color;
    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "tsd-trigger";
    trigger.setAttribute("aria-haspopup", "menu");
    trigger.setAttribute("aria-expanded", "false");
    trigger.textContent = options.trigger != null ? options.trigger : "+";
    trigger.style.background = accent;
    trigger.style.setProperty("--tsd-accent", accent);
    el.appendChild(trigger);

    // The action list: a role="menu" column/row of real buttons,
    // positioned against the trigger's edge on the chosen axis.
    var list = document.createElement("div");
    list.className = "tsd-list";
    list.setAttribute("role", "menu");
    list.setAttribute("aria-hidden", "true");
    var rows = [];
    for (var i = 0; i < actions.length; i++) {
      (function (idx) {
        var row = document.createElement("button");
        row.type = "button";
        row.className = "tsd-action";
        row.setAttribute("role", "menuitem");
        var label = typeof actions[idx] === "string" ? actions[idx] :
          (actions[idx] && actions[idx].label) || "";
        row.textContent = label;
        row.addEventListener("click", function () { choose(idx); });
        list.appendChild(row);
        rows.push(row);
      })(i);
    }
    el.appendChild(list);

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var isOpen = false;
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

    function cancelAnims() {
      while (anims.length) {
        var a = anims.pop();
        if (a && a.cancel) a.cancel();
      }
    }

    /** Lay the actions out along the direction from the trigger's
        edge. Measured while the list is visible-but-invisible so the
        positions are real. */
    function place() {
      list.classList.add("tl-measure");
      var tRect = trigger.getBoundingClientRect();
      var hostRect = el.getBoundingClientRect();
      list.classList.remove("tl-measure");
      // Rect-based coordinates: offsetTop/offsetLeft mix border-box
      // bases and drift by a few px; rects keep the rows aligned to
      // the trigger's actual edges.
      var tx = tRect.left - hostRect.left;
      var ty = tRect.top - hostRect.top;
      var tw = tRect.width;
      var th = tRect.height;
      list.classList.remove("tsd-up", "tsd-down", "tsd-left", "tsd-right");
      list.classList.add("tsd-" + direction);
      for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        var step = gap + i * (th + gap);   // vertical spacing per index
        var stepH = gap + i * (tw + gap);  // horizontal spacing per index
        if (direction === "up") {
          row.style.top = "auto";
          row.style.bottom = (hostRect.height - ty + step) + "px";
          row.style.left = tx + "px";
          row.style.right = "auto";
        } else if (direction === "down") {
          row.style.bottom = "auto";
          row.style.top = (ty + th + step) + "px";
          row.style.left = tx + "px";
          row.style.right = "auto";
        } else if (direction === "left") {
          row.style.right = (hostRect.width - tx + stepH) + "px";
          row.style.left = "auto";
          row.style.top = ty + "px";
          row.style.bottom = "auto";
        } else {
          row.style.left = (tx + tw + stepH) + "px";
          row.style.right = "auto";
          row.style.top = ty + "px";
          row.style.bottom = "auto";
        }
      }
    }

    /** Open: actions scale out of the trigger's edge, staggered from
        the trigger outward (index 0 first). */
    function open() {
      if (isOpen) return;
      isOpen = true;
      place();
      trigger.setAttribute("aria-expanded", "true");
      list.setAttribute("aria-hidden", "false");
      list.classList.add("tl-open");
      if (reducedMotion) return;
      for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        row.style.opacity = 0;
        track(row.animate(
          [{ opacity: 0, transform: "scale(0.5)" },
           { opacity: 1, transform: "scale(1)" }],
          { duration: durationMs * 0.7, delay: i * durationMs * 0.45,
            easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "forwards" }));
      }
    }

    /** Close: the stagger REVERSES — the action farthest from the
        trigger is the first home, the nearest the last. Faster than
        the open; leaving should feel snappier than arriving. */
    function close() {
      if (!isOpen) return;
      isOpen = false;
      trigger.setAttribute("aria-expanded", "false");
      if (reducedMotion) {
        list.classList.remove("tl-open");
        list.setAttribute("aria-hidden", "true");
        return;
      }
      var n = rows.length;
      for (var i = 0; i < n; i++) {
        var row = rows[i];
        var delay = (n - 1 - i) * durationMs * 0.3;
        var a = row.animate(
          [{ opacity: 1, transform: "scale(1)" },
           { opacity: 0, transform: "scale(0.5)" }],
          { duration: durationMs * 0.5, delay: delay,
            easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
        track(a);
        a.onfinish = (function (r, last) {
          return function () {
            if (last) {
              list.classList.remove("tl-open");
              list.setAttribute("aria-hidden", "true");
            }
          };
        })(row, i === 0);
      }
    }

    /** Select an action: callback, then close. */
    function choose(idx) {
      if (idx < 0 || idx >= actions.length) return;
      if (typeof options.onSelect === "function") {
        options.onSelect(idx, actions[idx]);
      }
      close();
    }

    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
    }
    function toggle() { if (isOpen) close(); else open(); }
    trigger.addEventListener("click", function () { toggle(); });
    global.addEventListener("keydown", onKey);

    // Demo loop: open, choose the middle action, close — the full
    // interaction, matching the command palette's preview honesty.
    function demoStep() {
      phase = (phase + 1) % 3;
      if (phase === 1) open();
      else if (phase === 2) choose(Math.floor(actions.length / 2));
      else close();
    }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      timer = global.setInterval(demoStep, durationMs * 2 + restMs);
    }

    function stop() {
      running = false;
      if (timer != null) { global.clearInterval(timer); timer = null; }
      if (isOpen) close();
    }

    function destroy() {
      stop();
      cancelAnims();
      global.removeEventListener("keydown", onKey);
      if (list.parentNode) list.parentNode.removeChild(list);
      if (trigger.parentNode) trigger.parentNode.removeChild(trigger);
      el.classList.remove("orbit-loader-speeddial");
      if (color != null) el.style.color = prevColor;
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running || isOpen || anims.length > 0; }

    if (autoStart) start();

    return {
      el: el,
      trigger: trigger,
      list: list,
      actions: rows,
      open: open,
      close: close,
      toggle: toggle,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.SpeedDialLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
