/*!
 * ShareBarLoader — one share button that fans its destinations out beside it.
 * The destinations are hidden from the tab order while closed and are real
 * links while open, so sharing is not a pointer-only gesture.
 * Sibling style module, container-based. Needs only sharebar.css.
 *
 *   var s = ShareBarLoader.create(el, { targets: [{ label, icon, href }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   targets  (default [])    [{ label, icon, href }]
   *   label    (default "Share")
   *   open     (default false)
   *   durationMs(default 200)  one item's stagger step
   *   onChange (default null)  called with (expanded) when the bar opens/closes
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ShareBarLoader.create: container not found");

    /* icon path data and the text fallback are consumer data — never reach
       markup unescaped */
    function esc(v) {
      return String(v == null ? "" : v).replace(/[&<>"']/g, function (ch) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
      });
    }

    var doc = global.document;
    var targets = options.targets || [];
    var expanded = !!options.open;
    // The stagger's length was hardcoded while fab exposes durationMs.
    var durationMs = Math.max(60, options.durationMs != null ? options.durationMs : 200);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-sharebar");
    el.innerHTML = "";

    var list = doc.createElement("div");
    list.className = "tsb-list";
    list.setAttribute("role", "group");
    list.setAttribute("aria-label", "Share destinations");

    var items = targets.map(function (t) {
      var a = doc.createElement("a");
      a.className = "tsb-target";
      // Scheme allowlist: this file escapes its own strings but a
      // javascript: href in consumer config would still execute on
      // click — http/https/mailto only, # for the placeholder.
      var href = t.href || "#";
      var scheme = href.slice(0, href.indexOf(":")).toLowerCase();
      if (href !== "#" && ["http", "https", "mailto"].indexOf(scheme) < 0) href = "#";
      a.href = href;
      a.setAttribute("aria-label", String(t.label || "Share"));
      a.setAttribute("tabindex", "-1");
      a.innerHTML = t.icon
        ? "<svg viewBox='0 0 24 24' width='13' height='13' fill='none' stroke='currentColor' stroke-width='1.9'" +
          " stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + esc(t.icon) + "'/></svg>"
        : esc(t.label || "•");
      list.appendChild(a);
      return a;
    });

    var trigger = doc.createElement("button");
    trigger.type = "button";
    trigger.className = "tsb-trigger";
    trigger.setAttribute("aria-label", options.label || "Share");
    trigger.setAttribute("aria-expanded", expanded ? "true" : "false");
    trigger.textContent = options.label || "Share";
    trigger.addEventListener("click", toggle);

    el.appendChild(list);
    el.appendChild(trigger);

    function set(next) {
      expanded = !!next;
      el.classList.toggle("is-open", expanded);
      trigger.setAttribute("aria-expanded", expanded ? "true" : "false");
      items.forEach(function (a, i) {
        a.setAttribute("tabindex", expanded ? "0" : "-1");
        if (!expanded || reducedMotion) return;
        a.animate([{ opacity: 0, transform: "translateX(6px) scale(0.9)" }, { opacity: 1, transform: "none" }],
          { duration: durationMs, delay: i * 45, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" });
      });
      notify();
    }

    function toggle() { set(!expanded); }
    // State-change notifications, like fab's onOpen/onClose.
    function notify() {
      if (typeof options.onChange === "function") options.onChange(expanded);
    }

    set(expanded);

    return {
      el: el,
      trigger: trigger,
      items: items,
      open: function () { set(true); },
      close: function () { set(false); },
      toggle: toggle,
      isOpen: function () { return expanded; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-sharebar", "is-open");
      }
    };
  }

  if (global.ShareBarLoader) {
    global.ShareBarLoader.create = create;
    global.ShareBarLoader.wrap = create;
  } else {
    global.ShareBarLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
