/*!
 * ToggletipLoader — a disclosure bubble opened by a button, not by hover. The
 * difference from TooltipLoader is not cosmetic: hover tooltips are unreachable
 * by touch and keyboard, so anything with content in it has to be a toggletip.
 * Sibling style module, container-based. Needs only toggletip.css.
 *
 *   var t = ToggletipLoader.create(triggerEl, { content: "Only you can see this." });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   content   (default "")     text or HTML shown in the bubble
   *   label     (default null)   the trigger's accessible name
   *   placement (default "top")  "top" | "bottom"
   *   icon      (default true)   show the small "i" glyph inside the trigger
   *   onToggle  (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ToggletipLoader.create: trigger not found");

    var doc = global.document;
    var content = options.content != null ? String(options.content) : "";
    var placement = options.placement === "bottom" ? "bottom" : "top";

    el.classList.add("orbit-loader-toggletip", "ttt-" + placement);
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-expanded", "false");
    el.setAttribute("aria-haspopup", "dialog");
    if (options.label) el.setAttribute("aria-label", String(options.label));

    if (options.icon !== false && !el.hasChildNodes()) {
      el.innerHTML = "<svg viewBox='0 0 24 24' width='13' height='13' fill='none' stroke='currentColor'" +
        " stroke-width='2' stroke-linecap='round' aria-hidden='true'>" +
        "<circle cx='12' cy='12' r='9'/><path d='M12 11v5M12 8h.01'/></svg>";
    }

    var bubble = doc.createElement("div");
    bubble.className = "ttt-bubble";
    bubble.setAttribute("role", "dialog");
    bubble.hidden = true;
    bubble.innerHTML = content;
    el.appendChild(bubble);

    var open = false;
    var anim = null;

    function show() {
      if (open) return;
      open = true;
      bubble.hidden = false;
      el.setAttribute("aria-expanded", "true");
      if (!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        anim = bubble.animate(
          [{ opacity: 0, transform: "translateY(" + (placement === "top" ? "4px" : "-4px") + ") scale(0.97)" },
           { opacity: 1, transform: "none" }],
          { duration: 160, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        var mine = anim;
        anim.onfinish = function () { if (anim === mine) anim = null; };
      }
      if (typeof options.onToggle === "function") options.onToggle(true);
    }

    function hide() {
      if (!open) return;
      open = false;
      bubble.hidden = true;
      el.setAttribute("aria-expanded", "false");
      if (anim) { anim.cancel(); anim = null; }
      if (typeof options.onToggle === "function") options.onToggle(false);
    }

    function toggle() { if (open) hide(); else show(); }

    function onKey(ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
        ev.preventDefault();
        toggle();
      } else if (ev.key === "Escape" && open) {
        ev.preventDefault();
        hide();
        el.focus();
      }
    }

    function onDoc(ev) {
      if (open && !el.contains(ev.target)) hide();
    }

    el.addEventListener("click", toggle);
    el.addEventListener("keydown", onKey);
    doc.addEventListener("pointerdown", onDoc, true);

    return {
      el: el,
      bubble: bubble,
      open: show,
      close: hide,
      toggle: toggle,
      isOpen: function () { return open; },
      isRunning: function () { return !!anim; },
      destroy: function () {
        hide();
        el.removeEventListener("click", toggle);
        el.removeEventListener("keydown", onKey);
        doc.removeEventListener("pointerdown", onDoc, true);
        if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
        el.classList.remove("orbit-loader-toggletip", "ttt-top", "ttt-bottom");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-expanded");
        el.removeAttribute("aria-haspopup");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.ToggletipLoader) {
    global.ToggletipLoader.create = create;
    global.ToggletipLoader.wrap = create;
  } else {
    global.ToggletipLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
