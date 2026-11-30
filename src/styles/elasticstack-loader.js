/*!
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

    /* consumer data (titles, body text) never reaches markup unescaped */
    function esc(v) {
      return String(v == null ? "" : v).replace(/[&<>"']/g, function (ch) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
      });
    }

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
        p.innerHTML = "<span class='tse-title'>" + esc(item.title) + "</span>" +
          "<span class='tse-text'>" + esc(item.text) + "</span>";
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
