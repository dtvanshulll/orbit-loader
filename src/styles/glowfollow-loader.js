/*!
 * GlowFollowLoader — a radial glow that lives where the pointer is: the light
 * tracks the cursor across a card or a navbar instead of sitting in one corner.
 * Two custom properties and one gradient, so it costs nothing per frame.
 * Sibling style module, container-based. Needs only glowfollow.css.
 *
 *   var g = GlowFollowLoader.create(el, { color: "rgba(217,119,87,.22)" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   color  (default warm)   the glow colour
   *   size   (default 180)    px diameter of the light
   *   fade   (default 220)    ms for it to appear and leave
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("GlowFollowLoader.create: container not found");

    var size = Math.max(40, options.size != null ? options.size : 180);
    var fade = Math.max(0, options.fade != null ? options.fade : 220);

    el.classList.add("orbit-loader-glowfollow");
    el.style.setProperty("--tgf-size", size + "px");
    el.style.setProperty("--tgf-fade", fade + "ms");
    if (options.color) el.style.setProperty("--tgf-color", String(options.color));

    function move(ev) {
      // Coalesced events (OPTIMISATIONS.md #3): the glow tracks the
      // pointer's latest position within the burst.
      if (ev.getCoalescedEvents) {
        var co = ev.getCoalescedEvents();
        if (co && co.length) ev = co[co.length - 1];
      }
      var rect = el.getBoundingClientRect();
      el.style.setProperty("--tgf-x", (ev.clientX - rect.left) + "px");
      el.style.setProperty("--tgf-y", (ev.clientY - rect.top) + "px");
      el.classList.add("is-lit");
    }

    function leave() { el.classList.remove("is-lit"); }

    el.addEventListener("pointerenter", move);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    // Alt-tab while lit leaves the glow stuck on — un-light it.
    function onBlur() { if (el.classList.contains("is-lit")) leave(); }
    global.addEventListener("blur", onBlur);

    return {
      el: el,
      lit: function () { return el.classList.contains("is-lit"); },
      /** Truthful: nothing animates on its own, the gradient follows a pointer. */
      isRunning: function () { return false; },
      destroy: function () {
        global.removeEventListener("blur", onBlur);
        el.removeEventListener("pointerenter", move);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        el.classList.remove("orbit-loader-glowfollow", "is-lit");
        el.style.removeProperty("--tgf-size");
        el.style.removeProperty("--tgf-fade");
        el.style.removeProperty("--tgf-x");
        el.style.removeProperty("--tgf-y");
        el.style.removeProperty("--tgf-color");
      }
    };
  }

  if (global.GlowFollowLoader) {
    global.GlowFollowLoader.create = create;
    global.GlowFollowLoader.wrap = create;
  } else {
    global.GlowFollowLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
