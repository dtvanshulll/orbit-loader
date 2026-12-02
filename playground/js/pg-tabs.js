/*!
 * pg-tabs — the shared sliding-underline tab strip used by every card
 * (Code / Tune) and by anything else that needs the same behaviour.
 *
 * Why a module and not inline code: the underline must follow the active
 * tab's *measured* position and width, because labels change with font
 * scaling and translation. Measuring in one place — with a ResizeObserver
 * on the strip — keeps every tab strip in the playground correct instead
 * of each copy guessing at pixel offsets.
 *
 *   var tabs = PG.tabs({
 *     items: [{ id: "code", label: "Code", icon: PG.ICONS.code },
 *             { id: "tune", label: "Tune", icon: PG.ICONS.sliders, panel: tuneEl }],
 *     onSelect: function (id) { ... }
 *   });
 *   root.appendChild(tabs.root);   tabs.select("tune");
 *
 * Accessibility: a real tablist — tabs are buttons with role="tab",
 * aria-selected, roving tabindex, and Left/Right/Home/End move between
 * them. Panels get role="tabpanel" and aria-labelledby when handed in.
 *
 * Why this does not ride the library's own TabLoader: TabLoader is a
 * self-contained demo primitive — it renders its own SVG rail plus an
 * evenly spaced label row and crawls by index/fraction, with a demo
 * loop. It cannot attach to an existing tablist, so managing real
 * buttons, aria-selected, roving tabindex, panels and measured label
 * widths would all still live here. Hand-rolled underline, deliberate.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var doc = global.document;

  function tabs(spec) {
    spec = spec || {};
    var items = spec.items || [];
    var root = doc.createElement("div");
    root.className = "pg-tabs";
    root.setAttribute("role", "tablist");

    var ink = doc.createElement("span");
    ink.className = "pg-tabs-ink";
    ink.setAttribute("aria-hidden", "true");

    var buttons = [];
    var current = null;
    var observer = null;

    for (var i = 0; i < items.length; i++) {
      (function (item, index) {
        var btn = doc.createElement("button");
        btn.type = "button";
        btn.className = "pg-tab";
        btn.id = root.id ? "" : "";
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", "false");
        btn.tabIndex = -1;
        if (item.panel) {
          if (!item.panel.id) item.panel.id = "pg-tabpanel-" + item.id + "-" + Math.floor(Math.random() * 1e6);
          btn.setAttribute("aria-controls", item.panel.id);
          item.panel.setAttribute("role", "tabpanel");
          item.panel.setAttribute("aria-labelledby", btn.id || "");
          item.panel.hidden = true;
          item.panel.classList.add("pg-tabpanel");
        }
        if (item.icon) {
          var svg = doc.createElement("span");
          svg.className = "pg-tab-icon";
          svg.innerHTML = item.icon;          // repo-authored, static markup
          btn.appendChild(svg);
        }
        var text = doc.createElement("span");
        text.className = "pg-tab-label";
        text.textContent = item.label;
        btn.appendChild(text);
        btn.addEventListener("click", function () { select(item.id); });
        btn.addEventListener("keydown", function (e) { onKey(e, index); });
        root.appendChild(btn);
        buttons.push({ id: item.id, btn: btn, panel: item.panel || null });
      })(items[i], i);
    }
    root.appendChild(ink);

    /* The underline is placed by measurement, never assumed: a label that
       wraps, a larger font or a translation all keep it honest. */
    var tries = 0;

    function place() {
      var found = entry(current);
      if (!found) return;
      var rootBox = root.getBoundingClientRect();
      var box = found.btn.getBoundingClientRect();
      // A card is built detached and inserted later, so the first measure
      // is 0 wide. Retry on the next frames until the strip has a size
      // instead of drawing an underline that never appears.
      if (!box.width && tries < 40) {
        tries++;
        global.setTimeout(place, 16);   // rAF does not run before first paint
        return;
      }
      tries = 0;
      ink.style.width = box.width + "px";
      ink.style.transform = "translateX(" + (box.left - rootBox.left) + "px)";
    }

    function entry(id) {
      for (var i = 0; i < buttons.length; i++) if (buttons[i].id === id) return buttons[i];
      return null;
    }

    function select(id, silent) {
      if (current === id) { place(); return; }
      current = id;
      for (var i = 0; i < buttons.length; i++) {
        var b = buttons[i];
        var on = b.id === id;
        b.btn.classList.toggle("is-on", on);
        b.btn.setAttribute("aria-selected", on ? "true" : "false");
        b.btn.tabIndex = on ? 0 : -1;
        if (b.panel) b.panel.hidden = !on;
      }
      place();
      if (!silent && spec.onSelect) spec.onSelect(id);
    }

    function onKey(e, index) {
      var next = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % buttons.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + buttons.length) % buttons.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = buttons.length - 1;
      if (next < 0) return;
      e.preventDefault();
      select(buttons[next].id);
      buttons[next].btn.focus();
    }

    // Fonts and container changes move the labels; the underline follows.
    if (global.ResizeObserver) {
      observer = new global.ResizeObserver(place);
      observer.observe(root);
    }
    global.addEventListener("resize", place);
    if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) doc.fonts.ready.then(place);

    var api = {
      root: root,
      select: select,
      current: function () { return current; },
      /** Re-measure after anything that could move a label. */
      refresh: place,
      destroy: function () {
        if (observer) observer.disconnect();
        global.removeEventListener("resize", place);
      }
    };

    if (items.length && spec.defaultId) select(spec.defaultId, true);
    else if (items.length) select(items[0].id, true);

    return api;
  }

  PG.tabs = tabs;
})(typeof window !== "undefined" ? window : this);
