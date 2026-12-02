/*!
 * DataScrollerLoader — an infinite list with a skeleton tail (OPTIMISATIONS
 * study: primereact datascroller). The list grows as you approach the bottom;
 * while the next page "loads" the tail is skeleton rows, so waiting has a
 * shape. A sentinel div drives it — no scroll hijacking.
 * Sibling style module, container-based. Needs only datascroller.css.
 *
 *   var d = DataScrollerLoader.create(el, { rows: […], loadMore: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   rows      (default [])   initial rows: strings or { id, label, meta }
   *   pageSize  (default 5)
   *   loadMore  (default null) called with (done); call done(newRows) to append
   *   rowHtml   (default null) optional (row) => html
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("DataScrollerLoader.create: container not found");

    var doc = global.document;
    var norm = function (r) {
      return typeof r === "string" ? { label: r } : r;
    };
    var rows = (options.rows || []).map(norm);
    var pageSize = Math.max(1, options.pageSize != null ? options.pageSize : 5);

    el.classList.add("orbit-loader-dscroller");

    var list = doc.createElement("ul");
    list.className = "tlds-list";
    list.setAttribute("role", "list");
    el.appendChild(list);

    var tail = doc.createElement("div");
    tail.className = "tlds-tail";
    tail.setAttribute("aria-hidden", "true");
    for (var s = 0; s < 2; s++) {
      var sk = doc.createElement("div");
      sk.className = "tlds-skeleton";
      tail.appendChild(sk);
    }
    el.appendChild(tail);

    var sentinel = doc.createElement("div");
    sentinel.className = "tlds-sentinel";
    sentinel.setAttribute("aria-hidden", "true");
    el.appendChild(sentinel);

    function rowNode(r) {
      var li = doc.createElement("li");
      li.className = "tlds-row";
      if (options.rowHtml) {
        li.innerHTML = options.rowHtml(r);
      } else {
        var b = doc.createElement("b");
        b.textContent = r.label;
        li.appendChild(b);
        if (r.meta) {
          var m = doc.createElement("span");
          m.textContent = r.meta;
          li.appendChild(m);
        }
      }
      return li;
    }

    function appendRows(newRows) {
      (newRows || []).map(norm).forEach(function (r) {
        rows.push(r);
        list.appendChild(rowNode(r));
      });
    }

    rows.forEach(function (r) { list.appendChild(rowNode(r)); });

    var loading = false;
    var done = false;

    function load() {
      if (loading || done || typeof options.loadMore !== "function") return;
      loading = true;
      tail.classList.add("is-loading");
      // Same safety net terminal has: a handler that never calls done
      // must not leave the tail spinning forever.
      var settled = false;
      var finish = function (newRows) {
        if (settled) return;
        settled = true;
        if (stuckTimer) { global.clearTimeout(stuckTimer); stuckTimer = null; }
        loading = false;
        tail.classList.remove("is-loading");
        if (!newRows || !newRows.length) {
          done = true;
          tail.hidden = true;
          sentinel.hidden = true;
          return;
        }
        appendRows(newRows);
        observe();
      };
      stuckTimer = global.setTimeout(function () { finish(null); }, 8000);
      options.loadMore(finish);
    }

    var io = null;
    var stuckTimer = null;
    function observe() {
      if (!global.IntersectionObserver) return; // headless/old: the More button still works
      // One observer for the component's lifetime — the sentinel node
      // never changes, so re-observe it instead of rebuilding the
      // IntersectionObserver after every page.
      if (!io) {
        io = new global.IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) load();
        }, { root: el, rootMargin: "80px" });
      }
      io.unobserve(sentinel);
      io.observe(sentinel);
    }
    observe();

    // A manual More button: the affordance that works everywhere, including
    // where IntersectionObserver does not fire.
    var more = doc.createElement("button");
    more.type = "button";
    more.className = "tlds-more";
    more.textContent = "Load more";
    more.addEventListener("click", load);
    el.appendChild(more);

    return {
      el: el,
      append: appendRows,
      finish: function () { done = true; tail.hidden = true; more.hidden = true; },
      isLoading: function () { return loading; },
      count: function () { return rows.length; },
      isRunning: function () { return false; },
      destroy: function () {
        if (stuckTimer) { global.clearTimeout(stuckTimer); stuckTimer = null; }
        if (io) io.disconnect();
        el.classList.remove("orbit-loader-dscroller");
        if (list.parentNode) list.parentNode.removeChild(list);
        if (tail.parentNode) tail.parentNode.removeChild(tail);
        if (sentinel.parentNode) sentinel.parentNode.removeChild(sentinel);
        if (more.parentNode) more.parentNode.removeChild(more);
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.DataScrollerLoader) {
    global.DataScrollerLoader.create = create;
    global.DataScrollerLoader.wrap = create;
  } else {
    global.DataScrollerLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
