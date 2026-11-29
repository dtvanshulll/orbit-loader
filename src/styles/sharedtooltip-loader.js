/*!
 * SharedTooltipLoader — one tooltip that slides between the avatars in a stack
 * as you move across them, instead of each avatar carrying its own. One label,
 * one box, measured to the avatar under the pointer.
 * Sibling style module, container-based. Needs only sharedtooltip.css.
 *
 *   var t = SharedTooltipLoader.create(el, { items: [{ label, initials }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items  (default [])    [{ label, initials }]
   *   size   (default 24)    px
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SharedTooltipLoader.create: container not found");

    var doc = global.document;
    var items = options.items || [];
    var size = Math.max(14, options.size != null ? options.size : 24);

    el.classList.add("orbit-loader-sharedtooltip");
    el.style.setProperty("--tst-size", size + "px");
    el.setAttribute("role", "list");
    el.setAttribute("aria-label", options.label || "People");
    el.innerHTML = "";

    var tip = doc.createElement("span");
    tip.className = "tst-tip";
    tip.setAttribute("aria-hidden", "true");
    el.appendChild(tip);

    var avatars = items.map(function (item, i) {
      var node = doc.createElement("span");
      node.className = "tst-avatar";
      node.setAttribute("role", "listitem");
      node.setAttribute("tabindex", "0");
      node.setAttribute("aria-label", String(item.label || ""));
      node.textContent = String(item.initials || (item.label || "?").charAt(0));
      node.addEventListener("pointerenter", function () { show(i); });
      node.addEventListener("focus", function () { show(i); });
      el.appendChild(node);
      return node;
    });

    function show(i) {
      var node = avatars[i];
      if (!node) return;
      tip.textContent = String((items[i] && items[i].label) || "");
      tip.classList.add("is-shown");
      // measured from the avatar, so a wider stack still centres the label
      tip.style.transform = "translate(" + (node.offsetLeft + node.offsetWidth / 2).toFixed(1) + "px, 0)";
      el.setAttribute("data-value", String(i));
    }

    function hide() {
      tip.classList.remove("is-shown");
    }

    el.addEventListener("pointerleave", hide);
    el.addEventListener("focusout", function (ev) {
      if (!el.contains(ev.relatedTarget)) hide();
    });

    return {
      el: el,
      avatars: avatars,
      tip: tip,
      show: show,
      hide: hide,
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-sharedtooltip");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-value");
        el.style.removeProperty("--tst-size");
      }
    };
  }

  if (global.SharedTooltipLoader) {
    global.SharedTooltipLoader.create = create;
    global.SharedTooltipLoader.wrap = create;
  } else {
    global.SharedTooltipLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
