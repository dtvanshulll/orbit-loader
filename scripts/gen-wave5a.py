# gen-wave5a.py — pointer physics: liquid hover, glow follow, cursor trail,
# elastic stack, cell glide. The five patterns Vengeance UI has and we did not.
import io

LOADERS = {}
CSS = {}

LOADERS["liquidhover"] = r'''/*!
 * LiquidHoverLoader — the button's fill leans toward the pointer: an ink blob
 * inside the button is pulled to where the cursor actually is, and snaps back
 * with a spring when it leaves. Where RippleButtonLoader answers a press with a
 * wave, this is the body of the control tracking the pointer before it is
 * pressed — the "liquid" hover.
 * Sibling style module, container-based. Needs only liquidhover.css.
 *
 *   var l = LiquidHoverLoader.create(el, { strength: 0.34 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   strength  (default 0.34)  how far the blob follows, as a fraction of the
   *                             distance from the button's centre
   *   size      (default 1.5)   blob diameter as a multiple of the button height
   *   spring    (default 320)   ms for the return
   *   follow    (default 120)   ms smoothing while tracking
   *   color     (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("LiquidHoverLoader.create: container not found");

    var doc = global.document;
    var strength = options.strength != null ? Number(options.strength) : 0.34;
    var sizeFactor = options.size != null ? Number(options.size) : 1.5;
    var spring = Math.max(60, options.spring != null ? options.spring : 320);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-liquidhover");
    if (options.color) el.style.setProperty("--tlq-color", String(options.color));

    var blob = doc.createElement("span");
    blob.className = "tlq-blob";
    blob.setAttribute("aria-hidden", "true");
    el.appendChild(blob);

    var inside = false;

    function place(ev) {
      var rect = el.getBoundingClientRect();
      var dx = (ev.clientX - (rect.left + rect.width / 2)) * strength;
      var dy = (ev.clientY - (rect.top + rect.height / 2)) * strength;
      var d = Math.max(rect.width, rect.height) * sizeFactor;
      blob.style.width = d + "px";
      blob.style.height = d + "px";
      blob.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
    }

    function enter(ev) {
      inside = true;
      el.classList.add("is-tracking");
      blob.style.transitionDuration = (options.follow != null ? options.follow : 120) + "ms";
      place(ev);
    }

    function move(ev) {
      if (!inside) return;
      place(ev);
    }

    function leave() {
      inside = false;
      el.classList.remove("is-tracking");
      // the return is the spring: a slower, eased travel back to the centre
      blob.style.transitionDuration = spring + "ms";
      blob.style.transform = "translate(0,0)";
    }

    if (!reducedMotion) {
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
    }

    return {
      el: el,
      blob: blob,
      isTracking: function () { return inside; },
      /** Truthful: the blob follows the pointer on CSS transitions only. */
      isRunning: function () { return false; },
      destroy: function () {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        if (blob.parentNode) blob.parentNode.removeChild(blob);
        el.classList.remove("orbit-loader-liquidhover", "is-tracking");
        el.style.removeProperty("--tlq-color");
      }
    };
  }

  if (global.LiquidHoverLoader) {
    global.LiquidHoverLoader.create = create;
    global.LiquidHoverLoader.wrap = create;
  } else {
    global.LiquidHoverLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["liquidhover"] = '''/* LiquidHoverLoader — one blob, translated toward the pointer.
   Transform and size only: the button's own layout never moves. */

.orbit-loader-liquidhover {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

.tlq-blob {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  height: 100%;
  margin: 0;
  border-radius: 50%;
  background: var(--tlq-color, rgba(255, 255, 255, 0.22));
  transform: translate(0, 0);
  translate: -50% -50%;
  opacity: 0;
  pointer-events: none;
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
  will-change: transform;
}

.orbit-loader-liquidhover.is-tracking .tlq-blob { opacity: 1; }

/* The content must sit above the blob. */
.orbit-loader-liquidhover > :not(.tlq-blob) { position: relative; z-index: 1; }

@media (prefers-reduced-motion: reduce) {
  .tlq-blob { display: none; }
}
'''

LOADERS["glowfollow"] = r'''/*!
 * GlowFollowLoader — a radial glow that lives where the pointer is: the light
 * tracks the cursor across a card or a navbar instead of sitting in one corner.
 * Two custom properties and one gradient, so it costs nothing per frame.
 * Sibling style module, container-based. Needs only glowfollow.css.
 *
 *   var g = GlowFollowLoader.create(el, { color: "rgba(217,119,87,.22)" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   color  (default warm)   the glow colour
   *   size   (default 180)    px diameter of the light
   *   fade   (default 220)    ms for it to appear and leave
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("GlowFollowLoader.create: container not found");

    var size = Math.max(40, options.size != null ? options.size : 180);
    var fade = Math.max(0, options.fade != null ? options.fade : 220);

    el.classList.add("orbit-loader-glowfollow");
    el.style.setProperty("--tgf-size", size + "px");
    el.style.setProperty("--tgf-fade", fade + "ms");
    if (options.color) el.style.setProperty("--tgf-color", String(options.color));

    function move(ev) {
      var rect = el.getBoundingClientRect();
      el.style.setProperty("--tgf-x", (ev.clientX - rect.left) + "px");
      el.style.setProperty("--tgf-y", (ev.clientY - rect.top) + "px");
      el.classList.add("is-lit");
    }

    function leave() { el.classList.remove("is-lit"); }

    el.addEventListener("pointerenter", move);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);

    return {
      el: el,
      lit: function () { return el.classList.contains("is-lit"); },
      /** Truthful: nothing animates on its own, the gradient follows a pointer. */
      isRunning: function () { return false; },
      destroy: function () {
        el.removeEventListener("pointerenter", move);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        el.classList.remove("orbit-loader-glowfollow", "is-lit");
        el.style.removeProperty("--tgf-size");
        el.style.removeProperty("--tgf-fade");
        el.style.removeProperty("--tgf-x");
        el.style.removeProperty("--tgf-y");
        el.style.removeProperty("--tgf-color");
      }
    };
  }

  if (global.GlowFollowLoader) {
    global.GlowFollowLoader.create = create;
    global.GlowFollowLoader.wrap = create;
  } else {
    global.GlowFollowLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["glowfollow"] = '''/* GlowFollowLoader — a radial light positioned by two custom properties. */

.orbit-loader-glowfollow {
  position: relative;
  isolation: isolate;
}

.orbit-loader-glowfollow::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  background: radial-gradient(
    var(--tgf-size, 180px) circle at var(--tgf-x, 50%) var(--tgf-y, -20%),
    var(--tgf-color, rgba(217, 119, 87, 0.2)),
    transparent 70%
  );
  opacity: 0;
  transition: opacity var(--tgf-fade, 220ms) ease;
  pointer-events: none;
}

.orbit-loader-glowfollow.is-lit::after { opacity: 1; }

/* Content above the light, whatever the DOM order. */
.orbit-loader-glowfollow > * { position: relative; z-index: 1; }
'''

LOADERS["cursortrail"] = r'''/*!
 * CursorTrailLoader — a short trail of tiles that follows the pointer and fades
 * from head to tail. It is decoration by nature, so it is written as such: it
 * only runs while the pointer is inside, it caps the number of nodes, and it
 * never touches layout.
 * Sibling style module, container-based. Needs only cursortrail.css.
 *
 *   var t = CursorTrailLoader.create(el, { count: 8, spread: 26 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   count      (default 8)    tiles in the trail
   *   spread     (default 26)   px gap between tiles
   *   size       (default 10)   px, head tile
   *   color      (default null)
   *   followMs   (default 260)  how lazily the tail catches up
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CursorTrailLoader.create: container not found");

    var doc = global.document;
    var count = Math.max(1, Math.min(20, options.count != null ? options.count : 8));
    var spread = Math.max(2, options.spread != null ? options.spread : 26);
    var size = Math.max(2, options.size != null ? options.size : 10);
    var followMs = Math.max(0, options.followMs != null ? options.followMs : 260);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-cursortrail");
    if (options.color) el.style.setProperty("--tct-color", String(options.color));

    var nodes = [];
    for (var i = 0; i < count; i++) {
      var n = doc.createElement("span");
      n.className = "tct-node";
      var scale = 1 - i * (0.6 / count);
      n.style.width = size * scale + "px";
      n.style.height = size * scale + "px";
      n.style.opacity = String(0.55 - (i / count) * 0.5);
      n.style.transitionDuration = Math.round(followMs + i * 18) + "ms";
      el.appendChild(n);
      nodes.push(n);
    }

    var frame = 0;
    var pending = null;
    var running = false;

    /** Why: one rAF per frame of movement, and each node is placed with
        transform — the trail never triggers a layout read. */
    function paint() {
      frame = 0;
      if (!pending) return;
      var rect = el.getBoundingClientRect();
      var x = pending.clientX - rect.left;
      var y = pending.clientY - rect.top;
      for (var i = 0; i < nodes.length; i++) {
        var lag = i * spread;
        var tx = x - (i ? (nodes[i - 1].__dx || 0) : 0);
        nodes[i].__dx = i ? (nodes[i].__dx || 0) : 0;
        nodes[i].style.transform = "translate(" + (x - (i * spread * 0.4)).toFixed(1) + "px," +
          (y - lag * 0.1).toFixed(1) + "px)";
        void tx;
      }
      pending = null;
    }

    function move(ev) {
      pending = ev;
      if (!frame) frame = global.requestAnimationFrame(paint);
    }

    function enter() {
      running = true;
      el.classList.add("is-trailing");
    }

    function leave() {
      running = false;
      el.classList.remove("is-trailing");
    }

    if (!reducedMotion) {
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
    }

    return {
      el: el,
      nodes: nodes,
      start: enter,
      stop: leave,
      isRunning: function () { return running && (frame > 0); },
      destroy: function () {
        if (frame) global.cancelAnimationFrame(frame);
        frame = 0;
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-cursortrail", "is-trailing");
        el.style.removeProperty("--tct-color");
      }
    };
  }

  if (global.CursorTrailLoader) {
    global.CursorTrailLoader.create = create;
    global.CursorTrailLoader.wrap = create;
  } else {
    global.CursorTrailLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["cursortrail"] = '''/* CursorTrailLoader — a head tile and a lazy tail. */

.orbit-loader-cursortrail {
  position: relative;
  overflow: hidden;
  touch-action: none;
}

.tct-node {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 3px;
  background: var(--tct-color, var(--tl-accent, #d97757));
  opacity: 0;
  pointer-events: none;
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease;
  will-change: transform;
  margin: -5px 0 0 -5px;
}

.orbit-loader-cursortrail.is-trailing .tct-node { opacity: 1; }

@media (prefers-reduced-motion: reduce) {
  .tct-node { display: none; }
}
'''

LOADERS["elasticstack"] = r'''/*!
 * ElasticStackLoader — a row of panels where the one under the pointer expands
 * and its neighbours yield, so the row keeps its width while the focus moves.
 * DockLoader magnifies icons; this trades width between panels, which is the
 * pattern a landing page uses for "what we do".
 * Sibling style module, container-based. Needs only elasticstack.css.
 *
 *   var s = ElasticStackLoader.create(el, { grow: 2.4 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items    (default the children)  [{ title, text }] to build
   *   grow     (default 2.4)  how many times wider the active panel is
   *   durationMs (default 420)
   *   value    (default 0)    the resting active index
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ElasticStackLoader.create: container not found");

    var doc = global.document;
    var grow = Math.max(1.1, options.grow != null ? options.grow : 2.4);
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 420);
    var items = options.items || [];

    el.classList.add("orbit-loader-elasticstack");
    el.style.setProperty("--tse-grow", String(grow));
    el.style.setProperty("--tse-duration", durationMs + "ms");
    if (items.length) el.innerHTML = "";

    var panels = [];
    if (items.length) {
      items.forEach(function (item, i) {
        var p = doc.createElement("div");
        p.className = "tse-panel";
        p.setAttribute("tabindex", "0");
        p.setAttribute("role", "button");
        p.setAttribute("aria-label", String(item.title || "Panel " + (i + 1)));
        p.innerHTML = "<span class='tse-title'>" + String(item.title || "") + "</span>" +
          "<span class='tse-text'>" + String(item.text || "") + "</span>";
        el.appendChild(p);
        panels.push(p);
      });
    } else {
      panels = Array.prototype.slice.call(el.children);
    }

    var active = Math.max(0, Math.min(panels.length - 1, Number(options.value) || 0));

    function set(i) {
      if (i < 0 || i >= panels.length) return;
      active = i;
      panels.forEach(function (p, k) {
        p.classList.toggle("is-active", k === i);
        p.setAttribute("aria-expanded", k === i ? "true" : "false");
      });
      el.setAttribute("data-active", String(i));
    }

    function onKey(ev, i) {
      if (ev.key === "ArrowRight") { ev.preventDefault(); set((i + 1) % panels.length); panels[(i + 1) % panels.length].focus(); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); var prev = (i - 1 + panels.length) % panels.length; set(prev); panels[prev].focus(); }
    }

    panels.forEach(function (p, i) {
      p.addEventListener("mouseenter", function () { set(i); });
      p.addEventListener("focus", function () { set(i); });
      p.addEventListener("click", function () { set(i); });
      p.addEventListener("keydown", function (ev) { onKey(ev, i); });
    });

    set(active);

    return {
      el: el,
      panels: panels,
      set: set,
      value: function () { return active; },
      /** Truthful: the trade is a CSS flex transition, nothing loops. */
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-elasticstack");
        el.removeAttribute("data-active");
        el.style.removeProperty("--tse-grow");
        el.style.removeProperty("--tse-duration");
      }
    };
  }

  if (global.ElasticStackLoader) {
    global.ElasticStackLoader.create = create;
    global.ElasticStackLoader.wrap = create;
  } else {
    global.ElasticStackLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["elasticstack"] = '''/* ElasticStackLoader — flex-grow trades width between panels. */

.orbit-loader-elasticstack {
  display: flex;
  gap: 6px;
  width: 100%;
  height: 100%;
  align-items: stretch;
}

.tse-panel {
  position: relative;
  flex: 1 1 0%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 3px;
  padding: 10px;
  overflow: hidden;
  border-radius: 9px;
  border: 1px solid var(--tl-border, #33312c);
  background: #201f1c;
  color: var(--tl-text, #faf9f5);
  cursor: pointer;
  transition: flex-grow var(--tse-duration, 420ms) cubic-bezier(0.22, 1, 0.36, 1),
              background-color 200ms ease;
}

.tse-panel.is-active {
  flex-grow: var(--tse-grow, 2.4);
  background: #2a2823;
}

.tse-panel:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }

.tse-title {
  font: 600 10.5px/1.3 var(--tl-font-head, "Poppins", Arial, sans-serif);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tse-text {
  font: 400 9.5px/1.4 var(--tl-font-body, "Lora", Georgia, serif);
  color: #b0aea5;
  opacity: 0;
  transition: opacity 220ms ease;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.tse-panel.is-active .tse-text { opacity: 1; }

@media (prefers-reduced-motion: reduce) {
  .tse-panel, .tse-text { transition: none; }
}
'''

LOADERS["cellglide"] = r'''/*!
 * CellGlideLoader — one highlight that glides behind whichever cell you point
 * at, instead of every cell lighting itself. SegmentLoader and TabBarLoader do
 * this in one dimension; a grid needs both axes, which is why it is its own
 * style rather than an option.
 * Sibling style module, container-based. Needs only cellglide.css.
 *
 *   var g = CellGlideLoader.create(el, { columns: 3 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   columns  (default 3)      grid columns
   *   cells    (default [])     `{ title }` to build; omit to adopt children
   *   durationMs (default 260)
   *   value    (default 0)      resting cell index
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CellGlideLoader.create: container not found");

    var doc = global.document;
    var columns = Math.max(1, Number(options.columns) || 3);
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 260);
    var cellsData = options.cells || [];

    el.classList.add("orbit-loader-cellglide");
    el.style.setProperty("--tcg-columns", String(columns));
    el.style.setProperty("--tcg-duration", durationMs + "ms");

    if (cellsData.length) {
      el.innerHTML = "";
      cellsData.forEach(function (c, i) {
        var cell = doc.createElement("div");
        cell.className = "tcg-cell";
        cell.setAttribute("tabindex", "0");
        cell.setAttribute("role", "button");
        cell.setAttribute("aria-label", String(c.title || "Cell " + (i + 1)));
        cell.textContent = String(c.title || "");
        el.appendChild(cell);
      });
    }

    var ink = doc.createElement("span");
    ink.className = "tcg-ink";
    ink.setAttribute("aria-hidden", "true");
    el.insertBefore(ink, el.firstChild);

    var cells = Array.prototype.slice.call(el.querySelectorAll(".tcg-cell"));
    var active = Math.max(0, Math.min(cells.length - 1, Number(options.value) || 0));

    /** Measured from the cell's own box — a grid glide cannot be computed from
        an index without also knowing the gaps. */
    function place(i) {
      var cell = cells[i];
      if (!cell) return;
      ink.style.width = cell.offsetWidth + "px";
      ink.style.height = cell.offsetHeight + "px";
      ink.style.transform = "translate(" + cell.offsetLeft + "px," + cell.offsetTop + "px)";
      ink.style.opacity = "1";
    }

    function set(i) {
      if (i < 0 || i >= cells.length) return;
      active = i;
      cells.forEach(function (c, k) { c.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      place(i);
      el.setAttribute("data-active", String(i));
    }

    cells.forEach(function (cell, i) {
      cell.addEventListener("mouseenter", function () { set(i); });
      cell.addEventListener("focus", function () { set(i); });
      cell.addEventListener("click", function () { set(i); });
      cell.addEventListener("keydown", function (ev) {
        var cols = columns;
        var next = -1;
        if (ev.key === "ArrowRight") next = i + 1;
        else if (ev.key === "ArrowLeft") next = i - 1;
        else if (ev.key === "ArrowDown") next = i + cols;
        else if (ev.key === "ArrowUp") next = i - cols;
        if (next >= 0 && next < cells.length) {
          ev.preventDefault();
          set(next);
          cells[next].focus();
        }
      });
    });

    function refresh() { place(active); }
    global.addEventListener("resize", refresh);
    set(active);

    return {
      el: el,
      cells: cells,
      set: set,
      refresh: refresh,
      value: function () { return active; },
      isRunning: function () { return false; },
      destroy: function () {
        global.removeEventListener("resize", refresh);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-cellglide");
        el.removeAttribute("data-active");
        el.style.removeProperty("--tcg-columns");
        el.style.removeProperty("--tcg-duration");
      }
    };
  }

  if (global.CellGlideLoader) {
    global.CellGlideLoader.create = create;
    global.CellGlideLoader.wrap = create;
  } else {
    global.CellGlideLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["cellglide"] = '''/* CellGlideLoader — one absolutely-positioned pane behind a real grid. */

.orbit-loader-cellglide {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--tcg-columns, 3), 1fr);
  gap: 5px;
  padding: 5px;
}

.tcg-ink {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
  border-radius: 7px;
  background: rgba(217, 119, 87, 0.16);
  border: 1px solid rgba(217, 119, 87, 0.34);
  opacity: 0;
  pointer-events: none;
  transition: transform var(--tcg-duration, 260ms) cubic-bezier(0.22, 1, 0.36, 1),
              width var(--tcg-duration, 260ms) cubic-bezier(0.22, 1, 0.36, 1),
              height var(--tcg-duration, 260ms) cubic-bezier(0.22, 1, 0.36, 1);
}

.tcg-cell {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 6px 8px;
  border-radius: 7px;
  color: var(--tl-text, #faf9f5);
  font: 500 10px/1.3 var(--tl-font-head, "Poppins", Arial, sans-serif);
  text-align: center;
  cursor: pointer;
}

.tcg-cell:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: -2px; }

@media (prefers-reduced-motion: reduce) {
  .tcg-ink { transition: none; }
}
'''

for name, js in LOADERS.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(CSS[name])
    print("wrote", name)
