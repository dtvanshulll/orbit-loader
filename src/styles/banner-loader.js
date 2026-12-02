/*!
 * BannerLoader — the page-level announcement banner: slides in from
 * a screen edge while its accent edge draws down (the accordion's
 * edge-draw language), the dismiss X draws itself (the modal's), and
 * dismiss reverses the arrival. Persistent by design — no countdown,
 * which is exactly what makes it a banner and not a toast. Sibling
 * style module, container-based. Needs only banner.css; does NOT
 * require orbit-loader.js.
 *
 * The loader builds the banner DOM (tone dot + title + message +
 * dismiss button) inside the container and pins it to the top or
 * bottom edge; the caller sizes and positions the container.
 *
 * One-shot, triggered:
 *   bn.show();      // slide + edge draw + X draws
 *   bn.dismiss();   // slide out + edge retract
 *   bn.toggle();
 * start() runs the demo loop (show, rest, dismiss, rest).
 *
 * Usage:
 *   var bn = BannerLoader.create(box, {
 *     title: 'New version available',
 *     message: 'Reload to pick up the update.',
 *     tone: 'info'
 *   });
 *
 * Accessibility: the banner is a role="status" (role="alert" for the
 * error tone) so screen readers announce it; the dismiss button has
 * an aria-label; the drawn edges and X are aria-hidden decoration.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /* Lucide `x` geometry for the dismiss button. */
  var X_D = "M6 6 L18 18 M18 6 L6 18";

  /* Roles only — the tone colors live in banner.css as --tb-accent-*
     custom properties, so the stylesheet owns the palette (alert.css's
     pattern) and check-tokens.js can actually see the values. */
  var TONES = {
    info:    { role: "status" },
    success: { role: "status" },
    warning: { role: "status" },
    error:   { role: "alert"  }
  };

  /**
   * Build a banner in `el` (an element or selector string — the
   * positioned container the banner pins inside).
   *
   * options:
   *   title       (default '')            the banner's heading
   *   message     (default '')            the body text
   *   tone        (default 'info')        'info'|'success'|'warning'|'error'
   *   side        (default 'top')         pin to 'top' or 'bottom' edge
   *   dismissible (default true)          build the X dismiss button
   *   durationMs  (default 420)           one show or dismiss
   *   restMs      (default 1600)          the demo loop's pause per state
   *   autoStart   (default true)          run the demo loop immediately
   *
   * Reduced motion is checked once at creation: if set, show/dismiss
   * snap and the demo loop never starts.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("BannerLoader.create: container not found");
    var title = options.title != null ? options.title : "";
    var message = options.message != null ? options.message : "";
    var tone = TONES[options.tone] ? options.tone : "info";
    var side = options.side === "bottom" ? "bottom" : "top";
    var dismissible = options.dismissible !== false;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 420);
    var restMs = options.restMs != null ? options.restMs : 1600;
    var autoStart = options.autoStart !== false;

    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";
    el.classList.add("orbit-loader-banner");

    // The banner: pinned inside the container to the chosen edge.
    var bar = document.createElement("div");
    bar.className = "tb-bar";
    bar.setAttribute("role", TONES[tone].role);
    /* The tone is an accent, not a surface. White text on #6a9bcc measures
       2.78:1 and on #d97757 2.66:1 — both fail. The bar keeps the raised
       surface with a 12% tint of the tone, and the tone itself moves to the
       leading edge and the dot, which is what "one accent per component"
       means: the eye reads the tone, the text stays readable. */
    el.classList.add("tb-" + tone);
    var edge = document.createElement("div");
    edge.className = "tb-edge";
    var dot = document.createElement("span");
    dot.className = "tb-dot";
    bar.appendChild(dot);
    var body = document.createElement("div");
    body.className = "tb-body";
    if (title) {
      var head = document.createElement("div");
      head.className = "tb-title";
      head.textContent = title;
      body.appendChild(head);
    }
    if (message) {
      var text = document.createElement("div");
      text.className = "tb-text";
      text.textContent = message;
      body.appendChild(text);
    }
    bar.appendChild(body);
    var xBtn = null, xPath = null;
    if (dismissible) {
      xBtn = document.createElement("button");
      xBtn.type = "button";
      xBtn.className = "tb-x";
      xBtn.setAttribute("aria-label", "Dismiss");
      var xSvg = document.createElementNS(SVG_NS, "svg");
      xSvg.setAttribute("viewBox", "0 0 24 24");
      xSvg.setAttribute("aria-hidden", "true");
      xPath = document.createElementNS(SVG_NS, "path");
      xPath.setAttribute("d", X_D);
      xSvg.appendChild(xPath);
      xBtn.appendChild(xSvg);
      bar.appendChild(xBtn);
    }
    el.appendChild(bar);
    bar.classList.add("tb-" + side);

    // The accent edge: a vertical stroke path measured at show time,
    // drawn downward (top side) like the accordion's edge.
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "tb-edge-svg");
    svg.setAttribute("aria-hidden", "true");
    var edgePath = document.createElementNS(SVG_NS, "path");
    edgePath.setAttribute("class", "tb-edge-path");
    edgePath.style.stroke = "var(--tb-accent, var(--tl-blue))";
    svg.appendChild(edgePath);
    el.appendChild(svg);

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

    /** Measure the edge path from the banner's real height and pin
        the SVG to the bar's own top (the bar may sit at either edge). */
    function measureEdge() {
      var h = Math.max(1, bar.offsetHeight);
      var w = 4;
      svg.style.top = bar.offsetTop + "px";
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      edgePath.setAttribute("d", "M" + (w / 2) + ",0 L" + (w / 2) + "," + h);
      return h;
    }

    /** Show: slide in from the edge while the accent edge draws and
        the X draws itself (first show only draws the X; afterwards it
        stays drawn — redrawing a control users hit repeatedly reads
        as noise). */
    var xDrawn = false;
    function show() {
      if (shown) return;
      shown = true;
      measureEdge();
      bar.classList.add("tl-shown");
      if (reducedMotion) return;
      var h = bar.offsetHeight || 1;
      edgePath.style.strokeDasharray = h + " " + h;
      edgePath.style.strokeDashoffset = h;
      track(edgePath.animate(
        [{ strokeDashoffset: h }, { strokeDashoffset: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)",
          fill: "forwards" })).onfinish = function () {
        edgePath.style.strokeDashoffset = 0;
      };
      if (xPath && !xDrawn) {
        xDrawn = true;
        var len = xPath.getTotalLength ? xPath.getTotalLength() : 34;
        xPath.style.strokeDasharray = len + " " + len;
        xPath.style.strokeDashoffset = len;
        track(xPath.animate(
          [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
          { duration: durationMs * 0.6, delay: durationMs * 0.5,
            easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }))
          .onfinish = function () { xPath.style.strokeDashoffset = 0; };
      }
    }

    /** Dismiss: slide out, retract the edge. The X's drawn state
        persists for the next show. */
    function dismiss() {
      if (!shown) return;
      shown = false;
      if (reducedMotion) {
        bar.classList.remove("tl-shown");
        return;
      }
      var h = Math.max(1, bar.offsetHeight);
      var a = edgePath.animate(
        [{ strokeDashoffset: 0 }, { strokeDashoffset: h }],
        { duration: durationMs * 0.6, easing: "cubic-bezier(0.4, 0, 1, 1)",
          fill: "forwards" });
      track(a);
      a.onfinish = function () {
        if (!shown) bar.classList.remove("tl-shown");
      };
    }

    /** Toggle — useful for banners driven by app state. */
    function toggle() { if (shown) dismiss(); else show(); }

    if (xBtn) {
      xBtn.addEventListener("click", function () { dismiss(); });
    }

    // Demo loop: show, rest, dismiss, rest.
    function demoStep() {
      phase = (phase + 1) % 2;
      if (phase === 1) show();
      else dismiss();
    }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      timer = global.setInterval(demoStep, durationMs + restMs);
    }

    function stop() {
      running = false;
      if (timer != null) { global.clearInterval(timer); timer = null; }
      // A stopped preview loop must not leave a banner stranded on
      // the page — snap it down. In-flight draw animations are left
      // to finish invisibly so their onfinish handlers still settle
      // the inline dash state.
      shown = false;
      bar.classList.remove("tl-shown");
    }

    function destroy() {
      stop();
      cancelAnims();
      if (bar.parentNode) bar.parentNode.removeChild(bar);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      el.classList.remove("orbit-loader-banner", "tb-info", "tb-success", "tb-warning", "tb-error");
      if (forcedPosition) el.style.position = "";
    }

    function isRunning() { return running || shown || anims.length > 0; }

    if (autoStart) start();

    return {
      el: el,
      bar: bar,
      edge: edgePath,
      xBtn: xBtn,
      show: show,
      dismiss: dismiss,
      toggle: toggle,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.BannerLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
