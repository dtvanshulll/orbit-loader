/*!
 * FlipMoveLoader — any list, animated on insert, remove and reorder. It is the
 * FLIP technique: record every child's box, let the DOM change, measure again,
 * then run each survivor from where it was to where it is. No layout wrapper, no
 * virtual list, no knowledge of what the list contains.
 *
 * Why this exists: SortableLoader animates *dragging* a row, and RevealLoader
 * animates a list *arriving*. Neither animates the list *changing* — which is
 * the transition a todo list, a filter result or a toast queue actually needs,
 * and the thing AutoAnimate made standard.
 *
 * Sibling style module, container-based. Needs only flipmove.css.
 *
 *   var f = FlipMoveLoader.create(el, { durationMs: 280 });
 *   f.takeSnapshot(); el.appendChild(item); f.play();
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   durationMs (default 280)   the move
   *   easing     (default springy cubic-bezier)
   *   enterMs    (default 200)   a new child's fade-in
   *   observe    (default true)  watch the child list automatically
   *   staggerMs  (default 0)     delay per child, in document order
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("FlipMoveLoader.create: container not found");

    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 280);
    var enterMs = Math.max(0, options.enterMs != null ? options.enterMs : 200);
    var staggerMs = Math.max(0, options.staggerMs != null ? options.staggerMs : 0);
    var easing = options.easing || "cubic-bezier(0.22, 1, 0.36, 1)";

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-flipmove");

    var snapshot = null;
    var running = [];
    var observer = null;
    var queued = 0;
    var flight = 0;   // animations in flight, counted — playState is not reliable
                      // once an animation has finished with fill: none

    function children() {
      var out = [];
      for (var i = 0; i < el.children.length; i++) {
        var node = el.children[i];
        if (node.nodeType === 1) out.push(node);
      }
      return out;
    }

    /** First: one box per child, keyed by the node itself. */
    function takeSnapshot() {
      snapshot = new Map();
      var list = children();
      for (var i = 0; i < list.length; i++) {
        var r = list[i].getBoundingClientRect();
        snapshot.set(list[i], { top: r.top, left: r.left, width: r.width, height: r.height });
      }
      return snapshot;
    }

    function cancelAll() {
      for (var i = running.length - 1; i >= 0; i--) {
        try { running[i].cancel(); } catch (err) { /* already finished */ }
      }
      running = [];
      flight = 0;
    }

    function track(anim) {
      running.push(anim);
      flight += 1;
      var settle = function () {
        flight = Math.max(0, flight - 1);
        // The move is "done" when the last tracked animation lands —
        // the completion signal route/pathwipe expose and this style
        // lacked entirely.
        if (flight === 0 && typeof options.onDone === "function") options.onDone();
      };
      anim.onfinish = settle;
      anim.oncancel = settle;
      return anim;
    }

    /** Last + Invert + Play. Only transform and opacity are animated, so the
        list never costs a layout per frame after the two measurements. */
    function play() {
      if (!snapshot) { takeSnapshot(); return; }
      if (reducedMotion) { snapshot = null; return; }
      cancelAll();

      var list = children();
      for (var i = 0; i < list.length; i++) {
        var node = list[i];
        var before = snapshot.get(node);
        var after = node.getBoundingClientRect();
        var delay = staggerMs * i;

        if (before) {
          var dx = before.left - after.left;
          var dy = before.top - after.top;
          if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
          track(node.animate(
            [{ transform: "translate(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px)" },
             { transform: "translate(0,0)" }],
            { duration: durationMs, delay: delay, easing: easing }));
        } else {
          track(node.animate(
            [{ opacity: 0, transform: "scale(0.97) translateY(4px)" },
             { opacity: 1, transform: "none" }],
            { duration: enterMs, delay: delay, easing: easing }));
        }
      }
      snapshot = null;
    }

    /** The one call most callers want: snapshot now, mutate, and let the
        loader play on the next frame. */
    function mutate(fn) {
      takeSnapshot();
      if (typeof fn === "function") fn();
      if (queued) global.cancelAnimationFrame(queued);
      queued = global.requestAnimationFrame(function () {
        queued = 0;
        play();
      });
    }

    // Declared before the observer callback below closes over it — the
    // callback only runs asynchronously so `var` hoisting made it work,
    // but the declaration order was one careless reorder away from
    // breaking.
    var lastSnapshot = null;

    if (options.observe !== false && typeof global.MutationObserver === "function") {
      var pending = false;
      observer = new global.MutationObserver(function () {
        if (pending) return;
        pending = true;
        // the mutation already happened, so the "before" state has to be the
        // last snapshot: take one when the observer starts and every play
        if (!snapshot) snapshot = lastSnapshot;
        global.requestAnimationFrame(function () {
          pending = false;
          play();
          lastSnapshot = takeSnapshotSilent();
        });
      });
      observer.observe(el, { childList: true });
    }

    // The observer cannot see the past, so a silent snapshot is kept current.
    function takeSnapshotSilent() {
      var keep = new Map();
      var list = children();
      for (var i = 0; i < list.length; i++) {
        var r = list[i].getBoundingClientRect();
        keep.set(list[i], { top: r.top, left: r.left, width: r.width, height: r.height });
      }
      return keep;
    }
    lastSnapshot = takeSnapshotSilent();

    return {
      el: el,
      takeSnapshot: takeSnapshot,
      play: play,
      mutate: mutate,
      observe: function (on) {
        if (!observer) return;
        if (on === false) observer.disconnect();
      },
      isRunning: function () { return flight > 0; },
      destroy: function () {
        if (observer) { observer.disconnect(); observer = null; }
        if (queued) global.cancelAnimationFrame(queued);
        queued = 0;
        cancelAll();
        snapshot = null;
        el.classList.remove("orbit-loader-flipmove");
      }
    };
  }

  if (global.FlipMoveLoader) {
    global.FlipMoveLoader.create = create;
    global.FlipMoveLoader.wrap = create;
  } else {
    global.FlipMoveLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
