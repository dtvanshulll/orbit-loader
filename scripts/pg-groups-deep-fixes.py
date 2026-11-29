"""Deep-audit fixes for the category dropdown (playground/js/pg-groups.js).

Findings from the audit pass:
  1. Row labels were interpolated into innerHTML. Labels come from the
     taxonomy and from block `category` strings, which are config data.
  2. No roving tabindex: every row was a tab stop in a role="menu".
  3. ArrowUp from outside the list landed on the second-to-last row.
  4. No Home/End, and Tab inside an open menu left it open.
  5. mount() added document listeners again on every rebuild.
  6. The trigger's fallback label was "All" rather than the destination's.
  7. groupMatch() could return a non-boolean.
"""
import io

p = "playground/js/pg-groups.js"
s = io.open(p, encoding="utf-8").read()

s = s.replace('''  /** The predicate pg-filter calls per card. */
  PG.groupMatch = function (cfg) {
    if (!state.group || state.group === "all") return true;
    if (state.group.indexOf("cat:") === 0) return cfg && cfg.category === state.group.slice(4);
    return !cfg || !cfg.category ? cfg && cfg.group === state.group : false;
  };''', '''  /**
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
  };''')

s = s.replace('''      trigger.querySelector(".pg-groupbar-label").textContent = chosen
        ? chosen.getAttribute("data-label") : "All";''', '''      trigger.querySelector(".pg-groupbar-label").textContent = chosen
        ? chosen.getAttribute("data-label")
        : (currentDest() === "blocks" ? "All blocks" : "All components");''')

s = s.replace('''      var btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "pg-groupbar-item";
      btn.setAttribute("role", "menuitemradio");
      btn.setAttribute("data-group", o.id);
      btn.setAttribute("data-label", o.label);
      btn.setAttribute("data-count", String(n));
      btn.innerHTML = iconSvg(o.icon) + "<span class='pg-groupbar-item-label'>" + o.label +
        "</span><span class='pg-groupbar-item-count'>" + n + "</span>";
      btn.addEventListener("click", function () {''', '''      var btn = buildRow(o, n);
      btn.addEventListener("click", function () {''')

s = s.replace('''  /** Rebuild the list for the destination currently on screen. */''', '''  /**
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

  /** Rebuild the list for the destination currently on screen. */''')

s = s.replace('''      items[i].classList.toggle("is-on", on);
      if (on) chosen = items[i];''', '''      items[i].classList.toggle("is-on", on);
      items[i].tabIndex = on ? 0 : -1;
      if (on) chosen = items[i];''')

s = s.replace('''    panel.addEventListener("keydown", function (ev) {
      var list = items;
      var at = list.indexOf(doc.activeElement);
      if (ev.key === "ArrowDown") { ev.preventDefault(); (list[(at + 1) % list.length] || list[0]).focus(); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); (list[(at - 1 + list.length) % list.length] || list[0]).focus(); }
      else if (ev.key === "Escape") { ev.preventDefault(); close(); if (trigger) trigger.focus(); }
    });''', '''    panel.addEventListener("keydown", function (ev) {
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
    });''')

s = s.replace('''    doc.addEventListener("pointerdown", function (ev) {
      if (bar && !bar.contains(ev.target)) close();
    }, true);
    doc.addEventListener("pg-dest-change", build);''', '''    /* mount() runs again whenever the playground rebuilds; document-level
       listeners are registered exactly once so rebuilds cannot stack them. */
    if (!mounted) {
      mounted = true;
      doc.addEventListener("pointerdown", function (ev) {
        if (bar && !bar.contains(ev.target)) close();
      }, true);
      doc.addEventListener("pg-dest-change", function () { close(); build(); });
    }''')

s = s.replace('''  var cards = [];''', '''  var cards = [];
  var mounted = false;''')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("pg-groups deep fixes applied")
