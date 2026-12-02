/*!
 * CoverflowLoader — a 3D carousel: the centre item faces you, its neighbours
 * turn away into the depth of the container. Three geometries behind one style:
 * `perspective` (the Apple cover flow), `cylinder` (a ring you spin) and
 * `diagonal` (a staircase that recedes). Drag, arrows and dots all move it.
 * Sibling style module, container-based. Needs only coverflow.css.
 *
 *   var c = CoverflowLoader.create(el, { items: [...], shape: "cylinder" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items      (default the children)
   *   shape      (default "perspective")  "perspective" | "cylinder" | "diagonal"
   *   value      (default 0)
   *   gap        (default 46)   px between item centres
   *   depth      (default 120)  px pushed back per step
   *   maxTurn    (default 52)   degrees of rotation per step
   *   durationMs (default 380)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CoverflowLoader.create: container not found");

    /* consumer data (image URLs, alt text, labels) never reaches markup
       unescaped — the injection audit's rule for every string the caller owns */
    function esc(v) {
      return String(v == null ? "" : v).replace(/[&<>"']/g, function (ch) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
      });
    }

    var doc = global.document;
    var shape = ["perspective", "cylinder", "diagonal"].indexOf(options.shape) >= 0
      ? options.shape : "perspective";
    var gap = Math.max(6, options.gap != null ? options.gap : 46);
    var depth = Math.max(0, options.depth != null ? options.depth : 120);
    var maxTurn = Math.max(0, options.maxTurn != null ? options.maxTurn : 52);
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 380);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-coverflow", "tcv-" + shape);
    el.style.setProperty("--tcv-duration", durationMs + "ms");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", options.label || "Carousel");

    var items = Array.prototype.slice.call(el.children);
    if (options.items && options.items.length) {
      el.innerHTML = "";
      items = options.items.map(function (it) {
        var slide = doc.createElement("div");
        slide.className = "tcv-item";
        slide.innerHTML = it.image
          ? "<img src='" + esc(it.image) + "' alt='" + esc(it.alt) + "'>"
          : "<span>" + esc(it.label) + "</span>";
        el.appendChild(slide);
        return slide;
      });
    }
    items.forEach(function (n, i) {
      n.classList.add("tcv-item");
      n.setAttribute("data-index", String(i));
      n.addEventListener("click", function () { set(i); });
    });

    var value = Math.max(0, Math.min(items.length - 1, Number(options.value) || 0));
    var dragStart = null;
    var dragFrom = 0;

    function place() {
      items.forEach(function (node, i) {
        var off = i - value;
        var abs = Math.abs(off);
        var x = off * gap;
        var z = -abs * depth;
        var turn = -off * maxTurn;
        var y = shape === "diagonal" ? off * 18 : 0;
        var scale = shape === "cylinder" ? 1 - abs * 0.06 : 1;
        var distance = abs > 4 ? 0 : 1;
        node.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px," + z.toFixed(1) +
          "px) rotateY(" + turn.toFixed(1) + "deg) scale(" + scale.toFixed(3) + ")";
        node.style.zIndex = String(100 - abs);
        node.style.opacity = String(distance);
        node.setAttribute("aria-hidden", abs === 0 ? "false" : "true");
        // Fully faded items must not stay tab stops — aria-hidden alone
        // leaves them focusable, so a keyboard user tabs into invisible
        // slides. pointer-events comes from the CSS off-stage rule.
        node.tabIndex = abs === 0 ? 0 : -1;
        node.style.pointerEvents = distance ? "" : "none";
      });
      el.setAttribute("data-value", String(value));
    }

    function set(i) {
      var next = Math.max(0, Math.min(items.length - 1, i));
      if (next === value && el.hasAttribute("data-value")) return;
      value = next;
      place();
    }

    function onKey(ev) {
      if (ev.key === "ArrowRight") { ev.preventDefault(); set(value + 1); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); set(value - 1); }
      else if (ev.key === "Home") { ev.preventDefault(); set(0); }
      else if (ev.key === "End") { ev.preventDefault(); set(items.length - 1); }
    }

    function down(ev) {
      dragStart = ev.clientX;
      dragFrom = value;
      el.classList.add("is-dragging");
      if (el.setPointerCapture) el.setPointerCapture(ev.pointerId);
    }

    function move(ev) {
      if (dragStart == null) return;
      var dx = ev.clientX - dragStart;
      var steps = Math.round(-dx / (gap * 1.4));
      set(dragFrom + steps);
    }

    function up() {
      dragStart = null;
      el.classList.remove("is-dragging");
    }

    el.addEventListener("keydown", onKey);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    el.tabIndex = 0;
    place();
    if (!reducedMotion) el.classList.add("is-animated");

    return {
      el: el,
      items: items,
      set: set,
      next: function () { set(value + 1); },
      prev: function () { set(value - 1); },
      value: function () { return value; },
      refresh: place,
      isRunning: function () { return false; },
      destroy: function () {
        el.removeEventListener("keydown", onKey);
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-coverflow", "tcv-" + shape, "is-animated", "is-dragging");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-value");
        el.removeAttribute("tabindex");
        el.style.removeProperty("--tcv-duration");
      }
    };
  }

  if (global.CoverflowLoader) {
    global.CoverflowLoader.create = create;
    global.CoverflowLoader.wrap = create;
  } else {
    global.CoverflowLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
