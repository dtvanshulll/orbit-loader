/*!
 * PasswordStrengthLoader — the segmented strength meter under a
 * password field: segments fill as the password earns them, the tone
 * moves from warning to success, and a short phrase says what the
 * color alone would leave unsaid.
 *
 *   var ps = PasswordStrengthLoader.create(box, {});
 *   ps.set("correct horse battery staple");
 *
 * Why a standalone style when meter exists: meter is a continuous
 * gauge for an arbitrary 0–100 value with threshold tones. A password
 * meter is a different instrument — discrete segments (you cannot be
 * 63% strong), a scoring rule over the password itself, and a phrase
 * that tells the reader what to do next. Collapsing that into meter's
 * options would hide the scoring, and the scoring IS the feature.
 *
 * The scoring is deliberately simple and local: length plus character
 * classes, penalising pure repetition. It is a UX signal, not a
 * security audit — no network, no zxcvbn, zero dependencies.
 *
 * Reduced motion: the segments and label jump to the new state — the
 * assessment is information; only the fill travel is decoration.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   segments   (default 5)     segment count, 3–6
   *   labels     (default null)  phrases per score, low to high; omit
   *                              for the built-ins ("Too short" …)
   *   durationMs (default 360)   one fill step
   *   restMs     (default 2200)  the demo loop's pause between the
   *                              sample passwords
   *   onScore    (default null)  called with (score, segments)
   *   autoStart  (default true)  run the demo loop immediately
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("PasswordStrengthLoader.create: container not found");

    var doc = global.document;
    var count = Math.max(3, Math.min(6, options.segments != null ? options.segments : 5));
    var labels = options.labels || null;
    var durationMs = Math.max(120, options.durationMs != null ? options.durationMs : 360);
    var restMs = Math.max(400, options.restMs != null ? options.restMs : 2200);
    var onScore = typeof options.onScore === "function" ? options.onScore : null;
    var autoStart = options.autoStart !== false;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-passwordstrength");

    var row = doc.createElement("span");
    row.className = "tps-row";
    var segs = [];
    for (var i = 0; i < count; i++) {
      var s = doc.createElement("span");
      s.className = "tps-seg";
      row.appendChild(s);
      segs.push(s);
    }
    el.appendChild(row);

    var labelEl = doc.createElement("span");
    labelEl.className = "tps-label";
    labelEl.setAttribute("aria-live", "polite");
    el.appendChild(labelEl);

    var score = 0;
    var anims = [];
    var repeatTimer = null;
    var running = false;

    var BUILTINS = count >= 5
      ? ["Too short", "Weak", "Could be stronger", "Strong", "Excellent"]
      : ["Weak", "Could be stronger", "Strong"];

    /* Length plus character classes, repetition penalised. Returns an
       integer 0..count. Deliberately simple: a UX signal, not an audit. */
    function scorePassword(pw) {
      if (!pw || pw.length < 6) return 0;
      var classes = 0;
      if (/[a-z]/.test(pw)) classes++;
      if (/[A-Z]/.test(pw)) classes++;
      if (/[0-9]/.test(pw)) classes++;
      if (/[^a-zA-Z0-9]/.test(pw)) classes++;
      var len = Math.min(pw.length, 24) / 24;         /* 0..1 */
      var rep = /(.)\1{2,}/.test(pw) ? 0.85 : 1;      /* aaa penalty */
      var raw = (len * 0.55 + (classes / 4) * 0.45) * rep;
      return Math.max(1, Math.round(raw * count));
    }

    function toneFor(n) {
      if (n <= 1) return "var(--tl-tone-warning)";
      if (n < count) return "color-mix(in srgb, var(--tl-tone-warning) 55%, var(--tl-tone-success))";
      return "var(--tl-tone-success)";
    }

    function labelFor(n) {
      var list = labels || BUILTINS;
      return list[Math.max(0, Math.min(list.length - 1, n * (list.length - 1) / count))] || "";
    }

    function paint(n, animate) {
      var tone = toneFor(n);
      for (var i = 0; i < count; i++) {
        var seg = segs[i];
        var on = i < n;
        if (animate && !reduced) {
          var a = seg.animate(
            [{ background: "color-mix(in srgb, " + tone + " 0%, transparent)" },
             { background: on ? tone : "color-mix(in srgb, " + tone + " 0%, transparent)" }],
            { duration: durationMs, delay: i * 40, fill: "forwards",
              easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
          anims.push(a);
        } else {
          seg.style.background = on ? tone : "";
        }
        seg.classList.toggle("is-on", on);
      }
      labelEl.textContent = labelFor(n);
      labelEl.style.color = n > 1 ? tone : "var(--tl-muted)";
    }

    function stop() {
      for (var i = 0; i < anims.length; i++) if (anims[i].cancel) anims[i].cancel();
      anims = [];
      if (repeatTimer != null) { global.clearTimeout(repeatTimer); repeatTimer = null; }
      running = false;
    }

    function set(pw) {
      stop();
      score = scorePassword(String(pw == null ? "" : pw));
      paint(score, true);
      if (onScore) onScore(score, count);
    }

    var SAMPLES = ["p", "password", "Password1", "correct-horse-battery-staple!42"];
    var sampleIndex = 0;

    function demoLoop() {
      set(SAMPLES[sampleIndex % SAMPLES.length]);
      sampleIndex++;
      running = true;
      repeatTimer = global.setTimeout(function () { demoLoop(); }, durationMs + restMs);
    }

    if (autoStart) demoLoop();
    else paint(0, false);

    return {
      el: el,
      set: set,
      score: function () { return score; },
      destroy: function () {
        stop();
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-passwordstrength");
      },
      isRunning: function () { return running; }
    };
  }

  global.PasswordStrengthLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
