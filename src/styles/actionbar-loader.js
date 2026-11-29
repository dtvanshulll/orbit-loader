/*!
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
