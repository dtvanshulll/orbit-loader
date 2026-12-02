/*!
 * GooeyMorphLoader — a search that morphs: the round button stretches into a
 * field, its border-radius unwinding from a circle to a rounded rectangle, and
 * folds back when it is dismissed. SearchLoader widens a field that already
 * looks like a field; this one changes *shape*.
 * Sibling style module, container-based. Needs only gooeymorph.css.
 *
 *   var g = GooeyMorphLoader.create(el, { placeholder: "Search…" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   placeholder (default "Search…")
   *   durationMs  (default 460)
   *   width       (default 200)   open width, px
   *   onSubmit    (default null)  called with the query
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("GooeyMorphLoader.create: container not found");

    var doc = global.document;
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 460);
    var openWidth = Math.max(80, options.width != null ? options.width : 200);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-gooeymorph");
    el.style.setProperty("--tgm-duration", durationMs + "ms");
    el.style.setProperty("--tgm-width", openWidth + "px");
    el.innerHTML = "";

    var input = doc.createElement("input");
    var inputFade = null;
    input.type = "search";
    input.className = "tgm-input";
    input.setAttribute("aria-label", options.label || "Search");
    input.placeholder = options.placeholder || "Search\u2026";
    input.tabIndex = -1;

    var button = doc.createElement("button");
    button.type = "button";
    button.className = "tgm-button";
    button.setAttribute("aria-label", options.label || "Search");
    button.setAttribute("aria-expanded", "false");
    button.innerHTML = "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor'" +
      " stroke-width='2.1' stroke-linecap='round' aria-hidden='true'><circle cx='11' cy='11' r='6.5'/>" +
      "<path d='M16 16l4.5 4.5'/></svg>";

    el.appendChild(input);
    el.appendChild(button);

    var open = false;

    function set(next) {
      open = !!next;
      el.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", open ? "true" : "false");
      input.tabIndex = open ? 0 : -1;
      if (open) {
        input.focus();
        if (!reducedMotion) {
          var fade = input.animate([{ opacity: 0 }, { opacity: 1 }],
            { duration: Math.min(220, durationMs), easing: "ease-out" });
          // Tracked so destroy() can cancel an in-flight fade like every
          // value-control in the group does.
          inputFade = fade;
          fade.onfinish = function () { if (inputFade === fade) inputFade = null; };
        }
      } else if (input.value) {
        input.value = "";
      }
    }

    function submit() {
      if (typeof options.onSubmit === "function") options.onSubmit(input.value);
      if (input.value) set(false);
    }

    button.addEventListener("click", function () { open ? submit() : set(true); });
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { ev.preventDefault(); set(false); button.focus(); }
      else if (ev.key === "Enter") { ev.preventDefault(); submit(); }
    });

    return {
      el: el,
      input: input,
      button: button,
      open: function () { set(true); },
      close: function () { set(false); },
      isOpen: function () { return open; },
      query: function () { return input.value; },
      isRunning: function () { return false; },
      destroy: function () {
        if (inputFade) { inputFade.cancel(); inputFade = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-gooeymorph", "is-open");
        el.style.removeProperty("--tgm-duration");
        el.style.removeProperty("--tgm-width");
      }
    };
  }

  if (global.GooeyMorphLoader) {
    global.GooeyMorphLoader.create = create;
    global.GooeyMorphLoader.wrap = create;
  } else {
    global.GooeyMorphLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
