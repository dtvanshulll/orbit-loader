/*!
 * FloatingPanelLoader — a draggable, focusable panel (OPTIMISATIONS study:
 * mantine FloatingWindow, chakra floating-panel). The panel owns its position;
 * you own its content. Drag by the title bar, arrow-key move when the bar is
 * focused, raise on press, stay inside the viewport.
 * Sibling style module, container-based. Needs only floatingpanel.css.
 *
 *   var p = FloatingPanelLoader.create(anchorEl, { title: "Notes", html: "…" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   title      (default "Panel")
   *   html       (default "")     the body's HTML
   *   x, y       (default 24, 24) initial offset inside the anchor
   *   width      (default 260)    px
   *   onClose    (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("FloatingPanelLoader.create: anchor not found");

    var doc = global.document;
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var panel = doc.createElement("div");
    panel.className = "orbit-loader-fpanel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", String(options.title || "Panel"));
    panel.style.width = (options.width != null ? options.width : 260) + "px";

    var bar = doc.createElement("div");
    bar.className = "tlfp-bar";
    bar.setAttribute("tabindex", "0");
    bar.setAttribute("aria-label", String(options.title || "Panel") + " — drag or arrow to move");

    var title = doc.createElement("span");
    title.className = "tlfp-title";
    title.textContent = options.title || "Panel";
    bar.appendChild(title);

    var closeBtn = doc.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "tlfp-close";
    closeBtn.setAttribute("aria-label", "Close panel");
    // Inline SVG stroke path, not a text glyph — the unicode "×" broke
    // the library's own SVG-iconography rule and scales like text, not
    // like the icon every sibling close button uses.
    var closeIcon = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    closeIcon.setAttribute("viewBox", "0 0 24 24");
    closeIcon.setAttribute("width", "14");
    closeIcon.setAttribute("height", "14");
    closeIcon.setAttribute("aria-hidden", "true");
    ["M18 6 L6 18", "M6 6 L18 18"].forEach(function (d) {
      var p = doc.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", "currentColor");
      p.setAttribute("stroke-width", "2");
      p.setAttribute("stroke-linecap", "round");
      closeIcon.appendChild(p);
    });
    closeBtn.appendChild(closeIcon);
    bar.appendChild(closeBtn);

    var body = doc.createElement("div");
    body.className = "tlfp-body";
    body.innerHTML = options.html || "";

    panel.appendChild(bar);
    panel.appendChild(body);
    el.appendChild(panel);

    var x = options.x != null ? options.x : 24;
    var y = options.y != null ? options.y : 24;
    var raised = 0;

    function clamp() {
      var w = panel.offsetWidth, h = panel.offsetHeight;
      var aw = el.clientWidth, ah = el.clientHeight;
      if (aw && x + w > aw - 4) x = Math.max(4, aw - w - 4);
      if (ah && y + h > ah - 4) y = Math.max(4, ah - h - 4);
      if (x < 4) x = 4;
      if (y < 4) y = 4;
    }
    function apply() {
      clamp();
      panel.style.left = Math.round(x) + "px";
      panel.style.top = Math.round(y) + "px";
    }
    apply();

    // Drag by the title bar. The pointer's offset inside the panel is held
    // so the panel does not jump to the cursor.
    var drag = null;
    bar.addEventListener("pointerdown", function (e) {
      if (e.target === closeBtn) return;
      drag = { px: e.clientX, py: e.clientY, x: x, y: y };
      panel.style.zIndex = String(10 + (++raised));
      if (panel.setPointerCapture) { try { panel.setPointerCapture(e.pointerId); } catch (err) {} }
      e.preventDefault();
    });
    panel.addEventListener("pointermove", function (e) {
      if (!drag) return;
      if (e.getCoalescedEvents) {
        var co = e.getCoalescedEvents();
        if (co && co.length) e = co[co.length - 1];
      }
      x = drag.x + (e.clientX - drag.px);
      y = drag.y + (e.clientY - drag.py);
      apply();
    });
    panel.addEventListener("pointerup", function () { drag = null; });
    panel.addEventListener("pointercancel", function () { drag = null; });

    // Keyboard move: arrows nudge by 8px when any part of the panel has
    // focus — the drag affordance is not pointer-only. Bound on the whole
    // panel (not just the bar) so Escape works from body content too,
    // matching coachmark/command.
    panel.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 24 : 8;
      var dx = 0, dy = 0;
      if (e.key === "ArrowLeft") dx = -step;
      else if (e.key === "ArrowRight") dx = step;
      else if (e.key === "ArrowUp") dy = -step;
      else if (e.key === "ArrowDown") dy = step;
      else if (e.key === "Escape") { close(); return; }
      else return;
      e.preventDefault();
      x += dx; y += dy;
      apply();
    });

    function close() {
      if (reducedMotion) { teardown(); return; }
      panel.animate(
        [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.96)" }],
        { duration: 140, easing: "ease-in", fill: "forwards" }
      ).onfinish = teardown;
    }
    function teardown() {
      if (options.onClose) options.onClose();
      destroy();
    }
    closeBtn.addEventListener("click", close);

    function destroy() {
      if (panel.parentNode) panel.parentNode.removeChild(panel);
    }

    return {
      el: panel,
      move: function (nx, ny) { x = nx; y = ny; apply(); },
      position: function () { return { x: x, y: y }; },
      close: close,
      destroy: destroy,
      isRunning: function () { return false; }
    };
  }

  var api = { create: create, wrap: create };
  if (global.FloatingPanelLoader) {
    global.FloatingPanelLoader.create = create;
    global.FloatingPanelLoader.wrap = create;
  } else {
    global.FloatingPanelLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
