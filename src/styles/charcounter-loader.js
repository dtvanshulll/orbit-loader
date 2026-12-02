/*!
 * CharCounterLoader — a live "182 / 200" under a field, warm past 80% and red
 * when it is over. It counts characters, not words, because that is what a
 * limit usually is; the reader hears the number through aria-live, politely.
 * Sibling style module, container-based. Needs only charcounter.css.
 *
 *   var c = CharCounterLoader.create(el, { target: textarea, max: 200 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   target (default null)   the field to watch (selector or element)
   *   max    (default 280)    the limit
   *   warnAt (default 0.8)    fraction of max at which it turns warm
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CharCounterLoader.create: container not found");

    var doc = global.document;
    var target = options.target;
    if (typeof target === "string") target = doc.querySelector(target);
    if (!target) throw new Error("CharCounterLoader.create: target field not found");

    var max = Math.max(1, options.max != null ? options.max : 280);
    var warnAt = Math.min(1, Math.max(0, options.warnAt != null ? options.warnAt : 0.8));

    el.classList.add("orbit-loader-charcounter");
    el.setAttribute("aria-live", "polite");

    var used = doc.createElement("span");
    used.className = "tcc-used";
    var limit = doc.createElement("span");
    limit.className = "tcc-limit";

    el.appendChild(used);
    el.appendChild(limit);

    function update() {
      var n = target.value ? target.value.length : 0;
      used.textContent = String(n);
      limit.textContent = " / " + max;
      var ratio = n / max;
      el.classList.toggle("is-warm", ratio >= warnAt && ratio <= 1);
      el.classList.toggle("is-over", ratio > 1);
      // An empty aria-describedby is invalid ARIA (a reference to
      // nothing); only wire it up when the counter actually has an id.
      if (el.id) target.setAttribute("aria-describedby", el.id);
      el.setAttribute("data-count", String(n));
    }

    target.addEventListener("input", update);
    update();

    return {
      el: el,
      count: function () { return target.value ? target.value.length : 0; },
      update: update,
      isRunning: function () { return false; },
      destroy: function () {
        target.removeEventListener("input", update);
        target.removeAttribute("aria-describedby");
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-charcounter", "is-warm", "is-over");
        el.removeAttribute("aria-live");
        el.removeAttribute("data-count");
      }
    };
  }

  if (global.CharCounterLoader) {
    global.CharCounterLoader.create = create;
    global.CharCounterLoader.wrap = create;
  } else {
    global.CharCounterLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
