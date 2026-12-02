/*!
 * RatingLoader — the star rating: five stars that fill in sequence with a
 * small overshoot as you choose, half-step support, and a read-only mode
 * for showing an average. The fill is a stroke-and-fill pair on the same
 * Lucide star path every other TraceLoop icon uses.
 * Sibling style module, container-based. Needs only rating.css.
 *
 *   var r = RatingLoader.create(el, { value: 3, half: true });
 *   r.set(4.5);  r.value();  r.readOnly(true);
 *
 * Accessibility: an interactive rating is a radiogroup of buttons with
 * aria-checked, so it works with a screen reader and the arrow keys; a
 * read-only rating is a labelled image of its value.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  // Lucide `star`, 24-grid, stroke 2 — the same geometry as every icon.
  var STAR = "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z";

  /**
   * options:
   *   value    (default 0)    current rating, supports halves when half:true
   *   max      (default 5)    how many stars
   *   half     (default false) allow half-star steps
   *   size     (default 20)   star size, px
   *   color    (default null) accent for filled stars
   *   label    (default 'Rating')
   *   readOnly (default false)
   *   onChange (default null)
   *   durationMs (default 260)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("RatingLoader.create: container not found");

    var max = Math.max(1, Math.min(10, Math.round(options.max != null ? options.max : 5)));
    var half = !!options.half;
    var size = Math.max(10, options.size != null ? options.size : 20);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 260);
    var onChange = typeof options.onChange === "function" ? options.onChange : null;
    var readOnly = !!options.readOnly;
    var value = Math.max(0, Math.min(max, Number(options.value) || 0));
    if (!half) value = Math.round(value);

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-rating");

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    // Same belt the checkbox/radio/slider/switch family wears: a host
    // class the stylesheet uses to kill the fill's opacity transition.
    if (reducedMotion) el.classList.add("trt-no-anim");

    var stars = [];
    var anims = [];

    function makeStar() {
      var svg = global.document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("width", String(size));
      svg.setAttribute("height", String(size));
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("class", "tstar");
      var fill = global.document.createElementNS(SVG_NS, "path");
      fill.setAttribute("d", STAR);
      fill.setAttribute("class", "tstar-fill");
      var stroke = global.document.createElementNS(SVG_NS, "path");
      stroke.setAttribute("d", STAR);
      stroke.setAttribute("class", "tstar-line");
      svg.appendChild(fill);
      svg.appendChild(stroke);
      return svg;
    }

    function paint() {
      for (var i = 0; i < stars.length; i++) {
        var unit = value - i;                 // 1 = full, 0.5 = half, 0 = empty
        var star = stars[i];
        var fillFrac = unit >= 1 ? 1 : (unit >= 0.5 ? 0.5 : 0);
        // A half star is expressed by clipping the filled glyph: the star
        // keeps its outline either way, so the row never changes shape.
        star.svg.style.setProperty("--fill", String(fillFrac));
        star.svg.classList.toggle("is-full", fillFrac === 1);
        star.svg.classList.toggle("is-half", fillFrac === 0.5);
        star.svg.classList.toggle("is-empty", fillFrac === 0);
        if (star.btn) {
          // A radiogroup has exactly one checked radio: the value the user
          // chose. Announcing every star below the rating as "checked" made a
          // screen reader read five toggles instead of one choice.
          var on = half ? (value === i + 1 || value === i + 0.5) : value === i + 1;
          star.btn.setAttribute("aria-checked", on ? "true" : "false");
          star.btn.tabIndex = (i === Math.floor(value) - 1 || (value === 0 && i === 0)) ? 0 : -1;
        }
      }
      el.setAttribute("aria-label", (options.label != null ? options.label : "Rating") + ": " + value + " of " + max);
    }

    function pop(star) {
      if (reducedMotion) return;
      var a = star.svg.animate(
        [{ transform: "scale(0.86)" }, { transform: "scale(1.12)", offset: 0.55 }, { transform: "scale(1)" }],
        { duration: durationMs, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }
      );
      anims.push(a);
      a.onfinish = function () {
        var i = anims.indexOf(a); if (i >= 0) anims.splice(i, 1);
      };
    }

    function set(next, silent) {
      var v = Math.max(0, Math.min(max, Number(next) || 0));
      if (!half) v = Math.round(v);
      else v = Math.round(v * 2) / 2;
      var changed = v !== value;
      value = v;
      paint();
      if (changed && !silent) {
        for (var i = 0; i < stars.length; i++) {
          if (i < Math.ceil(value)) pop(stars[i]);
        }
        if (onChange) onChange(value);
      }
    }

    var index = 0;
    for (var i = 0; i < max; i++) {
      (function (idx) {
        var svg = makeStar();
        var entry = { svg: svg, btn: null };
        if (!readOnly) {
          var btn = global.document.createElement("button");
          btn.type = "button";
          btn.className = "tstar-btn";
          btn.setAttribute("role", "radio");
          btn.setAttribute("aria-label", (idx + 1) + " star" + (idx ? "s" : ""));
          btn.appendChild(svg);
          btn.addEventListener("click", function (e) {
            // A click in the left half of a star is a half step, which is
            // the whole reason half mode exists — measure it, don't guess.
            if (half) {
              var r = btn.getBoundingClientRect();
              var leftHalf = (e.clientX - r.left) < r.width / 2;
              set(leftHalf ? idx + 0.5 : idx + 1);
            } else {
              set(idx + 1 === value ? 0 : idx + 1);
            }
          });
          btn.addEventListener("pointermove", function (e) {
            if (!half || !e.buttons) return;
            var r = btn.getBoundingClientRect();
            var leftHalf = (e.clientX - r.left) < r.width / 2;
            set(leftHalf ? idx + 0.5 : idx + 1);
          });
          btn.addEventListener("keydown", function (e) {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); set(value + (half ? 0.5 : 1)); focusAt(Math.min(max - 1, Math.ceil(value) - 1)); }
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); set(value - (half ? 0.5 : 1)); focusAt(Math.max(0, Math.ceil(value) - 1)); }
            else if (e.key === "Home") { e.preventDefault(); set(half ? 0.5 : 1); focusAt(0); }
            else if (e.key === "End") { e.preventDefault(); set(max); focusAt(max - 1); }
          });
          el.appendChild(btn);
          entry.btn = btn;
        } else {
          el.appendChild(svg);
        }
        stars.push(entry);
      })(i);
    }

    function focusAt(i) {
      if (stars[i] && stars[i].btn) stars[i].btn.focus();
    }

    if (!readOnly) {
      el.setAttribute("role", "radiogroup");
      el.setAttribute("aria-label", options.label != null ? options.label : "Rating");
    }
    paint();

    function valueNow() { return value; }
    function readOnlyNow() { return readOnly; }
    function setReadOnly(on) {
      readOnly = !!on;
      el.classList.toggle("is-readonly", readOnly);
    }

    function destroy() {
      for (var i = 0; i < anims.length; i++) if (anims[i].cancel) anims[i].cancel();
      anims = [];
      while (el.firstChild) el.removeChild(el.firstChild);
      el.classList.remove("orbit-loader-rating", "is-readonly", "trt-no-anim");
      el.removeAttribute("role");
      el.removeAttribute("aria-label");
      if (options.color != null) el.style.color = prevColor;
    }

    return {
      el: el,
      set: function (v) { set(v); },
      value: valueNow,
      readOnly: readOnlyNow,
      setReadOnly: setReadOnly,
      destroy: destroy,
      isRunning: function () { return false; }
    };
  }

  if (global) global.RatingLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : undefined);
