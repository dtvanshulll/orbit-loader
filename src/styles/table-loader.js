/*!
 * TableLoader — the tabular-data component the audit flagged as the form
 * family's neighbour gap: tables existed only as scene blocks. A real
 * <table> (thead/tbody/th/td — the accessibility is the element), sortable
 * column headers with aria-sort, zebra striping, and rows that FLIP to their
 * new positions when a sort reorders them — the same transform vocabulary as
 * the flipmove style, at state-change scale. Sibling style module,
 * container-based. Needs only table.css.
 *
 *   var t = TableLoader.create(el, { columns: [{ key: "name", label: "Name" }], rows: […] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   columns    (default [])   [{ key, label, align?, width? }]
   *   rows       (default [])   row objects keyed by column key
   *   sortable   (default true) headers sort on click; arrows move between them
   *   zebra      (default true) odd-row tint
   *   dense      (default false) tighter row height
   *   caption    (default null) accessible table caption
   *   empty      (default 'No rows') message when rows is empty
   *   onRowClick (default null) called with (row, index); rows become focusable
   *   onSort     (default null) called with { key, dir }
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TableLoader.create: container not found");

    var doc = global.document;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var columns = (options.columns || []).map(function (c) {
      return typeof c === "string" ? { key: c, label: c } : c;
    });
    var rows = (options.rows || []).slice();
    var sortable = options.sortable !== false;
    var sortKey = null, sortDir = 1;

    el.classList.add("orbit-loader-table");
    if (reduced) el.classList.add("tltb-no-anim");
    /* idempotent create: a re-render without destroy must not stack a
       second table beside the first */
    if (el.dataset.tltbBuilt) { el.innerHTML = ""; }
    el.dataset.tltbBuilt = "1";

    var table = doc.createElement("table");
    table.className = "tltb-table";
    if (options.caption) {
      var cap = doc.createElement("caption");
      cap.className = "tltb-caption";
      cap.textContent = options.caption;
      table.appendChild(cap);
    }
    var thead = doc.createElement("thead");
    var headRow = doc.createElement("tr");
    columns.forEach(function (col, ci) {
      var th = doc.createElement("th");
      th.scope = "col";
      th.className = "tltb-th" + (col.align === "right" ? " tltb-right" : "") +
        (col.align === "center" ? " tltb-center" : "");
      if (col.width) th.style.width = col.width + "px";
      th.setAttribute("aria-sort", "none");
      if (sortable) {
        var btn = doc.createElement("button");
        btn.type = "button";
        btn.className = "tltb-sort";
        btn.textContent = col.label || col.key;
        // Real inline SVG stroke arrow, not a CSS border-triangle — the
        // SVG-iconography rule, and the same geometry sortheader draws,
        // so the two sort affordances match visually and in motion.
        var arrow = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
        arrow.setAttribute("class", "tltb-sort-arrow");
        arrow.setAttribute("viewBox", "0 0 24 24");
        arrow.setAttribute("width", "10");
        arrow.setAttribute("height", "10");
        arrow.setAttribute("aria-hidden", "true");
        var arrowPath = doc.createElementNS("http://www.w3.org/2000/svg", "path");
        arrowPath.setAttribute("d", "M12 5 L12 19 M6 13 L12 19 L18 13");
        arrowPath.setAttribute("fill", "none");
        arrowPath.setAttribute("stroke", "currentColor");
        arrowPath.setAttribute("stroke-width", "2.4");
        arrowPath.setAttribute("stroke-linecap", "round");
        arrowPath.setAttribute("stroke-linejoin", "round");
        arrow.appendChild(arrowPath);
        btn.appendChild(arrow);
        btn.addEventListener("click", function () { sortBy(col.key, ci); });
        btn.addEventListener("keydown", function (e) {
          if (e.key === "ArrowRight" && columns[ci + 1]) {
            e.preventDefault(); sortBy(columns[ci + 1].key, ci + 1);
            focusHeader(ci + 1);
          } else if (e.key === "ArrowLeft" && columns[ci - 1]) {
            e.preventDefault(); sortBy(columns[ci - 1].key, ci - 1);
            focusHeader(ci - 1);
          }
        });
        th.appendChild(btn);
        th.dataset.key = col.key;
      } else {
        th.textContent = col.label || col.key;
      }
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = doc.createElement("tbody");
    tbody.className = "tltb-body";
    table.appendChild(tbody);
    el.appendChild(table);

    var emptyMsg = doc.createElement("div");
    emptyMsg.className = "tltb-empty";
    emptyMsg.hidden = true;
    el.appendChild(emptyMsg);

    function focusHeader(ci) {
      var th = thead.rows[0].cells[ci];
      var b = th && th.querySelector(".tltb-sort");
      if (b) b.focus();
    }

    /* Sorting: numeric when every value casts to a finite number, else
       locale-aware string comparison. Toggling the same column flips. */
    function sortBy(key, ci) {
      if (sortKey === key) sortDir = -sortDir;
      else { sortKey = key; sortDir = 1; }
      thead.rows[0].cells.forEach ? null : null;
      for (var i = 0; i < thead.rows[0].cells.length; i++) {
        thead.rows[0].cells[i].setAttribute("aria-sort", "none");
      }
      var th = thead.rows[0].cells[ci];
      th.setAttribute("aria-sort", sortDir === 1 ? "ascending" : "descending");
      rows.sort(function (a, b) {
        var va = a[key], vb = b[key];
        var na = parseFloat(va), nb = parseFloat(vb);
        var cmp;
        if (!isNaN(na) && !isNaN(nb) && String(va).trim() !== "" && String(vb).trim() !== "") {
          cmp = na - nb;
        } else {
          cmp = String(va == null ? "" : va).localeCompare(String(vb == null ? "" : vb), undefined, { sensitivity: "base" });
        }
        return cmp * sortDir;
      });
      paint(true);
      if (typeof options.onSort === "function") options.onSort({ key: key, dir: sortDir });
    }

    /* FLIP-lite: measure each row's old top, reorder the DOM, measure the
       new top, then translate from the delta to zero. One transform per
       row, one transition, cleaned up on transitionend. */
    function paint(animate) {
      var olds = null;
      if (animate && !reduced && tbody.rows.length) {
        olds = [];
        for (var i = 0; i < tbody.rows.length; i++) {
          olds.push(tbody.rows[i].getBoundingClientRect().top);
        }
      }
      while (tbody.rows.length) tbody.deleteRow(0);
      if (!rows.length) {
        emptyMsg.textContent = options.empty || "No rows";
        emptyMsg.hidden = false;
        return;
      }
      emptyMsg.hidden = true;
      rows.forEach(function (r, ri) {
        var tr = tbody.insertRow(-1);
        tr.className = "tltb-tr" + (options.zebra !== false && ri % 2 === 1 ? " is-odd" : "");
        columns.forEach(function (col) {
          var td = tr.insertCell(-1);
          td.className = "tltb-td" + (col.align === "right" ? " tltb-right" : "") +
            (col.align === "center" ? " tltb-center" : "");
          td.textContent = r[col.key] == null ? "" : String(r[col.key]);
        });
        if (typeof options.onRowClick === "function") {
          tr.tabIndex = 0;
          tr.addEventListener("click", function () { options.onRowClick(r, ri); });
          tr.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); options.onRowClick(r, ri); }
          });
        }
      });
      if (olds) {
        for (var j = 0; j < tbody.rows.length && j < olds.length; j++) {
          var delta = olds[j] - tbody.rows[j].getBoundingClientRect().top;
          if (!delta) continue;
          var row = tbody.rows[j];
          row.style.transform = "translateY(" + delta + "px)";
          row.style.transition = "none";
          requestAnimationFrame(function () {
            row.style.transition = "transform 160ms cubic-bezier(0.22, 1, 0.36, 1)";
            row.style.transform = "";
          });
        }
      }
    }

    paint(false);

    return {
      el: el,
      table: table,
      setRows: function (next) {
        rows = (next || []).slice();
        paint(false);
      },
      sort: function (key, dir) {
        var ci = -1;
        for (var i = 0; i < columns.length; i++) if (columns[i].key === key) ci = i;
        if (ci < 0) return;
        sortKey = null; // force the requested direction
        sortBy(key, ci);
        if (dir === -1 && sortDir === 1) sortBy(key, ci);
      },
      getSort: function () { return sortKey ? { key: sortKey, dir: sortDir } : null; },
      isRunning: function () { return false; },
      destroy: function () {
        el.classList.remove("orbit-loader-table", "tltb-no-anim");
        delete el.dataset.tltbBuilt;
        el.innerHTML = "";
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.TableLoader) {
    global.TableLoader.create = create;
    global.TableLoader.wrap = create;
  } else {
    global.TableLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
