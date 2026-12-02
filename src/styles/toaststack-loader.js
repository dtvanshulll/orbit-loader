/*!
 * ToastStackLoader — several toasts at once, newest on top, oldest dismissed
 * first, each with its own timer bar. ToastLoader animates one toast; a stack is
 * the queue around it, and the queue is where the bugs live (duplicates,
 * timers that outlive the element, dismissals that renumber).
 * Sibling style module, container-based. Needs only toaststack.css.
 *
 *   var s = ToastStackLoader.create(el, { max: 3 });
 *   s.push({ text: "Saved", tone: "success" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   max        (default 3)     how many are visible at once
   *   durationMs (default 1000)  the timer bar's length per toast
   *                              tones are success | error | warning | info
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ToastStackLoader.create: container not found");

    /* toast text is data, not markup — never reaches innerHTML unescaped */
    function esc(v) {
      return String(v == null ? "" : v).replace(/[&<>"']/g, function (ch) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
      });
    }

    var doc = global.document;
    var max = Math.max(1, options.max != null ? options.max : 3);
    var durationMs = Math.max(200, options.durationMs != null ? options.durationMs : 1000);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-toaststack");
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    el.setAttribute("aria-relevant", "add remove");

    var toasts = [];

    function dismiss(id, immediate) {
      var at = -1;
      for (var i = 0; i < toasts.length; i++) if (toasts[i].id === id) at = i;
      if (at < 0) return;
      var entry = toasts[at];
      if (entry.timer) { global.clearTimeout(entry.timer); entry.timer = null; }
      if (entry.anim) { entry.anim.cancel(); entry.anim = null; }
      entry.node.classList.add("is-leaving");
      var gone = function () {
        if (entry.node.parentNode) entry.node.parentNode.removeChild(entry.node);
        var idx = toasts.indexOf(entry);
        if (idx >= 0) toasts.splice(idx, 1);
      };
      if (reducedMotion || immediate) gone();
      else global.setTimeout(gone, 160);
    }

    function push(toast) {
      var id = String(Date.now()) + "-" + String(Math.random()).slice(2, 7);
      var tone = ["success", "error", "warning", "info"].indexOf(toast && toast.tone) >= 0 ? toast.tone : "info";
      var node = doc.createElement("div");
      node.className = "tts-toast tts-" + tone;
      node.setAttribute("data-id", id);
      node.innerHTML = "<span class='tts-text'>" + esc(toast && toast.text) + "</span>" +
        "<button type='button' class='tts-close' aria-label='Dismiss'>" +
        "<svg viewBox='0 0 24 24' width='12' height='12' aria-hidden='true'>" +
        "<path d='M6 6 L18 18 M18 6 L6 18' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'/>" +
        "</svg></button>" +
        "<span class='tts-timer' aria-hidden='true'></span>";
      el.appendChild(node);

      var entry = { id: id, node: node, timer: null, anim: null };
      toasts.push(entry);

      node.querySelector(".tts-close").addEventListener("click", function () { dismiss(id); });

      if (!reducedMotion) {
        entry.anim = node.animate(
          [{ opacity: 0, transform: "translateY(6px) scale(0.98)" }, { opacity: 1, transform: "none" }],
          { duration: 160, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        var bar = node.querySelector(".tts-timer");
        bar.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
          { duration: durationMs, easing: "linear", fill: "forwards" });
      }

      if (toast && toast.sticky !== true) {
        entry.timer = global.setTimeout(function () { dismiss(id); }, durationMs);
      }

      // keep at most `max` on screen: the oldest goes first
      // trim synchronously: a deferred removal would never shorten the list
      while (toasts.length > max) dismiss(toasts[0].id, true);
      return id;
    }

    function clear(immediate) {
      toasts.slice().forEach(function (t) { dismiss(t.id, immediate); });
    }

    return {
      el: el,
      push: push,
      dismiss: dismiss,
      clear: clear,
      count: function () { return toasts.length; },
      ids: function () {
        return toasts.map(function (t) { return t.id; });
      },
      isRunning: function () {
        for (var i = 0; i < toasts.length; i++) if (toasts[i].timer) return true;
        return false;
      },
      destroy: function () {
        // immediate: destroy() must synchronously empty the container —
        // the deferred 160ms fade-out would leave nodes a caller reading
        // el.children right after destroy() can still see.
        clear(true);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-toaststack");
        el.removeAttribute("role");
        el.removeAttribute("aria-live");
        el.removeAttribute("aria-relevant");
      }
    };
  }

  if (global.ToastStackLoader) {
    global.ToastStackLoader.create = create;
    global.ToastStackLoader.wrap = create;
  } else {
    global.ToastStackLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
