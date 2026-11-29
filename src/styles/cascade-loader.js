/*!
 * CascadeLoader — a cascading select: each choice draws the next column
 * (OPTIMISATIONS study: mantine Cascader, primereact cascadeselect). Columns
 * render beside each other; picking in one reveals its children in the next,
 * and the new column's options draw in with a stagger.
 * Sibling style module, container-based. Needs only cascade.css.
 *
 *   var c = CascadeLoader.create(el, { tree: [{label, children:[…]}] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   tree      (default [])  [{ label, children: [same shape…] }]
   *   placeholder(default "Choose…")
   *   onSelect  (default null) called with the array of labels down the path
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CascadeLoader.create: container not found");

    var doc = global.document;
    var tree = options.tree || [];
    var path = [];   // indexes down the tree

    el.classList.add("orbit-loader-cascade");

    var row = doc.createElement("div");
    row.className = "tlca-row";
    el.appendChild(row);

    var valueEl = doc.createElement("div");
    valueEl.className = "tlca-value";
    valueEl.textContent = options.placeholder || "Choose…";
    el.appendChild(valueEl);

    function nodesAt(depth) {
      var nodes = tree;
      for (var i = 0; i < depth; i++) {
        if (path[i] == null || !nodes[path[i]]) return null;
        nodes = nodes[path[i]].children || [];
      }
      return nodes;
    }

    function column(depth) {
      var nodes = nodesAt(depth) || [];
      var col = doc.createElement("div");
      col.className = "tlca-col";
      col.setAttribute("role", "listbox");
      col.setAttribute("aria-label", "Level " + (depth + 1));
      nodes.forEach(function (n, i) {
        var b = doc.createElement("button");
        b.type = "button";
        b.setAttribute("role", "option");
        b.setAttribute("aria-selected", path[depth] === i ? "true" : "false");
        b.className = "tlca-item" + (path[depth] === i ? " is-active" : "");
        b.style.animationDelay = (i * 30) + "ms";
        b.textContent = n.label;
        b.addEventListener("click", function () {
          path = path.slice(0, depth);
          path[depth] = i;
          render();
          var children = nodesAt(depth + 1);
          if ((!children || !children.length) && typeof options.onSelect === "function") {
            options.onSelect(labelsOf());
          }
        });
        col.appendChild(b);
      });
      return col;
    }

    function labelsOf() {
      var labels = [];
      var nodes = tree;
      for (var k = 0; k < path.length; k++) {
        if (path[k] == null || !nodes[path[k]]) break;
        labels.push(nodes[path[k]].label);
        nodes = nodes[path[k]].children || [];
      }
      return labels;
    }

    function render() {
      row.innerHTML = "";
      var depth = 0;
      while (depth <= 6) {
        var col = column(depth);
        if (!col.children.length) break;
        row.appendChild(col);
        depth++;
      }
      var labels = labelsOf();
      valueEl.textContent = labels.length ? labels.join(" / ") : (options.placeholder || "Choose…");
      valueEl.classList.toggle("tlca-set", labels.length > 0);
    }
    render();

    return {
      el: el,
      get: function () { return path.slice(); },
      labels: labelsOf,
      reset: function () { path = []; render(); },
      isRunning: function () { return false; },
      destroy: function () {
        el.classList.remove("orbit-loader-cascade");
        if (row.parentNode) row.parentNode.removeChild(row);
        if (valueEl.parentNode) valueEl.parentNode.removeChild(valueEl);
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.CascadeLoader) {
    global.CascadeLoader.create = create;
    global.CascadeLoader.wrap = create;
  } else {
    global.CascadeLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
