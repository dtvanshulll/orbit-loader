/*!
 * AvatarLoader — the avatar and avatar group: a face/initials disc whose
 * presence ring draws itself on arrival, and a stack of discs that
 * overlaps quietly and fans out when you reach for it.
 * Sibling style module, container-based. Needs only avatar.css; does NOT
 * require orbit-loader.js.
 *
 * Single avatar:
 *   var av = AvatarLoader.create(el, { initials: "AS", presence: "online" });
 *   av.setPresence("busy");   // ring re-draws in the new status colour
 *
 * Group:
 *   AvatarLoader.create(el, { initials: ["AS","MK","JD","LP"], spill: 2 });
 *   // the stack overlaps; hover/focus fans it out; +2 signals the rest
 *
 * Reduction: reduced motion is checked once at creation — the ring is
 * painted solid and the stack sits in its resting overlap.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var STATUS = { online: 1, busy: 1, away: 1, offline: 1 };

  /**
   * Turn `el` (element or selector) into an avatar, or into an avatar
   * group when `initials` is an array.
   *
   * options:
   *   initials  (required)   a string for one avatar, an array for a group
   *   presence  (default null)  'online' | 'busy' | 'away' | 'offline';
   *                          draws a ring around the disc with a status
   *                          dot at its foot. null = no status
   *   size      (default 44)    disc diameter, px
   *   overlap   (default 0.32)  group only: how much neighbours overlap,
   *                          as a fraction of the size
   *   spill     (default 0)     group only: how many more people the
   *                          "+N" disc stands for
   *   label     (default none)  accessible name; required for a lone
   *                          avatar with initials (they are decoration)
   *   color     (default null)  accent for the ring and the monogram tint
   *   durationMs(default 520)   the ring draw / stack settle
   *   autoStart (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("AvatarLoader.create: container not found");
    var initials = options.initials;
    if (initials == null || (typeof initials !== "string" && !initials.length)) {
      throw new Error("AvatarLoader.create: options.initials is required (a string, or an array for a group)");
    }

    var group = typeof initials !== "string";
    var list = group ? initials.slice(0) : [initials];
    var size = Math.max(16, options.size != null ? options.size : 44);
    var overlap = Math.max(0, Math.min(0.7, options.overlap != null ? options.overlap : 0.32));
    var spill = Math.max(0, options.spill != null ? options.spill : 0);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 520);
    var presence = STATUS[options.presence] ? options.presence : null;
    var autoStart = options.autoStart !== false;

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-avatar");
    if (group) el.classList.add("tav-group");

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("tav-no-anim");

    /* ---- discs ---- */
    var discs = [];
    var ringEls = [];

    function makeDisc(text, isSpill, index) {
      var disc = global.document.createElement("span");
      disc.className = "tav-disc" + (isSpill ? " tav-spill" : "");
      disc.style.width = size + "px";
      disc.style.height = size + "px";
      disc.style.fontSize = Math.round(size * 0.36) + "px";
      if (group) {
        // The stack overlaps by a fraction of the size; the first disc
        // sets the visual left edge and each next one tucks under it.
        disc.style.marginLeft = index === 0 ? "0px" : (-size * overlap) + "px";
        disc.style.zIndex = String(list.length - index);
      }
      disc.setAttribute("aria-hidden", isSpill ? "false" : "true");
      disc.textContent = text;
      el.appendChild(disc);
      discs.push(disc);
      return disc;
    }

    for (var i = 0; i < list.length; i++) makeDisc(String(list[i]).slice(0, 3), false, i);
    if (group && spill > 0) makeDisc("+" + spill, true, list.length);

    // A lone avatar carries the name; a group is a list of names.
    if (options.label != null) el.setAttribute("aria-label", options.label);
    if (group) {
      el.setAttribute("role", "list");
      for (var li = 0; li < discs.length; li++) {
        discs[li].setAttribute("role", "listitem");
        discs[li].setAttribute("aria-hidden", "false");
      }
    } else if (options.label == null) {
      // Without a label the initials would be the only content and they
      // are already hidden from AT — say who it is instead of nothing.
      el.setAttribute("aria-label", String(list[0]));
    }

    /* ---- presence ring: a stroke path that draws itself ---- */
    var ringSvg = null;
    var ringPath = null;
    var dotEl = null;

    function buildRing() {
      var box = size + 8;
      ringSvg = global.document.createElementNS(SVG_NS, "svg");
      ringSvg.setAttribute("viewBox", "0 0 " + box + " " + box);
      ringSvg.setAttribute("width", String(box));
      ringSvg.setAttribute("height", String(box));
      ringSvg.setAttribute("aria-hidden", "true");
      ringSvg.setAttribute("class", "tav-ring");
      ringPath = global.document.createElementNS(SVG_NS, "circle");
      ringPath.setAttribute("cx", String(box / 2));
      ringPath.setAttribute("cy", String(box / 2));
      ringPath.setAttribute("r", String(size / 2 + 1.5));
      ringPath.setAttribute("class", "tav-ring-path");
      ringPath.setAttribute("data-presence", presence || "offline");
      ringSvg.appendChild(ringPath);
      el.appendChild(ringSvg);
      dotEl = global.document.createElement("span");
      dotEl.className = "tav-dot";
      dotEl.setAttribute("data-presence", presence || "offline");
      dotEl.setAttribute("aria-hidden", "true");
      el.appendChild(dotEl);
      ringEls.push(ringPath);
    }

    if (presence) buildRing();

    var running = false;
    var anims = [];

    function track(a) {
      anims.push(a);
      a.addEventListener("finish", function () {
        var idx = anims.indexOf(a);
        if (idx >= 0) anims.splice(idx, 1);
      });
      return a;
    }

    /** Draw the presence ring once — the arrival's one flourish. */
    function drawRing() {
      if (!ringPath || reducedMotion) return;
      var len = 0;
      try { len = ringPath.getTotalLength(); } catch (e) { len = 0; }
      if (!len) return;
      ringPath.style.strokeDasharray = len + " " + len;
      ringPath.style.strokeDashoffset = String(len);
      track(ringPath.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: durationMs * 0.8, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }
      ));
      if (dotEl) {
        track(dotEl.animate(
          [{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }],
          { duration: durationMs * 0.45, delay: durationMs * 0.5,
            easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "forwards" }
        ));
      }
    }

    /** Group settle: discs arrive in order, each one small then whole. */
    function settleStack() {
      if (reducedMotion) return;
      for (var i = 0; i < discs.length; i++) {
        track(discs[i].animate(
          [{ transform: "scale(0.86)", opacity: 0.4 }, { transform: "scale(1)", opacity: 1 }],
          { duration: Math.round(durationMs * 0.6), delay: i * 60,
            easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }
        ));
      }
    }

    function play() {
      if (reducedMotion) return;
      running = true;
      drawRing();
      settleStack();
      global.setTimeout(function () { running = false; },
        Math.round(durationMs * 1.2) + (group ? discs.length * 60 : 0));
    }

    /** Change the status: the ring redraws in the new colour. */
    function setPresence(status) {
      if (!STATUS[status]) return;
      presence = status;
      if (!ringPath) { buildRing(); }
      ringPath.setAttribute("data-presence", status);
      if (dotEl) dotEl.setAttribute("data-presence", status);
      // Re-read the media query here: setPresence is user-triggered and
      // infrequent, and the OS setting can flip after creation — the
      // creation-time snapshot would otherwise decide redraws forever.
      var motionAllowed = !(global.matchMedia &&
        global.matchMedia("(prefers-reduced-motion: reduce)").matches);
      if (motionAllowed) {
        ringPath.style.strokeDasharray = "";
        ringPath.style.strokeDashoffset = "";
      }
      drawRing();
    }

    function presenceNow() { return presence; }

    /* ---- group spread on hover / focus ---- */
    function setSpread(on) {
      el.classList.toggle("tav-spread", !!on);
    }
    function onEnter() { setSpread(true); }
    function onLeave() { setSpread(false); }
    if (group) {
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
      el.addEventListener("focusin", onEnter);
      el.addEventListener("focusout", onLeave);
    }

    // A gated card still shows its status: the ring is painted solid
    // rather than left undrawn, so an avatar at rest never looks statusless.
    if (autoStart) play();
    else if (ringPath) {
      ringPath.style.strokeDasharray = "";
      ringPath.style.strokeDashoffset = "";
    }

    function destroy() {
      running = false;
      while (anims.length) {
        var a = anims.pop();
        if (a && a.cancel) a.cancel();
      }
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("focusin", onEnter);
      el.removeEventListener("focusout", onLeave);
      for (var d = 0; d < discs.length; d++) {
        if (discs[d].parentNode) discs[d].parentNode.removeChild(discs[d]);
      }
      if (ringSvg && ringSvg.parentNode) ringSvg.parentNode.removeChild(ringSvg);
      if (dotEl && dotEl.parentNode) dotEl.parentNode.removeChild(dotEl);
      el.classList.remove("orbit-loader-avatar", "tav-group", "tav-spread", "tav-no-anim");
      el.removeAttribute("role");
      el.removeAttribute("aria-label");
      if (options.color != null) el.style.color = prevColor;
    }

    function isRunning() { return running || anims.length > 0; }

    return {
      el: el,
      discs: discs,
      setPresence: setPresence,
      presence: presenceNow,
      spread: setSpread,
      play: play,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.AvatarLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
