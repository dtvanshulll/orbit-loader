/*!
 * SortHeaderLoader — a table header that sorts: press it, and an arrow draws
 * itself in the direction chosen while aria-sort says which way. The arrow is
 * a real SVG path, so it can be drawn rather than swapped.
 * Sibling style module, container-based. Needs only sortheader.css.
 *
 *   var h = SortHeaderLoader.create(el, { direction: "asc", onChange: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   direction (default "none")  "none" | "asc" | "desc"
   *   label     (default "")      column name for the accessible name
   *   onChange  (default null)    called with the new direction
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SortHeaderLoader.create: container not found");

    var doc = global.document;
    var dir = ["none", "asc", "desc"].indexOf(options.direction) >= 0 ? options.direction : "none";
    var label = options.label || el.textContent.trim() || "Column";

    el.classList.add("orbit-loader-sortheader");
    el.setAttribute("role", "columnheader");
    el.setAttribute("tabindex", "0");
    el.innerHTML = "";
    el.appendChild(doc.createTextNode(label));

    var arrow = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    arrow.setAttribute("viewBox", "0 0 24 24");
    arrow.setAttribute("width", "11");
    arrow.setAttribute("height", "11");
    arrow.setAttribute("aria-hidden", "true");
    arrow.setAttribute("class", "tsh-arrow");
    var shaft = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    shaft.setAttribute("d", "M12 19V6");
    shaft.setAttribute("class", "tsh-shaft");
    var tip = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    tip.setAttribute("d", "M6.5 11.5L12 6l5.5 5.5");
    tip.setAttribute("class", "tsh-tip");
    arrow.appendChild(shaft);
    arrow.appendChild(tip);
    el.appendChild(arrow);

    var anims = [];

    function paint(animate) {
      el.setAttribute("aria-sort", dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none");
      el.setAttribute("data-direction", dir);
      arrow.style.opacity = dir === "none" ? "0" : "1";
      arrow.style.transform = dir === "desc" ? "rotate(180deg)" : "none";
      if (!animate) return;
      var reduce = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;
      for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
      anims = [];
      anims.push(arrow.animate(
        [{ opacity: 0, transform: (dir === "desc" ? "rotate(180deg) " : "") + "scale(0.6)" },
         { opacity: 1, transform: dir === "desc" ? "rotate(180deg)" : "none" }],
        { duration: 200, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }));
    }

    function cycle() {
      dir = dir === "none" ? "asc" : dir === "asc" ? "desc" : "none";
      paint(true);
      if (typeof options.onChange === "function") options.onChange(dir, label);
    }

    el.addEventListener("click", cycle);
    el.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { ev.preventDefault(); cycle(); }
    });

    paint(false);

    return {
      el: el,
      direction: function () { return dir; },
      set: function (next) { if (["none", "asc", "desc"].indexOf(next) >= 0) { dir = next; paint(true); } },
      isRunning: function () { return anims.length > 0 && anims[anims.length - 1].playState === "running"; },
      destroy: function () {
        for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
        anims = [];
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-sortheader");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-sort");
        el.removeAttribute("data-direction");
      }
    };
  }

  if (global.SortHeaderLoader) {
    global.SortHeaderLoader.create = create;
    global.SortHeaderLoader.wrap = create;
  } else {
    global.SortHeaderLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
