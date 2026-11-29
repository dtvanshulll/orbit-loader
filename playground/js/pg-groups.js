/*!
 * pg-groups — the category dropdown.
 *
 * One control for the whole catalog: pick a functional group ("Inputs &
 * Forms", "Overlays", …) and the grids narrow to it. It is deliberately a
 * *dropdown* rather than a chip row — the sidebar is already a map of the
 * library and a second row of names in the body was the thing this replaces.
 *
 * The taxonomy itself lives in catalog/groups.js so the playground, the audit
 * script and the MCP server all read one list. Blocks are not in it: a block
 * belongs to its own `category` (Dashboard, Pricing, …), so on the Blocks
 * destination the same control lists those instead.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var doc = global.document;

  var state = { group: "all" };
  var bar = null;
  var trigger = null;
  var panel = null;
  var items = [];
  var cards = [];
  var mounted = false;

  function taxonomy() {
    return global.TraceLoopGroups || { GROUPS: [] };
  }

  /** Which options apply to the destination being shown. */
  function optionsFor(dest) {
    if (dest === "blocks") {
      var seen = {};
      var out = [];
      for (var i = 0; i < cards.length; i++) {
        var cat = cards[i].cfg && cards[i].cfg.category;
        if (!cat || seen[cat]) continue;
        seen[cat] = 1;
        out.push({ id: "cat:" + cat, label: cat, icon: "square", note: "blocks" });
      }
      out.sort(function (a, b) { return a.label.localeCompare(b.label); });
      return out;
    }
    return taxonomy().GROUPS.map(function (g) {
      return { id: g.id, label: g.label, icon: g.icon, note: g.note };
    });
  }

  /** Count of cards a group would show, for the label's trailing number. */
  function countOf(option, dest) {
    var n = 0;
    for (var i = 0; i < cards.length; i++) {
      var cfg = cards[i].cfg;
      if (!cfg) continue;
      if (PG.destOfCard && PG.destOfCard(cfg) !== dest) continue;
      if (option.id === "all") n += 1;
      else if (option.id.indexOf("cat:") === 0) {
        if (cfg.category === option.id.slice(4)) n += 1;
      } else if (cfg.group === option.id) n += 1;
    }
    return n;
  }

  /**
   * The predicate pg-filter calls per card.
   *
   * A category choice is absolute: with a style group selected a block never
   * matches (blocks are grouped by their own category), and with a block
   * category selected a style card never matches. Always returns a boolean, so
   * a caller can never mistake "no group chosen" for "no card".
   */
  PG.groupMatch = function (cfg) {
    if (!state.group || state.group === "all") return true;
    if (!cfg) return false;
    if (state.group.indexOf("cat:") === 0) return cfg.category === state.group.slice(4);
    if (cfg.category) return false;
    return cfg.group === state.group;
  };

  /**
   * The icon markup for a taxonomy entry.
   *
   * `PG.ICONS` entries are already complete `<svg>` elements (see pgIcon in
   * pg-data.js), so this returns one as it is. Wrapping it again — which is
   * what this function used to do — puts an `<svg>` inside an `<svg>`, and the
   * inner one has no viewport of its own, so it paints nothing.
   */
  function iconSvg(name) {
    var icons = PG.ICONS || {};
    return icons[name] || icons.components || "";
  }

  function currentDest() {
    return PG.currentDest ? PG.currentDest() : "components";
  }

  function setGroup(id, silent) {
    state.group = id || "all";
    var chosen = null;
    for (var i = 0; i < items.length; i++) {
      var on = items[i].getAttribute("data-group") === state.group;
      items[i].setAttribute("aria-checked", on ? "true" : "false");
      items[i].classList.toggle("is-on", on);
      items[i].tabIndex = on ? 0 : -1;
      if (on) chosen = items[i];
    }
    if (trigger) {
      trigger.querySelector(".pg-groupbar-label").textContent = chosen
        ? chosen.getAttribute("data-label")
        : (currentDest() === "blocks" ? "All blocks" : "All components");
      trigger.querySelector(".pg-groupbar-count").textContent = chosen
        ? chosen.getAttribute("data-count") : "";
      trigger.setAttribute("aria-expanded", "false");
    }
    if (panel) panel.hidden = true;
    close();
    if (!silent) doc.dispatchEvent(new CustomEvent("pg-group-change", { detail: { group: state.group } }));
  }

  function open() {
    if (!panel) return;
    panel.hidden = false;
    if (trigger) trigger.setAttribute("aria-expanded", "true");
    var on = panel.querySelector(".is-on");
    if (on) on.focus();
  }

  function close() {
    if (!panel) return;
    panel.hidden = true;
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  }

  /**
   * One menu row.
   *
   * Built from nodes rather than from an HTML string: the icon is our own
   * static geometry, but the label comes from the taxonomy or from a block's
   * `category`, and a label is text — it never becomes markup.
   */
  function buildRow(option, count) {
    var btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "pg-groupbar-item";
    btn.setAttribute("role", "menuitemradio");
    btn.setAttribute("data-group", option.id);
    btn.setAttribute("data-label", option.label);
    btn.setAttribute("data-count", String(count));
    /* Roving tabindex: the menu is one tab stop (the checked row) and the
       arrow keys move focus among the rest. */
    btn.tabIndex = -1;

    var icon = doc.createElement("span");
    icon.className = "pg-groupbar-item-icon";
    icon.innerHTML = iconSvg(option.icon);   /* static geometry, never data */
    var label = doc.createElement("span");
    label.className = "pg-groupbar-item-label";
    label.textContent = option.label;
    var num = doc.createElement("span");
    num.className = "pg-groupbar-item-count";
    num.textContent = String(count);

    btn.appendChild(icon);
    btn.appendChild(label);
    btn.appendChild(num);
    return btn;
  }

  /** Rebuild the list for the destination currently on screen. */
  function build() {
    if (!bar) return;
    var dest = currentDest();
    if (dest === "docs" || dest === "home") { bar.hidden = true; return; }
    bar.hidden = false;

    var opts = [{ id: "all", label: dest === "blocks" ? "All blocks" : "All components", icon: "components", note: "everything" }]
      .concat(optionsFor(dest));

    panel.innerHTML = "";
    items = [];
    for (var i = 0; i < opts.length; i++) {
      var o = opts[i];
      var n = countOf(o, dest);
      if (n === 0 && o.id !== "all") continue;
      var btn = buildRow(o, n);
      btn.addEventListener("click", function () {
        setGroup(this.getAttribute("data-group"));
        if (trigger) trigger.focus();
      });
      panel.appendChild(btn);
      items.push(btn);
    }
    // keep the state across a destination switch: a group that does not exist
    // on this destination falls back to "all" rather than showing nothing
    var known = false;
    for (var k = 0; k < items.length; k++) {
      if (items[k].getAttribute("data-group") === state.group) known = true;
    }
    setGroup(known ? state.group : "all", true);
  }

  function mount(list) {
    cards = list || [];
    var host = doc.getElementById("pg-groupbar");
    if (!host) return;

    bar = host;
    bar.innerHTML = "";
    bar.className = "pg-groupbar";

    trigger = doc.createElement("button");
    trigger.type = "button";
    trigger.className = "pg-groupbar-trigger";
    trigger.setAttribute("aria-haspopup", "menu");
    trigger.setAttribute("aria-controls", "pg-groupbar-panel");
    trigger.setAttribute("aria-expanded", "false");
    trigger.innerHTML =
      "<span class='pg-groupbar-icon'>" + iconSvg("filter") + "</span>" +
      "<span class='pg-groupbar-label'>All components</span>" +
      "<span class='pg-groupbar-count'></span>" +
      "<svg class='pg-groupbar-caret' viewBox='0 0 24 24' width='12' height='12' aria-hidden='true'" +
      " fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M6 9l6 6 6-6'/></svg>";
    trigger.addEventListener("click", function () {
      if (panel.hidden) open(); else close();
    });

    panel = doc.createElement("div");
    panel.className = "pg-groupbar-panel";
    panel.id = "pg-groupbar-panel";
    panel.setAttribute("role", "menu");
    panel.setAttribute("aria-label", "Component categories");
    panel.hidden = true;

    bar.appendChild(trigger);
    bar.appendChild(panel);

    trigger.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown" || ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); open(); }
      else if (ev.key === "Escape") close();
    });
    panel.addEventListener("keydown", function (ev) {
      var list = items;
      if (!list.length) return;
      /* -1 when focus is not on a row yet: ArrowUp then has to start at the
         end of the list, not at (length - 2). */
      var at = list.indexOf(doc.activeElement);
      var to = null;
      if (ev.key === "ArrowDown") to = at < 0 ? 0 : (at + 1) % list.length;
      else if (ev.key === "ArrowUp") to = at < 0 ? list.length - 1 : (at - 1 + list.length) % list.length;
      else if (ev.key === "Home") to = 0;
      else if (ev.key === "End") to = list.length - 1;
      else if (ev.key === "Escape") { ev.preventDefault(); close(); if (trigger) trigger.focus(); return; }
      else if (ev.key === "Tab") { close(); return; }   /* leaving the menu closes it */
      if (to !== null) { ev.preventDefault(); list[to].focus(); }
    });
    /* mount() runs again whenever the playground rebuilds; document-level
       listeners are registered exactly once so rebuilds cannot stack them. */
    if (!mounted) {
      mounted = true;
      doc.addEventListener("pointerdown", function (ev) {
        if (bar && !bar.contains(ev.target)) close();
      }, true);
      doc.addEventListener("pg-dest-change", function () { close(); build(); });
    }

    build();
  }

  PG.groups = {
    mount: mount,
    build: build,
    set: setGroup,
    group: function () { return state.group; },
    options: function () { return optionsFor(currentDest()); }
  };
})(typeof window !== "undefined" ? window : this);
