/*!
 * StepperLoader — progress through a step flow, drawn as motion:
 * the connector crawls from the step you left to the step you reach,
 * completed steps fill and a check draws itself inside, the newly
 * active step's ring pops once. Sibling style module, container-based.
 * Needs only stepper.css; does NOT require orbit-loader.js.
 *
 * The loader builds the step DOM itself (numbered circles + labels)
 * and overlays one absolutely-positioned SVG holding the connector
 * segments, measured from real node positions — any container width
 * works and connectors stay pinned through resizes, trimmed to the
 * circles' edges so lines abut rings, not cross them.
 *
 * One-shot, triggered: setStep(n) / next() / previous(); start() runs
 * the demo loop.
 *
 * Accessibility: the step list is a real list, the active step
 * carries aria-current="step", the connector SVG is aria-hidden.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /* Lucide `check` geometry, drawn inside each completed circle. */
  var CHECK_D = "M5 12.5 L10 17.5 L19 7";

  /* Gap between a connector's end and the circle's ring, px — sized
     so the line never touches the ring even with its round caps and
     antialiasing. Segments are trimmed at the circle EDGES, so no
     line ever crosses a ring's interior, whatever its fill is. */
  var EDGE_GAP = 4;

  /**
   * Build a stepper in `el` (an element or selector string).
   *
   * options:
   *   items       (default 3 generic steps) labels, one per step
   *   step        (default 0)               initial step index, 0-based
   *   color       (default null)            accent; omit for currentColor
   *   size        (default 28)              step circle diameter, px
   *   strokeWidth (default 2)               connector + ring thickness
   *   durationMs  (default 480)             one connector segment's draw
   *   restMs      (default 1600)            the demo loop's pause per step
   *   autoStart   (default true)            run the demo loop immediately
   *
   * Error state: setError(idx) marks a step failed — red ring and
   * number (--tls-error overrides) plus one shake; persists until
   * clearError() clears one or all steps. Reduced motion is checked
   * once at creation: if set, setStep snaps and the loop never starts.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("StepperLoader.create: container not found");

    var items = options.items && options.items.length ?
      options.items.slice(0) : ["Step 1", "Step 2", "Step 3"];
    var count = items.length;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 480);
    var restMs = options.restMs != null ? options.restMs : 1600;
    var size = Math.max(12, options.size != null ? options.size : 28);
    var strokeWidth = options.strokeWidth != null ? options.strokeWidth : 2;
    var autoStart = options.autoStart !== false;

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-stepper");

    // The step DOM: one list, one item per step — the circle holds
    // the number (fades out when done) and the check (draws when done).
    var listEl = document.createElement("div");
    listEl.setAttribute("role", "list");
    listEl.className = "tls-list";
    var nodes = [];   // { item, circle, num, check, checkPath }
    for (var i = 0; i < count; i++) {
      var item = document.createElement("div");
      item.setAttribute("role", "listitem");
      item.className = "tls-step";
      var circle = document.createElement("div");
      circle.className = "tls-circle";
      circle.style.width = size + "px";
      circle.style.height = size + "px";
      var num = document.createElement("span");
      num.className = "tls-num";
      num.textContent = String(i + 1);
      var check = document.createElementNS(SVG_NS, "svg");
      check.setAttribute("class", "tls-check");
      check.setAttribute("viewBox", "0 0 24 24");
      check.setAttribute("aria-hidden", "true");
      var checkPath = document.createElementNS(SVG_NS, "path");
      checkPath.setAttribute("d", CHECK_D);
      check.appendChild(checkPath);
      circle.appendChild(num);
      circle.appendChild(check);
      var label = document.createElement("span");
      label.className = "tls-label";
      label.textContent = items[i];
      item.appendChild(circle);
      item.appendChild(label);
      listEl.appendChild(item);
      nodes.push({ item: item, circle: circle, num: num,
        check: check, checkPath: checkPath, checkDrawn: false });
    }
    el.appendChild(listEl);

    // The connector SVG sits behind the circles: one track+fill pair
    // per gap, measured from real positions.
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "tls-connectors");
    svg.setAttribute("aria-hidden", "true");
    var segments = [];   // { track, path, len }
    var guideOpacity = options.guideOpacity != null ? options.guideOpacity : 0.25;
    for (var s = 0; s < count - 1; s++) {
      var t = document.createElementNS(SVG_NS, "path");
      t.setAttribute("class", "tls-track");
      t.style.strokeWidth = strokeWidth;
      t.style.opacity = guideOpacity;
      svg.appendChild(t);
      var p = document.createElementNS(SVG_NS, "path");
      p.setAttribute("class", "tls-segment");
      p.style.strokeWidth = strokeWidth;
      svg.appendChild(p);
      segments.push({ track: t, path: p, len: 1 });
    }
    el.appendChild(svg);

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var current = -1;   // -1 = nothing applied yet
    var anims = [];     // every in-flight WAAPI animation we created
    var timer = null;
    var running = false;

    function track(anim) {
      if (!anim) return null;
      anims.push(anim);
      // Finished animations must leave the array — isRunning() reads it.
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

    /** Re-measure every connector from the real circle positions
        (getBoundingClientRect, not the offsetParent chain). Segments
        run edge to edge — trimming at the centers would draw lines
        under the rings, visible through transparent circle fills. */
    function measure() {
      svg.setAttribute("viewBox", "0 0 " + el.offsetWidth + " " + el.offsetHeight);
      svg.setAttribute("width", el.offsetWidth);
      svg.setAttribute("height", el.offsetHeight);
      var er = el.getBoundingClientRect();
      for (var i = 0; i < segments.length; i++) {
        var a = nodes[i].circle;
        var b = nodes[i + 1].circle;
        var ar = a.getBoundingClientRect();
        var br = b.getBoundingClientRect();
        var x0 = ar.right - er.left + EDGE_GAP;
        var x1 = br.left - er.left - EDGE_GAP;
        var y = ar.top - er.top + ar.height / 2;
        segments[i].len = Math.max(1, x1 - x0);
        var d = "M" + x0 + "," + y + " L" + x1 + "," + y;
        segments[i].track.setAttribute("d", d);
        segments[i].path.setAttribute("d", d);
      }
    }

    /** Paint one circle's state class (checks draw via dash math in setStep). */
    function paint(idx, state) {
      var n = nodes[idx];
      n.item.classList.toggle("is-done", state === "done");
      n.item.classList.toggle("is-active", state === "active");
      if (state !== "done") {
        // Clear the check's dash math so a later re-done redraws it.
        n.checkPath.style.strokeDasharray = "";
        n.checkPath.style.strokeDashoffset = "";
      }
      if (state === "active") {
        n.item.setAttribute("aria-current", "step");
      } else {
        n.item.removeAttribute("aria-current");
      }
    }

    function stateOf(idx, target) {
      if (idx < target) return "done";
      if (idx === target) return "active";
      return "idle";
    }

    /** Draw or retract one connector segment, skipping the animation
        when it is ALREADY in the target state or `snap` is set. */
    function animateSegment(i, forward, delay, snap) {
      var seg = segments[i];
      var settled = forward ? 0 : seg.len;
      var computed = parseFloat(global.getComputedStyle(seg.path).strokeDashoffset) || 0;
      seg.path.style.strokeDasharray = seg.len + " " + seg.len;
      if (snap || Math.abs(computed - settled) < 0.5) {
        seg.path.style.strokeDashoffset = settled;
        return true;
      }
      if (reducedMotion) {
        seg.path.style.strokeDashoffset = settled;
        return true;
      }
      var from = forward ? seg.len : 0;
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

    /** Draw the check inside a circle that just became done.
        `checkDrawn` guards against re-drawing one already visible. */
    function drawCheck(idx, delay, snap) {
      var n = nodes[idx];
      if (n.checkDrawn) return;
      n.checkDrawn = true;
      if (reducedMotion) return;   // CSS shows the check via is-done
      var cp = n.checkPath;
      var len = cp.getTotalLength();
      cp.style.strokeDasharray = len + " " + len;
      if (snap) { cp.style.strokeDashoffset = 0; return; }
      cp.style.strokeDashoffset = len;
      var anim = cp.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: durationMs * 0.6, delay: delay,
          easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      anim.onfinish = function () { cp.style.strokeDashoffset = 0; };
      track(anim);
    }

    /** One-time pop on the circle that just became active. */
    function pop(idx) {
      if (reducedMotion) return;
      track(nodes[idx].circle.animate(
        [{ transform: "scale(0.82)" }, { transform: "scale(1)" }],
        { duration: durationMs * 0.45, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }));
    }

    /**
     * Animate to step `target` (0-based, clamped). Every segment is
     * reconciled against its target state — drawn before the step,
     * retracted at or after it — so any prior state (including one
     * left stale by a mid-flight re-target) settles correctly.
     * Checks draw after their segment lands; a check that would
     * un-draw clears at once (un-drawing a check reads as flicker).
     */
    function setStep(target, snap) {
      target = Math.max(0, Math.min(count - 1, Math.round(target)));
      var prev = current;
      if (target === prev && !snap) return;
      cancelAnims();
      measure();
      var from = prev < 0 ? 0 : prev;
      var lo = Math.min(from, target);
      var hi = Math.max(from, target);
      var forward = target >= from;
      var i, delay, changed;

      for (i = 0; i < segments.length; i++) {
        delay = forward ? Math.max(0, i - lo) * durationMs
                        : Math.max(0, hi - 1 - i) * durationMs;
        changed = animateSegment(i, i < target, delay, snap);
        if (i < target && (changed || !nodes[i].checkDrawn)) {
          drawCheck(i, delay + durationMs * 0.55, snap);
        }
      }

      for (i = 0; i < count; i++) {
        var st = stateOf(i, target);
        if (st !== "done") nodes[i].checkDrawn = false;
        paint(i, st);
      }
      if (!snap) pop(target);
      current = target;
    }

    /** One step forward (the common Next-button case). */
    function next() { setStep(current + 1); }

    /** One step back — connectors retract. */
    function previous() { setStep(current - 1); }

    /** Mark a step failed (defaults to current): red ring + number,
        one shake; persists until clearError(). */
    function setError(idx) {
      var i = idx != null ? Math.max(0, Math.min(count - 1, idx)) : current;
      if (i < 0) return;
      nodes[i].item.classList.add("is-error");
      if (reducedMotion) return;
      track(nodes[i].circle.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-4px)" },
         { transform: "translateX(3px)" }, { transform: "translateX(-2px)" },
         { transform: "translateX(0)" }],
        { duration: 320, easing: "ease-out" }));
    }

    /** Clear the error mark from one step, or all when idx is omitted. */
    function clearError(idx) {
      var j;
      if (idx != null) {
        nodes[Math.max(0, Math.min(count - 1, idx))].item.classList.remove("is-error");
      } else {
        for (j = 0; j < count; j++) nodes[j].item.classList.remove("is-error");
      }
    }

    // Demo loop: advance, rest, wrap to 0 — the retract reads as a reset.
    function demoStep() {
      if (current >= count - 1) setStep(0);
      else next();
    }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      if (current < 0) setStep(0);
      timer = global.setInterval(demoStep, durationMs + restMs);
    }

    function stop() {
      running = false;
      if (timer != null) { global.clearInterval(timer); timer = null; }
    }

    function onResize() {
      if (current < 0) return;
      measure();
      for (var i = 0; i < segments.length; i++) {
        segments[i].path.style.strokeDasharray = segments[i].len + " " + segments[i].len;
        segments[i].path.style.strokeDashoffset = i < current ? 0 : segments[i].len;
      }
    }
    global.addEventListener("resize", onResize);

    function destroy() {
      stop();
      cancelAnims();
      global.removeEventListener("resize", onResize);
      if (listEl.parentNode) listEl.parentNode.removeChild(listEl);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      el.classList.remove("orbit-loader-stepper");
      if (options.color != null) el.style.color = prevColor;
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() {
      return running || anims.length > 0;
    }

    // An initial step (the documented `step` option) snaps into place
    // before the demo loop can start.
    if (options.step != null && options.step > 0) {
      setStep(Math.min(count - 1, options.step), true);
    }
    if (autoStart) start();

    return {
      el: el,
      svg: svg,
      list: listEl,
      nodes: nodes,
      setStep: setStep,
      next: next,
      previous: previous,
      setError: setError,
      clearError: clearError,
      get step() { return current; },
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.StepperLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
