/*!
 * ContextMenuLoader — the menu that opens on right-click (and on the context
 * menu key): a real menu at the pointer, keyboard walkable, dismissed by
 * Escape or a click elsewhere. DropdownLoader covers the click case; this is
 * the other input mode, and it behaves differently enough to be its own style.
 * Sibling style module, container-based. Needs only contextmenu.css.
 *
 *   var cm = ContextMenuLoader.create(el, { items: ["Copy", "Paste", "Delete"] });
 *   cm.open(120, 60);        // for touch / keyboard users
 *
 * Why it is not a DropdownLoader option: a dropdown is anchored to a trigger
 * and flips up or down from it; a context menu is placed at the pointer, may
 * be clamped into the viewport, and must ignore the anchor entirely.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items      (default [])      labels, or { label, danger, disabled, value }
   *   label      (default "Menu")  accessible name
   *   durationMs (default 250)     the open
   *   closeOnSelect (default true)
   *   onSelect   (default null)    called with (item, index)
   *   trigger    (default "contextmenu")  "contextmenu" | "click"
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ContextMenuLoader.create: container not found");

    var doc = global.document;
    var label = options.label != null ? options.label : "Menu";
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 250);
    var onSelect = typeof options.onSelect === "function" ? options.onSelect : null;
    var closeOnSelect = options.closeOnSelect !== false;
    var triggerEvent = options.trigger === "click" ? "click" : "contextmenu";

    var items = (options.items || []).map(function (item) {
      if (item && typeof item === "object") {
        return {
          label: String(item.label != null ? item.label : item.value),
          value: item.value != null ? item.value : item.label,
          danger: !!item.danger,
          disabled: !!item.disabled
        };
      }
      return { label: String(item), value: item, danger: false, disabled: false };
    });

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var prevPosition = el.style.position;
    if (global.getComputedStyle(el).position === "static") el.style.position = "relative";
    el.classList.add("orbit-loader-contextmenu");

    var menu = doc.createElement("div");
    menu.className = "tcm-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", label);
    menu.hidden = true;
    el.appendChild(menu);

    var buttons = [];
    for (var i = 0; i < items.length; i++) {
      (function (item, index) {
        var b = doc.createElement("button");
        b.type = "button";
        b.className = "tcm-item";
        b.setAttribute("role", "menuitem");
        b.textContent = item.label;
        if (item.danger) b.classList.add("is-danger");
        if (item.disabled) { b.disabled = true; b.setAttribute("aria-disabled", "true"); }
        b.addEventListener("click", function (e) {
          e.stopPropagation();
          pick(index);
        });
        menu.appendChild(b);
        buttons.push(b);
      })(items[i], i);
    }

    var open = false;
    var origin = { x: 0, y: 0 };
    var dismissal = null;
    // Focus restoration: the keyboard context-menu key opens the menu from
    // a focused element — closing must hand focus back to it, or a keyboard
    // user is dropped at body with no idea where they are.
    var prevFocus = null;

    function openAt(x, y) {
      if (!items.length) return;
      open = true;
      // Capture focus before we move it into the menu.
      prevFocus = doc.activeElement || null;
      var box = el.getBoundingClientRect();
      menu.hidden = false;
      el.classList.add("is-open");
      // Place at the pointer, then clamp so the menu never leaves the box.
      var w = menu.offsetWidth, h = menu.offsetHeight;
      var left = Math.max(4, Math.min(x - box.left, box.width - w - 4));
      var top = Math.max(4, Math.min(y - box.top, box.height - h - 4));
      origin = { x: left, y: top };
      menu.style.left = left + "px";
      menu.style.top = top + "px";
      menu.style.transformOrigin = "0 0";
      if (!reducedMotion) {
        menu.animate(
          [{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }],
          { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" }
        );
      }
      var first = buttons[0];
      if (first) first.focus();
      // Shared dismissal contract (src/internals/): outside pointerdown and
      // Escape, with nested layers closing inward instead of slamming the
      // whole stack. Replaces this style's hand-rolled listener pair.
      if (global.TraceLoopInternals && global.TraceLoopInternals.dismissable) {
        dismissal = global.TraceLoopInternals.dismissable(el, {
          onEscape: function () { close(); },
          onOutside: function () { close(); }
        });
      } else {
        doc.addEventListener("pointerdown", onOutside, true);
        doc.addEventListener("keydown", onKey, true);
      }
      global.addEventListener("blur", close);
    }

    function close() {
      if (!open) return;
      open = false;
      menu.hidden = true;
      el.classList.remove("is-open");
      if (dismissal) { dismissal.destroy(); dismissal = null; }
      else {
        doc.removeEventListener("pointerdown", onOutside, true);
        doc.removeEventListener("keydown", onKey, true);
      }
      global.removeEventListener("blur", close);
      if (prevFocus && typeof prevFocus.focus === "function") {
        try { prevFocus.focus(); } catch (e) { /* detached trigger */ }
        prevFocus = null;
      }
    }

    function pick(index) {
      var item = items[index];
      if (!item || item.disabled) return;
      if (onSelect) onSelect(item, index);
      if (closeOnSelect) close();
    }

    function onOutside(e) {
      if (menu.contains(e.target)) return;
      close();
    }

    function onKey(e) {
      if (!open) return;
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        var at = buttons.indexOf(doc.activeElement);
        var step = e.key === "ArrowDown" ? 1 : -1;
        var next = (at + step + buttons.length) % buttons.length;
        buttons[next].focus();
      } else if (e.key === "Home") { e.preventDefault(); buttons[0].focus(); }
      else if (e.key === "End") { e.preventDefault(); buttons[buttons.length - 1].focus(); }
      else if (e.key === "Enter" || e.key === " ") {
        var at2 = buttons.indexOf(doc.activeElement);
        if (at2 >= 0) { e.preventDefault(); pick(at2); }
      }
    }

    function onContext(e) {
      e.preventDefault();
      openAt(e.clientX, e.clientY);
    }

    /** The context-menu key on a keyboard has no pointer position. */
    function onMenuKey(e) {
      if (e.key !== "ContextMenu" && !(e.shiftKey && e.key === "F10")) return;
      e.preventDefault();
      var box = el.getBoundingClientRect();
      var focused = doc.activeElement && el.contains(doc.activeElement) ? doc.activeElement : el;
      var b = focused.getBoundingClientRect();
      openAt(b.left + b.width / 2, b.top + b.height / 2);
      if (!box) return;
    }

    el.addEventListener(triggerEvent, onContext);
    el.addEventListener("keydown", onMenuKey);

    return {
      el: el,
      menu: menu,
      open: openAt,
      close: close,
      /** Why: touch users and demos have no right-click; this opens at the
          element's own corner so the menu is reachable from a button. */
      openAtCenter: function () {
        var b = el.getBoundingClientRect();
        openAt(b.left + b.width / 2, b.top + b.height / 2);
      },
      isOpen: function () { return open; },
      isRunning: function () { return open; },
      destroy: function () {
        close();
        el.removeEventListener(triggerEvent, onContext);
        el.removeEventListener("keydown", onMenuKey);
        if (menu.parentNode) menu.parentNode.removeChild(menu);
        el.classList.remove("orbit-loader-contextmenu", "is-open");
        el.style.position = prevPosition || "";
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.ContextMenuLoader) {
    global.ContextMenuLoader.create = create;
    global.ContextMenuLoader.wrap = create;
  } else {
    global.ContextMenuLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
