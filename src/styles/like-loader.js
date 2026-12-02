/*!
 * LikeLoader — the like button: an outlined heart that draws itself in,
 * fills with a small overshoot, and throws a ring of short-lived
 * particles while the count bumps. Un-liking is quiet on purpose — the
 * heart settles back to an outline without a burst, because celebrating
 * an undo reads as a mistake.
 * Sibling style module, container-based. Needs only like.css; does NOT
 * require orbit-loader.js.
 *
 * One-shot per toggle, then it holds the state:
 *   like.toggle();    // like or unlike
 *   like.like();      // and like.unlike()
 *   like.isLiked();   // true/false, always matches aria-pressed
 *
 * Usage:
 *   var ctl = LikeLoader.create(buttonEl, { count: 42 });
 *
 * Accessibility: the host becomes role="button" with aria-pressed kept
 * truthful (a real <button> keeps its own role), and the heart, burst
 * and count are aria-hidden decoration — the pressed state is the
 * accessible fact.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  // Lucide "heart" (24×24, stroke 2) — the same geometry every other
  // TraceLoop icon uses, so it animates with the same dash crawl.
  var HEART_D = "M2 9.5a5.5 5.5 0 0 1 9.591-3.676a.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5";

  /**
   * Turn `el` (element or selector) into a like control.
   *
   * options:
   *   liked      (default false)      start liked
   *   count      (default null)       number to show and bump; null hides it
   *   color      (default null)       accent; omit for currentColor
   *   size       (default 24)         the heart's px size
   *   particles  (default 8)          burst dots; 0 disables the burst
   *   durationMs (default 420)        the draw + burst length
   *   label      (default 'Like')     aria-label when not liked
   *   labelOn    (default 'Unlike')   aria-label when liked
   *   onChange   (default null)       called with (liked, count) on every
   *                                       state change, user-driven or not
   *   trigger    (default 'click')    'click' toggles on click; 'none' leaves
   *                                   it to your own .toggle() calls
   *
   * Reduced motion is checked once at creation: state changes land
   * instantly with no draw, no burst and no count roll.
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("LikeLoader.create: container not found");

    var size = Math.max(12, options.size != null ? options.size : 24);
    var particles = Math.max(0, options.particles != null ? options.particles : 8);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 420);
    var labelOff = options.label != null ? options.label : "Like";
    var labelOn = options.labelOn != null ? options.labelOn : "Unlike";
    var hasCount = options.count != null;
    var count = hasCount ? Number(options.count) || 0 : 0;

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-like");
    if (!el.hasAttribute("role") && el.tagName.toLowerCase() !== "button") {
      el.setAttribute("role", "button");
    }
    if (!el.hasAttribute("tabindex") && el.tagName.toLowerCase() !== "button") {
      el.setAttribute("tabindex", "0");
    }

    var svg = global.document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "tlk-heart");
    var path = global.document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", HEART_D);
    path.setAttribute("class", "tlk-heart-path");
    svg.appendChild(path);
    el.appendChild(svg);

    // Burst layer: particles live in their own svg so the heart's own
    // layout never moves while they fly.
    var burst = null;
    var dots = [];
    if (particles > 0) {
      burst = global.document.createElementNS(SVG_NS, "svg");
      burst.setAttribute("viewBox", "-16 -16 32 32");
      burst.setAttribute("width", String(size * 2));
      burst.setAttribute("height", String(size * 2));
      burst.setAttribute("aria-hidden", "true");
      burst.setAttribute("class", "tlk-burst");
      for (var i = 0; i < particles; i++) {
        var dot = global.document.createElementNS(SVG_NS, "circle");
        dot.setAttribute("cx", "0");
        dot.setAttribute("cy", "0");
        dot.setAttribute("r", "1.4");
        dot.setAttribute("class", "tlk-dot");
        burst.appendChild(dot);
        dots.push(dot);
      }
      el.appendChild(burst);
    }

    var countEl = null;
    if (hasCount) {
      countEl = global.document.createElement("span");
      countEl.setAttribute("class", "tlk-count");
      countEl.setAttribute("aria-hidden", "true");
      el.appendChild(countEl);
    }

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("tlk-no-anim");

    var liked = !!options.liked;
    var running = false;
    var liveAnims = [];

    function fmt(n) {
      return n >= 1000 ? (Math.round(n / 100) / 10) + "k" : String(n);
    }

    function paint() {
      el.classList.toggle("is-liked", liked);
      el.setAttribute("aria-pressed", liked ? "true" : "false");
      el.setAttribute("aria-label", liked ? labelOn : labelOff);
      if (countEl) countEl.textContent = fmt(count);
      // The fill follows the class; the stroke dash is reset so the next
      // like can draw from the start again.
      path.style.strokeDasharray = "";
      path.style.strokeDashoffset = "";
    }

    function track(a) {
      liveAnims.push(a);
      a.addEventListener("finish", function () {
        var i = liveAnims.indexOf(a);
        if (i >= 0) liveAnims.splice(i, 1);
      });
      return a;
    }

    /** The liked transition: the outline draws, the fill pops, the
        particles fly. All three start together, which is what makes it
        read as one action rather than three effects. */
    function playLike() {
      if (reducedMotion) return;
      running = true;
      var len = 0;
      try { len = path.getTotalLength(); } catch (e) { len = 0; }
      if (len) {
        path.style.strokeDasharray = len + " " + len;
        path.style.strokeDashoffset = String(len);
        track(path.animate(
          [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
          { duration: Math.round(durationMs * 0.5), easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }
        ));
      }
      // overshoot pop: undershoot then past 1 then settle
      track(svg.animate(
        [
          { transform: "scale(0.82)" },
          { transform: "scale(1.18)", offset: 0.45 },
          { transform: "scale(1)" }
        ],
        { duration: durationMs, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }
      ));
      var end = durationMs;
      for (var i = 0; i < dots.length; i++) {
        var angle = (Math.PI * 2 * i) / dots.length - Math.PI / 2;
        var far = 9 + (i % 3) * 2.5;
        var a = track(dots[i].animate(
          [
            { transform: "translate(0px, 0px) scale(0.6)", opacity: 1 },
            { transform: "translate(" + (Math.cos(angle) * far).toFixed(2) + "px, " +
                (Math.sin(angle) * far).toFixed(2) + "px) scale(0.2)", opacity: 0 }
          ],
          { duration: Math.round(durationMs * 0.85), delay: Math.round(i * 8), easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }
        ));
        end = Math.max(end, durationMs * 0.85 + i * 8);
      }
      global.setTimeout(function () { running = false; }, Math.round(end) + 20);
    }

    /** The un-liked transition: nothing flies, the heart just settles
        back to an outline. */
    function playUnlike() {
      if (reducedMotion) return;
      running = true;
      track(svg.animate(
        [{ transform: "scale(1)" }, { transform: "scale(0.9)", offset: 0.6 }, { transform: "scale(1)" }],
        { duration: Math.round(durationMs * 0.6), easing: "ease-out" }
      ));
      global.setTimeout(function () { running = false; }, Math.round(durationMs * 0.6) + 20);
    }

    function apply(next) {
      var was = liked;
      liked = !!next;
      if (hasCount) count += liked && !was ? 1 : (!liked && was ? -1 : 0);
      if (count < 0) count = 0;
      paint();
      if (liked && !was) playLike();
      else if (!liked && was) playUnlike();
      // Notify on every path, including a user-driven click — bookmark
      // and voting both carry onChange; like was the silent one.
      if (typeof options.onChange === "function") options.onChange(liked, count);
    }

    function toggle() { apply(!liked); }
    function like() { if (!liked) apply(true); }
    function unlike() { if (liked) apply(false); }
    function isLiked() { return liked; }
    function countNow() { return count; }

    function onClick(e) {
      if (e && e.preventDefault) e.preventDefault();
      toggle();
    }
    function onKey(e) {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); }
    }
    if ((options.trigger || "click") === "click") {
      el.addEventListener("click", onClick);
      el.addEventListener("keydown", onKey);
    }

    paint();

    function destroy() {
      running = false;
      el.removeEventListener("click", onClick);
      el.removeEventListener("keydown", onKey);
      while (liveAnims.length) {
        var a = liveAnims.pop();
        if (a && a.cancel) a.cancel();
      }
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (burst && burst.parentNode) burst.parentNode.removeChild(burst);
      if (countEl && countEl.parentNode) countEl.parentNode.removeChild(countEl);
      el.classList.remove("orbit-loader-like", "is-liked", "tlk-no-anim");
      el.removeAttribute("aria-pressed");
      el.removeAttribute("aria-label");
      if (!el.hasAttribute("data-keep-role")) el.removeAttribute("role");
      if (options.color != null) el.style.color = prevColor;
    }

    function isRunning() { return running; }

    return {
      el: el,
      heart: svg,
      toggle: toggle,
      like: like,
      unlike: unlike,
      isLiked: isLiked,
      count: countNow,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.LikeLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
