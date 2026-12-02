/*!
 * IconButtonLoader — a small square icon button that answers a press with a
 * ring, not a bounce: the ring expands from the icon and fades, so the button
 * never moves under the pointer.
 * Sibling style module, container-based. Needs only iconbutton.css.
 *
 *   var b = IconButtonLoader.create(el, { label: "Settings" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   label      (default "Button")  accessible name
   *   tone       (default "neutral") "neutral" | "accent" | "danger"
   *   size       (default 30)        px
   *   durationMs (default 380)       one press ring
   *   onPress    (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("IconButtonLoader.create: container not found");

    var doc = global.document;
    var tone = ["neutral", "accent", "danger"].indexOf(options.tone) >= 0 ? options.tone : "neutral";
    var durationMs = Math.max(60, options.durationMs != null ? options.durationMs : 380);
    var size = Math.max(18, options.size != null ? options.size : 30);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-iconbutton", "tib-" + tone);
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", options.label || "Button");
    el.style.setProperty("--tib-size", size + "px");

    var ring = doc.createElement("span");
    ring.className = "tib-ring";
    ring.setAttribute("aria-hidden", "true");
    el.appendChild(ring);

    var anim = null;

    function press() {
      el.classList.add("is-pressed");
      global.setTimeout(function () { el.classList.remove("is-pressed"); }, 120);
      if (reducedMotion) return;
      if (anim) anim.cancel();
      anim = ring.animate(
        [{ transform: "scale(0.55)", opacity: 0.5 }, { transform: "scale(1.35)", opacity: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
      if (typeof options.onPress === "function") options.onPress();
    }

    function onKey(ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { ev.preventDefault(); press(); }
    }

    el.addEventListener("click", press);
    el.addEventListener("keydown", onKey);

    return {
      el: el,
      press: press,
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        el.removeEventListener("click", press);
        el.removeEventListener("keydown", onKey);
        if (ring.parentNode) ring.parentNode.removeChild(ring);
        el.classList.remove("orbit-loader-iconbutton", "tib-" + tone, "is-pressed");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-label");
        el.style.removeProperty("--tib-size");
      }
    };
  }

  if (global.IconButtonLoader) {
    global.IconButtonLoader.create = create;
    global.IconButtonLoader.wrap = create;
  } else {
    global.IconButtonLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
