/*!
 * SplitButtonLoader — a primary action with a caret that opens a menu of
 * related actions (OPTIMISATIONS study: primereact splitbutton). The main
 * action fires directly; the caret opens a real menu with arrow keys, Enter,
 * Escape, and outside-click via the shared dismissable layer.
 * Sibling style module, container-based. Needs only splitbutton.css.
 *
 *   var s = SplitButtonLoader.create(el, { label: "Export", items: [...] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   label    (default "Action")
   *   items    (default [])   [{ label, value, danger }]
   *   onAction (default null) called with (value|null) — null is the main
   *            action; when no onAction is configured the main button opens
   *            the actions menu instead of swallowing the press
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SplitButtonLoader.create: container not found");

    var doc = global.document;
    var items = options.items || [];

    el.classList.add("orbit-loader-splitbtn");

    var main = doc.createElement("button");
    main.type = "button";
    main.className = "tlsb-main";
    main.textContent = options.label || "Action";

    var caret = doc.createElement("button");
    caret.type = "button";
    caret.className = "tlsb-caret";
    caret.setAttribute("aria-haspopup", "menu");
    caret.setAttribute("aria-expanded", "false");
    caret.setAttribute("aria-label", "More actions");
    caret.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='m6 9 6 6 6-6'/></svg>";

    var menu = doc.createElement("div");
    menu.className = "tlsb-menu";
    menu.setAttribute("role", "menu");
    menu.hidden = true;

    var buttons = items.map(function (it, i) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "tlsb-item" + (it.danger ? " tlsb-danger" : "");
      b.setAttribute("role", "menuitem");
      b.textContent = it.label || String(it.value != null ? it.value : i);
      b.addEventListener("click", function () {
        closeMenu();
        if (typeof options.onAction === "function") options.onAction(it.value);
      });
      menu.appendChild(b);
      return b;
    });

    // The row is ours: the component cannot assume the container's display,
    // so main + caret live in an inner flex row this style fully controls.
    var rowEl = doc.createElement("div");
    rowEl.className = "tlsb-row";
    rowEl.appendChild(main);
    rowEl.appendChild(caret);
    el.appendChild(rowEl);
    el.appendChild(menu);

    var open = false;
    var dismissal = null;

    function openMenu() {
      if (open) return;
      open = true;
      menu.hidden = false;
      caret.setAttribute("aria-expanded", "true");
      if (global.TraceLoopInternals && global.TraceLoopInternals.dismissable) {
        dismissal = global.TraceLoopInternals.dismissable(menu, {
          onEscape: function () { closeMenu(); caret.focus(); },
          onOutside: function () { closeMenu(); }
        });
      }
      if (buttons.length) buttons[0].focus();
    }
    function closeMenu() {
      if (!open) return;
      open = false;
      menu.hidden = true;
      caret.setAttribute("aria-expanded", "false");
      if (dismissal) { dismissal.destroy(); dismissal = null; }
    }

    caret.addEventListener("click", function () { open ? closeMenu() : openMenu(); });
    menu.addEventListener("keydown", function (e) {
      var i = buttons.indexOf(doc.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); (buttons[i + 1] || buttons[0]).focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); (buttons[i - 1] || buttons[buttons.length - 1]).focus(); }
    });
    main.addEventListener("click", function () {
      if (typeof options.onAction === "function") { options.onAction(null); return; }
      // No main action configured: the main button still owes the user a
      // response — fall back to opening the actions menu rather than
      // swallowing the press (audit H2).
      openMenu();
    });

    return {
      el: el,
      main: main,
      openMenu: openMenu,
      closeMenu: closeMenu,
      isOpen: function () { return open; },
      isRunning: function () { return false; },
      destroy: function () {
        closeMenu();
        el.classList.remove("orbit-loader-splitbtn");
        if (rowEl.parentNode) rowEl.parentNode.removeChild(rowEl);
        if (menu.parentNode) menu.parentNode.removeChild(menu);
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.SplitButtonLoader) {
    global.SplitButtonLoader.create = create;
    global.SplitButtonLoader.wrap = create;
  } else {
    global.SplitButtonLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
