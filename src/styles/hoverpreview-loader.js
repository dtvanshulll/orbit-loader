/*!
 * HoverPreviewLoader — a list of rows where pointing at a row reveals that row's
 * image in a panel beside the list, swapping as you move. The panel is measured
 * once and the image is swapped, so moving between ten rows costs ten swipes of
 * one element rather than ten panels.
 * Sibling style module, container-based. Needs only hoverpreview.css.
 *
 *   var h = HoverPreviewLoader.create(el, { items: [{ label, image }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items    (default [])    [{ label, image, alt }]
   *   side     (default "right") "right" | "left"
   *   value    (default 0)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("HoverPreviewLoader.create: container not found");

    var doc = global.document;
    var items = options.items || [];
    var value = Math.max(0, Math.min(items.length - 1, Number(options.value) || 0));

    el.classList.add("orbit-loader-hoverpreview", "thp-" + (options.side === "left" ? "left" : "right"));
    el.innerHTML = "";

    var list = doc.createElement("div");
    list.className = "thp-list";
    list.setAttribute("role", "list");

    var panel = doc.createElement("div");
    panel.className = "thp-panel";
    panel.setAttribute("aria-hidden", "true");
    var img = doc.createElement("img");
    img.className = "thp-img";
    img.alt = "";
    panel.appendChild(img);

    var rows = items.map(function (item, i) {
      var row = doc.createElement("div");
      row.className = "thp-row";
      row.setAttribute("role", "listitem");
      row.setAttribute("tabindex", "0");
      row.setAttribute("data-index", String(i));
      var text = doc.createElement("span");
      text.className = "thp-label";
      text.textContent = String(item.label || "");
      row.appendChild(text);
      row.addEventListener("pointerenter", function () { set(i); });
      row.addEventListener("focus", function () { set(i); });
      list.appendChild(row);
      return row;
    });

    el.appendChild(list);
    el.appendChild(panel);

    function set(i) {
      if (i < 0 || i >= items.length) return;
      value = i;
      rows.forEach(function (r, k) { r.classList.toggle("is-active", k === i); });
      var item = items[i];
      if (item.image && img.getAttribute("src") !== item.image) {
        img.src = item.image;
        img.alt = item.alt || "";
      }
      // An item with no image would show an empty broken-image box —
      // the panel only appears when there is something to show.
      if (item.image) panel.classList.add("is-shown");
      el.setAttribute("data-value", String(i));
    }

    if (items.length) set(value);

    return {
      el: el,
      rows: rows,
      panel: panel,
      img: img,
      set: set,
      value: function () { return value; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-hoverpreview", "thp-right", "thp-left");
        el.removeAttribute("data-value");
      }
    };
  }

  if (global.HoverPreviewLoader) {
    global.HoverPreviewLoader.create = create;
    global.HoverPreviewLoader.wrap = create;
  } else {
    global.HoverPreviewLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
