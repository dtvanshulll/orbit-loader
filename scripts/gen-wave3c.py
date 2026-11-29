# gen-wave3c.py — the toast stack (the twelfth wave-3 component).
import io

JS = r'''/*!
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
   *   tones      (default {})    accepted: success, error, info
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ToastStackLoader.create: container not found");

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

    function dismiss(id) {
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
      if (reducedMotion) gone();
      else global.setTimeout(gone, 160);
    }

    function push(toast) {
      var id = String(Date.now()) + "-" + String(Math.random()).slice(2, 7);
      var tone = ["success", "error", "info"].indexOf(toast && toast.tone) >= 0 ? toast.tone : "info";
      var node = doc.createElement("div");
      node.className = "tts-toast tts-" + tone;
      node.setAttribute("data-id", id);
      node.innerHTML = "<span class='tts-text'>" + String((toast && toast.text) || "") + "</span>" +
        "<button type='button' class='tts-close' aria-label='Dismiss'>&times;</button>" +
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
      while (toasts.length > max) dismiss(toasts[0].id);
      return id;
    }

    function clear() {
      toasts.slice().forEach(function (t) { dismiss(t.id); });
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
        clear();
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
'''

CSS = '''/* ToastStackLoader — newest at the bottom of the stack, oldest leaves first. */

.orbit-loader-toaststack {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.tts-toast {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  overflow: hidden;
  padding: 8px 10px 9px;
  border-radius: 8px;
  border: 1px solid var(--tl-border, #33312c);
  background: #1c1b19;
  color: var(--tl-text, #faf9f5);
  font: 400 11px/1.5 var(--tl-font-head, "Poppins", Arial, sans-serif);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
  transition: opacity 160ms ease, transform 160ms ease;
}

.tts-toast.is-leaving { opacity: 0; transform: translateY(4px); }

.tts-toast::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #6a9bcc;
}

.tts-success::before { background: #788c5d; }
.tts-error::before { background: #e5484d; }

.tts-text { flex: 1 1 auto; min-width: 0; }

.tts-close {
  flex: none;
  padding: 0 2px;
  border: 0;
  background: transparent;
  color: #8f8d84;
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
}

.tts-close:hover { color: var(--tl-text, #faf9f5); }
.tts-close:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 1px; border-radius: 3px; }

/* The timer is a scale-X bar pinned to the bottom edge: no layout cost. */
.tts-timer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1.5px;
  background: rgba(255, 255, 255, 0.22);
  transform-origin: left center;
}

@media (prefers-reduced-motion: reduce) {
  .tts-toast { transition: none; }
}
'''

io.open("src/styles/toaststack-loader.js", "w", encoding="utf-8", newline="\n").write(JS)
io.open("src/css/toaststack.css", "w", encoding="utf-8", newline="\n").write(CSS)
print("wrote toaststack")
