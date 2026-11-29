/*!
 * NotificationBadgeLoader — a count that bumps once when it changes, then
 * rests. The bump is the whole point: a badge that animates forever is a
 * demand for attention, while a badge that bumps when something arrives is
 * information.
 * Sibling style module, container-based. Needs only notificationbadge.css.
 *
 *   var b = NotificationBadgeLoader.create(el, { count: 3 });
 *   b.set(4);
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   count      (default 0)        number shown; 0 hides the badge
   *   max        (default 99)       above this it reads "99+"
   *   dot        (default false)    no number, just a dot
   *   durationMs (default 260)
   *   label      (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("NotificationBadgeLoader.create: container not found");

    var doc = global.document;
    var count = Math.max(0, Math.round(Number(options.count) || 0));
    var max = Math.max(1, options.max != null ? options.max : 99);
    var dot = !!options.dot;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 260);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-notificationbadge");
    if (dot) el.classList.add("is-dot");

    var badge = doc.createElement("span");
    badge.className = "tnb-badge";
    badge.setAttribute("aria-hidden", "true");
    el.appendChild(badge);

    var anim = null;

    function paint(bump) {
      var shown = count === 0 ? "" : (count > max ? max + "+" : String(count));
      badge.textContent = shown;
      badge.hidden = count === 0 && !dot;
      el.setAttribute("aria-label", options.label != null
        ? options.label + (count ? ": " + count : "")
        : (count ? count + " new" : "No new items"));
      el.setAttribute("data-count", String(count));
      if (!bump || reducedMotion || count === 0) return;
      anim = badge.animate(
        [{ transform: "scale(0.7)", opacity: 0.4 }, { transform: "scale(1.15)", opacity: 1, offset: 0.6 },
         { transform: "scale(1)", opacity: 1 }],
        { duration: durationMs, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "none" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    paint(false);

    return {
      el: el,
      badge: badge,
      value: function () { return count; },
      set: function (next) {
        var n = Math.max(0, Math.round(Number(next) || 0));
        if (n === count) return;
        count = n;
        paint(true);
      },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        if (badge.parentNode) badge.parentNode.removeChild(badge);
        el.classList.remove("orbit-loader-notificationbadge", "is-dot");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-count");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.NotificationBadgeLoader) {
    global.NotificationBadgeLoader.create = create;
    global.NotificationBadgeLoader.wrap = create;
  } else {
    global.NotificationBadgeLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
