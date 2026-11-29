/*!
 * TreeViewLoader — a disclosure tree: arrows walk it, right opens, left closes,
 * and aria-expanded carries the state. Built from nested data, so the markup is
 * always a real tree rather than a pile of divs.
 * Sibling style module, container-based. Needs only treeview.css.
 *
 *   var t = TreeViewLoader.create(el, { nodes: [{ label, children }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   nodes      (default [])  [{ label, children: [], open: bool }]
   *   label      (default "Tree")
   *   onSelect   (default null) called with the node's label
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TreeViewLoader.create: container not found");

    var doc = global.document;
    var nodes = options.nodes || [];

    el.classList.add("orbit-loader-treeview");
    el.setAttribute("role", "tree");
    el.setAttribute("aria-label", options.label || "Tree");
    el.innerHTML = "";

    var allRows = [];

    function build(list, parent) {
      var group = doc.createElement("div");
      group.setAttribute("role", "group");
      list.forEach(function (node) {
        var item = doc.createElement("div");
        item.className = "ttv-item";
        item.setAttribute("role", "treeitem");
        item.setAttribute("tabindex", "-1");
        var hasKids = !!(node.children && node.children.length);
        var open = node.open !== false;

        var row = doc.createElement("div");
        row.className = "ttv-row";

        var twisty = doc.createElement("span");
        twisty.className = "ttv-twisty" + (hasKids ? "" : " is-leaf");
        twisty.setAttribute("aria-hidden", "true");
        twisty.innerHTML = hasKids
          ? "<svg viewBox='0 0 24 24' width='10' height='10' fill='none' stroke='currentColor' stroke-width='2.6'" +
            " stroke-linecap='round' stroke-linejoin='round'><path d='M9 6l6 6-6 6'/></svg>"
          : "";
        row.appendChild(twisty);

        var labelEl = doc.createElement("span");
        labelEl.className = "ttv-label";
        labelEl.textContent = String(node.label || "");
        row.appendChild(labelEl);
        item.appendChild(row);

        var kids = null;
        if (hasKids) {
          kids = build(node.children, item);
          item.appendChild(kids.group);
          item.setAttribute("aria-expanded", open ? "true" : "false");
          kids.group.hidden = !open;
        }

        function toggle() {
          if (!hasKids) return;
          var next = item.getAttribute("aria-expanded") !== "true";
          item.setAttribute("aria-expanded", next ? "true" : "false");
          kids.group.hidden = !next;
          item.classList.toggle("is-open", next);
        }

        row.addEventListener("click", function () {
          toggle();
          focusRow(item);
          if (!hasKids && typeof options.onSelect === "function") options.onSelect(node.label);
        });

        item.addEventListener("keydown", function (ev) {
          if (ev.key === "ArrowRight") { ev.preventDefault(); if (hasKids && item.getAttribute("aria-expanded") !== "true") toggle(); }
          else if (ev.key === "ArrowLeft") { ev.preventDefault(); if (hasKids && item.getAttribute("aria-expanded") === "true") toggle(); }
          else if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
            ev.preventDefault();
            var visible = visibleRows();
            var at = visible.indexOf(item);
            var next = visible[at + (ev.key === "ArrowDown" ? 1 : -1)];
            if (next) focusRow(next);
          } else if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            toggle();
            if (!hasKids && typeof options.onSelect === "function") options.onSelect(node.label);
          }
        });

        if (open) item.classList.add("is-open");
        allRows.push(item);
        group.appendChild(item);
      });
      return { group: group };
    }

    function visibleRows() {
      return allRows.filter(function (r) { return r.offsetParent !== null; });
    }

    function focusRow(item) {
      allRows.forEach(function (r) { r.setAttribute("tabindex", "-1"); });
      item.setAttribute("tabindex", "0");
      item.focus();
    }

    var built = build(nodes, el);
    el.appendChild(built.group);
    if (allRows[0]) allRows[0].setAttribute("tabindex", "0");

    return {
      el: el,
      items: allRows,
      expandAll: function () {
        allRows.forEach(function (r) {
          if (r.hasAttribute("aria-expanded")) {
            r.setAttribute("aria-expanded", "true");
            r.classList.add("is-open");
            var g = r.querySelector(":scope > [role='group']");
            if (g) g.hidden = false;
          }
        });
      },
      collapseAll: function () {
        allRows.forEach(function (r) {
          if (r.hasAttribute("aria-expanded")) {
            r.setAttribute("aria-expanded", "false");
            r.classList.remove("is-open");
            var g = r.querySelector(":scope > [role='group']");
            if (g) g.hidden = true;
          }
        });
      },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-treeview");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.TreeViewLoader) {
    global.TreeViewLoader.create = create;
    global.TreeViewLoader.wrap = create;
  } else {
    global.TreeViewLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
