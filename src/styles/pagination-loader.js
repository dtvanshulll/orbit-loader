/*!
 * PaginationLoader — the pager: numbered pages with one indicator that
 * travels between them. The numbers never move; a single segment crawls
 * along the track underneath to the page you chose, which is what makes
 * paging read as one gesture instead of a repaint.
 * Sibling style module, container-based. Needs only pagination.css; does
 * NOT require orbit-loader.js.
 *
 *   var pager = PaginationLoader.create(el, { pages: 8, current: 2 });
 *   pager.next();          // indicator crawls to page 3
 *   pager.go(6);
 *   pager.index();         // 5  (zero-based)
 *
 * Accessibility: the track is a real <nav aria-label>; each number is a
 * real button with aria-current="page" on the active one, and the
 * indicator itself is decoration. Arrow keys walk the pages.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * Turn `el` (element or selector) into a pager.
   *
   * options:
   *   pages      (default 5)      how many pages
   *   current    (default 0)      the active page, zero-based
   *   window     (default 0)      >0 collapses the middle into "…" —
   *                               0 shows every number (best for ≤10)
   *   color      (default null)   accent for the indicator
   *   label      (default 'Pagination')  the nav's accessible name
   *   durationMs (default 320)    the indicator's travel
   *   onChange   (default null)   called with the new index
   *   autoStart  (default true)   draw the indicator on arrival
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("PaginationLoader.create: container not found");

    var pages = Math.max(1, Math.round(options.pages != null ? options.pages : 5));
    var current = Math.max(0, Math.min(pages - 1, options.current != null ? Math.round(options.current) : 0));
    var win = Math.max(0, Math.round(options.window != null ? options.window : 0));
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 320);
    var label = options.label != null ? options.label : "Pagination";
    var onChange = typeof options.onChange === "function" ? options.onChange : null;
    var autoStart = options.autoStart !== false;

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-pagination");
    el.setAttribute("role", "navigation");
    el.setAttribute("aria-label", label);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("tpg-no-anim");

    var prevBtn = global.document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "tpg-arrow";
    prevBtn.setAttribute("aria-label", "Previous page");
    prevBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18 L9 12 L15 6"/></svg>';
    var nextBtn = global.document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "tpg-arrow";
    nextBtn.setAttribute("aria-label", "Next page");
    nextBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18 L15 12 L9 6"/></svg>';

    var list = global.document.createElement("div");
    list.className = "tpg-list";
    list.setAttribute("role", "group");

    // The indicator: a short SVG line under the numbers, moved with a
    // transform so its travel is one compositor-friendly animation.
    var bar = global.document.createElementNS(SVG_NS, "svg");
    bar.setAttribute("class", "tpg-bar");
    bar.setAttribute("aria-hidden", "true");
    bar.setAttribute("width", "40");
    bar.setAttribute("height", "3");
    var barPath = global.document.createElementNS(SVG_NS, "path");
    barPath.setAttribute("d", "M0,1.5 L40,1.5");
    barPath.setAttribute("class", "tpg-bar-path");
    bar.appendChild(barPath);

    el.appendChild(prevBtn);
    el.appendChild(list);
    el.appendChild(bar);
    el.appendChild(nextBtn);

    var buttons = [];

    function shownPages() {
      if (!win || pages <= win + 2) {
        var all = [];
        for (var i = 0; i < pages; i++) all.push(i);
        return all;
      }
      var out = [0];
      var start = Math.max(1, current - Math.floor(win / 2));
      var end = Math.min(pages - 2, start + win - 1);
      if (start > 1) out.push("gap");
      for (var p = start; p <= end; p++) out.push(p);
      if (end < pages - 2) out.push("gap2");
      out.push(pages - 1);
      return out;
    }

    function build() {
      list.innerHTML = "";
      buttons = [];
      var shown = shownPages();
      for (var i = 0; i < shown.length; i++) {
        var n = shown[i];
        if (n === "gap" || n === "gap2") {
          var gap = global.document.createElement("span");
          gap.className = "tpg-gap";
          gap.setAttribute("aria-hidden", "true");
          gap.textContent = "…";
          list.appendChild(gap);
          continue;
        }
        (function (idx) {
          var b = global.document.createElement("button");
          b.type = "button";
          b.className = "tpg-num";
          b.textContent = String(idx + 1);
          b.setAttribute("aria-label", "Page " + (idx + 1));
          if (idx === current) b.setAttribute("aria-current", "page");
          b.addEventListener("click", function () { go(idx); });
          b.addEventListener("keydown", function (e) {
            if (e.key === "ArrowRight") { e.preventDefault(); next(); }
            else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
            else if (e.key === "Home") { e.preventDefault(); go(0); }
            else if (e.key === "End") { e.preventDefault(); go(pages - 1); }
          });
          list.appendChild(b);
          buttons.push({ idx: idx, el: b });
        })(n);
      }
    }

    /** Move the indicator under the active number. Measured, not
        computed: label widths differ once numbers pass 9. */
    function placeIndicator(animate) {
      var active = null;
      for (var i = 0; i < buttons.length; i++) {
        if (buttons[i].idx === current) { active = buttons[i].el; break; }
      }
      if (!active) { bar.style.opacity = "0"; return; }
      bar.style.opacity = "1";
      var w = active.offsetWidth;
      var x = active.offsetLeft + (w - 40) / 2;
      bar.setAttribute("width", String(Math.max(24, w)));
      var target = "translate(" + x + "px, -1px)";
      if (animate && !reducedMotion) {
        bar.animate(
          [{ transform: bar.style.transform || "translate(0px,-1px)" }, { transform: target }],
          { duration: durationMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }
        );
      }
      bar.style.transform = target;
    }

    function paint() {
      for (var i = 0; i < buttons.length; i++) {
        var isOn = buttons[i].idx === current;
        buttons[i].el.classList.toggle("is-on", isOn);
        if (isOn) buttons[i].el.setAttribute("aria-current", "page");
        else buttons[i].el.removeAttribute("aria-current");
      }
      prevBtn.disabled = current <= 0;
      nextBtn.disabled = current >= pages - 1;
      // A windowed pager re-buckets as the page moves, so rebuild first
      // and place the indicator against the new number row.
      if (win) { build(); paintAgain(); }
    }

    function paintAgain() {
      for (var i = 0; i < buttons.length; i++) {
        var isOn = buttons[i].idx === current;
        buttons[i].el.classList.toggle("is-on", isOn);
        if (isOn) buttons[i].el.setAttribute("aria-current", "page");
        else buttons[i].el.removeAttribute("aria-current");
      }
    }

    function go(idx, silent) {
      var next = Math.max(0, Math.min(pages - 1, Math.round(idx)));
      if (next === current) return;
      current = next;
      paint();
      placeIndicator(true);
      if (!silent && onChange) onChange(current);
    }
    function next() { go(current + 1); }
    function prev() { go(current - 1); }
    function index() { return current; }

    prevBtn.addEventListener("click", prev);
    nextBtn.addEventListener("click", next);

    build();
    paint();

    var running = false;
    if (autoStart) {
      // Entrance: the indicator draws itself under the current page
      // rather than appearing — the same stroke language as every path.
      if (!reducedMotion) {
        running = true;
        var len = 40;
        barPath.style.strokeDasharray = len + " " + len;
        barPath.style.strokeDashoffset = String(len);
        var a = barPath.animate(
          [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
          { duration: durationMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }
        );
        a.addEventListener("finish", function () { running = false; });
      }
      placeIndicator(false);
    } else {
      placeIndicator(false);
    }

    function destroy() {
      running = false;
      if (prevBtn.parentNode) prevBtn.parentNode.removeChild(prevBtn);
      if (nextBtn.parentNode) nextBtn.parentNode.removeChild(nextBtn);
      if (list.parentNode) list.parentNode.removeChild(list);
      if (bar.parentNode) bar.parentNode.removeChild(bar);
      el.classList.remove("orbit-loader-pagination", "tpg-no-anim");
      el.removeAttribute("role");
      el.removeAttribute("aria-label");
      if (options.color != null) el.style.color = prevColor;
    }

    function isRunning() { return running; }

    return {
      el: el,
      buttons: buttons,
      go: go,
      next: next,
      prev: prev,
      index: index,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.PaginationLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
