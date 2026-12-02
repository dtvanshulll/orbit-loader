/*!
 * VideoScrubberLoader — the seek bar with the preview: a scrub track
 * whose hover raises a thumbnail bubble that slides along the track,
 * so you can see the frame you are about to land on before you commit.
 *
 *   var vs = VideoScrubberLoader.create(trackEl, {
 *     total: 96,
 *     preview: function (p) { return '<img src="frame' + Math.round(p*10) + '.jpg">'; }
 *   });
 *
 * Why a standalone style when slider exists: a slider picks a value;
 * a scrubber shows you where you will land. The preview bubble is the
 * whole point — without it this is a progress bar with a handle, and
 * the component would not deserve its name. The preview content is
 * the caller's (real frames, a filmstrip sprite, or the generated
 * timestamp placeholder); the loader owns the track, the thumb, the
 * bubble's positioning and the scrub interaction.
 *
 * Scrubbing is a state change driven by the pointer, not an animation:
 * the thumb follows the pointer exactly. The bubble slides with a
 * short ease so it glides between frames instead of teleporting.
 * Keyboard: the track is a slider; arrows seek by 5%, Home/End jump.
 *
 * Reduced motion: the bubble appears and moves instantly; scrubbing
 * itself is pointer-driven and unchanged.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   total      (default 0)     the media length in seconds, for the
   *                              0 hides the time readout
   *   value      (default 0)     starting position, 0–1
   *   preview    (default null)  (p) => html string for the bubble's
   *                              frame; omit for a timestamp placeholder
   *   onScrub    (default null)  called with (p) on release
   *   onInput    (default null)  called with (p) while scrubbing
   *   bubbleMs   (default 140)   the bubble's slide ease
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("VideoScrubberLoader.create: container not found");

    var doc = global.document;
    var total = Math.max(0, options.total != null ? options.total : 0);
    var value = Math.max(0, Math.min(1, options.value != null ? options.value : 0));
    var preview = typeof options.preview === "function" ? options.preview : null;
    var onScrub = typeof options.onScrub === "function" ? options.onScrub : null;
    var onInput = typeof options.onInput === "function" ? options.onInput : null;
    var bubbleMs = Math.max(40, options.bubbleMs != null ? options.bubbleMs : 140);
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-videoscrubber");
    el.setAttribute("role", "slider");
    el.setAttribute("aria-label", "Seek");
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", "100");
    if (total) el.setAttribute("aria-valuetext", fmt(value * duration));

    var track = doc.createElement("span");
    track.className = "tvs-track";
    var fill = doc.createElement("span");
    fill.className = "tvs-fill";
    var thumb = doc.createElement("span");
    thumb.className = "tvs-thumb";
    track.appendChild(fill);
    track.appendChild(thumb);
    el.appendChild(track);

    var bubble = doc.createElement("span");
    bubble.className = "tvs-bubble";
    bubble.setAttribute("aria-hidden", "true");
    bubble.hidden = true;
    el.appendChild(bubble);

    function fmt(s) {
      s = Math.max(0, Math.round(s));
      var m = Math.floor(s / 60), r = s % 60;
      return m + ":" + (r < 10 ? "0" : "") + r;
    }

    function frameHtml(p) {
      if (preview) return preview(p);
      return "<span class='tvs-frame'>" + (total ? fmt(p * total) : Math.round(p * 100) + "%") + "</span>";
    }

    function paint() {
      var pct = (value * 100).toFixed(2) + "%";
      fill.style.width = pct;
      thumb.style.left = pct;
      el.setAttribute("aria-valuenow", String(Math.round(value * 100)));
      if (total) el.setAttribute("aria-valuetext", fmt(value * duration));
    }

    function placeBubble(p) {
      bubble.innerHTML = frameHtml(p);
      var w = el.clientWidth || 200;
      var bw = bubble.offsetWidth || 90;
      var x = p * w;
      x = Math.max(bw / 2 + 2, Math.min(w - bw / 2 - 2, x));
      bubble.style.left = x.toFixed(1) + "px";
    }

    var bubbleAnim = null;
    function showBubble(p) {
      bubble.hidden = false;
      placeBubble(p);
      if (!reduced && bubble.animate && bubble.style.opacity !== "1") {
        if (bubbleAnim) bubbleAnim.cancel();
        bubbleAnim = bubble.animate(
          [{ opacity: 0, transform: "translate(-50%, 4px)" },
           { opacity: 1, transform: "translate(-50%, 0)" }],
          { duration: bubbleMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      }
    }

    function hideBubble() {
      if (bubbleAnim) { bubbleAnim.cancel(); bubbleAnim = null; }
      bubble.hidden = true;
      bubble.style.opacity = "";
    }

    function valueFromEvent(e) {
      var r = track.getBoundingClientRect();
      return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    }

    var scrubbing = false;

    function onMove(e) {
      var p = valueFromEvent(e);
      showBubble(p);
    }

    function onDown(e) {
      if (e.button !== 0) return;
      scrubbing = true;
      el.classList.add("is-scrubbing");
      value = valueFromEvent(e);
      paint();
      hideBubble();
      if (onInput) onInput(value);
      e.preventDefault();
    }

    function onDragMove(e) {
      if (!scrubbing) return;
      value = valueFromEvent(e);
      paint();
      if (onInput) onInput(value);
    }

    function onUp() {
      if (!scrubbing) return;
      scrubbing = false;
      el.classList.remove("is-scrubbing");
      if (onScrub) onScrub(value);
    }

    function onKey(e) {
      var step = e.shiftKey ? 0.1 : 0.05;
      if (e.key === "ArrowRight") value = Math.min(1, value + step);
      else if (e.key === "ArrowLeft") value = Math.max(0, value - step);
      else if (e.key === "Home") value = 0;
      else if (e.key === "End") value = 1;
      else return;
      e.preventDefault();
      paint();
      if (onInput) onInput(value);
      if (onScrub) onScrub(value);
    }

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onDragMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", function () { if (!scrubbing) hideBubble(); });
    el.addEventListener("keydown", onKey);
    global.addEventListener("blur", onUp);

    paint();

    return {
      el: el,
      value: function () { return value; },
      seek: function (p) { value = Math.max(0, Math.min(1, p)); paint(); },
      destroy: function () {
        global.removeEventListener("blur", onUp);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-videoscrubber", "is-scrubbing");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-valuemin");
        el.removeAttribute("aria-valuemax");
        el.removeAttribute("aria-valuenow");
        el.removeAttribute("aria-valuetext");
      },
      isRunning: function () { return scrubbing; }
    };
  }

  global.VideoScrubberLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
