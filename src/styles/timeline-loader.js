/*!
 * TimelineLoader — the vertical timeline, as motion: the spine draws
 * downward from node to node, each node pops as the spine reaches it,
 * and its content settles in right behind — the eye follows the line
 * instead of jumping to the end state. Sibling style module,
 * container-based. Needs only timeline.css; does NOT require
 * orbit-loader.js.
 *
 * The loader builds the item DOM (dot + text rows) and overlays one
 * absolutely-positioned SVG holding the spine segments, measured from
 * the real node positions — any container height works and resizes
 * stay pinned.
 *
 * One-shot, triggered:
 *   tl.reveal(3);    // animate until 3 items are shown
 *   tl.revealAll();  // the common case
 *   tl.reset();      // retract the spine back up, fade the content
 * start() runs the demo loop (reveal one more item per tick, reset
 * after the last).
 *
 * Usage:
 *   var tl = TimelineLoader.create(box, {
 *     items: ['Order placed', 'Shipped', 'Delivered'],
 *     color: '#788c5d'
 *   });
 *   tl.revealAll();
 *
 * Accessibility: the items are a real list (role=list/listitem); the
 * spine SVG is aria-hidden — the motion is decoration, the content is
 * readable text either way.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * Build a timeline in `el` (an element or selector string).
   *
   * options:
   *   items       (default 3 generic entries) one text row per node
   *   revealed    (default 1)               items visible at creation
   *   color       (default null)            accent; omit for currentColor
   *   dotSize     (default 12)              node diameter, px
   *   strokeWidth (default 2)               spine thickness, px
   *   durationMs  (default 420)             one spine segment's draw
   *   restMs      (default 1500)            the demo loop's pause per item
   *   autoStart   (default true)            run the demo loop immediately
   *
   * Reduced motion is checked once at creation: if set, reveal/reset
   * snap and the demo loop never starts.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("TimelineLoader.create: container not found");

    var items = options.items && options.items.length ?
      options.items.slice(0) : ["First event", "Second event", "Third event"];
    var count = items.length;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 420);
    var restMs = options.restMs != null ? options.restMs : 1500;
    var dotSize = Math.max(6, options.dotSize != null ? options.dotSize : 12);
    var strokeWidth = options.strokeWidth != null ? options.strokeWidth : 2;
    var autoStart = options.autoStart !== false;

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-timeline");

    // The item DOM: one list; each row is a dot column + text. The
    // dot column keeps a fixed width so the spine aligns vertically.
    var listEl = document.createElement("div");
    listEl.setAttribute("role", "list");
    listEl.className = "tlt-list";
    var nodes = [];   // { row, dot, text }
    for (var i = 0; i < count; i++) {
      var row = document.createElement("div");
      row.setAttribute("role", "listitem");
      row.className = "tlt-item";
      var dotWrap = document.createElement("div");
      dotWrap.className = "tlt-dotwrap";
      var dot = document.createElement("div");
      dot.className = "tlt-dot";
      dot.style.width = dotSize + "px";
      dot.style.height = dotSize + "px";
      dotWrap.appendChild(dot);
      var text = document.createElement("div");
      text.className = "tlt-text";
      text.textContent = items[i];
      row.appendChild(dotWrap);
      row.appendChild(text);
      listEl.appendChild(row);
      nodes.push({ row: row, dot: dot, text: text });
    }
    el.appendChild(listEl);

    // The spine SVG: one pair of paths per gap between adjacent dots
    // (a faint track + the fill that draws over it), measured from
    // the real dot positions.
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "tlt-spine");
    svg.setAttribute("aria-hidden", "true");
    var segments = [];   // { track, path, len }
    var guideOpacity = options.guideOpacity != null ? options.guideOpacity : 0.2;
    for (var s = 0; s < count - 1; s++) {
      var t = document.createElementNS(SVG_NS, "path");
      t.setAttribute("class", "tlt-track");
      t.style.strokeWidth = strokeWidth;
      t.style.opacity = guideOpacity;
      svg.appendChild(t);
      var p = document.createElementNS(SVG_NS, "path");
      p.setAttribute("class", "tlt-segment");
      p.style.strokeWidth = strokeWidth;
      svg.appendChild(p);
      segments.push({ track: t, path: p, len: 1 });
    }
    el.appendChild(svg);

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    // The text rows reveal through CSS transitions; under reduced
    // motion those must snap too, so mark the list once here.
    if (reducedMotion) listEl.classList.add("tlt-no-anim");

    var revealed = 0;   // items currently shown (0 = nothing yet)
    var anims = [];
    var timer = null;
    var running = false;
    // Silent paint: used for the initial `revealed` count, which must be
    // there before any animation runs. A component card that starts
    // silent (interaction-first) would otherwise show a bare spine with
    // invisible labels until the user clicked something.
    var silent = false;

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

    /** Re-measure every spine segment from the real dot centers.
        Runs down the dot column's middle, stopping short of each dot
        so the line never passes under one. Positions come from
        getBoundingClientRect relative to the container — not the
        offsetParent chain, which quietly changes meaning when
        ancestors gain or lose positioning. */
    function measure() {
      svg.setAttribute("viewBox", "0 0 " + el.offsetWidth + " " + el.offsetHeight);
      svg.setAttribute("width", el.offsetWidth);
      svg.setAttribute("height", el.offsetHeight);
      var er = el.getBoundingClientRect();
      for (var i = 0; i < segments.length; i++) {
        var a = nodes[i].dot;
        var b = nodes[i + 1].dot;
        var ar = a.getBoundingClientRect();
        var br = b.getBoundingClientRect();
        var gap = Math.max(3, dotSize * 0.4);
        var y0 = ar.top - er.top + ar.height + gap;
        var y1 = br.top - er.top - gap;
        var x = ar.left - er.left + ar.width / 2;
        segments[i].len = Math.max(1, y1 - y0);
        var d = "M" + x + "," + y0 + " L" + x + "," + y1;
        segments[i].track.setAttribute("d", d);
        segments[i].path.setAttribute("d", d);
      }
    }

    /** Animate (or snap) one spine segment to its target state.
        Skips segments already settled — a stale mid-flight state must
        never make an undrawn segment pop into view to "retract". */
    function animateSegment(i, drawn, delay, snap) {
      var seg = segments[i];
      var settled = drawn ? 0 : seg.len;
      var computed = parseFloat(global.getComputedStyle(seg.path).strokeDashoffset) || 0;
      seg.path.style.strokeDasharray = seg.len + " " + seg.len;
      if (snap || Math.abs(computed - settled) < 0.5) {
        seg.path.style.strokeDashoffset = settled;
        return false;
      }
      if (reducedMotion) {
        seg.path.style.strokeDashoffset = settled;
        return true;
      }
      var from = drawn ? seg.len : 0;
      seg.path.style.strokeDashoffset = from;
      var anim = seg.path.animate(
        [{ strokeDashoffset: from }, { strokeDashoffset: settled }],
        { duration: durationMs, delay: delay,
          easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      anim.onfinish = function () {
        seg.path.style.strokeDashoffset = settled;
      };
      track(anim);
      return true;
    }

    /** Pop a node that just became revealed; fade its text in. */
    function arrive(i, delay) {
      var n = nodes[i];
      n.row.classList.add("is-revealed");
      if (reducedMotion) return;
      if (silent) return;   // the initial paint is already in place
      track(n.dot.animate(
        [{ transform: "scale(0.3)", opacity: 0.4 },
         { transform: "scale(1)", opacity: 1 }],
        { duration: durationMs * 0.5, delay: delay,
          easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }));
      track(n.text.animate(
        [{ opacity: 0, transform: "translateY(5px)" },
         { opacity: 1, transform: "translateY(0)" }],
        { duration: durationMs * 0.6, delay: delay + durationMs * 0.2,
          easing: "cubic-bezier(0.2, 0, 0.2, 1)", fill: "forwards" }));
    }

    /**
     * Animate until `target` items are shown (clamped to [0, count]).
     * Every segment and node is reconciled against its target state —
     * drawn before the target, retracted at or after it — so any prior
     * state (including one left stale by a mid-flight call) settles
     * correctly. Revealing staggers down the list; resetting retracts
     * from the bottom back up.
     */
    function reveal(target) {
      target = Math.max(0, Math.min(count, Math.round(target)));
      var prev = revealed;
      if (target === prev) return;
      cancelAnims();
      measure();
      var forward = target > prev;
      var lo = Math.min(prev, target);
      var hi = Math.max(prev, target);
      var i, delay, changed;

      for (i = 0; i < segments.length; i++) {
        // segment i connects nodes i and i+1: drawn once node i+1 is
        // revealed, i.e. when the reveal count passes i+1
        delay = forward ? Math.max(0, i - lo) * durationMs
                        : Math.max(0, hi - 1 - i) * durationMs;
        if (silent) animateSegment(i, i + 1 < target, 0, true);
        else animateSegment(i, i + 1 < target, delay);
      }
      for (i = 0; i < count; i++) {
        var shown = i < target;
        if (shown && !nodes[i].row.classList.contains("is-revealed")) {
          delay = forward ? Math.max(0, i - lo) * durationMs
                          : Math.max(0, hi - 1 - i) * durationMs;
          arrive(i, delay);
        } else if (!shown) {
          nodes[i].row.classList.remove("is-revealed");
        }
      }
      revealed = target;
    }

    /** Reveal everything — the common case. */
    function revealAll() { reveal(count); }

    /** Retract the spine back up and fade the content out. */
    function reset() { reveal(0); }

    // Demo loop: one more item per tick; after the last, reset.
    function demoStep() {
      if (revealed >= count) reset();
      else reveal(revealed + 1);
    }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      if (revealed < 1) reveal(1);
      timer = global.setInterval(demoStep, durationMs + restMs);
    }

    function stop() {
      running = false;
      if (timer != null) { global.clearInterval(timer); timer = null; }
    }

    function onResize() {
      measure();
      for (var i = 0; i < segments.length; i++) {
        var drawn = i + 1 < revealed;
        segments[i].path.style.strokeDasharray = segments[i].len + " " + segments[i].len;
        segments[i].path.style.strokeDashoffset = drawn ? 0 : segments[i].len;
      }
    }
    global.addEventListener("resize", onResize);

    function destroy() {
      stop();
      cancelAnims();
      global.removeEventListener("resize", onResize);
      if (listEl.parentNode) listEl.parentNode.removeChild(listEl);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      el.classList.remove("orbit-loader-timeline");
      if (options.color != null) el.style.color = prevColor;
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running || anims.length > 0; }

    // The documented `revealed` option (default 1) is the component's
    // resting state: a tracker shows its first step before anything is
    // clicked, and a finished flow can pass items.length. Painted
    // silently, because this is a state, not a demo step — without it an
    // interaction-first card showed a bare spine and invisible labels.
    var initialReveal = Math.max(0, Math.min(count,
      options.revealed != null ? Math.round(Number(options.revealed)) || 0 : 1));
    if (initialReveal > 0) {
      silent = true;
      reveal(initialReveal);
      silent = false;
    }

    if (autoStart) start();

    return {
      el: el,
      svg: svg,
      list: listEl,
      nodes: nodes,
      reveal: reveal,
      revealAll: revealAll,
      reset: reset,
      get revealed() { return revealed; },
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.TimelineLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
