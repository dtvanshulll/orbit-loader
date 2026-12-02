/*!
 * FabLoader — a floating action button that opens into its actions. The
 * actions fan out with a stagger and are hidden from the tab order while
 * closed, which is what makes an expanding FAB usable with a keyboard.
 * Sibling style module, container-based. Needs only fab.css.
 *
 *   var f = FabLoader.create(el, { actions: [{ label, icon }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   actions  (default [])    [{ label, icon: "<svg path d>" }]
   *   label    (default "Actions")
   *   durationMs(default 260)
   *   onOpen   (default null)   called when the fan opens
   *   onClose  (default null)   called when it closes
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("FabLoader.create: container not found");

    var doc = global.document;
    var actions = options.actions || [];
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 260);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-fab");
    el.innerHTML = "";

    var list = doc.createElement("div");
    list.className = "tfab-list";
    list.setAttribute("role", "menu");
    list.setAttribute("aria-label", options.label || "Actions");

    var items = actions.map(function (a, i) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "tfab-action";
      b.setAttribute("role", "menuitem");
      b.setAttribute("tabindex", "-1");
      b.style.setProperty("--tfab-i", String(i));
      if (a.icon) {
        b.innerHTML = "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor'" +
          " stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + a.icon + "'/></svg>" +
          "<span>" + String(a.label || "Action") + "</span>";
      } else {
        b.textContent = String(a.label || "Action");
      }
      b.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (typeof a.onClick === "function") a.onClick();
        close();
      });
      list.appendChild(b);
      return b;
    });

    var trigger = doc.createElement("button");
    trigger.type = "button";
    trigger.className = "tfab-trigger";
    trigger.setAttribute("aria-label", options.label || "Actions");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-haspopup", "menu");
    trigger.innerHTML = "<svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor'" +
      " stroke-width='2.2' stroke-linecap='round' aria-hidden='true'><path d='M12 6v12M6 12h12'/></svg>";

    var plus = trigger.querySelector("svg");
    el.appendChild(list);
    el.appendChild(trigger);

    var open = false;

    // Tracked so destroy() can cancel an in-flight fan instead of
    // relying on DOM removal to stop the animations.
    var anims = [];

    function track(a) { anims.push(a); return a; }

    function openMenu() {
      if (open) return;
      open = true;
      el.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      items.forEach(function (b) { b.setAttribute("tabindex", "0"); });
      if (!reducedMotion) {
        track(plus.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(135deg)" }],
          { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }));
        items.forEach(function (b, i) {
          track(b.animate([{ opacity: 0, transform: "translateY(6px) scale(0.92)" }, { opacity: 1, transform: "none" }],
            { duration: durationMs, delay: i * 40, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }));
        });
      }
      if (items[0]) items[0].focus();
      if (typeof options.onOpen === "function") options.onOpen();
    }

    function close() {
      if (!open) return;
      open = false;
      el.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      items.forEach(function (b) { b.setAttribute("tabindex", "-1"); });
      if (!reducedMotion) {
        track(plus.animate([{ transform: "rotate(135deg)" }, { transform: "rotate(0deg)" }],
          { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }));
      }
      trigger.focus();
      if (typeof options.onClose === "function") options.onClose();
    }

    function toggle() { if (open) close(); else openMenu(); }

    trigger.addEventListener("click", function (ev) { ev.stopPropagation(); toggle(); });

    el.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && open) { ev.preventDefault(); close(); }
    });

    return {
      el: el,
      trigger: trigger,
      items: items,
      open: openMenu,
      close: close,
      toggle: toggle,
      isOpen: function () { return open; },
      isRunning: function () { return false; },
      destroy: function () {
        for (var i = 0; i < anims.length; i++) if (anims[i].cancel) anims[i].cancel();
        anims = [];
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-fab", "is-open");
      }
    };
  }

  if (global.FabLoader) {
    global.FabLoader.create = create;
    global.FabLoader.wrap = create;
  } else {
    global.FabLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
