/*!
 * TraceLoop — the swap style (SwapLoader): two panels trading places.
 * The panel you're leaving accelerates out (short, fades as it goes),
 * the one arriving decelerates in — the one-shot transition behind
 * log-in/sign-up flips, tab bodies and wizard steps.
 *
 *   <div class="auth">            <- container, sized and position:relative
 *     <div>log-in panel</div>     <- panels are the container's element
 *     <div>sign-up panel</div>       children, in swap order
 *   </div>
 *   SwapLoader.wrap('.auth').swapTo(1);
 *
 * The loader positions every child absolutely over the container, so
 * give the container its final size — the panels fill it. The demo
 * loop cycles through the panels; `swapTo(i)` drives it for real UI.
 *
 * options:
 *   axis        (default 'x')    'x' slides horizontally, 'y' vertically
 *   exitMs      (default 170)    the leaving panel's slide-and-fade;
 *                                deliberately shorter than the entrance —
 *                                exits accelerate, entrances decelerate
 *   durationMs  (default 300)    the arriving panel's slide-and-fade
 *   restMs      (default 2600)   the demo loop's pause on each panel
 *   distance    (default 5)      slide distance, % of the container
 *   matchHeight (default true)   grow/shrink the container to the
 *                                arriving panel's natural height as
 *                                the swap plays — a log-in card
 *                                flipping to a taller sign-up card
 *                                resizes instead of clipping or
 *                                leaving dead space. Set false to
 *                                keep a fixed-size container.
 *   autoStart   (default true)   run the demo loop immediately
 *   onSwap      (default null)   called as onSwap(index, previousIndex)
 *                                after every swapTo — demo loop,
 *                                triggers and direct calls included.
 *                                This is how a wizard's step indicator
 *                                follows the panels.
 *   triggers    (default null)   clickable in-panel links that swap on
 *                                click: [{ sel: '.signup-link', to: 1 }].
 *                                A click pauses the demo loop, swaps,
 *                                and restarts the loop after one rest,
 *                                so the click never fights the cycle
 *                                — this is what makes an auth card's
 *                                'Sign up' link actually flip the card.
 *
 * Reduced motion is checked once at creation: if set, swaps are an
 * instant class toggle with no motion.
 */
(function (global) {
  "use strict";

  /** Swap the panels inside `el` (an element or selector string). */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("SwapLoader.create: container not found");

    var axis = options.axis === "y" ? "y" : "x";
    var exitMs = Math.max(1, options.exitMs != null ? options.exitMs : 170);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 300);
    var restMs = Math.max(0, options.restMs != null ? options.restMs : 2600);
    var distance = Math.max(0, options.distance != null ? options.distance : 5);
    var autoStart = options.autoStart !== false;
    var onSwapCb = typeof options.onSwap === "function" ? options.onSwap : null;

    // Panels stack absolutely over the container; a static host would
    // let them escape. Undone on destroy.
    var forcedPosition = global.getComputedStyle(el).position === "static";
    if (forcedPosition) el.style.position = "relative";

    // Panels: the container's element children, stacked over it.
    var panels = [];
    for (var n = 0; n < el.children.length; n++) {
      var p = el.children[n];
      if (p.nodeType !== 1) continue;
      p.classList.add("orbit-loader-swap-panel");
      panels.push(p);
    }
    if (panels.length < 2) {
      throw new Error("SwapLoader.create: container needs at least two panels");
    }

    // Checked once at creation, like every style.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var index = -1;
    var timer = null;
    var resumeTimer = null;
    var bound = [];
    var swapAnims = []; // the in-flight trade; canceled on destroy

    /** Mark `i` as the only visible panel, no motion. */
    function settle(i) {
      for (var k = 0; k < panels.length; k++) {
        panels[k].classList.toggle("is-in", k === i);
        panels[k].classList.toggle("is-out", k !== i);
      }
      index = i;
    }

    var move = axis === "x" ? "translateX" : "translateY";
    var matchHeight = options.matchHeight !== false;
    var heightAnim = null;

    /** The height a panel would have if it sized itself — panels are
        pinned with inset:0, so auto height needs bottom released too. */
    function naturalHeight(p) {
      var h = p.style.height, b = p.style.bottom;
      p.style.height = "auto";
      p.style.bottom = "auto";
      var n = p.offsetHeight;
      p.style.height = h;
      p.style.bottom = b;
      return n;
    }

    /** Move the container to the arriving panel's height. Panels are
        absolutely positioned, so without this the container keeps its
        initial height forever and a taller arriving panel clips while
        a shorter one leaves dead space. Skipped when the heights
        already match — most swaps shouldn't pay a reflow. */
    function growTo(target) {
      var current = el.offsetHeight;
      if (Math.abs(target - current) < 2) return;
      if (heightAnim) { try { heightAnim.cancel(); } catch (e) {} }
      if (reducedMotion || !el.animate) { el.style.height = target + "px"; return; }
      el.style.height = current + "px";
      heightAnim = el.animate(
        [{ height: current + "px" }, { height: target + "px" }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      heightAnim.onfinish = function () { el.style.height = target + "px"; };
    }

    /**
     * One-shot swap to panel `i`. The leaving panel accelerates out
     * while the arriving one decelerates in from the far side — both
     * fade, so the trade reads as a place changing, not two boxes
     * flying. Self-healing: every panel except the two trading places
     * is forced to its rest state first, so a swap whose finish event
     * never fired (a throttled background tab) can't leave stale
     * classes behind, and a swap interrupted by the next one simply
     * retargets — the newer animation wins per property.
     */
        /** Cancel any in-flight trade; shared by swapTo's re-entry guard
        and destroy()'s teardown. */
    function cancelSwapAnims() {
      for (var s = 0; s < swapAnims.length; s++) {
        try { swapAnims[s].cancel(); } catch (e) { /* already finished */ }
      }
      swapAnims = [];
    }

function swapTo(i) {
      i = ((i % panels.length) + panels.length) % panels.length;
      if (i === index) return;
      // Cancel the previous trade explicitly rather than trusting
      // WAAPI's "last animate wins" stacking — cheap insurance against
      // a future duration change making the overlap visible.
      cancelSwapAnims();
      var fromIdx = index < 0 ? i : index;
      var from = panels[fromIdx];
      var to = panels[i];
      for (var k = 0; k < panels.length; k++) {
        if (k === i || k === fromIdx) continue;
        panels[k].classList.remove("is-in");
        panels[k].classList.add("is-out");
      }
      if (reducedMotion || !from.animate) {
        settle(i);
        if (matchHeight) el.style.height = naturalHeight(to) + "px";
        return;
      }
      if (matchHeight) growTo(naturalHeight(to));
      to.style.zIndex = 2;
      from.style.zIndex = 1;
      to.classList.remove("is-out");
      to.classList.add("is-in");
      swapAnims = [
        from.animate(
          [{ opacity: 1, transform: move + "(0)" },
           { opacity: 0, transform: move + "(-" + distance + "%)" }],
          { duration: exitMs, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" }
        ),
        to.animate(
          [{ opacity: 0, transform: move + "(" + distance + "%)" },
           { opacity: 1, transform: move + "(0)" }],
          { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
        )
      ];
      swapAnims[1].onfinish = function () {
        // Best-effort cleanup when the finish event fires; the sanitize
        // at the next swapTo heals the classes when it doesn't.
        from.classList.remove("is-in");
        from.classList.add("is-out");
      };
      index = i;
      if (onSwapCb) onSwapCb(i, fromIdx);
    }

    /** Demo loop: advance to the next panel after each rest. */
    function step() { swapTo(index + 1); }
    function start() {
      if (timer != null) return;
      if (index < 0) settle(0);
      timer = global.setInterval(step, restMs + durationMs);
    }
    function stop() {
      if (timer != null) { global.clearInterval(timer); timer = null; }
      if (resumeTimer != null) { global.clearTimeout(resumeTimer); resumeTimer = null; }
    }

    function isRunning() { return timer != null || resumeTimer != null; }

    // Clickable in-panel triggers: a link inside a panel that swaps to
    // a given index. The demo loop pauses for one rest after a click,
    // so the user-driven swap isn't immediately overridden.
    if (options.triggers) {
      for (var t = 0; t < options.triggers.length; t++) {
        (function (spec) {
          var node = el.querySelector(spec.sel);
          if (!node) return;
          var fn = function () {
            stop();
            swapTo(spec.to);
            if (autoStart) {
              resumeTimer = global.setTimeout(function () {
                resumeTimer = null;
                start();
              }, restMs);
            }
          };
          node.addEventListener("click", fn);
          bound.push([node, fn]);
        })(options.triggers[t]);
      }
    }
    function destroy() {
      stop();
      if (heightAnim) { try { heightAnim.cancel(); } catch (e) {} heightAnim = null; }
      // An in-flight trade holds fill:forwards on both panels — cancel
      // it or the leaving panel stays stuck at opacity 0 after the
      // classes are removed.
      cancelSwapAnims();
      for (var b = 0; b < bound.length; b++) {
        bound[b][0].removeEventListener("click", bound[b][1]);
      }
      bound = [];
      for (var k = 0; k < panels.length; k++) {
        panels[k].classList.remove("orbit-loader-swap-panel", "is-in", "is-out");
        panels[k].style.zIndex = "";
      }
      if (forcedPosition) el.style.position = "";
    }

    settle(0);
    // With matchHeight the container belongs to the panels: size it to
    // the first panel's natural height up front, or a taller-than-box
    // panel would clip until the first swap.
    if (matchHeight) el.style.height = naturalHeight(panels[0]) + "px";
    if (autoStart) start();

    return {
      el: el,
      panels: panels,
      index: function () { return index; },
      swapTo: swapTo,
      // Live-writable: the playground (and consumers) can attach a swap
      // listener after create() — a setter keeps the internal callback
      // in sync with the property.
      get onSwap() { return onSwapCb; },
      set onSwap(fn) { onSwapCb = typeof fn === "function" ? fn : null; },
      next: step,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.SwapLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : undefined);
