/*!
 * PopoverLoader — an anchored panel that holds real content: press the trigger,
 * the panel opens under it with an arrow, focus moves inside, Escape closes and
 * returns focus. Unlike ToggletipLoader it is for a form or a small menu, so it
 * takes the focus rather than sitting behind it.
 * Sibling style module, container-based. Needs only popover.css.
 *
 *   var p = PopoverLoader.create(triggerEl, { content: "<p>…</p>" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   content   (default "")    the panel's HTML
   *   label     (default null)  accessible name for the panel
   *   placement (default "bottom")  "bottom" | "top"
   *   onOpen    (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("PopoverLoader.create: trigger not found");

    var doc = global.document;
    var placement = options.placement === "top" ? "top" : "bottom";

    el.classList.add("orbit-loader-popover", "tpv-" + placement);
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-expanded", "false");
    el.setAttribute("aria-haspopup", "dialog");

    var panel = doc.createElement("div");
    panel.className = "tpv-panel";
    panel.setAttribute("role", "dialog");
    if (options.label) panel.setAttribute("aria-label", String(options.label));
    panel.hidden = true;
    panel.innerHTML = options.content || "";
    el.appendChild(panel);

    var open = false;

    var openAnim = null, closeAnim = null;
    // Read once at creation like every overlay sibling — popover was the
    // one style in the group that never checked prefers-reduced-motion.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    /* The family entrance (tooltip, dropdown and contextmenu all share it):
       the panel scales from the edge it was triggered from, so the popup
       reads as coming FROM its trigger rather than appearing from nowhere.
       Exits run shorter than enters. */
    var EASE_OUT = "cubic-bezier(0.2, 0, 0.2, 1)";

    function show() {
      if (open) return;
      open = true;
      if (closeAnim) { closeAnim.cancel(); closeAnim = null; }
      panel.hidden = false;
      // Viewport-aware flip (OPTIMISATIONS.md #9): when the preferred side
      // has no room, open to the other side instead of off-screen. Measured
      // while visible, before the entrance transition.
      var r = el.getBoundingClientRect();
      var ph = panel.offsetHeight;
      var roomBelow = window.innerHeight - r.bottom >= ph + 12;
      var roomAbove = r.top >= ph + 12;
      var wanted = placement;
      if (wanted === "bottom" && !roomBelow && roomAbove) wanted = "top";
      if (wanted === "top" && !roomAbove && roomBelow) wanted = "bottom";
      el.classList.toggle("tpv-top", wanted === "top");
      el.classList.toggle("tpv-bottom", wanted === "bottom");
      panel.style.transformOrigin = wanted === "top" ? "bottom center" : "top center";
      if (reducedMotion) {
        el.setAttribute("aria-expanded", "true");
        var f0 = panel.querySelector("input, button, a, select, textarea, [tabindex]");
        if (f0) f0.focus();
        if (typeof options.onOpen === "function") options.onOpen();
        return;
      }
      openAnim = panel.animate(
        [{ opacity: 0, transform: "scale(0.98)" }, { opacity: 1, transform: "none" }],
        { duration: 180, easing: EASE_OUT });
      el.setAttribute("aria-expanded", "true");
      var focusable = panel.querySelector("input, button, a, select, textarea, [tabindex]");
      if (focusable) focusable.focus();
      if (typeof options.onOpen === "function") options.onOpen();
    }

    function hide() {
      if (!open) return;
      open = false;
      if (openAnim) { openAnim.cancel(); openAnim = null; }
      if (reducedMotion) {
        panel.hidden = true;
      } else {
        closeAnim = panel.animate(
          [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.98)" }],
          { duration: 130, easing: EASE_OUT });
        closeAnim.onfinish = function () {
          panel.hidden = true;
          closeAnim = null;
        };
      }
      el.setAttribute("aria-expanded", "false");
      // Focus returns to the trigger on every close path, not just the
      // Escape branch — command-loader's unconditional trigger.focus() is
      // the model; outside-click and re-click closes otherwise strand a
      // keyboard user inside the panel that just vanished.
      el.focus();
    }

    el.addEventListener("click", function (ev) {
      if (panel.contains(ev.target)) return;
      open ? hide() : show();
    });

    el.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
        ev.preventDefault();
        open ? hide() : show();
      } else if (ev.key === "Escape" && open) {
        ev.preventDefault();
        hide();
        el.focus();
      }
    });

    var onDocPointer = function (ev) {
      if (open && !el.contains(ev.target)) hide();
    };
    doc.addEventListener("pointerdown", onDocPointer, true);

    return {
      el: el,
      panel: panel,
      open: show,
      close: hide,
      toggle: function () { open ? hide() : show(); },
      isOpen: function () { return open; },
      isRunning: function () { return false; },
      destroy: function () {
        hide();
        // destroy() can land mid-animation: cancel both explicitly
        // instead of trusting hide()'s own bookkeeping.
        if (openAnim) { openAnim.cancel(); openAnim = null; }
        if (closeAnim) { closeAnim.cancel(); closeAnim = null; }
        doc.removeEventListener("pointerdown", onDocPointer, true);
        if (panel.parentNode) panel.parentNode.removeChild(panel);
        el.classList.remove("orbit-loader-popover", "tpv-top", "tpv-bottom");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-expanded");
        el.removeAttribute("aria-haspopup");
      }
    };
  }

  if (global.PopoverLoader) {
    global.PopoverLoader.create = create;
    global.PopoverLoader.wrap = create;
  } else {
    global.PopoverLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
