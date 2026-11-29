/*!
 * OtpLoader — the one-time-code field: a row of digit boxes, a Verify
 * button, and the three states a real 2FA form needs. Submitting draws a
 * small ring around every box while it checks, then either draws a tick
 * inside each one or lights them red and shakes them — and the red clears
 * the moment the code is edited, because an error you cannot dismiss by
 * typing is a dead end.
 * Sibling style module, container-based. Needs only otp.css; does NOT
 * require orbit-loader.js.
 *
 *   var otp = OtpLoader.create(el, { length: 4, code: "4816" });
 *   otp.verify();          // checking → ticks, or red glow + shake
 *   otp.value();           // "4816"
 *   otp.reset();           // clear boxes and state
 *
 * Typing auto-advances; Backspace walks back and clears; pasting a code
 * fills every box; arrows move between boxes. `code` is optional — with
 * no code any 4 digits pass, which is what a mockup needs.
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /**
   * Turn `el` (element or selector) into an OTP field.
   *
   * options:
   *   length     (default 4)        number of boxes
   *   code       (default null)     the accepted code; null accepts any
   *                                 full-length entry
   *   value      (default '')       pre-filled digits (a resting state)
   *   label      (default 'Verification code')
   *   hint       (default 'Sent to your email')  caption under the row
   *   button     (default 'Verify') the submit button's label
   *   color      (default null)     accent
   *   durationMs (default 900)      the checking ring's travel per box
   *   solutions  (default true)     draw ticks / red state on verify
   *   autoStart  (default true)     settle the row on arrival
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("OtpLoader.create: container not found");

    var length = Math.max(2, Math.min(8, Math.round(options.length != null ? options.length : 4)));
    var expected = options.code != null ? String(options.code) : null;
    var durationMs = Math.max(120, options.durationMs != null ? options.durationMs : 900);
    var label = options.label != null ? options.label : "Verification code";
    var hint = options.hint != null ? options.hint : "";
    var btnLabel = options.button != null ? options.button : "Verify";
    var autoStart = options.autoStart !== false;

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-otp");

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reducedMotion) el.classList.add("totp-no-anim");

    var row = global.document.createElement("div");
    row.className = "totp-row";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", label);

    var boxes = [];
    for (var i = 0; i < length; i++) {
      var box = global.document.createElement("label");
      box.className = "totp-box";
      var input = global.document.createElement("input");
      input.type = "text";
      input.inputMode = "numeric";
      input.autocomplete = "one-time-code";
      input.maxLength = 1;
      input.className = "totp-input";
      input.setAttribute("aria-label", "Digit " + (i + 1) + " of " + length);
      var ring = global.document.createElementNS(SVG_NS, "svg");
      ring.setAttribute("viewBox", "0 0 44 44");
      ring.setAttribute("class", "totp-ring");
      ring.setAttribute("aria-hidden", "true");
      var ringPath = global.document.createElementNS(SVG_NS, "circle");
      ringPath.setAttribute("cx", "22");
      ringPath.setAttribute("cy", "22");
      ringPath.setAttribute("r", "20");
      ringPath.setAttribute("class", "totp-ring-path");
      ring.appendChild(ringPath);
      var tick = global.document.createElementNS(SVG_NS, "svg");
      tick.setAttribute("viewBox", "0 0 24 24");
      tick.setAttribute("class", "totp-tick");
      tick.setAttribute("aria-hidden", "true");
      var tickPath = global.document.createElementNS(SVG_NS, "path");
      tickPath.setAttribute("d", "M5 12.5 L10 17.5 L19 7.5");
      tick.appendChild(tickPath);
      box.appendChild(input);
      box.appendChild(ring);
      box.appendChild(tick);
      row.appendChild(box);
      boxes.push({ box: box, input: input, ring: ringPath, tick: tick, tickPath: tickPath });
    }
    el.appendChild(row);

    var foot = global.document.createElement("div");
    foot.className = "totp-foot";
    var btn = global.document.createElement("button");
    btn.type = "button";
    btn.className = "totp-btn";
    btn.textContent = btnLabel;
    foot.appendChild(btn);
    el.appendChild(foot);

    var note = global.document.createElement("p");
    note.className = "totp-note";
    note.setAttribute("role", "status");
    note.setAttribute("aria-live", "polite");
    note.textContent = hint;
    el.appendChild(note);

    var state = "idle";      // idle | checking | success | error
    var running = false;
    var ringAnims = [];
    var timer = null;

    function track(a) {
      ringAnims.push(a);
      a.addEventListener("finish", function () {
        var k = ringAnims.indexOf(a);
        if (k >= 0) ringAnims.splice(k, 1);
      });
      return a;
    }

    function digits() {
      var out = "";
      for (var d = 0; d < boxes.length; d++) out += boxes[d].input.value.replace(/\D/g, "");
      return out;
    }

    /** Reflect the digits in the boxes' filled state (border + weight). */
    function paintFilled() {
      for (var i = 0; i < boxes.length; i++) {
        boxes[i].box.classList.toggle("is-filled", !!boxes[i].input.value);
      }
    }

    /** Clear every transient mark: ticks, rings, red glow, shake. */
    function clearMarks(keepValues) {
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        b.box.classList.remove("is-error", "is-success", "is-checking");
        b.box.removeAttribute("aria-invalid");
        b.tick.style.display = "none";
        b.tickPath.style.strokeDasharray = "";
        b.tickPath.style.strokeDashoffset = "";
        b.ring.style.strokeDasharray = "";
        b.ring.style.strokeDashoffset = "";
        b.input.disabled = false;
        if (!keepValues) b.input.value = "";
      }
      while (ringAnims.length) {
        var a = ringAnims.pop();
        if (a && a.cancel) a.cancel();
      }
      if (timer != null) { global.clearTimeout(timer); timer = null; }
      paintFilled();
    }

    /** An errored code clears the moment the person edits it — the red is
     *  feedback about *this* entry, not a permanent mark. */
    function softenError() {
      if (state !== "error") return;
      state = "idle";
      for (var i = 0; i < boxes.length; i++) {
        boxes[i].box.classList.remove("is-error");
        boxes[i].box.removeAttribute("aria-invalid");
      }
      note.textContent = hint;
    }

    function ringOne(i) {
      var b = boxes[i];
      b.box.classList.add("is-checking");
      if (reducedMotion) return;
      var len = 0;
      try { len = b.ring.getTotalLength(); } catch (e) { len = 126; }
      b.ring.style.strokeDasharray = len + " " + len;
      b.ring.style.strokeDashoffset = String(len);
      track(b.ring.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: durationMs, delay: i * 70, easing: "linear", fill: "forwards" }
      ));
    }

    function tickOne(i) {
      var b = boxes[i];
      b.box.classList.add("is-success");
      b.tick.style.display = "block";
      if (reducedMotion) return;
      var len = 0;
      try { len = b.tickPath.getTotalLength(); } catch (e) { len = 22; }
      b.tickPath.style.strokeDasharray = len + " " + len;
      b.tickPath.style.strokeDashoffset = String(len);
      track(b.tickPath.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: 260, delay: i * 90, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }
      ));
    }

    function shakeOne(i) {
      if (reducedMotion) return;
      track(boxes[i].box.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-3px)" },
         { transform: "translateX(2px)" }, { transform: "translateX(0)" }],
        { duration: 260, delay: i * 40, easing: "ease-out" }
      ));
    }

    /** Verify: rings while checking, then ticks or red + shake. */
    function verify() {
      if (state === "checking") return;
      var entered = digits();
      if (entered.length < length) {
        // Not a "wrong code" — an incomplete one. Say so without shaking.
        state = "error";
        note.textContent = "Enter all " + length + " digits";
        for (var e = 0; e < boxes.length; e++) {
          if (!boxes[e].input.value) {
            boxes[e].box.classList.add("is-error");
            boxes[e].box.setAttribute("aria-invalid", "true");
          }
        }
        return;
      }
      state = "checking";
      running = true;
      note.textContent = "Checking…";
      clearMarks(true);
      for (var r = 0; r < boxes.length; r++) {
        boxes[r].input.disabled = true;
        ringOne(r);
      }
      var wait = reducedMotion ? 120 : durationMs + 70 * length + 80;
      timer = global.setTimeout(function () {
        timer = null;
        var ok = expected == null ? true : entered === expected;
        if (ok) {
          state = "success";
          note.textContent = "Verified";
          for (var t = 0; t < boxes.length; t++) {
            boxes[t].box.classList.remove("is-checking");
            tickOne(t);
          }
        } else {
          state = "error";
          note.textContent = "That code is not right — try again";
          for (var f = 0; f < boxes.length; f++) {
            boxes[f].box.classList.remove("is-checking");
            boxes[f].box.classList.add("is-error");
            boxes[f].box.setAttribute("aria-invalid", "true");
            shakeOne(f);
          }
        }
        for (var u = 0; u < boxes.length; u++) boxes[u].input.disabled = false;
        running = false;
      }, wait);
    }

    function reset() {
      state = "idle";
      running = false;
      clearMarks(false);
      note.textContent = hint;
      if (boxes[0]) boxes[0].input.focus();
    }

    function setValue(v) {
      var s = String(v == null ? "" : v).replace(/\D/g, "").slice(0, length);
      for (var i = 0; i < boxes.length; i++) boxes[i].input.value = s.charAt(i) || "";
      paintFilled();
      if (state === "error" || state === "success") { state = "idle"; clearMarks(true); note.textContent = hint; }
    }

    /* ---- typing ---- */

    function focusAt(i) {
      if (i < 0) i = 0;
      if (i > length - 1) i = length - 1;
      boxes[i].input.focus();
    }

    function wire(i) {
      var b = boxes[i];
      b.input.addEventListener("input", function () {
        softenError();
        var v = b.input.value.replace(/\D/g, "");
        b.input.value = v.slice(0, 1);
        paintFilled();
        if (b.input.value && i < length - 1) focusAt(i + 1);
        if (state === "success") { state = "idle"; clearMarks(true); note.textContent = hint; }
      });
      b.input.addEventListener("keydown", function (e) {
        if (e.key === "Backspace" && !b.input.value && i > 0) {
          e.preventDefault();
          softenError();
          boxes[i - 1].input.value = "";
          paintFilled();
          focusAt(i - 1);
        } else if (e.key === "ArrowLeft") { e.preventDefault(); focusAt(i - 1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); focusAt(i + 1); }
        else if (e.key === "Enter") { e.preventDefault(); verify(); }
      });
      b.input.addEventListener("paste", function (e) {
        var text = (e.clipboardData || global.clipboardData).getData("text") || "";
        text = text.replace(/\D/g, "");
        if (!text) return;
        e.preventDefault();
        softenError();
        for (var k = 0; k < length; k++) boxes[k].input.value = text.charAt(k) || "";
        paintFilled();
        focusAt(Math.min(length - 1, text.length));
      });
      b.input.addEventListener("focus", function () {
        for (var f = 0; f < boxes.length; f++) boxes[f].box.classList.toggle("is-focus", f === i);
      });
      b.input.addEventListener("blur", function () {
        b.box.classList.remove("is-focus");
      });
    }
    for (var w = 0; w < boxes.length; w++) wire(w);

    btn.addEventListener("click", verify);

    if (options.value) setValue(options.value);
    paintFilled();

    if (autoStart && !reducedMotion) {
      // Settle: the row's boxes arrive in order, once.
      for (var s2 = 0; s2 < boxes.length; s2++) {
        track(boxes[s2].box.animate(
          [{ transform: "translateY(4px)", opacity: 0.4 }, { transform: "none", opacity: 1 }],
          { duration: 260, delay: s2 * 50, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }
        ));
      }
    }

    function destroy() {
      clearMarks(true);
      btn.removeEventListener("click", verify);
      while (el.firstChild) el.removeChild(el.firstChild);
      el.classList.remove("orbit-loader-otp", "totp-no-anim");
      if (options.color != null) el.style.color = prevColor;
    }

    function isRunning() { return running || ringAnims.length > 0; }

    return {
      el: el,
      boxes: boxes,
      verify: verify,
      reset: reset,
      setValue: setValue,
      value: digits,
      state: function () { return state; },
      focus: function () { focusAt(0); },
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.OtpLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
