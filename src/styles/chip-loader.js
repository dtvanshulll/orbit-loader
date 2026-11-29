/*!
 * ChipLoader — a compact pill for a tag, a filter or an entity, with an
 * optional remove button that is a real keyboard target. It exists because a
 * "tag" is not a badge: a badge labels, a chip can be dismissed.
 * Sibling style module, container-based. Needs only chip.css.
 *
 *   var c = ChipLoader.create(el, { label: "Design", removable: true,
 *                                   onRemove: function () {} });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   label      (default "")     the chip's text
   *   tone       (default "neutral") "neutral" | "accent" | "ok" | "warn"
   *   removable  (default false)  show the remove button
   *   avatar     (default null)   a short string or initials shown first
   *   onRemove   (default null)   called after the chip is removed
   *   removeLabel(default "Remove")
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ChipLoader.create: container not found");

    var doc = global.document;
    var label = options.label != null ? String(options.label) : "";
    var tone = ["neutral", "accent", "ok", "warn"].indexOf(options.tone) >= 0 ? options.tone : "neutral";
    var removable = !!options.removable;

    el.classList.add("orbit-loader-chip", "tchip-" + tone);
    el.setAttribute("data-tone", tone);

    if (options.avatar) {
      var av = doc.createElement("span");
      av.className = "tchip-avatar";
      av.textContent = String(options.avatar);
      av.setAttribute("aria-hidden", "true");
      el.appendChild(av);
    }

    var text = doc.createElement("span");
    text.className = "tchip-label";
    text.textContent = label;
    el.appendChild(text);

    var close = null;
    if (removable) {
      close = doc.createElement("button");
      close.type = "button";
      close.className = "tchip-remove";
      close.setAttribute("aria-label", (options.removeLabel || "Remove") + " " + label);
      close.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
        " stroke-width='2.4' stroke-linecap='round' aria-hidden='true'><path d='M6 6l12 12M18 6L6 18'/></svg>";
      close.addEventListener("click", function (ev) {
        ev.stopPropagation();
        api.remove();
      });
      el.appendChild(close);
    }

    var api = {
      el: el,
      label: function () { return label; },
      setLabel: function (next) {
        label = String(next);
        text.textContent = label;
        if (close) close.setAttribute("aria-label", (options.removeLabel || "Remove") + " " + label);
      },
      setTone: function (next) {
        if (["neutral", "accent", "ok", "warn"].indexOf(next) < 0) return;
        el.classList.remove("tchip-" + tone);
        tone = next;
        el.classList.add("tchip-" + tone);
        el.setAttribute("data-tone", tone);
      },
      remove: function () {
        el.classList.add("is-leaving");
        var done = function () {
          if (el.parentNode) el.parentNode.removeChild(el);
          if (typeof options.onRemove === "function") options.onRemove(label);
        };
        if (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) done();
        else global.setTimeout(done, 140);
      },
      /** Truthful: a chip has no animation of its own. */
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-chip", "tchip-" + tone, "is-leaving");
        el.removeAttribute("data-tone");
      }
    };
    return api;
  }

  if (global.ChipLoader) {
    global.ChipLoader.create = create;
    global.ChipLoader.wrap = create;
  } else {
    global.ChipLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
