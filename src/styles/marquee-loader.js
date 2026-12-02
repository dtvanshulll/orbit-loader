/*!
 * MarqueeLoader — the ticker: content scrolls past endlessly, seamless
 * because the track carries two copies and travels exactly half its
 * own width per cycle. Logos, announcements, price feeds, "now
 * serving" strips. A looping style like the pulse — it plays until you
 * stop it — but the loop is a translate, not a path crawl.
 * Sibling style module, container-based. Needs only marquee.css; does
 * NOT require orbit-loader.js.
 *
 * Looping, ambient:
 *   mq.start();  mq.stop();  mq.pause();  mq.resume();
 * Moving the pointer over the host pauses the scroll (where that reads
 * as helpful — hover to read a logo wall); `pauseOnHover: false`
 * keeps it running.
 *
 * Usage:
 *   var mq = MarqueeLoader.create(box, { speed: 60 });
 *   mq.stop();
 *
 * Accessibility: the second copy of the content is aria-hidden so
 * nothing is announced twice, and reduced motion stops the scroll
 * entirely — the items simply sit there, which is what a marquee
 * looks like when nobody needs it to move.
 */
(function (global) {
  "use strict";

  /**
   * Build a marquee in `el` (an element or selector string) from its
   * existing children.
   *
   * options:
   *   speed        (default 60)     pixels per second (50–200 reads
   *                                 calm to busy; the loop length is
   *                                 derived from the content width)
   *   direction    (default 'left') 'left' or 'right'
   *   gap          (default 32)     pixels between items, and between
   *                                 the two copies
   *   pauseOnHover (default true)   hover pauses the scroll
   *   color        (default null)   accent; omit for currentColor
   *   autoStart    (default true)   start scrolling immediately
   *
   * Reduced motion is checked once at creation: if set, the content
   * renders as a static row and nothing scrolls.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("MarqueeLoader.create: container not found");
    var speed = Math.max(5, options.speed != null ? options.speed : 60);
    var dir = options.direction === "right" ? "right" : "left";
    var gap = Math.max(0, options.gap != null ? options.gap : 32);
    var pauseOnHover = options.pauseOnHover !== false;
    var autoStart = options.autoStart !== false;

    var original = [];
    var kids = el.children;
    for (var i = 0; i < kids.length; i++) original.push(kids[i]);
    if (!original.length) throw new Error("MarqueeLoader.create: the container has no children to scroll");

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-marquee");

    // Track holds copy 1 (the real items) + copy 2 (aria-hidden twin).
    var track = global.document.createElement("div");
    track.className = "tmq-track";
    track.style.gap = gap + "px";
    var first = global.document.createElement("div");
    first.className = "tmq-group";
    first.style.gap = gap + "px";
    var second = global.document.createElement("div");
    second.className = "tmq-group";
    second.style.gap = gap + "px";
    second.setAttribute("aria-hidden", "true");
    for (var k = 0; k < original.length; k++) {
      first.appendChild(original[k]);
      second.appendChild(original[k].cloneNode(true));
    }
    track.appendChild(first);
    track.appendChild(second);
    el.appendChild(track);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("tmq-no-anim");

    var anim = null;
    var running = false;
    var paused = false;

    /** One cycle travels exactly the first copy's width: at that point
        copy 2 sits where copy 1 started, so the restart is invisible. */
    function build() {
      var span = first.getBoundingClientRect().width + gap;
      if (!span) return null;
      var durationMs = Math.max(400, (span / speed) * 1000);
      var from = dir === "right" ? -span : 0;
      var to = dir === "right" ? 0 : -span;
      return track.animate(
        [{ transform: "translateX(" + from + "px)" }, { transform: "translateX(" + to + "px)" }],
        { duration: durationMs, iterations: Infinity, easing: "linear" }
      );
    }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      // The host may not be measurable yet (created during page parse,
      // or in a subtree just revealed). Retry across frames instead of
      // silently never starting — but give up after ~1s of no layout
      // rather than spinning forever on a host that never renders.
      var tries = 0;
      function attempt() {
        if (!running) return;
        anim = build();
        if (!anim) {
          if (++tries > 60) {
            running = false;
            // A host that never becomes measurable leaves the
            // controller dead with no signal — say so once.
            if (global.console && global.console.warn) {
              global.console.warn("MarqueeLoader: host never became measurable; marquee not started");
            }
            return;
          }
          (global.requestAnimationFrame || global.setTimeout)(attempt, 16);
          return;
        }
        // Respect a pause() that landed before the track measured.
        if (paused) anim.pause(); else anim.play();
      }
      attempt();
    }

    function stop() {
      running = false;
      paused = false;
      if (anim) { anim.cancel(); anim = null; }
      track.style.transform = "";
    }

    function pause() {
      if (!running) return;
      paused = true;
      if (anim) anim.pause();
    }

    function resume() {
      if (!running) return;
      paused = false;
      if (anim) anim.play();
    }

    if (pauseOnHover && !reducedMotion) {
      // Named: destroy() has to remove them — anonymous versions stayed
      // attached to the caller's element after teardown, calling
      // pause()/resume() against a controller with no track left.
      el.addEventListener("pointerenter", pause);
      el.addEventListener("pointerleave", resume);
      el.addEventListener("focusin", pause);
      el.addEventListener("focusout", resume);
    }

    function destroy() {
      stop();
      if (pauseOnHover && !reducedMotion) {
        el.removeEventListener("pointerenter", pause);
        el.removeEventListener("pointerleave", resume);
        el.removeEventListener("focusin", pause);
        el.removeEventListener("focusout", resume);
      }
      while (track.firstChild) track.removeChild(track.firstChild);
      if (track.parentNode) track.parentNode.removeChild(track);
      // Put the caller's items back where they were.
      for (var i = 0; i < original.length; i++) el.appendChild(original[i]);
      el.classList.remove("orbit-loader-marquee");
      if (options.color != null) el.style.color = prevColor;
    }

    function isRunning() { return running && !paused; }

    if (autoStart) start();

    return {
      el: el,
      track: track,
      start: start,
      stop: stop,
      pause: pause,
      resume: resume,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.MarqueeLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
