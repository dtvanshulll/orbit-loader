# gen-flipmove.py — FLIP list animation: the gap batch 7 exposed.
import io

JS = r'''/*!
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
          var anim = node.animate(
            [{ transform: "translate(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px)" },
             { transform: "translate(0,0)" }],
            { duration: durationMs, delay: delay, easing: easing });
          running.push(anim);
        } else {
          var enter = node.animate(
            [{ opacity: 0, transform: "scale(0.97) translateY(4px)" },
             { opacity: 1, transform: "none" }],
            { duration: enterMs, delay: delay, easing: easing });
          running.push(enter);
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
    var lastSnapshot = null;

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
      isRunning: function () {
        for (var i = 0; i < running.length; i++) {
          if (running[i].playState === "running") return true;
        }
        return false;
      },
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
'''

CSS = '''/* FlipMoveLoader — the children are positioned by the browser; the loader only
   runs transforms, so nothing here changes layout. */

.orbit-loader-flipmove {
  position: relative;
}

.orbit-loader-flipmove > * {
  will-change: transform;
}

/* A child that is mid-flight should not be clickable at its old position. */
.orbit-loader-flipmove > [style*="transform"] {
  z-index: 1;
}

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-flipmove > * { will-change: auto; }
}
'''

io.open("src/styles/flipmove-loader.js", "w", encoding="utf-8", newline="\n").write(JS)
io.open("src/css/flipmove.css", "w", encoding="utf-8", newline="\n").write(CSS)
print("wrote flipmove")
