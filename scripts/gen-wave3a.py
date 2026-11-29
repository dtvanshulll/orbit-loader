# gen-wave3a.py — tab bar, app menubar, action list, action bar, scroll-to-top, coachmark.
import io

LOADERS = {}
CSS = {}

LOADERS["tabbar"] = r'''/*!
 * TabBarLoader — the mobile bottom bar: a few destinations, one measured
 * indicator, a pressed state you can see and a label you can read. It is a
 * navigation, so it is a tablist for the screen reader and buttons for touch.
 * Sibling style module, container-based. Needs only tabbar.css.
 *
 *   var t = TabBarLoader.create(el, { items: [{label, icon}], value: 0 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items     (default [])      [{ label, icon: "<d>" }] or strings
   *   value     (default 0)       active index
   *   label     (default "Sections")
   *   onChange  (default null)    called with (index, label)
   *   durationMs(default 280)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TabBarLoader.create: container not found");

    var doc = global.document;
    var items = (options.items || []).map(function (it) {
      return typeof it === "string" ? { label: it, icon: "" } : { label: String(it.label || ""), icon: it.icon || "" };
    });
    if (!items.length) items = [{ label: "Home", icon: "" }, { label: "Search", icon: "" }, { label: "Profile", icon: "" }];
    var value = Math.max(0, Math.min(items.length - 1, Number(options.value) || 0));
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 280);

    el.classList.add("orbit-loader-tabbar");
    el.setAttribute("role", "tablist");
    el.setAttribute("aria-label", options.label || "Sections");
    el.style.setProperty("--ttb-duration", durationMs + "ms");
    el.innerHTML = "";

    var ink = doc.createElement("span");
    ink.className = "ttb-ink";
    ink.setAttribute("aria-hidden", "true");
    el.appendChild(ink);

    var buttons = items.map(function (it, i) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "ttb-btn";
      b.setAttribute("role", "tab");
      var icon = it.icon
        ? "<svg viewBox='0 0 24 24' width='17' height='17' fill='none' stroke='currentColor' stroke-width='1.9'" +
          " stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + it.icon + "'/></svg>"
        : "";
      b.innerHTML = icon + "<span class='ttb-label'>" + it.label + "</span>";
      b.addEventListener("click", function () { select(i); });
      b.addEventListener("keydown", onKey);
      el.appendChild(b);
      return b;
    });

    function onKey(ev) {
      if (ev.key === "ArrowRight") { ev.preventDefault(); select((value + 1) % items.length); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); select((value - 1 + items.length) % items.length); }
      else if (ev.key === "Home") { ev.preventDefault(); select(0); }
      else if (ev.key === "End") { ev.preventDefault(); select(items.length - 1); }
    }

    /** Measured from the active button — the bar stays right at any width. */
    function place() {
      var b = buttons[value];
      if (!b) return;
      ink.style.width = b.offsetWidth + "px";
      ink.style.transform = "translateX(" + b.offsetLeft + "px)";
    }

    function paint() {
      buttons.forEach(function (b, i) {
        var on = i === value;
        b.setAttribute("aria-selected", on ? "true" : "false");
        b.setAttribute("tabindex", on ? "0" : "-1");
        b.classList.toggle("is-active", on);
      });
      el.setAttribute("data-index", String(value));
      place();
    }

    function select(i) {
      if (i === value || i < 0 || i >= items.length) return;
      value = i;
      paint();
      buttons[value].focus();
      if (typeof options.onChange === "function") options.onChange(value, items[value].label);
    }

    paint();
    if (typeof global.requestAnimationFrame === "function") global.requestAnimationFrame(place);

    return {
      el: el,
      buttons: buttons,
      value: function () { return value; },
      label: function () { return items[value].label; },
      select: select,
      refresh: place,
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-tabbar");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-index");
        el.style.removeProperty("--ttb-duration");
      }
    };
  }

  if (global.TabBarLoader) {
    global.TabBarLoader.create = create;
    global.TabBarLoader.wrap = create;
  } else {
    global.TabBarLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["tabbar"] = '''/* TabBarLoader — icons over labels, one ink bar that travels. */

.orbit-loader-tabbar {
  position: relative;
  display: flex;
  align-items: stretch;
  width: 100%;
  border-top: 1px solid var(--tl-border, #33312c);
  background: #1c1b19;
}

.ttb-ink {
  position: absolute;
  top: 0;
  left: 0;
  height: 2px;
  background: var(--tl-accent, #d97757);
  border-radius: 0 0 2px 2px;
  transition: transform var(--ttb-duration, 280ms) cubic-bezier(0.22, 1, 0.36, 1),
              width var(--ttb-duration, 280ms) cubic-bezier(0.22, 1, 0.36, 1);
}

.ttb-btn {
  flex: 1 1 0;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 8px 4px 7px;
  border: 0;
  background: transparent;
  color: var(--tl-muted, #8f8d84);
  cursor: pointer;
  transition: color 140ms ease;
}

.ttb-btn:hover { color: var(--tl-text, #faf9f5); }
.ttb-btn.is-active { color: var(--tl-accent, #d97757); }
.ttb-btn:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: -3px; }

.ttb-label {
  font: 500 9.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  letter-spacing: 0.01em;
}

@media (prefers-reduced-motion: reduce) {
  .ttb-ink { transition: none; }
}
'''

LOADERS["menubar"] = r'''/*!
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
   *   menus    (default [])     [{ label, items: [{ label, onSelect }] }]
   *   label    (default "Menu bar")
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

    function open(i) {
      close();
      openIndex = i;
      var entry = popups[i];
      entry.pop.hidden = false;
      buttons[i].setAttribute("aria-expanded", "true");
      el.classList.add("has-open");
    }

    function close() {
      if (openIndex < 0) return;
      popups[openIndex].pop.hidden = true;
      buttons[openIndex].setAttribute("aria-expanded", "false");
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
'''
CSS["menubar"] = '''/* MenuBarLoader — a horizontal bar; the popup hangs under its own button. */

.orbit-loader-menubar {
  position: relative;
  display: flex;
  align-items: center;
  gap: 1px;
  padding: 2px;
  border-radius: 7px;
  background: #1c1b19;
  border: 1px solid var(--tl-border, #33312c);
}

.tmb-slot { position: relative; }

.tmb-btn {
  padding: 4px 9px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--tl-muted, #8f8d84);
  font: 500 11px/1.6 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
}

.tmb-btn:hover, .tmb-btn[aria-expanded="true"] { background: #2c2a25; color: var(--tl-text, #faf9f5); }
.tmb-btn:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: -2px; }

.tmb-pop {
  position: absolute;
  z-index: 6;
  top: calc(100% + 4px);
  left: 0;
  min-width: 132px;
  padding: 4px;
  border-radius: 8px;
  border: 1px solid var(--tl-border, #33312c);
  background: #1c1b19;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
}

.tmb-pop[hidden] { display: none; }

.tmb-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  width: 100%;
  padding: 5px 7px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--tl-text, #faf9f5);
  font: 400 11px/1.5 var(--tl-font-head, "Poppins", Arial, sans-serif);
  text-align: left;
  cursor: pointer;
}

.tmb-item:hover, .tmb-item:focus-visible { background: #2c2a25; outline: none; }
.tmb-item kbd { font: 400 9.5px/1 ui-monospace, monospace; color: #6f6d65; }
'''

LOADERS["actionlist"] = r'''/*!
 * ActionListLoader — a list of selectable rows: click a row to act on it,
 * Cmd/Ctrl-click or Space to select several, and the selection is announced.
 * This is the Primer action list, and it is the missing primitive under most
 * "recent files" and "notifications" screens.
 * Sibling style module, container-based. Needs only actionlist.css.
 *
 *   var l = ActionListLoader.create(el, { items: ["...", "..."], multiple: true });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items    (default [])     strings or { label, meta }
   *   multiple (default false)
   *   selected (default [])     starting indices
   *   onChange (default null)   called with the selected indices
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ActionListLoader.create: container not found");

    var doc = global.document;
    var items = (options.items || []).map(function (it) {
      return typeof it === "string" ? { label: it, meta: "" }
        : { label: String(it.label || ""), meta: String(it.meta || "") };
    });
    var multiple = !!options.multiple;
    var selected = (options.selected || []).slice();

    el.classList.add("orbit-loader-actionlist");
    el.setAttribute("role", multiple ? "listbox" : "listbox");
    if (multiple) el.setAttribute("aria-multiselectable", "true");
    el.setAttribute("aria-label", options.label || "Items");
    el.innerHTML = "";

    var rows = items.map(function (it, i) {
      var row = doc.createElement("div");
      row.className = "tal-row";
      row.setAttribute("role", "option");
      row.setAttribute("tabindex", i === 0 ? "0" : "-1");
      row.setAttribute("data-index", String(i));
      row.innerHTML = "<span class='tal-mark' aria-hidden='true'></span>" +
        "<span class='tal-text'>" + it.label + "</span>" +
        (it.meta ? "<span class='tal-meta'>" + it.meta + "</span>" : "");
      row.addEventListener("click", function (ev) { toggle(i, ev.metaKey || ev.ctrlKey); });
      row.addEventListener("keydown", onKey(i));
      el.appendChild(row);
      return row;
    });

    function onKey(i) {
      return function (ev) {
        if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
          ev.preventDefault();
          var dir = ev.key === "ArrowDown" ? 1 : -1;
          var next = (i + dir + rows.length) % rows.length;
          rows.forEach(function (r, k) { r.setAttribute("tabindex", k === next ? "0" : "-1"); });
          rows[next].focus();
        } else if (ev.key === " " || ev.key === "Enter") {
          ev.preventDefault();
          toggle(i, ev.shiftKey || multiple);
        }
      };
    }

    function toggle(i, additive) {
      var at = selected.indexOf(i);
      if (multiple) {
        if (additive) { if (at >= 0) selected.splice(at, 1); else selected.push(i); }
        else selected = at >= 0 ? [] : [i];
      } else {
        selected = at >= 0 ? [] : [i];
      }
      paint();
      if (typeof options.onChange === "function") options.onChange(selected.slice());
    }

    function paint() {
      rows.forEach(function (r, i) {
        var on = selected.indexOf(i) >= 0;
        r.setAttribute("aria-selected", on ? "true" : "false");
        r.classList.toggle("is-selected", on);
      });
      el.setAttribute("data-count", String(selected.length));
    }

    paint();

    return {
      el: el,
      rows: rows,
      toggle: toggle,
      selected: function () { return selected.slice(); },
      clear: function () { selected = []; paint(); },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-actionlist");
        el.removeAttribute("role");
        el.removeAttribute("aria-multiselectable");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-count");
      }
    };
  }

  if (global.ActionListLoader) {
    global.ActionListLoader.create = create;
    global.ActionListLoader.wrap = create;
  } else {
    global.ActionListLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["actionlist"] = '''/* ActionListLoader — rows with a selection mark on the left. */

.orbit-loader-actionlist {
  display: block;
  width: 100%;
  border: 1px solid var(--tl-border, #33312c);
  border-radius: 8px;
  background: var(--tl-raised, #262420);
  overflow: hidden;
}

.tal-row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  color: var(--tl-text, #faf9f5);
  font: 400 11.5px/1.4 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
  transition: background-color 120ms ease;
}

.tal-row:last-child { border-bottom: 0; }
.tal-row:hover { background: #2c2a25; }
.tal-row:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: -2px; }

.tal-row.is-selected { background: rgba(217, 119, 87, 0.13); }
.tal-row.is-selected .tal-mark { border-color: var(--tl-accent, #d97757); background: var(--tl-accent, #d97757); }

.tal-mark {
  width: 12px;
  height: 12px;
  flex: none;
  border: 1.5px solid #4a473f;
  border-radius: 4px;
  transition: background-color 120ms ease, border-color 120ms ease;
}

.tal-text { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.tal-meta {
  flex: none;
  color: var(--tl-muted, #8f8d84);
  font: 400 10px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
}
'''

LOADERS["actionbar"] = r'''/*!
 * ActionBarLoader — the bulk-action bar: hidden while nothing is selected,
 * it rises into place with the count and the actions when a selection
 * exists. It is the other half of a selectable list.
 * Sibling style module, container-based. Needs only actionbar.css.
 *
 *   var b = ActionBarLoader.create(el, { items: [{label, onSelect}] });
 *   b.show(3);
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items      (default [])    [{ label, tone, onSelect }]
   *   countLabel (default "{n} selected")
   *   durationMs (default 240)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ActionBarLoader.create: container not found");

    var doc = global.document;
    var items = options.items || [];
    var countLabel = options.countLabel || "{n} selected";

    el.classList.add("orbit-loader-actionbar");
    el.setAttribute("role", "toolbar");
    el.setAttribute("aria-label", options.label || "Bulk actions");
    el.innerHTML = "";

    var count = doc.createElement("span");
    count.className = "tab-count";
    count.setAttribute("aria-live", "polite");
    el.appendChild(count);

    items.forEach(function (item) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "tab-act" + (item.tone === "danger" ? " is-danger" : "");
      b.textContent = String(item.label || "Action");
      b.addEventListener("click", function () { if (typeof item.onSelect === "function") item.onSelect(); });
      el.appendChild(b);
    });

    var visible = false;

    function show(n) {
      var total = Math.max(0, Number(n) || 0);
      if (total === 0) return hide();
      count.textContent = countLabel.replace("{n}", String(total));
      if (visible) return;
      visible = true;
      el.hidden = false;
      el.classList.add("is-up");
    }

    function hide() {
      if (!visible) return;
      visible = false;
      el.classList.remove("is-up");
      el.hidden = true;
    }

    el.hidden = true;

    return {
      el: el,
      show: show,
      hide: hide,
      count: function () { return visible ? count.textContent : 0; },
      isVisible: function () { return visible; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-actionbar", "is-up");
        el.hidden = false;
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.ActionBarLoader) {
    global.ActionBarLoader.create = create;
    global.ActionBarLoader.wrap = create;
  } else {
    global.ActionBarLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["actionbar"] = '''/* ActionBarLoader — a floating bar that rises only when there is a selection. */

.orbit-loader-actionbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 9px;
  border: 1px solid var(--tl-border, #33312c);
  background: #1c1b19;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
  transform: translateY(8px);
  opacity: 0;
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease;
}

.orbit-loader-actionbar[hidden] { display: none; }
.orbit-loader-actionbar.is-up { transform: none; opacity: 1; }

.tab-count {
  flex: 1 1 auto;
  color: var(--tl-text, #faf9f5);
  font: 500 11px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  white-space: nowrap;
}

.tab-act {
  padding: 5px 9px;
  border-radius: 6px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  font: 500 10.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
}

.tab-act:hover { background: #2c2a25; }
.tab-act:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }
.tab-act.is-danger { color: #e5484d; border-color: rgba(229, 72, 77, 0.45); }

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-actionbar { transition: opacity 200ms ease; transform: none; }
}
'''

LOADERS["scrolltop"] = r'''/*!
 * ScrollTopLoader — a back-to-top button that exists only once you have
 * scrolled past a threshold, and gets you back with one press. It listens
 * passively, checks on one rAF, and unlistens on destroy.
 * Sibling style module, container-based. Needs only scrolltop.css.
 *
 *   var s = ScrollTopLoader.create(el, { target: window, after: 480 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   target   (default window)  the scroller
   *   after    (default 480)     px scrolled before it appears
   *   label    (default "Back to top")
   *   smooth   (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ScrollTopLoader.create: container not found");

    var doc = global.document;
    var target = options.target || global;
    if (typeof target === "string") target = doc.querySelector(target);
    var after = Math.max(1, options.after != null ? options.after : 480);
    var smooth = options.smooth !== false;

    el.classList.add("orbit-loader-scrolltop");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", options.label || "Back to top");
    if (!el.querySelector("svg")) {
      el.innerHTML = "<svg viewBox='0 0 24 24' width='15' height='15' fill='none' stroke='currentColor'" +
        " stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" +
        "<path d='M12 19V5M5 12l7-7 7 7'/></svg>";
    }

    var shown = false;
    var ticking = false;

    function offset() {
      return target === global
        ? (global.pageYOffset || doc.documentElement.scrollTop || 0)
        : target.scrollTop;
    }

    function apply() {
      ticking = false;
      var next = offset() > after;
      if (next === shown) return;
      shown = next;
      el.classList.toggle("is-shown", shown);
      el.setAttribute("aria-hidden", shown ? "false" : "true");
      el.tabIndex = shown ? 0 : -1;
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      global.requestAnimationFrame(apply);
    }

    function goUp() {
      if (target === global) {
        global.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
      } else if (typeof target.scrollTo === "function") {
        target.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
      } else {
        target.scrollTop = 0;
      }
    }

    function onKey(ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { ev.preventDefault(); goUp(); }
    }

    target.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("click", goUp);
    el.addEventListener("keydown", onKey);
    apply();

    return {
      el: el,
      goUp: goUp,
      visible: function () { return shown; },
      isRunning: function () { return ticking; },
      destroy: function () {
        target.removeEventListener("scroll", onScroll);
        el.removeEventListener("click", goUp);
        el.removeEventListener("keydown", onKey);
        el.classList.remove("orbit-loader-scrolltop", "is-shown");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-hidden");
      }
    };
  }

  if (global.ScrollTopLoader) {
    global.ScrollTopLoader.create = create;
    global.ScrollTopLoader.wrap = create;
  } else {
    global.ScrollTopLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["scrolltop"] = '''/* ScrollTopLoader — absent until needed, then it fades up. */

.orbit-loader-scrolltop {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid var(--tl-border, #33312c);
  background: #1c1b19;
  color: var(--tl-text, #faf9f5);
  cursor: pointer;
  opacity: 0;
  transform: translateY(6px);
  pointer-events: none;
  transition: opacity 180ms ease, transform 180ms ease, background-color 120ms ease;
}

.orbit-loader-scrolltop.is-shown { opacity: 1; transform: none; pointer-events: auto; }
.orbit-loader-scrolltop:hover { background: #2c2a25; }
.orbit-loader-scrolltop:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-scrolltop { transition: opacity 180ms ease; transform: none; }
}
'''

LOADERS["coachmark"] = r'''/*!
 * CoachmarkLoader — a tour step: a spot of light over one element plus a small
 * bubble with text and next/back/done. The hole is a clip-path over a fixed
 * overlay, so the page underneath is not copied or re-rendered.
 * Sibling style module, container-based. Needs only coachmark.css.
 *
 *   var c = CoachmarkLoader.create(overlayEl, { steps: [{ target, text }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   steps    (default [])   [{ target: selector|element, text, title }]
   *   nextLabel(default "Next"), backLabel("Back"), doneLabel("Done")
   *   padding  (default 6)    px of light around the target
   *   onDone   (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CoachmarkLoader.create: overlay not found");

    var doc = global.document;
    var steps = options.steps || [];
    var padding = Math.max(0, options.padding != null ? options.padding : 6);
    var index = 0;

    el.classList.add("orbit-loader-coachmark");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", options.label || "Guided tour");
    el.hidden = true;

    var bubble = doc.createElement("div");
    bubble.className = "tcm-bubble";
    el.appendChild(bubble);

    var titleEl = doc.createElement("p");
    titleEl.className = "tcm-title";
    var textEl = doc.createElement("p");
    textEl.className = "tcm-text";
    var row = doc.createElement("div");
    row.className = "tcm-row";
    var count = doc.createElement("span");
    count.className = "tcm-count";
    var back = doc.createElement("button");
    back.type = "button";
    back.className = "tcm-btn";
    back.textContent = options.backLabel || "Back";
    var next = doc.createElement("button");
    next.type = "button";
    next.className = "tcm-btn is-primary";
    next.textContent = options.nextLabel || "Next";

    row.appendChild(count);
    row.appendChild(back);
    row.appendChild(next);
    bubble.appendChild(titleEl);
    bubble.appendChild(textEl);
    bubble.appendChild(row);

    function resolve(target) {
      return typeof target === "string" ? doc.querySelector(target) : target;
    }

    /** The hole is the target's measured box — never a guessed rectangle. */
    function position() {
      var step = steps[index];
      if (!step) return;
      var node = resolve(step.target);
      var rect = node ? node.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
      var x = Math.max(0, rect.left - padding);
      var y = Math.max(0, rect.top - padding);
      var w = rect.width + padding * 2;
      var h = rect.height + padding * 2;
      el.style.clipPath = "polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, " +
        x + "px " + y + "px, " + x + "px " + (y + h) + "px, " + (x + w) + "px " + (y + h) + "px, " +
        (x + w) + "px " + y + "px, " + x + "px " + y + "px)";
      bubble.style.top = Math.min(global.innerHeight - 150, y + h + 10) + "px";
      bubble.style.left = Math.max(8, Math.min(global.innerWidth - 228, x)) + "px";
    }

    function paint() {
      var step = steps[index] || {};
      titleEl.textContent = String(step.title || "");
      titleEl.hidden = !step.title;
      textEl.textContent = String(step.text || "");
      count.textContent = (index + 1) + " of " + steps.length;
      back.disabled = index === 0;
      next.textContent = index === steps.length - 1
        ? (options.doneLabel || "Done") : (options.nextLabel || "Next");
      position();
    }

    function show(i) {
      index = Math.max(0, Math.min(steps.length - 1, i == null ? index : i));
      el.hidden = false;
      el.classList.add("is-open");
      paint();
      next.focus();
    }

    function finish() {
      el.hidden = true;
      el.classList.remove("is-open");
      el.style.clipPath = "";
      if (typeof options.onDone === "function") options.onDone();
    }

    function advance() {
      if (index >= steps.length - 1) return finish();
      index += 1;
      paint();
    }

    function retreat() {
      if (index === 0) return;
      index -= 1;
      paint();
    }

    next.addEventListener("click", advance);
    back.addEventListener("click", retreat);
    global.addEventListener("resize", position);
    el.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { ev.preventDefault(); finish(); }
      else if (ev.key === "ArrowRight") { ev.preventDefault(); advance(); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); retreat(); }
    });

    return {
      el: el,
      show: show,
      next: advance,
      back: retreat,
      finish: finish,
      index: function () { return index; },
      isOpen: function () { return !el.hidden; },
      isRunning: function () { return false; },
      destroy: function () {
        global.removeEventListener("resize", position);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-coachmark", "is-open");
        el.hidden = false;
        el.style.clipPath = "";
        el.removeAttribute("role");
        el.removeAttribute("aria-modal");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.CoachmarkLoader) {
    global.CoachmarkLoader.create = create;
    global.CoachmarkLoader.wrap = create;
  } else {
    global.CoachmarkLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["coachmark"] = '''/* CoachmarkLoader — a dimmed overlay with a measured hole in it. */

.orbit-loader-coachmark {
  position: fixed;
  inset: 0;
  z-index: 40;
  background: rgba(10, 10, 9, 0.72);
  animation: tcm-fade 180ms ease both;
}

.orbit-loader-coachmark[hidden] { display: none; }

@keyframes tcm-fade { from { opacity: 0; } to { opacity: 1; } }

.tcm-bubble {
  position: fixed;
  width: 220px;
  padding: 11px 12px;
  border-radius: 9px;
  border: 1px solid var(--tl-border, #33312c);
  background: #1c1b19;
  color: var(--tl-text, #faf9f5);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.5);
}

.tcm-title {
  margin: 0 0 4px;
  font: 600 11.5px/1.4 var(--tl-font-head, "Poppins", Arial, sans-serif);
}

.tcm-text {
  margin: 0;
  font: 400 10.5px/1.55 var(--tl-font-body, "Lora", Georgia, serif);
  color: #b0aea5;
}

.tcm-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
}

.tcm-count {
  flex: 1 1 auto;
  font: 500 9.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  color: #6f6d65;
}

.tcm-btn {
  padding: 4px 9px;
  border-radius: 6px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  font: 500 10px/1.3 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
}

.tcm-btn:disabled { opacity: 0.4; cursor: default; }
.tcm-btn.is-primary { background: var(--tl-accent, #d97757); border-color: transparent; color: #141413; }
.tcm-btn:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-coachmark { animation: none; }
}
'''

for name, js in LOADERS.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(CSS[name])
    print("wrote", name)
