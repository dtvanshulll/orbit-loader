/*!
 * CursorTrailLoader — a short trail of tiles that follows the pointer and fades
 * from head to tail. It is decoration by nature, so it is written as such: it
 * only runs while the pointer is inside, it caps the number of nodes, and it
 * never touches layout.
 * Sibling style module, container-based. Needs only cursortrail.css.
 *
 *   var t = CursorTrailLoader.create(el, { count: 8, spread: 26 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   count      (default 8)    tiles in the trail
   *   spread     (default 26)   px gap between tiles
   *   size       (default 10)   px, head tile
   *   color      (default null)
   *   followMs   (default 260)  how lazily the tail catches up
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CursorTrailLoader.create: container not found");

    var doc = global.document;
    var count = Math.max(1, Math.min(20, options.count != null ? options.count : 8));
    var spread = Math.max(2, options.spread != null ? options.spread : 26);
    var size = Math.max(2, options.size != null ? options.size : 10);
    var followMs = Math.max(0, options.followMs != null ? options.followMs : 260);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-cursortrail");
    if (options.color) el.style.setProperty("--tct-color", String(options.color));

    var nodes = [];
    for (var i = 0; i < count; i++) {
      var n = doc.createElement("span");
      n.className = "tct-node";
      var scale = 1 - i * (0.6 / count);
      n.style.width = size * scale + "px";
      n.style.height = size * scale + "px";
      n.style.opacity = String(0.55 - (i / count) * 0.5);
      n.style.transitionDuration = Math.round(followMs + i * 18) + "ms";
      el.appendChild(n);
      nodes.push(n);
    }

    var frame = 0;
    var pending = null;
    var running = false;

    /** Why: one rAF per frame of movement, and each node is placed with
        transform — the trail never triggers a layout read. */
    function paint() {
      frame = 0;
      if (!pending) return;
      // Coalesced events (OPTIMISATIONS.md #3): a burst of pointermoves
      // arrives between frames; the last coalesced event is the pointer's
      // true position now, not where the burst started.
      if (pending.getCoalescedEvents) {
        var co = pending.getCoalescedEvents();
        if (co && co.length) pending = co[co.length - 1];
      }
      var rect = el.getBoundingClientRect();
      var x = pending.clientX - rect.left;
      var y = pending.clientY - rect.top;
      for (var i = 0; i < nodes.length; i++) {
        // The "lazy catch-up" is purely the CSS transition on each node
        // (followMs); the JS placement is a fixed geometric offset.
        var lag = i * spread;
        nodes[i].style.transform = "translate(" + (x - (i * spread * 0.4)).toFixed(1) + "px," +
          (y - lag * 0.1).toFixed(1) + "px)";
      }
      pending = null;
    }

    function move(ev) {
      pending = ev;
      if (!frame) frame = global.requestAnimationFrame(paint);
    }

    function enter() {
      running = true;
      el.classList.add("is-trailing");
    }

    function leave() {
      running = false;
      el.classList.remove("is-trailing");
    }

    if (!reducedMotion) {
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      // Alt-tab mid-trail would freeze the decoration mid-surface.
      global.addEventListener("blur", onBlur);
    }
    function onBlur() { if (running) leave(); }

    return {
      el: el,
      nodes: nodes,
      start: enter,
      stop: leave,
      isRunning: function () { return running && (frame > 0); },
      destroy: function () {
        if (frame) global.cancelAnimationFrame(frame);
        frame = 0;
        global.removeEventListener("blur", onBlur);
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-cursortrail", "is-trailing");
        el.style.removeProperty("--tct-color");
      }
    };
  }

  if (global.CursorTrailLoader) {
    global.CursorTrailLoader.create = create;
    global.CursorTrailLoader.wrap = create;
  } else {
    global.CursorTrailLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
