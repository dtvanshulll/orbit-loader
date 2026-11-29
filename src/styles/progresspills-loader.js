/*!
 * ProgressPillsLoader — "3 of 5 done" as a row of segments with connectors that
 * draw as each step completes. A wizard's status, not a bar: it shows where you
 * are in a sequence and how many are left.
 * Sibling style module, container-based. Needs only progresspills.css.
 *
 *   var p = ProgressPillsLoader.create(el, { steps: 5, done: 3 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   steps      (default 4)
   *   done       (default 0)
   *   label      (default "Progress")
   *   durationMs (default 320)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ProgressPillsLoader.create: container not found");

    var doc = global.document;
    var steps = Math.max(1, Math.min(12, Number(options.steps) || 4));
    var done = Math.max(0, Math.min(steps, Number(options.done) || 0));
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 320);

    el.classList.add("orbit-loader-progresspills");
    el.setAttribute("role", "progressbar");
    el.setAttribute("aria-label", options.label || "Progress");
    el.setAttribute("aria-valuemin", "0");
    el.setAttribute("aria-valuemax", String(steps));
    el.innerHTML = "";

    var pills = [];
    for (var i = 0; i < steps; i++) {
      if (i) {
        var link = doc.createElement("span");
        link.className = "tpp-link";
        el.appendChild(link);
      }
      var pill = doc.createElement("span");
      pill.className = "tpp-pill";
      pill.setAttribute("aria-hidden", "true");
      el.appendChild(pill);
      pills.push(pill);
    }

    function paint(animate) {
      pills.forEach(function (p, i) {
        var on = i < done;
        p.classList.toggle("is-done", on);
        p.classList.toggle("is-current", i === done && done < steps);
      });
      el.setAttribute("aria-valuenow", String(done));
      el.setAttribute("aria-valuetext", done + " of " + steps + " complete");
      if (!animate) return;
      var reduce = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;
      pills.forEach(function (p, i) {
        if (i >= done) return;
        p.animate([{ transform: "scaleX(0.4) scaleY(0.6)", opacity: 0.4 }, { transform: "none", opacity: 1 }],
          { duration: durationMs, delay: i * 50, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      });
    }

    paint(true);

    return {
      el: el,
      pills: pills,
      set: function (n) { done = Math.max(0, Math.min(steps, Number(n) || 0)); paint(true); },
      done: function () { return done; },
      total: function () { return steps; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-progresspills");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-valuenow");
        el.removeAttribute("aria-valuemin");
        el.removeAttribute("aria-valuemax");
        el.removeAttribute("aria-valuetext");
      }
    };
  }

  if (global.ProgressPillsLoader) {
    global.ProgressPillsLoader.create = create;
    global.ProgressPillsLoader.wrap = create;
  } else {
    global.ProgressPillsLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
