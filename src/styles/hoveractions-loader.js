/*!
 * HoverActionsLoader — the row that reveals its actions: a list whose
 * rows carry a cluster of icon buttons at the trailing edge, hidden
 * until the row is hovered or focused. Edit, duplicate, delete — the
 * actions a table row owns but a clean layout must not show all at
 * once.
 *
 *   var ha = HoverActionsLoader.create(list, {
 *     actions: [{ icon: "<svg .../>", label: "Edit" }, ...],
 *     onSelect: function (action, row) { ... }
 *   });
 *
 * Why a standalone style when hoverpreview exists: hoverpreview
 * reveals a *preview* — content from elsewhere appearing beside the
 * pointer. This reveals the row's *own controls*, which were always
 * there, spatially. And why not plain CSS: the actions must exist as
 * real buttons with labels, keyboard reach and a focus twin —
 * building them once here means every list gets the accessible
 * version, not the CSS-only one that mouse users can see and keyboard
 * users cannot reach.
 *
 * Reveal is CSS-driven (opacity + a short slide, on :hover and
 * :focus-within — the focus twin is not optional: hover-only
 * affordances are a regression); the JS builds the buttons, wires
 * clicks, and stops the event from also selecting the row.
 *
 * Reduced motion: the reveal is instant — the actions appear without
 * the slide; the state change is the point.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   actions    (default [])    [{ icon, label }] — icon is an SVG
   *                              string (24x24 stroke geometry), label
   *                              is the accessible name
   *   onSelect   (default null)  called with (index, row, action)
   *   durationMs (default 140)   one reveal
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("HoverActionsLoader.create: container not found");

    var doc = global.document;
    var actions = options.actions || [];
    var onSelect = typeof options.onSelect === "function" ? options.onSelect : null;
    var durationMs = Math.max(60, options.durationMs != null ? options.durationMs : 140);
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-hoveractions");
    if (reduced) el.classList.add("ha-no-anim");
    el.style.setProperty("--ha-duration", durationMs + "ms");

    var rows = [];
    for (var i = 0; i < el.children.length; i++) rows.push(el.children[i]);

    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      row.classList.add("ha-row");
      row.setAttribute("tabindex", "0");
      var cluster = doc.createElement("span");
      cluster.className = "ha-actions";
      cluster.setAttribute("role", "group");
      cluster.setAttribute("aria-label", "Row actions");
      for (var a = 0; a < actions.length; a++) {
        (function (action, index, rowEl) {
          var btn = doc.createElement("button");
          btn.type = "button";
          btn.className = "ha-action";
          btn.setAttribute("aria-label", action.label || "Action");
          btn.title = action.label || "";
          if (action.icon) btn.innerHTML = action.icon;
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            if (onSelect) onSelect(index, rowEl, action);
          });
          cluster.appendChild(btn);
        })(actions[a], a, row);
      }
      row.appendChild(cluster);
    }

    return {
      el: el,
      rows: rows,
      destroy: function () {
        el.style.removeProperty("--ha-duration");
        el.classList.remove("orbit-loader-hoveractions", "ha-no-anim");
        for (var r = 0; r < rows.length; r++) {
          var row = rows[r];
          row.classList.remove("ha-row");
          row.removeAttribute("tabindex");
          var cluster = row.querySelector(".ha-actions");
          if (cluster) row.removeChild(cluster);
        }
      },
      isRunning: function () { return false; }
    };
  }

  global.HoverActionsLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
