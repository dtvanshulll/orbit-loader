/*!
 * MenuBarLoader — the desktop app menubar: File, Edit, View. One bar, one open
 * menu at a time, arrows to walk the bar, down to open, Escape to close. The
 * menu is positioned under its own button, measured, never guessed.
 * Sibling style module, container-based. Needs only menubar.css.
 *
 *   var m = MenuBarLoader.create(el, { menus: [{ label, items }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   menus      (default [])     [{ label, items: [{ label, onSelect }] }]
   *   label      (default "Menu bar")
   *   durationMs (default 180)    one open (close runs at 0.7x, like
   *                               the other overlay styles' asymmetry)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("MenuBarLoader.create: container not found");

    var doc = global.document;
    var menus = options.menus || [];
    if (!menus.length) menus = [{ label: "File", items: [{ label: "New" }] }];

    el.classList.add("orbit-loader-menubar");
    el.setAttribute("role", "menubar");
    el.setAttribute("aria-label", options.label || "Menu bar");
    el.innerHTML = "";

    var openIndex = -1;
    var popups = [];
    var buttons = [];

    menus.forEach(function (menu, i) {
      var wrap = doc.createElement("div");
      wrap.className = "tmb-slot";

      var b = doc.createElement("button");
      b.type = "button";
      b.className = "tmb-btn";
      b.setAttribute("role", "menuitem");
      b.setAttribute("aria-haspopup", "true");
      b.setAttribute("aria-expanded", "false");
      b.setAttribute("tabindex", i === 0 ? "0" : "-1");
      b.textContent = String(menu.label || "");
      b.addEventListener("click", function (ev) { ev.stopPropagation(); openIndex === i ? close() : open(i); });
      b.addEventListener("keydown", onBarKey(i));
      wrap.appendChild(b);

      var pop = doc.createElement("div");
      pop.className = "tmb-pop";
      pop.setAttribute("role", "menu");
      pop.setAttribute("aria-label", String(menu.label || ""));
      pop.hidden = true;
      var rows = (menu.items || []).map(function (item, r) {
        var row = doc.createElement("button");
        row.type = "button";
        row.className = "tmb-item";
        row.setAttribute("role", "menuitem");
        row.setAttribute("tabindex", "-1");
        if (item.shortcut) {
          row.innerHTML = "<span>" + String(item.label || "") + "</span><kbd>" + String(item.shortcut) + "</kbd>";
        } else {
          row.textContent = String(item.label || "");
        }
        row.addEventListener("click", function () {
          close();
          if (typeof item.onSelect === "function") item.onSelect();
        });
        row.addEventListener("keydown", onItemKey(r, rows, menu.items));
        pop.appendChild(row);
        return row;
      });
      wrap.appendChild(pop);
      popups.push({ pop: pop, rows: rows });
      buttons.push(b);
      el.appendChild(wrap);
    });

    function onBarKey(i) {
      return function (ev) {
        if (ev.key === "ArrowRight") { ev.preventDefault(); moveTo((i + 1) % buttons.length); }
        else if (ev.key === "ArrowLeft") { ev.preventDefault(); moveTo((i - 1 + buttons.length) % buttons.length); }
        else if (ev.key === "ArrowDown") { ev.preventDefault(); open(i); focusRow(i, 0); }
        else if (ev.key === "Escape") { close(); }
        else if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); open(i); focusRow(i, 0); }
      };
    }

    function onItemKey(r, rows, items) {
      return function (ev) {
        if (ev.key === "ArrowDown") { ev.preventDefault(); rows[(r + 1) % rows.length].focus(); }
        else if (ev.key === "ArrowUp") { ev.preventDefault(); rows[(r - 1 + rows.length) % rows.length].focus(); }
        else if (ev.key === "Escape") { ev.preventDefault(); close(); }
        else if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
          ev.preventDefault();
          var dir = ev.key === "ArrowRight" ? 1 : -1;
          var next = (openIndex + dir + buttons.length) % buttons.length;
          open(next);
          focusRow(next, 0);
        }
      };
    }

    function moveTo(i) {
      for (var k = 0; k < buttons.length; k++) buttons[k].setAttribute("tabindex", k === i ? "0" : "-1");
      buttons[i].focus();
      if (openIndex >= 0) open(i);
    }

    function focusRow(i, r) {
      var rows = popups[i].rows;
      if (rows[r]) rows[r].focus();
    }

    /* The family entrance: scale from the trigger edge (each menu hangs
       below its button, so it grows from its top), exits shorter than
       enters, and an in-flight close is cancelled cleanly when a menu
       reopens. */
    var EASE_OUT = "cubic-bezier(0.2, 0, 0.2, 1)";
    var closeAnim = null;
    // Read once at creation like every overlay sibling — menubar was the
    // one style in the group with no reduced-motion path at all.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var durationMs = Math.max(60, options.durationMs != null ? options.durationMs : 180);

    function open(i) {
      close();
      openIndex = i;
      var entry = popups[i];
      if (closeAnim) { closeAnim.cancel(); closeAnim = null; }
      entry.pop.hidden = false;
      entry.pop.style.transformOrigin = "top left";
      if (!reducedMotion) {
        entry.pop.animate(
          [{ opacity: 0, transform: "scale(0.98)" }, { opacity: 1, transform: "none" }],
          { duration: durationMs, easing: EASE_OUT });
      }
      buttons[i].setAttribute("aria-expanded", "true");
      el.classList.add("has-open");
    }

    function close() {
      if (openIndex < 0) return;
      var pop = popups[openIndex].pop;
      var btn = buttons[openIndex];
      popups[openIndex].pop.setAttribute("aria-hidden", "true");
      if (reducedMotion) {
        pop.hidden = true;
        pop.removeAttribute("aria-hidden");
      } else {
        closeAnim = pop.animate(
          [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.98)" }],
          { duration: Math.round(durationMs * 0.7), easing: EASE_OUT });
        closeAnim.onfinish = function () {
          pop.hidden = true;
          pop.removeAttribute("aria-hidden");
          closeAnim = null;
        };
      }
      btn.setAttribute("aria-expanded", "false");
      openIndex = -1;
      el.classList.remove("has-open");
    }

    function onDoc(ev) {
      if (openIndex >= 0 && !el.contains(ev.target)) close();
    }
    doc.addEventListener("pointerdown", onDoc, true);

    return {
      el: el,
      buttons: buttons,
      open: open,
      close: close,
      isOpen: function () { return openIndex >= 0; },
      openIndex: function () { return openIndex; },
      isRunning: function () { return false; },
      destroy: function () {
        doc.removeEventListener("pointerdown", onDoc, true);
        // Cancel an in-flight close before wiping the DOM so its
        // onfinish can never fire against a detached popup.
        if (closeAnim) { closeAnim.cancel(); closeAnim = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-menubar", "has-open");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.MenuBarLoader) {
    global.MenuBarLoader.create = create;
    global.MenuBarLoader.wrap = create;
  } else {
    global.MenuBarLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
