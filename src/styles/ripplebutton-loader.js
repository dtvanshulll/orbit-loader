/*!
 * RippleButtonLoader — the material press: a wave of colour leaves the exact
 * point you pressed, once, and fades. It rides on a real button, so the click,
 * the focus ring and the keyboard all keep working.
 * Sibling style module, container-based. Needs only ripplebutton.css.
 *
 *   var r = RippleButtonLoader.create(el, { color: "rgba(255,255,255,.3)" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   color      (default null)   ripple colour
   *   durationMs (default 520)
   *   keyboard   (default true)   ripple from the centre on Enter/Space
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("RippleButtonLoader.create: container not found");

    var doc = global.document;
    var durationMs = Math.max(80, options.durationMs != null ? options.durationMs : 520);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-ripplebutton");
    if (options.color) el.style.setProperty("--trb-color", String(options.color));

    var anims = [];

    function ripple(x, y) {
      if (reducedMotion) return;
      var rect = el.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height) * 2.1;
      var span = doc.createElement("span");
      span.className = "trb-ripple";
      span.style.width = size + "px";
      span.style.height = size + "px";
      span.style.left = (x - rect.left - size / 2) + "px";
      span.style.top = (y - rect.top - size / 2) + "px";
      el.appendChild(span);
      var anim = span.animate(
        [{ transform: "scale(0)", opacity: 0.55 }, { transform: "scale(1)", opacity: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      anim.onfinish = function () {
        if (span.parentNode) span.parentNode.removeChild(span);
        var i = anims.indexOf(anim); if (i >= 0) anims.splice(i, 1);
      };
      anims.push(anim);
    }

    function onDown(ev) { ripple(ev.clientX, ev.clientY); }

    function onKey(ev) {
      if (!options.keyboard === true) return;
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
        var rect = el.getBoundingClientRect();
        ripple(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    }

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("keydown", onKey);

    return {
      el: el,
      ripple: ripple,
      isRunning: function () { return anims.length > 0; },
      destroy: function () {
        for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
        anims = [];
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("keydown", onKey);
        el.classList.remove("orbit-loader-ripplebutton");
        el.style.removeProperty("--trb-color");
      }
    };
  }

  if (global.RippleButtonLoader) {
    global.RippleButtonLoader.create = create;
    global.RippleButtonLoader.wrap = create;
  } else {
    global.RippleButtonLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
