/*!
 * PickListLoader — two panels and a move-between (OPTIMISATIONS study:
 * primereact picklist/orderlist). Pick candidates on the left, chosen items
 * on the right; each row's arrow button moves it, with the connector stroke
 * drawing during the move so the transfer reads as a transfer.
 * Sibling style module, container-based. Needs only picklist.css.
 *
 *   var p = PickListLoader.create(el, { source: [...], target: [...] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   source     (default [])  strings or { id, label }
   *   target     (default [])
   *   labels     (default ["Available","Chosen"])
   *   onChange   (default null) called with { source, target } arrays
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("PickListLoader.create: container not found");

    var doc = global.document;
    var norm = function (list) {
      return (list || []).map(function (it, i) {
        return typeof it === "string" ? { id: it, label: it } : { id: it.id != null ? it.id : i, label: it.label };
      });
    };
    var source = norm(options.source);
    var target = norm(options.target);
    var labels = options.labels || ["Available", "Chosen"];

    el.classList.add("orbit-loader-picklist");

    function panel(side, label) {
      var box = doc.createElement("div");
      box.className = "tlpl-panel tlpl-" + side;
      var head = doc.createElement("div");
      head.className = "tlpl-head";
      head.textContent = label;
      box.appendChild(head);
      var list = doc.createElement("ul");
      list.className = "tlpl-list";
      list.setAttribute("role", "listbox");
      list.setAttribute("aria-label", label);
      box.appendChild(list);
      return box;
    }
    var left = panel("source", labels[0]);
    var right = panel("target", labels[1]);

    var middle = doc.createElement("div");
    middle.className = "tlpl-mid";

    var toTarget = doc.createElement("button");
    toTarget.type = "button";
    toTarget.className = "tlpl-move";
    toTarget.setAttribute("aria-label", "Move chosen item");
    toTarget.innerHTML = "<svg viewBox='0 0 24 24' width='13' height='13' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M5 12h14M13 6l6 6-6 6'/></svg>";
    var toSource = doc.createElement("button");
    toSource.type = "button";
    toSource.className = "tlpl-move";
    toSource.setAttribute("aria-label", "Move back");
    toSource.innerHTML = "<svg viewBox='0 0 24 24' width='13' height='13' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M19 12H5M11 18l-6-6 6-6'/></svg>";
    middle.appendChild(toTarget);
    middle.appendChild(toSource);

    el.appendChild(left);
    el.appendChild(middle);
    el.appendChild(right);

    // The connector: an svg stroke between the panels that draws on each
    // move — the transfer reads as a transfer, once per action.
    var connector = doc.createElement("div");
    connector.className = "tlpl-connector";
    connector.innerHTML = "<svg viewBox='0 0 40 12' preserveAspectRatio='none' aria-hidden='true'><path d='M2,6 H38' stroke='currentColor' stroke-width='2' stroke-linecap='round' fill='none'/></svg>";
    el.appendChild(connector);

    // Checked once at creation, like every sibling — picklist was the
    // one data-group style that never read prefers-reduced-motion.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    function render() {
      [left, right].forEach(function (box, side) {
        var list = box.querySelector(".tlpl-list");
        list.innerHTML = "";
        var data = side === 0 ? source : target;
        data.forEach(function (item, i) {
          var li = doc.createElement("li");
          li.className = "tlpl-item";
          li.setAttribute("role", "option");
          li.setAttribute("aria-selected", "false");
          li.textContent = item.label;
          li.dataset.idx = String(i);
          // Keyboard-operable rows: every sibling with discrete rows
          // supports the keyboard; picklist was mouse-only.
          li.tabIndex = 0;
          li.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
              e.preventDefault();
              move(Number(li.dataset.idx), side === 0 ? 1 : -1);
            }
          });
          list.appendChild(li);
        });
      });
    }
    render();

    function flash(direction) {
      if (reducedMotion) return;
      var path = connector.querySelector("path");
      if (!path.animate) return;
      var len = 40;
      path.style.strokeDasharray = len + " " + len;
      var a = path.animate(
        [{ strokeDashoffset: direction > 0 ? len : -len }, { strokeDashoffset: 0 }],
        { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
      a.onfinish = function () { path.style.strokeDasharray = ""; };
    }

    function move(idx, dir) {
      var from = dir > 0 ? source : target;
      var to = dir > 0 ? target : source;
      if (idx < 0 || idx >= from.length) return;
      to.push(from.splice(idx, 1)[0]);
      render();
      flash(dir);
      if (typeof options.onChange === "function") {
        options.onChange({ source: source.slice(), target: target.slice() });
      }
    }

    function wire(box, dir) {
      box.addEventListener("click", function (e) {
        var li = e.target.closest ? e.target.closest(".tlpl-item") : null;
        if (li) move(Number(li.dataset.idx), dir);
      });
    }
    wire(left, 1);
    wire(right, -1);
    toTarget.addEventListener("click", function () { move(0, 1); });
    toSource.addEventListener("click", function () { move(0, -1); });

    return {
      el: el,
      get: function () { return { source: source.slice(), target: target.slice() }; },
      move: move,
      isRunning: function () { return false; },
      destroy: function () {
        el.classList.remove("orbit-loader-picklist");
        if (left.parentNode) left.parentNode.removeChild(left);
        if (middle.parentNode) middle.parentNode.removeChild(middle);
        if (right.parentNode) right.parentNode.removeChild(right);
        if (connector.parentNode) connector.parentNode.removeChild(connector);
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.PickListLoader) {
    global.PickListLoader.create = create;
    global.PickListLoader.wrap = create;
  } else {
    global.PickListLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
