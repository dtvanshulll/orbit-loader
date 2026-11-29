# gen-backlog-b.py — pixeldissolve, cursorcard, hoverpreview, sharedtooltip, deckfan.
import io

L = {}
C = {}

L["pixeldissolve"] = r'''/*!
 * PixelDissolveLoader — content hidden behind a field of cells that dissolve
 * from the point you press, in rings, until the content underneath is clear.
 * It is a reveal with a *source*: the origin of the dissolve is where the user
 * touched, which is what makes it feel caused rather than played.
 * Sibling style module, container-based. Needs only pixeldissolve.css.
 *
 *   var p = PixelDissolveLoader.create(el, { cols: 10, rows: 6 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   cols       (default 10)
   *   rows       (default 6)
   *   cellMs     (default 520)   one cell's fade
   *   ringMs     (default 60)    delay added per ring from the origin
   *   color      (default null)  the cell colour
   *   autoReveal (default false) reveal on creation, from the centre
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("PixelDissolveLoader.create: container not found");

    var doc = global.document;
    var cols = Math.max(2, Math.min(30, Number(options.cols) || 10));
    var rows = Math.max(2, Math.min(30, Number(options.rows) || 6));
    var cellMs = Math.max(60, options.cellMs != null ? options.cellMs : 520);
    var ringMs = Math.max(0, options.ringMs != null ? options.ringMs : 60);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-pixeldissolve");
    el.style.setProperty("--tpd-cols", String(cols));
    el.style.setProperty("--tpd-rows", String(rows));
    if (options.color) el.style.setProperty("--tpd-color", String(options.color));

    var field = doc.createElement("span");
    field.className = "tpd-field";
    field.setAttribute("aria-hidden", "true");
    el.appendChild(field);

    var cells = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var cell = doc.createElement("span");
        cell.className = "tpd-cell";
        cell.setAttribute("data-row", String(r));
        cell.setAttribute("data-col", String(c));
        field.appendChild(cell);
        cells.push(cell);
      }
    }

    var anims = [];
    var revealed = false;

    /** Why rings: a uniform fade reads as a timer; rings from the origin read
        as a reaction to the touch that started it. */
    function revealAt(x, y) {
      var rect = el.getBoundingClientRect();
      var ox = (x - rect.left) / (rect.width || 1) * cols;
      var oy = (y - rect.top) / (rect.height || 1) * rows;
      revealed = true;
      el.classList.add("is-revealed");
      for (var i = 0; i < anims.length; i++) anims[i].cancel();
      anims = [];
      if (reducedMotion) return;
      for (var k = 0; k < cells.length; k++) {
        var node = cells[k];
        var dc = Number(node.getAttribute("data-col")) + 0.5 - ox;
        var dr = Number(node.getAttribute("data-row")) + 0.5 - oy;
        var ring = Math.sqrt(dc * dc + dr * dr);
        anims.push(node.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: cellMs, delay: ring * ringMs, easing: "cubic-bezier(0.4, 0, 1, 1)",
            fill: "forwards" }));
      }
    }

    function reveal() {
      var rect = el.getBoundingClientRect();
      revealAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    function onDown(ev) { revealAt(ev.clientX, ev.clientY); }

    function reset() {
      revealed = false;
      el.classList.remove("is-revealed");
      for (var i = 0; i < anims.length; i++) anims[i].cancel();
      anims = [];
      for (var k = 0; k < cells.length; k++) cells[k].style.opacity = "";
    }

    el.addEventListener("pointerdown", onDown);
    if (options.autoReveal) reveal();

    return {
      el: el,
      cells: cells,
      reveal: reveal,
      revealAt: revealAt,
      reset: reset,
      revealed: function () { return revealed; },
      isRunning: function () { return anims.length > 0 && !reducedMotion; },
      destroy: function () {
        el.removeEventListener("pointerdown", onDown);
        for (var i = 0; i < anims.length; i++) anims[i].cancel();
        anims = [];
        if (field.parentNode) field.parentNode.removeChild(field);
        el.classList.remove("orbit-loader-pixeldissolve", "is-revealed");
        el.style.removeProperty("--tpd-cols");
        el.style.removeProperty("--tpd-rows");
        el.style.removeProperty("--tpd-color");
      }
    };
  }

  if (global.PixelDissolveLoader) {
    global.PixelDissolveLoader.create = create;
    global.PixelDissolveLoader.wrap = create;
  } else {
    global.PixelDissolveLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["pixeldissolve"] = '''/* PixelDissolveLoader — a cell grid over the content, dissolving on touch. */

.orbit-loader-pixeldissolve {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  min-height: 80px;
  overflow: hidden;
  cursor: pointer;
  touch-action: manipulation;
}

.tpd-field {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(var(--tpd-cols, 10), 1fr);
  grid-template-rows: repeat(var(--tpd-rows, 6), 1fr);
  gap: 1px;
  background: transparent;
  pointer-events: none;
}

.tpd-cell {
  display: block;
  background: var(--tpd-color, #2c2a25);
  border-radius: 1px;
  will-change: opacity;
}

.orbit-loader-pixeldissolve.is-revealed { cursor: default; }

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-pixeldissolve.is-revealed .tpd-field { display: none; }
  .tpd-cell { will-change: auto; }
}
'''

L["cursorcard"] = r'''/*!
 * CursorCardLoader — an inline link that raises a preview card which follows the
 * cursor. It is the pattern a "related work" list uses: the preview is anchored
 * to the pointer, not to the sentence, so it never covers the words you are
 * reading.
 * Sibling style module, container-based. Needs only cursorcard.css.
 *
 *   var c = CursorCardLoader.create(linkEl, { html: "<b>Preview</b>" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   html     (default "")    the card's content
   *   offset   (default 14)    px from the pointer
   *   clamp    (default 8)     px kept inside the viewport
   *   delay    (default 120)   ms before it shows
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CursorCardLoader.create: trigger not found");

    var doc = global.document;
    var offset = Math.max(0, options.offset != null ? options.offset : 14);
    var clamp = Math.max(0, options.clamp != null ? options.clamp : 8);
    var delay = Math.max(0, options.delay != null ? options.delay : 120);

    el.classList.add("orbit-loader-cursorcard");

    var card = doc.createElement("div");
    card.className = "tcc2-card";
    card.setAttribute("aria-hidden", "true");
    card.innerHTML = options.html || "";
    doc.body.appendChild(card);

    var timer = null;
    var visible = false;

    /** Clamped to the viewport on both axes: a preview that runs off-screen is
        worse than no preview. */
    function place(ev) {
      var w = card.offsetWidth;
      var h = card.offsetHeight;
      var x = ev.clientX + offset;
      var y = ev.clientY + offset;
      if (x + w > global.innerWidth - clamp) x = ev.clientX - w - offset;
      if (y + h > global.innerHeight - clamp) y = ev.clientY - h - offset;
      card.style.transform = "translate(" + Math.max(clamp, x) + "px," + Math.max(clamp, y) + "px)";
    }

    function show(ev) {
      if (timer) global.clearTimeout(timer);
      timer = global.setTimeout(function () {
        visible = true;
        card.classList.add("is-shown");
        place(ev);
      }, delay);
    }

    function hide() {
      if (timer) { global.clearTimeout(timer); timer = null; }
      visible = false;
      card.classList.remove("is-shown");
    }

    el.addEventListener("pointerenter", show);
    el.addEventListener("pointermove", function (ev) {
      if (visible) place(ev);
      else if (!timer && delay === 0) show(ev);
    });
    el.addEventListener("pointerleave", hide);
    el.addEventListener("focus", function () {
      var r = el.getBoundingClientRect();
      show({ clientX: r.left, clientY: r.bottom });
    });
    el.addEventListener("blur", hide);

    return {
      el: el,
      card: card,
      show: function () {
        var r = el.getBoundingClientRect();
        show({ clientX: r.left, clientY: r.bottom });
      },
      hide: hide,
      isVisible: function () { return visible; },
      isRunning: function () { return false; },
      destroy: function () {
        hide();
        el.removeEventListener("pointerenter", show);
        if (card.parentNode) card.parentNode.removeChild(card);
        el.classList.remove("orbit-loader-cursorcard");
      }
    };
  }

  if (global.CursorCardLoader) {
    global.CursorCardLoader.create = create;
    global.CursorCardLoader.wrap = create;
  } else {
    global.CursorCardLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["cursorcard"] = '''/* CursorCardLoader — the card is fixed to the viewport and moved by transform. */

.orbit-loader-cursorcard {
  cursor: pointer;
  text-decoration: underline;
  text-decoration-color: rgba(217, 119, 87, 0.5);
  text-underline-offset: 3px;
}

.tcc2-card {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 60;
  width: max-content;
  max-width: 220px;
  padding: 9px 11px;
  border-radius: 9px;
  border: 1px solid var(--tl-border, #33312c);
  background: #1c1b19;
  color: var(--tl-text, #faf9f5);
  font: 400 10.5px/1.5 var(--tl-font-body, "Lora", Georgia, serif);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5);
  opacity: 0;
  pointer-events: none;
  transition: opacity 140ms ease;
  will-change: transform;
}

.tcc2-card.is-shown { opacity: 1; }
'''

L["hoverpreview"] = r'''/*!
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
      panel.classList.add("is-shown");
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
'''
C["hoverpreview"] = '''/* HoverPreviewLoader — a row list beside one measured preview panel. */

.orbit-loader-hoverpreview {
  display: flex;
  align-items: stretch;
  gap: 10px;
  width: 100%;
  height: 100%;
}

.orbit-loader-hoverpreview.thp-left { flex-direction: row-reverse; }

.thp-list {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  flex: 1 1 auto;
}

.thp-row {
  display: flex;
  align-items: center;
  padding: 5px 7px;
  border-radius: 6px;
  color: var(--tl-muted, #8f8d84);
  font: 500 10.5px/1.4 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
  transition: color 120ms ease, background-color 120ms ease;
}

.thp-row:hover, .thp-row.is-active { color: var(--tl-text, #faf9f5); background: #2c2a25; }
.thp-row:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: -2px; }

.thp-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.thp-panel {
  flex: none;
  width: 96px;
  align-self: stretch;
  border-radius: 8px;
  overflow: hidden;
  background: #2c2a25;
  border: 1px solid var(--tl-border, #33312c);
  opacity: 0;
  transition: opacity 160ms ease;
}

.thp-panel.is-shown { opacity: 1; }

.thp-img { display: block; width: 100%; height: 100%; object-fit: cover; }
'''

L["sharedtooltip"] = r'''/*!
 * SharedTooltipLoader — one tooltip that slides between the avatars in a stack
 * as you move across them, instead of each avatar carrying its own. One label,
 * one box, measured to the avatar under the pointer.
 * Sibling style module, container-based. Needs only sharedtooltip.css.
 *
 *   var t = SharedTooltipLoader.create(el, { items: [{ label, initials }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items  (default [])    [{ label, initials }]
   *   size   (default 24)    px
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SharedTooltipLoader.create: container not found");

    var doc = global.document;
    var items = options.items || [];
    var size = Math.max(14, options.size != null ? options.size : 24);

    el.classList.add("orbit-loader-sharedtooltip");
    el.style.setProperty("--tst-size", size + "px");
    el.setAttribute("role", "list");
    el.setAttribute("aria-label", options.label || "People");
    el.innerHTML = "";

    var tip = doc.createElement("span");
    tip.className = "tst-tip";
    tip.setAttribute("aria-hidden", "true");
    el.appendChild(tip);

    var avatars = items.map(function (item, i) {
      var node = doc.createElement("span");
      node.className = "tst-avatar";
      node.setAttribute("role", "listitem");
      node.setAttribute("tabindex", "0");
      node.setAttribute("aria-label", String(item.label || ""));
      node.textContent = String(item.initials || (item.label || "?").charAt(0));
      node.addEventListener("pointerenter", function () { show(i); });
      node.addEventListener("focus", function () { show(i); });
      el.appendChild(node);
      return node;
    });

    function show(i) {
      var node = avatars[i];
      if (!node) return;
      tip.textContent = String((items[i] && items[i].label) || "");
      tip.classList.add("is-shown");
      // measured from the avatar, so a wider stack still centres the label
      tip.style.transform = "translate(" + (node.offsetLeft + node.offsetWidth / 2).toFixed(1) + "px, 0)";
      el.setAttribute("data-value", String(i));
    }

    function hide() {
      tip.classList.remove("is-shown");
    }

    el.addEventListener("pointerleave", hide);
    el.addEventListener("focusout", function (ev) {
      if (!el.contains(ev.relatedTarget)) hide();
    });

    return {
      el: el,
      avatars: avatars,
      tip: tip,
      show: show,
      hide: hide,
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-sharedtooltip");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-value");
        el.style.removeProperty("--tst-size");
      }
    };
  }

  if (global.SharedTooltipLoader) {
    global.SharedTooltipLoader.create = create;
    global.SharedTooltipLoader.wrap = create;
  } else {
    global.SharedTooltipLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["sharedtooltip"] = '''/* SharedTooltipLoader — avatars overlap; one tip travels above them. */

.orbit-loader-sharedtooltip {
  position: relative;
  display: inline-flex;
  align-items: center;
  padding-top: 18px;
}

.tst-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--tst-size, 24px);
  height: var(--tst-size, 24px);
  margin-left: -6px;
  border-radius: 50%;
  border: 1.5px solid #201f1c;
  background: #3a3833;
  color: #d6d4cb;
  font: 600 8.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
  transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
}

.tst-avatar:first-child { margin-left: 0; }
.tst-avatar:hover, .tst-avatar:focus-visible { transform: translateY(-2px); }
.tst-avatar:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }

.tst-tip {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: bottom center;
  padding: 2px 7px;
  margin-left: 0;
  border-radius: 5px;
  background: #1c1b19;
  border: 1px solid var(--tl-border, #33312c);
  color: var(--tl-text, #faf9f5);
  font: 500 9.5px/1.5 var(--tl-font-head, "Poppins", Arial, sans-serif);
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease;
  translate: -50% 0;
}

.tst-tip.is-shown { opacity: 1; }

@media (prefers-reduced-motion: reduce) {
  .tst-tip, .tst-avatar { transition: none; }
}
'''

L["deckfan"] = r'''/*!
 * DeckFanLoader — a trigger that fans a deck of cards out above it, then takes
 * them back when pressed again. SpeedDialLoader fans *buttons* in an arc; this
 * fans *cards* on a shared origin with their own rotations, which is the
 * "what's in here" gesture.
 * Sibling style module, container-based. Needs only deckfan.css.
 *
 *   var d = DeckFanLoader.create(el, { cards: [{ label }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   cards    (default [])   [{ label, image }]
   *   spread   (default 12)   degrees between cards
   *   durationMs (default 320)
   *   label    (default "Open")
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("DeckFanLoader.create: container not found");

    var doc = global.document;
    var cards = options.cards || [{ label: "One" }, { label: "Two" }, { label: "Three" }];
    var spread = options.spread != null ? Number(options.spread) : 12;
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 320);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-deckfan");
    el.style.setProperty("--tdf-duration", durationMs + "ms");
    el.innerHTML = "";

    var deck = doc.createElement("div");
    deck.className = "tdf-deck";
    deck.setAttribute("aria-hidden", "true");

    var nodes = cards.map(function (card, i) {
      var node = doc.createElement("div");
      node.className = "tdf-card";
      node.style.setProperty("--tdf-i", String(i));
      node.style.setProperty("--tdf-rot", ((i - (cards.length - 1) / 2) * spread).toFixed(2) + "deg");
      node.innerHTML = card.image
        ? "<img src='" + card.image + "' alt=''>"
        : "<span>" + String(card.label || "") + "</span>";
      deck.appendChild(node);
      return node;
    });

    var trigger = doc.createElement("button");
    trigger.type = "button";
    trigger.className = "tdf-trigger";
    trigger.setAttribute("aria-expanded", "false");
    trigger.textContent = options.label || "Open";

    el.appendChild(deck);
    el.appendChild(trigger);

    var open = false;

    function set(next) {
      open = !!next;
      el.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      if (reducedMotion) return;
      nodes.forEach(function (node, i) {
        node.animate(
          open
            ? [{ transform: "rotate(0deg) translateY(0)", opacity: 0.6 },
               { transform: "rotate(var(--tdf-rot)) translateY(-6px)", opacity: 1 }]
            : [{ transform: "rotate(var(--tdf-rot)) translateY(-6px)", opacity: 1 },
               { transform: "rotate(0deg) translateY(0)", opacity: 0.6 }],
          { duration: durationMs, delay: i * 26, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      });
    }

    trigger.addEventListener("click", function () { set(!open); });

    return {
      el: el,
      trigger: trigger,
      cards: nodes,
      open: function () { set(true); },
      close: function () { set(false); },
      toggle: function () { set(!open); },
      isOpen: function () { return open; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-deckfan", "is-open");
        el.removeAttribute("style");
      }
    };
  }

  if (global.DeckFanLoader) {
    global.DeckFanLoader.create = create;
    global.DeckFanLoader.wrap = create;
  } else {
    global.DeckFanLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
C["deckfan"] = '''/* DeckFanLoader — cards share one origin and turn out of it. */

.orbit-loader-deckfan {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.tdf-deck {
  position: relative;
  width: 54px;
  height: 46px;
}

.tdf-card {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  border: 1px solid var(--tl-border, #33312c);
  background: #2c2a25;
  color: #b0aea5;
  font: 500 8.5px/1.2 var(--tl-font-head, "Poppins", Arial, sans-serif);
  overflow: hidden;
  transform-origin: center bottom;
  transform: rotate(0deg) translateY(0);
  opacity: 0.6;
  transition: transform var(--tdf-duration, 320ms) cubic-bezier(0.22, 1, 0.36, 1),
              opacity var(--tdf-duration, 320ms) ease;
  transition-delay: calc(var(--tdf-i, 0) * 26ms);
}

.orbit-loader-deckfan.is-open .tdf-card {
  transform: rotate(var(--tdf-rot, 0deg)) translateY(-6px);
  opacity: 1;
}

.tdf-card img { width: 100%; height: 100%; object-fit: cover; }

.tdf-trigger {
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  font: 500 9.5px/1.3 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
}

.tdf-trigger:hover { background: #2c2a25; }
.tdf-trigger:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .tdf-card { transition: opacity 140ms ease; }
}
'''

for name, js in L.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(C[name])
    print("wrote", name)
