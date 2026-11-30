/*!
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

    /* the icon path data and the label are consumer data — never reach
       markup unescaped (an icon path is an attribute, a label is text) */
    function esc(v) {
      return String(v == null ? "" : v).replace(/[&<>"']/g, function (ch) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
      });
    }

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
          " stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + esc(it.icon) + "'/></svg>"
        : "";
      b.innerHTML = icon + "<span class='ttb-label'>" + esc(it.label) + "</span>";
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
