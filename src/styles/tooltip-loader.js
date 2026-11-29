/*!
 * TooltipLoader — the tooltip, as motion: the bubble scales out of
 * the anchor's edge with a caret that pops a beat later, and retracts
 * faster than it appeared (hide quicker than show — the classic
 * asymmetry that keeps a tooltip from feeling sluggish). Sibling
 * style module, container-based (the anchor is the container). Needs
 * only tooltip.css; does NOT require orbit-loader.js.
 *
 * One-shot, triggered:
 *   tip.show();     // scale + fade out of the anchor's edge
 *   tip.hide();     // quick retract
 *   tip.toggle();
 * start() runs the demo loop (show, rest, hide, rest). The loop owns
 * the bubble: while it runs, hover wiring is suspended — set
 * autoStart: false to hand control to the pointer/keyboard.
 *
 * Usage:
 *   var tip = TooltipLoader.create(saveBtn, {
 *     label: 'Save your changes',
 *     side: 'top',
 *     autoStart: false          // real usage: hover shows it
 *   });
 *
 * Accessibility: the bubble is a real role="tooltip" element and the
 * anchor gets aria-describedby while it is visible; hover triggers
 * also fire on keyboard focus. The motion is decoration — the label
 * is readable text either way.
 */
(function (global) {
  "use strict";

  /**
   * Attach a tooltip to `el` (an element or selector string — the
   * hover target).
   *
   * options:
   *   label       (default 'Tooltip')     the bubble's text
   *   content     (default null)          rich content: an element or
   *                                       an HTML string (developer-
   *                                       provided markup, mounted via
   *                                       <template> like RouteLoader —
   *                                       never pass user input). When
   *                                       set, it replaces the label
   *                                       text and the bubble wraps.
   *   side        (default 'top')         'top'|'bottom'|'left'|'right'
   *   durationMs  (default 150)           one show
   *   restMs      (default 1400)          the demo loop's pause per state
   *   color       (default null)          a tint for the bubble; omit for the
   *                                       plain surface. Kept a tint rather
   *                                       than a fill because white label text
   *                                       on a mid-tone accent measured 2.78:1
   *                                       (on #6a9bcc) — the caret follows.
   *   trigger     (default 'hover')       'hover' wires pointer + focus;
   *                                       'none' for fully manual control
   *   autoStart   (default false)         run the demo loop immediately —
   *                                       while it runs, hover wiring is
   *                                       suspended (the loop owns the bubble)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("TooltipLoader.create: anchor not found");
    var label = options.label != null ? options.label : "Tooltip";
    var side = options.side === "bottom" || options.side === "left" ||
      options.side === "right" ? options.side : "top";
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 150);
    var restMs = options.restMs != null ? options.restMs : 1400;
    var color = options.color != null ? options.color : null;
    var triggerMode = options.trigger === "none" ? "none" : "hover";
    var autoStart = options.autoStart === true;

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";

    // The bubble: a child of the anchor, so it positions against the
    // anchor's box in any layout context. Hidden until first show.
    var tipId = "tl-tooltip-" + Math.floor(Math.random() * 1e9);
    var bubble = document.createElement("div");
    bubble.className = "orbit-loader-tooltip";
    bubble.setAttribute("role", "tooltip");
    bubble.id = tipId;
    var content = options.content;
    if (content && content.nodeType === 1) {
      // Rich content by element: adopted as-is.
      bubble.appendChild(content);
      bubble.classList.add("tl-rich");
    } else if (typeof content === "string" && content.trim()) {
      // Rich content by HTML string: mounted through <template> (the
      // RouteLoader pattern). Developer-provided markup only.
      var tpl = document.createElement("template");
      tpl.innerHTML = content;
      var kids = tpl.content.querySelectorAll("*");
      if (kids.length) {
        for (var ci = 0; ci < kids.length; ci++) bubble.appendChild(kids[ci]);
        bubble.classList.add("tl-rich");
      } else {
        bubble.textContent = label;
      }
    } else {
      bubble.textContent = label;
    }
    var bubbleBg = color != null
      ? "linear-gradient(0deg, " + color + "2e, " + color + "2e), var(--tl-tooltip-bg, #33312c)"
      : null;
    if (bubbleBg != null) bubble.style.background = bubbleBg;
    el.appendChild(bubble);

    // The caret: a rotated square, half outside the bubble's edge on
    // the chosen side. Pops in a beat after the bubble starts.
    var caret = document.createElement("div");
    caret.className = "orbit-loader-tooltip-caret";
    // The caret has to match the bubble exactly, tint and all, or it reads as
    // a separate chip stuck to the edge.
    if (bubbleBg != null) caret.style.background = bubbleBg;
    bubble.appendChild(caret);

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var shown = false;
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

    /** Place the bubble on the chosen side of the anchor, centered on
        the cross axis. Measured while invisible — a display:none
        bubble has no box to measure. */
    function place() {
      bubble.classList.add("tl-measure");
      bubble.classList.add("tl-shown");
      var bw = bubble.offsetWidth;
      var bh = bubble.offsetHeight;
      bubble.classList.remove("tl-measure");
      var aw = el.offsetWidth;
      var ah = el.offsetHeight;
      var gap = 8;
      bubble.classList.remove("tl-top", "tl-bottom", "tl-left", "tl-right");
      bubble.classList.add("tl-" + side);
      if (side === "top" || side === "bottom") {
        bubble.style.left = Math.round((aw - bw) / 2) + "px";
        bubble.style.top = "";
        bubble.style.bottom = "";
        if (side === "top") bubble.style.bottom = (ah + gap) + "px";
        else bubble.style.top = (ah + gap) + "px";
      } else {
        bubble.style.top = Math.round((ah - bh) / 2) + "px";
        bubble.style.left = "";
        bubble.style.right = "";
        if (side === "left") bubble.style.right = (aw + gap) + "px";
        else bubble.style.left = (aw + gap) + "px";
      }
    }

    /** Show: bubble scales out of the anchor's edge; the caret pops
        a beat later. Transform-origin sits at the caret so the grow
        reads as coming FROM the anchor. */
    function show() {
      if (shown) return;
      shown = true;
      place();
      el.setAttribute("aria-describedby", tipId);
      if (reducedMotion) return;
      var origins = {
        top: "50% 100%", bottom: "50% 0%",
        left: "100% 50%", right: "0% 50%"
      };
      bubble.style.transformOrigin = origins[side];
      var a = bubble.animate(
        [{ opacity: 0, transform: "scale(0.96)" },
         { opacity: 1, transform: "scale(1)" }],
        { duration: durationMs, easing: "cubic-bezier(0.2, 0, 0.2, 1)",
          fill: "forwards" });
      track(a);
      var c = caret.animate(
        [{ opacity: 0, transform: "scale(0) rotate(45deg)" },
         { opacity: 1, transform: "scale(1) rotate(45deg)" }],
        { duration: durationMs * 0.6, delay: durationMs * 0.55,
          easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "forwards" });
      track(c);
    }

    /** Hide: retract faster than the show — tooltips that leave
        slowly feel like they are overstaying. */
    function hide() {
      if (!shown) return;
      shown = false;
      el.removeAttribute("aria-describedby");
      if (reducedMotion) {
        cancelAnims();
        bubble.classList.remove("tl-shown");
        return;
      }
      var a = bubble.animate(
        [{ opacity: 1, transform: "scale(1)" },
         { opacity: 0, transform: "scale(0.96)" }],
        { duration: Math.max(1, durationMs * 0.6),
          easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
      track(a);
      a.onfinish = function () {
        if (!shown) bubble.classList.remove("tl-shown");
      };
    }

    /** Toggle — useful for click-triggered hints. */
    function toggle() { if (shown) hide(); else show(); }

    // Hover wiring: pointer + keyboard focus, so keyboard users get
    // the same hint. Suspended while the demo loop owns the bubble.
    var onEnter, onLeave;
    if (triggerMode === "hover") {
      onEnter = function () { if (!running) show(); };
      onLeave = function () { if (!running) hide(); };
      el.addEventListener("mouseenter", onEnter);
      el.addEventListener("mouseleave", onLeave);
      el.addEventListener("focus", onEnter, true);
      el.addEventListener("blur", onLeave, true);
    }

    // Demo loop: show, rest, hide, rest.
    function demoStep() {
      phase = (phase + 1) % 2;
      if (phase === 1) show();
      else hide();
    }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      timer = global.setInterval(demoStep, durationMs + restMs);
    }

    function stop() {
      running = false;
      if (timer != null) { global.clearInterval(timer); timer = null; }
    }

    function destroy() {
      stop();
      cancelAnims();
      if (onEnter) {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
        el.removeEventListener("focus", onEnter, true);
        el.removeEventListener("blur", onLeave, true);
      }
      el.removeAttribute("aria-describedby");
      if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running || shown; }

    if (autoStart) start();

    return {
      el: el,
      bubble: bubble,
      caret: caret,
      show: show,
      hide: hide,
      toggle: toggle,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.TooltipLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
