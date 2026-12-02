/*!
 * CoachmarkLoader — a tour step: a spot of light over one element plus a small
 * bubble with text and next/back/done. The hole is a clip-path over a fixed
 * overlay, so the page underneath is not copied or re-rendered.
 * Sibling style module, container-based. Needs only coachmark.css.
 *
 *   var c = CoachmarkLoader.create(overlayEl, { steps: [{ target, text }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   steps    (default [])   [{ target: selector|element, text, title }]
   *   nextLabel(default "Next"), backLabel("Back"), doneLabel("Done")
   *   padding  (default 6)    px of light around the target
   *   onDone   (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CoachmarkLoader.create: overlay not found");

    var doc = global.document;
    var steps = options.steps || [];
    var padding = Math.max(0, options.padding != null ? options.padding : 6);
    var index = 0;

    el.classList.add("orbit-loader-coachmark");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", options.label || "Guided tour");
    el.hidden = true;

    var bubble = doc.createElement("div");
    bubble.className = "tcm-bubble";
    el.appendChild(bubble);

    var titleEl = doc.createElement("p");
    titleEl.className = "tcm-title";
    var textEl = doc.createElement("p");
    textEl.className = "tcm-text";
    var row = doc.createElement("div");
    row.className = "tcm-row";
    var count = doc.createElement("span");
    count.className = "tcm-count";
    var back = doc.createElement("button");
    back.type = "button";
    back.className = "tcm-btn";
    back.textContent = options.backLabel || "Back";
    var next = doc.createElement("button");
    next.type = "button";
    next.className = "tcm-btn is-primary";
    next.textContent = options.nextLabel || "Next";

    row.appendChild(count);
    row.appendChild(back);
    row.appendChild(next);
    bubble.appendChild(titleEl);
    bubble.appendChild(textEl);
    bubble.appendChild(row);

    function resolve(target) {
      return typeof target === "string" ? doc.querySelector(target) : target;
    }

    /** The hole is the target's measured box — never a guessed rectangle. */
    function position() {
      var step = steps[index];
      if (!step) return;
      var node = resolve(step.target);
      var rect = node ? node.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
      var x = Math.max(0, rect.left - padding);
      var y = Math.max(0, rect.top - padding);
      var w = rect.width + padding * 2;
      var h = rect.height + padding * 2;
      el.style.clipPath = "polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, " +
        x + "px " + y + "px, " + x + "px " + (y + h) + "px, " + (x + w) + "px " + (y + h) + "px, " +
        (x + w) + "px " + y + "px, " + x + "px " + y + "px)";
      bubble.style.top = Math.min(global.innerHeight - 150, y + h + 10) + "px";
      bubble.style.left = Math.max(8, Math.min(global.innerWidth - 228, x)) + "px";
    }

    function paint() {
      var step = steps[index] || {};
      titleEl.textContent = String(step.title || "");
      titleEl.hidden = !step.title;
      textEl.textContent = String(step.text || "");
      count.textContent = (index + 1) + " of " + steps.length;
      back.disabled = index === 0;
      next.textContent = index === steps.length - 1
        ? (options.doneLabel || "Done") : (options.nextLabel || "Next");
      position();
    }

    function show(i) {
      index = Math.max(0, Math.min(steps.length - 1, i == null ? index : i));
      el.hidden = false;
      el.classList.add("is-open");
      paint();
      if (!trapHandle) trapHandle = trap();
      next.focus();
    }

    function finish() {
      el.hidden = true;
      el.classList.remove("is-open");
      el.style.clipPath = "";
      if (trapHandle) { trapHandle.destroy(); trapHandle = null; }
      if (typeof options.onDone === "function") options.onDone();
    }

    function advance() {
      if (index >= steps.length - 1) return finish();
      index += 1;
      paint();
    }

    function retreat() {
      if (index === 0) return;
      index -= 1;
      paint();
    }

    next.addEventListener("click", advance);
    back.addEventListener("click", retreat);
    global.addEventListener("resize", position);
    // Named so destroy() can remove it — the inline anonymous version
    // could not be, and outlived teardown on the caller's own element.
    function onKey(ev) {
      if (ev.key === "Escape") { ev.preventDefault(); finish(); }
      else if (ev.key === "ArrowRight") { ev.preventDefault(); advance(); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); retreat(); }
    }
    el.addEventListener("keydown", onKey);
    // aria-modal is asserted, so enforce it: Tab must not walk out into
    // the page behind the spotlight (modal and drawer both trap).
    var trap = null;
    function trap() {
      if (global.TraceLoopInternals && global.TraceLoopInternals.trapFocus) {
        return global.TraceLoopInternals.trapFocus(el);
      }
      return null;
    }
    var trapHandle = null;

    return {
      el: el,
      show: show,
      next: advance,
      back: retreat,
      finish: finish,
      index: function () { return index; },
      isOpen: function () { return !el.hidden; },
      isRunning: function () { return false; },
      destroy: function () {
        global.removeEventListener("resize", position);
        el.removeEventListener("keydown", onKey);
        if (trapHandle) { trapHandle.destroy(); trapHandle = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-coachmark", "is-open");
        el.hidden = false;
        el.style.clipPath = "";
        el.removeAttribute("role");
        el.removeAttribute("aria-modal");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.CoachmarkLoader) {
    global.CoachmarkLoader.create = create;
    global.CoachmarkLoader.wrap = create;
  } else {
    global.CoachmarkLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
