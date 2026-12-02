/*!
 * CreditCardLoader — a payment card that turns over when the security code is
 * focused, and turns back when it loses focus. The back face is rendered, not
 * confused for the front: this is a visual aid on top of a normal form.
 * Sibling style module, container-based. Needs only creditcard.css.
 *
 *   var c = CreditCardLoader.create(el, { number: "4242 4242 4242 4242" });
 *   c.flip();
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   number   (default "•••• •••• •••• ••••")
   *   name     (default "CARDHOLDER")
   *   expiry   (default "MM/YY")
   *   brand    (default "VISA")
   *   durationMs (default 520)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CreditCardLoader.create: container not found");

    /* brand, number, name and expiry are consumer data — never reach
       markup unescaped */
    function esc(v) {
      return String(v == null ? "" : v).replace(/[&<>"']/g, function (ch) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
      });
    }

    var doc = global.document;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 520);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-creditcard");
    el.style.setProperty("--tcc-duration", durationMs + "ms");
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", "Payment card preview");
    el.innerHTML = "";

    var inner = doc.createElement("div");
    inner.className = "tcc-inner";

    var front = doc.createElement("div");
    front.className = "tcc-face tcc-front";
    front.innerHTML =
      "<div class='tcc-row'><span class='tcc-chip'></span><span class='tcc-brand'>" + esc(options.brand || "VISA") + "</span></div>" +
      "<div class='tcc-number'>" + esc(options.number || "\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022") + "</div>" +
      "<div class='tcc-row tcc-bottom'><span>" + esc(options.name || "CARDHOLDER") + "</span><span>" +
      esc(options.expiry || "MM/YY") + "</span></div>";

    var back = doc.createElement("div");
    back.className = "tcc-face tcc-back";
    back.innerHTML = "<div class='tcc-stripe'></div>" +
      "<div class='tcc-cvv'><span class='tcc-cvv-label'>CVV</span><span class='tcc-cvv-value'>\u2022\u2022\u2022</span></div>";

    inner.appendChild(front);
    inner.appendChild(back);
    el.appendChild(inner);

    var flipped = false;
    var anim = null;

    function set(next) {
      flipped = !!next;
      el.classList.toggle("is-flipped", flipped);
      if (anim) { anim.cancel(); anim = null; }
      if (!reducedMotion) {
        anim = inner.animate(
          [{ transform: "rotateY(" + (flipped ? 0 : 180) + "deg)" },
           { transform: "rotateY(" + (flipped ? 180 : 0) + "deg)" }],
          // fill: forwards, like every sibling — without it a cancelled
          // mid-flight animation could leave class and transform disagreeing.
          { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
        var mine = anim;
        anim.onfinish = function () { if (anim === mine) anim = null; };
      }
    }

    set(false);

    return {
      el: el,
      flip: function () { set(!flipped); },
      set: set,
      flipped: function () { return flipped; },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-creditcard", "is-flipped");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.style.removeProperty("--tcc-duration");
      }
    };
  }

  if (global.CreditCardLoader) {
    global.CreditCardLoader.create = create;
    global.CreditCardLoader.wrap = create;
  } else {
    global.CreditCardLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
