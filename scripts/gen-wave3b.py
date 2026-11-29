# gen-wave3b.py — breadcrumb, sort header, sortable list, swipe row, tree view, toast stack.
import io

LOADERS = {}
CSS = {}

LOADERS["breadcrumb"] = r'''/*!
 * BreadcrumbLoader — the path to where you are, with the last step marked and
 * each separator drawing in once on arrival so the trail reads in order. The
 * current page is aria-current="page", never just a colour.
 * Sibling style module, container-based. Needs only breadcrumb.css.
 *
 *   var b = BreadcrumbLoader.create(el, { items: ["Home", "Boards", "Q3"] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items      (default [])   labels, last one is the current page
   *   durationMs (default 320)
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("BreadcrumbLoader.create: container not found");

    var doc = global.document;
    var items = (options.items || []).slice();
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 320);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-breadcrumb");
    el.setAttribute("aria-label", options.label || "Breadcrumb");
    el.innerHTML = "";

    var list = doc.createElement("ol");
    list.className = "tbc-list";
    el.appendChild(list);

    items.forEach(function (label, i) {
      var li = doc.createElement("li");
      li.className = "tbc-item";
      var last = i === items.length - 1;
      var node;
      if (last) {
        node = doc.createElement("span");
        node.setAttribute("aria-current", "page");
      } else {
        node = doc.createElement("a");
        node.href = "#";
        node.addEventListener("click", function (ev) { ev.preventDefault(); });
      }
      node.className = "tbc-link";
      node.textContent = String(label);
      li.appendChild(node);
      list.appendChild(li);
    });

    var anims = [];

    /** Separators draw left to right, one after another: the trail is read
        in order, so it is drawn in order. */
    function play() {
      if (reducedMotion) return;
      var lis = el.querySelectorAll(".tbc-item");
      for (var i = 0; i < lis.length; i++) {
        var a = lis[i].animate(
          [{ opacity: 0, transform: "translateX(-4px)" }, { opacity: 1, transform: "none" }],
          { duration: durationMs, delay: i * 60, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" });
        anims.push(a);
      }
    }

    if (options.autoStart !== false) play();

    return {
      el: el,
      items: function () { return items.slice(); },
      set: function (next) { items = (next || []).slice(); rebuild(); },
      play: play,
      isRunning: function () {
        for (var i = 0; i < anims.length; i++) if (anims[i].playState === "running") return true;
        return false;
      },
      destroy: function () {
        for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
        anims = [];
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-breadcrumb");
        el.removeAttribute("aria-label");
      }
    };

    function rebuild() {
      while (el.firstChild) el.removeChild(el.firstChild);
      el.appendChild(list = doc.createElement("ol"));
      list.className = "tbc-list";
      items.forEach(function (label, i) {
        var li = doc.createElement("li");
        li.className = "tbc-item";
        var last = i === items.length - 1;
        var node = doc.createElement(last ? "span" : "a");
        if (!last) { node.href = "#"; node.addEventListener("click", function (ev) { ev.preventDefault(); }); }
        else node.setAttribute("aria-current", "page");
        node.className = "tbc-link";
        node.textContent = String(label);
        li.appendChild(node);
        list.appendChild(li);
      });
    }
  }

  if (global.BreadcrumbLoader) {
    global.BreadcrumbLoader.create = create;
    global.BreadcrumbLoader.wrap = create;
  } else {
    global.BreadcrumbLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["breadcrumb"] = '''/* BreadcrumbLoader — a trail whose separators are drawn, not typed. */

.orbit-loader-breadcrumb { display: block; }

.tbc-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tbc-item {
  display: inline-flex;
  align-items: center;
  font: 500 10.5px/1.5 var(--tl-font-head, "Poppins", Arial, sans-serif);
  color: var(--tl-muted, #8f8d84);
}

.tbc-item + .tbc-item::before {
  content: "";
  width: 9px;
  height: 1px;
  margin: 0 7px;
  background: #4a473f;
  display: inline-block;
}

.tbc-link {
  color: inherit;
  text-decoration: none;
}

a.tbc-link:hover { color: var(--tl-text, #faf9f5); }
a.tbc-link:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; border-radius: 3px; }

.tbc-item:last-child .tbc-link {
  color: var(--tl-text, #faf9f5);
  font-weight: 600;
}
'''

LOADERS["sortheader"] = r'''/*!
 * SortHeaderLoader — a table header that sorts: press it, and an arrow draws
 * itself in the direction chosen while aria-sort says which way. The arrow is
 * a real SVG path, so it can be drawn rather than swapped.
 * Sibling style module, container-based. Needs only sortheader.css.
 *
 *   var h = SortHeaderLoader.create(el, { direction: "asc", onChange: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   direction (default "none")  "none" | "asc" | "desc"
   *   label     (default "")      column name for the accessible name
   *   onChange  (default null)    called with the new direction
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SortHeaderLoader.create: container not found");

    var doc = global.document;
    var dir = ["none", "asc", "desc"].indexOf(options.direction) >= 0 ? options.direction : "none";
    var label = options.label || el.textContent.trim() || "Column";

    el.classList.add("orbit-loader-sortheader");
    el.setAttribute("role", "columnheader");
    el.setAttribute("tabindex", "0");
    el.innerHTML = "";
    el.appendChild(doc.createTextNode(label));

    var arrow = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    arrow.setAttribute("viewBox", "0 0 24 24");
    arrow.setAttribute("width", "11");
    arrow.setAttribute("height", "11");
    arrow.setAttribute("aria-hidden", "true");
    arrow.setAttribute("class", "tsh-arrow");
    var shaft = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    shaft.setAttribute("d", "M12 19V6");
    shaft.setAttribute("class", "tsh-shaft");
    var tip = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    tip.setAttribute("d", "M6.5 11.5L12 6l5.5 5.5");
    tip.setAttribute("class", "tsh-tip");
    arrow.appendChild(shaft);
    arrow.appendChild(tip);
    el.appendChild(arrow);

    var anims = [];

    function paint(animate) {
      el.setAttribute("aria-sort", dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none");
      el.setAttribute("data-direction", dir);
      arrow.style.opacity = dir === "none" ? "0" : "1";
      arrow.style.transform = dir === "desc" ? "rotate(180deg)" : "none";
      if (!animate) return;
      var reduce = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;
      for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
      anims = [];
      anims.push(arrow.animate(
        [{ opacity: 0, transform: (dir === "desc" ? "rotate(180deg) " : "") + "scale(0.6)" },
         { opacity: 1, transform: dir === "desc" ? "rotate(180deg)" : "none" }],
        { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }));
    }

    function cycle() {
      dir = dir === "none" ? "asc" : dir === "asc" ? "desc" : "none";
      paint(true);
      if (typeof options.onChange === "function") options.onChange(dir, label);
    }

    el.addEventListener("click", cycle);
    el.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { ev.preventDefault(); cycle(); }
    });

    paint(false);

    return {
      el: el,
      direction: function () { return dir; },
      set: function (next) { if (["none", "asc", "desc"].indexOf(next) >= 0) { dir = next; paint(true); } },
      isRunning: function () { return anims.length > 0 && anims[anims.length - 1].playState === "running"; },
      destroy: function () {
        for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
        anims = [];
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-sortheader");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-sort");
        el.removeAttribute("data-direction");
      }
    };
  }

  if (global.SortHeaderLoader) {
    global.SortHeaderLoader.create = create;
    global.SortHeaderLoader.wrap = create;
  } else {
    global.SortHeaderLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["sortheader"] = '''/* SortHeaderLoader — a header you can press, with a drawn arrow. */

.orbit-loader-sortheader {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 0;
  color: var(--tl-muted, #8f8d84);
  font: 600 10px/1.5 var(--tl-font-head, "Poppins", Arial, sans-serif);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
  user-select: none;
}

.orbit-loader-sortheader:hover { color: var(--tl-text, #faf9f5); }
.orbit-loader-sortheader:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 3px; border-radius: 3px; }
.orbit-loader-sortheader[data-direction="asc"],
.orbit-loader-sortheader[data-direction="desc"] { color: var(--tl-text, #faf9f5); }

.tsh-arrow {
  opacity: 0;
  transition: opacity 140ms ease, transform 180ms ease;
  flex: none;
}

.tsh-shaft, .tsh-tip {
  fill: none;
  stroke: currentColor;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (prefers-reduced-motion: reduce) {
  .tsh-arrow { transition: none; }
}
'''

LOADERS["sortable"] = r'''/*!
 * SortableLoader — a list you can reorder by dragging, and by keyboard: focus a
 * row and press Alt+Arrow to move it. Both paths write the same order and the
 * row announces its new position, so the keyboard is not a second-class route.
 * Sibling style module, container-based. Needs only sortable.css.
 *
 *   var s = SortableLoader.create(el, { items: ["One", "Two"], onChange: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items    (default [])   strings or { label }
   *   onChange (default null) called with the ordered labels
   *   label    (default "Order")
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SortableLoader.create: container not found");

    var doc = global.document;
    var labels = (options.items || []).map(function (it) {
      return typeof it === "string" ? it : String(it.label || "");
    });

    el.classList.add("orbit-loader-sortable");
    el.setAttribute("role", "list");
    el.setAttribute("aria-label", options.label || "Order");
    el.innerHTML = "";

    var rows = [];
    var dragging = null;

    function build() {
      while (el.firstChild) el.removeChild(el.firstChild);
      rows = labels.map(function (label, i) {
        var row = doc.createElement("div");
        row.className = "tso-row";
        row.setAttribute("role", "listitem");
        row.setAttribute("tabindex", "0");
        row.setAttribute("data-index", String(i));
        row.innerHTML = "<span class='tso-grip' aria-hidden='true'>" +
          "<svg viewBox='0 0 24 24' width='11' height='11' fill='none' stroke='currentColor' stroke-width='2'" +
          " stroke-linecap='round'><path d='M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01'/></svg>" +
          "</span><span class='tso-label'>" + label + "</span>";
        row.addEventListener("keydown", onKey(i));
        row.addEventListener("pointerdown", onPointerDown(i));
        el.appendChild(row);
        return row;
      });
    }

    function announce(i) {
      var row = rows[i];
      if (row) row.setAttribute("aria-label", labels[i] + ", position " + (i + 1) + " of " + labels.length);
    }

    function onKey(i) {
      return function (ev) {
        if (!ev.altKey) return;
        if (ev.key === "ArrowUp" && i > 0) { ev.preventDefault(); move(i, i - 1); }
        else if (ev.key === "ArrowDown" && i < labels.length - 1) { ev.preventDefault(); move(i, i + 1); }
      };
    }

    function move(from, to) {
      var item = labels.splice(from, 1)[0];
      labels.splice(to, 0, item);
      build();
      rows[to].focus();
      for (var i = 0; i < rows.length; i++) announce(i);
      if (typeof options.onChange === "function") options.onChange(labels.slice());
    }

    function onPointerDown(i) {
      return function (ev) {
        var row = rows[i];
        var startY = ev.clientY;
        var moved = false;
        row.setPointerCapture(ev.pointerId);
        dragging = i;

        function onMove(e) {
          var dy = e.clientY - startY;
          if (Math.abs(dy) < 4) return;
          moved = true;
          row.style.transform = "translateY(" + dy + "px)";
          row.classList.add("is-dragging");
          var rect = row.getBoundingClientRect();
          var over = doc.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
          var target = over && over.closest ? over.closest(".tso-row") : null;
          if (target && target !== row) {
            var idx = Number(target.getAttribute("data-index"));
            var mine = labels.indexOf(labels[i]);
            if (!isNaN(idx) && idx !== mine) { move(i, idx); i = idx; row = rows[i]; }
          }
        }

        function onUp() {
          row.removeEventListener("pointermove", onMove);
          row.removeEventListener("pointerup", onUp);
          row.removeEventListener("pointercancel", onUp);
          row.style.transform = "";
          row.classList.remove("is-dragging");
          if (!moved) row.focus();
          dragging = null;
        }

        row.addEventListener("pointermove", onMove);
        row.addEventListener("pointerup", onUp);
        row.addEventListener("pointercancel", onUp);
      };
    }

    build();
    for (var k = 0; k < rows.length; k++) announce(k);

    return {
      el: el,
      rows: rows,
      order: function () { return labels.slice(); },
      move: move,
      isDragging: function () { return dragging !== null; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-sortable");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.SortableLoader) {
    global.SortableLoader.create = create;
    global.SortableLoader.wrap = create;
  } else {
    global.SortableLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["sortable"] = '''/* SortableLoader — rows with a grip; the dragged row lifts, the rest hold. */

.orbit-loader-sortable {
  display: block;
  width: 100%;
  border: 1px solid var(--tl-border, #33312c);
  border-radius: 8px;
  background: var(--tl-raised, #262420);
  overflow: hidden;
}

.tso-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 9px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  color: var(--tl-text, #faf9f5);
  font: 400 11.5px/1.4 var(--tl-font-head, "Poppins", Arial, sans-serif);
  background: var(--tl-raised, #262420);
  cursor: grab;
  touch-action: none;
}

.tso-row:last-child { border-bottom: 0; }
.tso-row:hover { background: #2c2a25; }
.tso-row:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: -2px; }

.tso-row.is-dragging {
  position: relative;
  z-index: 2;
  cursor: grabbing;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45);
  border-radius: 6px;
}

.tso-grip { display: inline-flex; color: #6f6d65; flex: none; }
.tso-label { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
'''

LOADERS["swipe"] = r'''/*!
 * SwipeLoader — a row you drag to reveal its action, and dismiss past a
 * threshold. The action is a real button underneath, so it is reachable
 * without the gesture; the gesture only shortens the route.
 * Sibling style module, container-based. Needs only swipe.css.
 *
 *   var s = SwipeLoader.create(el, { actionLabel: "Archive", onAction: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   actionLabel (default "Delete")
   *   threshold   (default 0.45)  fraction of the row width that commits
   *   onAction    (default null)
   *   direction   (default "left")  "left" | "right"
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SwipeLoader.create: container not found");

    var doc = global.document;
    var threshold = options.threshold != null ? options.threshold : 0.45;
    var sign = options.direction === "right" ? 1 : -1;

    el.classList.add("orbit-loader-swipe");
    el.setAttribute("data-direction", options.direction === "right" ? "right" : "left");

    var content = doc.createElement("div");
    content.className = "tsw-content";
    while (el.firstChild) content.appendChild(el.firstChild);
    el.appendChild(content);

    var action = doc.createElement("button");
    action.type = "button";
    action.className = "tsw-action";
    action.textContent = options.actionLabel || "Delete";
    el.appendChild(action);

    var offset = 0;
    var startX = 0;
    var dragging = false;

    function setOffset(px) {
      offset = sign < 0 ? Math.min(0, Math.max(-el.offsetWidth, px)) : Math.max(0, Math.min(el.offsetWidth, px));
      content.style.transform = "translateX(" + offset + "px)";
      el.classList.toggle("is-open", Math.abs(offset) > el.offsetWidth * 0.2);
    }

    content.addEventListener("pointerdown", function (ev) {
      if (ev.target !== content && ev.target.closest("button, a, input")) return;
      dragging = true;
      startX = ev.clientX;
      content.style.transition = "none";
      content.setPointerCapture(ev.pointerId);
    });

    content.addEventListener("pointermove", function (ev) {
      if (!dragging) return;
      setOffset(ev.clientX - startX + offset);
    });

    function end() {
      if (!dragging) return;
      dragging = false;
      content.style.transition = "";
      var width = el.offsetWidth || 1;
      if (Math.abs(offset) > width * threshold) {
        setOffset(sign * width);
        if (typeof options.onAction === "function") options.onAction();
      } else {
        setOffset(0);
      }
    }

    content.addEventListener("pointerup", end);
    content.addEventListener("pointercancel", end);

    action.addEventListener("click", function () {
      setOffset(sign * el.offsetWidth);
      if (typeof options.onAction === "function") options.onAction();
    });

    return {
      el: el,
      open: function () { setOffset(sign * el.offsetWidth); },
      close: function () { setOffset(0); },
      offset: function () { return offset; },
      isOpen: function () { return Math.abs(offset) > 0; },
      isRunning: function () { return false; },
      destroy: function () {
        content.style.transform = "";
        content.style.transition = "";
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-swipe", "is-open");
        el.removeAttribute("data-direction");
      }
    };
  }

  if (global.SwipeLoader) {
    global.SwipeLoader.create = create;
    global.SwipeLoader.wrap = create;
  } else {
    global.SwipeLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["swipe"] = '''/* SwipeLoader — content slides over an action that is always in the DOM. */

.orbit-loader-swipe {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: 8px;
  background: #2a1c19;
  border: 1px solid var(--tl-border, #33312c);
}

.tsw-content {
  position: relative;
  z-index: 1;
  display: block;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
  touch-action: pan-y;
  background: var(--tl-raised, #262420);
  will-change: transform;
}

.tsw-action {
  position: absolute;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  padding: 0;
  border: 0;
  background: #e5484d;
  color: #fff;
  font: 600 10.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
}

.orbit-loader-swipe[data-direction="left"] .tsw-action { right: 0; }
.orbit-loader-swipe[data-direction="right"] .tsw-action { left: 0; }
.tsw-action:focus-visible { outline: 2px solid #faf9f5; outline-offset: -3px; }

@media (prefers-reduced-motion: reduce) {
  .tsw-content { transition: none; }
}
'''

LOADERS["treeview"] = r'''/*!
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
'''
CSS["treeview"] = '''/* TreeViewLoader — a disclosure tree: rows, twisties, real groups. */

.orbit-loader-treeview {
  display: block;
  width: 100%;
  color: var(--tl-text, #faf9f5);
}

.orbit-loader-treeview [role="group"] { padding-left: 13px; }
.orbit-loader-treeview > [role="group"] { padding-left: 0; }

.ttv-row {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3px 4px;
  border-radius: 5px;
  font: 400 11px/1.6 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
}

.ttv-row:hover { background: #2c2a25; }
.ttv-item:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: -2px; border-radius: 5px; }

.ttv-twisty {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
  flex: none;
  color: #6f6d65;
  transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ttv-item.is-open > .ttv-row .ttv-twisty { transform: rotate(90deg); }
.ttv-twisty.is-leaf { width: 12px; }
.ttv-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .ttv-twisty { transition: none; }
}
'''

for name, js in LOADERS.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(CSS[name])
    print("wrote", name)
