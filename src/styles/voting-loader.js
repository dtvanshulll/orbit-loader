/*!
 * VoteButtonsLoader — a pair of arrows and a score. A vote bumps the number
 * once in the direction you moved; clicking the same arrow again takes the
 * vote back. State lives in aria-pressed so the direction is never colour-only.
 * Sibling style module, container-based. Needs only voting.css.
 *
 *   var v = VotingLoader.create(el, { value: 24, onChange: fn });
 */
(function (global) {
  "use strict";
  var UP = "M12 5l7 8h-4v6H9v-6H5z";
  var DOWN = "M12 19l-7-8h4V5h6v6h4z";

  /**
   * options:
   *   value    (default 0)     current score
   *   label    (default "Score")
   *   onChange (default null)  called with the new score and direction
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("VotingLoader.create: container not found");

    var doc = global.document;
    var base = Number(options.value) || 0;
    var state = 0; // 1 up, -1 down, 0 none
    // The bump's length was hardcoded while like/bookmark expose theirs.
    var durationMs = Math.max(60, options.durationMs != null ? options.durationMs : 220);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-voting");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", "Vote");

    function makeButton(dir, d, label) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "tvt-btn tv-" + (dir > 0 ? "up" : "down");
      b.setAttribute("aria-label", label);
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
        " stroke-width='2' stroke-linejoin='round' aria-hidden='true'><path d='" + d + "'/></svg>";
      b.addEventListener("click", function () { vote(dir); });
      return b;
    }

    var up = makeButton(1, UP, "Upvote");
    var score = doc.createElement("span");
    score.className = "tv-score";
    score.setAttribute("aria-live", "polite");
    var down = makeButton(-1, DOWN, "Downvote");

    el.appendChild(up);
    el.appendChild(score);
    el.appendChild(down);

    function paint(bumpDir) {
      var total = base + state;
      score.textContent = String(total);
      up.setAttribute("aria-pressed", state === 1 ? "true" : "false");
      down.setAttribute("aria-pressed", state === -1 ? "true" : "false");
      el.setAttribute("data-vote", state === 1 ? "up" : state === -1 ? "down" : "none");
      if (!bumpDir || reducedMotion) return;
      score.animate(
        [{ transform: "translateY(" + (bumpDir > 0 ? "3px" : "-3px") + ")", opacity: 0.4 },
         { transform: "none", opacity: 1 }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }

    function vote(dir) {
      var next = state === dir ? 0 : dir;
      var bump = next === dir ? dir : -state;
      state = next;
      paint(bump);
      if (typeof options.onChange === "function") options.onChange(base + state, state);
    }

    paint(0);

    return {
      el: el,
      value: function () { return base + state; },
      state: function () { return state; },
      vote: vote,
      set: function (n) { base = Number(n) || 0; paint(0); },
      /** The bump is a WAAPI one-shot; there is no loop to report. */
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-voting");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-vote");
      }
    };
  }

  if (global.VotingLoader) {
    global.VotingLoader.create = create;
    global.VotingLoader.wrap = create;
  } else {
    global.VotingLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
