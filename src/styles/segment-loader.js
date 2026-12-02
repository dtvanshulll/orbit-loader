/*!
 * SegmentLoader — a segmented control: one track, a few options, and a single
 * indicator that slides to whichever one is chosen. The value is the thing
 * that changes; the indicator is just how you see it move.
 * Sibling style module, container-based. Needs only segment.css.
 *
 *   var seg = SegmentLoader.create(el, { items: ["Day", "Week", "Month"], value: 1 });
 *   seg.select(2);  seg.value();  seg.next();
 *
 * Why an indicator and not just a highlighted button: a control whose
 * selection jumps reads as several buttons; one whose selection travels reads
 * as a single choice, which is what it is. Single-select uses radiogroup
 * semantics (arrows move, one is checked), `multiple: true` uses pressed
 * toggles and no travelling indicator, because several answers are not a
 * position.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items      (default: the children)  labels (strings) or elements
   *   value      (default 0)             selected index, or an array when multiple
   *   multiple   (default false)         several segments can be on at once
   *   durationMs (default 260)           the indicator's travel
   *   size       (default "md")          "sm" | "md" | "lg"
   *   label      (default "Options")     accessible name for the group
   *   onChange   (default null)          called with the selection. The
   *                                      payload shape follows the mode:
   *                                      single → (index, label),
   *                                      multi → (array of indexes,
   *                                      array of labels).
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SegmentLoader.create: container not found");

    var doc = global.document;
    var multiple = options.multiple === true;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 260);
    var size = options.size === "sm" || options.size === "lg" ? options.size : "md";
    var label = options.label != null ? options.label : "Options";
    var onChange = typeof options.onChange === "function" ? options.onChange : null;

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-segment");
    el.classList.add("tsg-" + size);
    el.setAttribute("role", multiple ? "group" : "radiogroup");
    el.setAttribute("aria-label", label);
    if (multiple) el.setAttribute("aria-multiselectable", "true");

    // The indicator goes in first so it paints under the labels.
    var ind = null;
    if (!multiple) {
      ind = doc.createElement("span");
      ind.className = "tsg-ind";
      ind.setAttribute("aria-hidden", "true");
      el.appendChild(ind);
    }

    var buttons = [];
    var source = options.items && options.items.length
      ? options.items.slice()
      : Array.prototype.slice.call(el.children);

    for (var i = 0; i < source.length; i++) {
      (function (item, index) {
        var btn;
        if (typeof item === "string") {
          btn = doc.createElement("button");
          btn.type = "button";
          btn.className = "tsg-btn";
          btn.textContent = item;
        } else {
          btn = item;
          btn.classList.add("tsg-btn");
          if (btn.tagName !== "BUTTON" && !btn.hasAttribute("role")) btn.setAttribute("role", "button");
        }
        btn.setAttribute("role", multiple ? "button" : "radio");
        // aria-checked only exists in single-select mode; setting it to
        // the string "undefined" in multi-select mode put a false ARIA
        // state next to the truthful aria-pressed.
        if (!multiple) btn.setAttribute("aria-checked", "false");
        if (multiple) btn.setAttribute("aria-pressed", "false");
        btn.addEventListener("click", function () { choose(index); });
        btn.addEventListener("keydown", function (e) { onKey(e, index); });
        if (btn.parentNode !== el) el.appendChild(btn);
        buttons.push(btn);
      })(source[i], i);
    }

    var selected = multiple ? normaliseMulti(options.value) : clampIndex(options.value);
    var anim = null;

    function clampIndex(v) {
      var n = Number(v);
      if (isNaN(n)) return 0;
      return Math.max(0, Math.min(buttons.length - 1, Math.round(n)));
    }

    function normaliseMulti(v) {
      if (Array.isArray(v)) return v.map(Number).filter(function (n) { return !isNaN(n); });
      if (v == null) return [0];
      return [Number(v)];
    }

    function isOn(index) {
      return multiple ? selected.indexOf(index) >= 0 : selected === index;
    }

    /** The indicator's geometry comes from the button, never from a guess. */
    function place(animate) {
      if (!ind || !buttons.length) return;
      var target = buttons[multiple ? 0 : selected];
      if (!target) return;
      var box = el.getBoundingClientRect();
      var b = target.getBoundingClientRect();
      var left = b.left - box.left - parseFloat(global.getComputedStyle(el).paddingLeft || 0);
      var width = b.width;
      var from = ind.style.transform || "translateX(0px)";
      ind.style.width = width + "px";
      ind.style.transform = "translateX(" + left + "px)";
      if (anim) { anim.cancel(); anim = null; }
      if (!animate || reducedMotion) return;
      anim = ind.animate(
        [{ transform: from }, { transform: "translateX(" + left + "px)" }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" }
      );
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    function paint() {
      for (var i = 0; i < buttons.length; i++) {
        var on = isOn(i);
        buttons[i].classList.toggle("is-on", on);
        if (multiple) buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
        else {
          buttons[i].setAttribute("aria-checked", on ? "true" : "false");
          buttons[i].tabIndex = on ? 0 : -1;
        }
      }
      if (multiple) {
        for (var j = 0; j < buttons.length; j++) buttons[j].tabIndex = 0;
      }
    }

    function choose(index, silent) {
      if (multiple) {
        var at = selected.indexOf(index);
        if (at >= 0) selected.splice(at, 1);
        else selected.push(index);
      } else {
        if (selected === index) return;
        selected = index;
      }
      paint();
      place(!multiple);
      if (!silent && onChange) {
        onChange(multiple ? selected.slice() : selected, multiple
          ? selected.map(function (n) { return buttons[n].textContent; })
          : buttons[selected].textContent);
      }
    }

    function onKey(e, index) {
      if (multiple) return;                 // toggles are not a position
      var next = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % buttons.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + buttons.length) % buttons.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = buttons.length - 1;
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); choose(index); return; }
      if (next < 0) return;
      e.preventDefault();
      choose(next);
      buttons[next].focus();
    }

    paint();
    place(false);

    // A resize moves the buttons; the indicator follows after layout settles.
    var onResize = function () { place(false); };
    global.addEventListener("resize", onResize);

    return {
      el: el,
      buttons: buttons,
      select: function (v) {
        if (multiple) { selected = normaliseMulti(v); paint(); return; }
        var target = clampIndex(v);
        if (target === selected) return;
        selected = target;
        paint();
        place(true);
      },
      toggle: function (index) { if (multiple) choose(index); },
      value: function () { return multiple ? selected.slice() : selected; },
      /** Why: a caller that stores a value (a saved view, a URL param) needs
          the label too, without digging into the DOM itself. */
      label: function () {
        if (multiple) return selected.map(function (n) { return buttons[n] && buttons[n].textContent; });
        return buttons[selected] ? buttons[selected].textContent : "";
      },
      next: function () { if (!multiple) choose((selected + 1) % buttons.length); },
      prev: function () { if (!multiple) choose((selected - 1 + buttons.length) % buttons.length); },
      /** Re-measure after the container changed size or its labels changed. */
      refresh: function () { place(false); },
      isRunning: function () { return !!anim; },
      destroy: function () {
        global.removeEventListener("resize", onResize);
        if (anim) { anim.cancel(); anim = null; }
        for (var i = 0; i < buttons.length; i++) {
          buttons[i].classList.remove("tsg-btn", "is-on");
          buttons[i].removeAttribute("role");
          buttons[i].removeAttribute("aria-checked");
          buttons[i].removeAttribute("aria-pressed");
          buttons[i].removeAttribute("tabindex");
        }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-segment", "tsg-" + size);
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-multiselectable");
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.SegmentLoader) {
    global.SegmentLoader.create = create;
    global.SegmentLoader.wrap = create;
  } else {
    global.SegmentLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
