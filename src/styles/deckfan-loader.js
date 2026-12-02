/*!
 * DeckFanLoader — a trigger that fans a deck of cards out above it, then takes
 * them back when pressed again. SpeedDialLoader fans *buttons* in an arc; this
 * fans *cards* on a shared origin with their own rotations, which is the
 * "what's in here" gesture.
 * Sibling style module, container-based. Needs only deckfan.css.
 *
 *   var d = DeckFanLoader.create(el, { cards: [{ label }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   cards    (default [])   [{ label, image }]
   *   spread   (default 12)   degrees between cards
   *   durationMs (default 320)
   *   label    (default "Open")
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("DeckFanLoader.create: container not found");

    /* consumer data (image URLs, labels) never reaches markup unescaped */
    function esc(v) {
      return String(v == null ? "" : v).replace(/[&<>"']/g, function (ch) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
      });
    }

    var doc = global.document;
    var cards = options.cards || [{ label: "One" }, { label: "Two" }, { label: "Three" }];
    var spread = options.spread != null ? Number(options.spread) : 12;
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 320);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-deckfan");
    el.style.setProperty("--tdf-duration", durationMs + "ms");
    el.innerHTML = "";

    var deck = doc.createElement("div");
    deck.className = "tdf-deck";
    deck.setAttribute("aria-hidden", "true");

    var nodes = cards.map(function (card, i) {
      var node = doc.createElement("div");
      node.className = "tdf-card";
      node.style.setProperty("--tdf-i", String(i));
      node.style.setProperty("--tdf-rot", ((i - (cards.length - 1) / 2) * spread).toFixed(2) + "deg");
      node.innerHTML = card.image
        ? "<img src='" + esc(card.image) + "' alt=''>"
        : "<span>" + esc(card.label) + "</span>";
      deck.appendChild(node);
      return node;
    });

    var trigger = doc.createElement("button");
    trigger.type = "button";
    trigger.className = "tdf-trigger";
    trigger.setAttribute("aria-expanded", "false");
    trigger.textContent = options.label || "Open";

    el.appendChild(deck);
    el.appendChild(trigger);

    var open = false;

    function set(next) {
      open = !!next;
      el.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      if (reducedMotion) return;
      nodes.forEach(function (node, i) {
        node.animate(
          open
            ? [{ transform: "rotate(0deg) translateY(0)", opacity: 0.6 },
               { transform: "rotate(var(--tdf-rot)) translateY(-6px)", opacity: 1 }]
            : [{ transform: "rotate(var(--tdf-rot)) translateY(-6px)", opacity: 1 },
               { transform: "rotate(0deg) translateY(0)", opacity: 0.6 }],
          { duration: durationMs, delay: i * 26, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      });
    }

    trigger.addEventListener("click", function () { set(!open); });

    return {
      el: el,
      trigger: trigger,
      cards: nodes,
      open: function () { set(true); },
      close: function () { set(false); },
      toggle: function () { set(!open); },
      isOpen: function () { return open; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-deckfan", "is-open");
        // Remove only the property this module set — removeAttribute
        // ("style") also wiped any inline style the caller had on the
        // container before create().
        el.style.removeProperty("--tdf-duration");
      }
    };
  }

  if (global.DeckFanLoader) {
    global.DeckFanLoader.create = create;
    global.DeckFanLoader.wrap = create;
  } else {
    global.DeckFanLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
