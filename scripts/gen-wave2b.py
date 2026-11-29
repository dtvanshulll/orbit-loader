# gen-wave2b.py — stepper input, tag input, vote buttons, subscribe, fab, char counter.
import io

LOADERS = {}
CSS = {}

LOADERS["stepperinput"] = r'''/*!
 * StepperInputLoader — a quantity field with - and + beside it. The field is a
 * real input (type it or nudge it), the buttons clamp to min/max, and the value
 * is announced through aria-live so a screen-reader user hears the change.
 * Sibling style module, container-based. Needs only stepperinput.css.
 *
 *   var s = StepperInputLoader.create(el, { value: 1, min: 1, max: 9 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   value  (default 1)
   *   min    (default 0)
   *   max    (default 99)
   *   step   (default 1)
   *   label  (default "Quantity")
   *   onChange(default null)  called with the clamped number
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("StepperInputLoader.create: container not found");

    var doc = global.document;
    var min = Number(options.min != null ? options.min : 0);
    var max = Number(options.max != null ? options.max : 99);
    var step = Math.max(0.01, Number(options.step) || 1);
    var label = options.label || "Quantity";

    function clamp(n) {
      n = Number(n);
      if (isNaN(n)) n = min;
      return Math.max(min, Math.min(max, n));
    }

    var value = clamp(options.value != null ? options.value : 1);

    el.classList.add("orbit-loader-stepperinput");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", label);

    var minus = doc.createElement("button");
    minus.type = "button";
    minus.className = "tsi-btn tsi-minus";
    minus.setAttribute("aria-label", "Decrease " + label.toLowerCase());
    minus.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
      " stroke-width='2.4' stroke-linecap='round' aria-hidden='true'><path d='M5 12h14'/></svg>";

    var field = doc.createElement("input");
    field.className = "tsi-field";
    field.type = "text";
    field.inputMode = "numeric";
    field.setAttribute("aria-label", label);

    var plus = doc.createElement("button");
    plus.type = "button";
    plus.className = "tsi-btn tsi-plus";
    plus.setAttribute("aria-label", "Increase " + label.toLowerCase());
    plus.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
      " stroke-width='2.4' stroke-linecap='round' aria-hidden='true'><path d='M12 5v14M5 12h14'/></svg>";

    el.appendChild(minus);
    el.appendChild(field);
    el.appendChild(plus);

    function paint() {
      field.value = String(value);
      minus.disabled = value <= min;
      plus.disabled = value >= max;
      el.setAttribute("data-value", String(value));
    }

    function set(next, announce) {
      var v = clamp(next);
      var changed = v !== value;
      value = v;
      paint();
      if (changed && typeof options.onChange === "function") options.onChange(value);
      if (announce) field.setAttribute("aria-live", "polite");
    }

    minus.addEventListener("click", function () { set(value - step, false); });
    plus.addEventListener("click", function () { set(value + step, false); });

    field.addEventListener("input", function () {
      var digits = field.value.replace(/[^\d.-]/g, "");
      if (digits !== field.value) field.value = digits;
    });

    field.addEventListener("blur", function () { set(field.value, true); });

    field.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowUp") { ev.preventDefault(); set(value + step, true); }
      else if (ev.key === "ArrowDown") { ev.preventDefault(); set(value - step, true); }
      else if (ev.key === "Enter") { ev.preventDefault(); set(field.value, true); }
    });

    paint();

    return {
      el: el,
      field: field,
      value: function () { return value; },
      set: function (next) { set(next, true); },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-stepperinput");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-value");
      }
    };
  }

  if (global.StepperInputLoader) {
    global.StepperInputLoader.create = create;
    global.StepperInputLoader.wrap = create;
  } else {
    global.StepperInputLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["stepperinput"] = '''/* StepperInputLoader — two square buttons around a narrow field. */

.orbit-loader-stepperinput {
  display: inline-flex;
  align-items: stretch;
  height: 28px;
  border: 1px solid var(--tl-border, #33312c);
  border-radius: 8px;
  background: var(--tl-raised, #262420);
  overflow: hidden;
}

.tsi-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--tl-muted, #8f8d84);
  cursor: pointer;
  transition: color 120ms ease, background-color 120ms ease;
}

.tsi-btn:hover:not(:disabled) { color: var(--tl-text, #faf9f5); background: #2c2a25; }
.tsi-btn:disabled { opacity: 0.35; cursor: default; }
.tsi-btn:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: -2px; }

.tsi-field {
  width: 34px;
  padding: 0;
  border: 0;
  border-left: 1px solid var(--tl-border, #33312c);
  border-right: 1px solid var(--tl-border, #33312c);
  background: transparent;
  color: var(--tl-text, #faf9f5);
  font: 600 11.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.tsi-field:focus { outline: none; background: #1c1b19; }
.orbit-loader-stepperinput:focus-within { border-color: #45423a; }
'''

LOADERS["taginput"] = r'''/*!
 * TagInputLoader — a token field: type and press Enter (or comma) to add a
 * tag, Backspace on an empty field to remove the last one, and each tag has a
 * dismiss button. It is the input half of a chip list.
 * Sibling style module, container-based. Needs only taginput.css.
 *
 *   var t = TagInputLoader.create(el, { tags: ["design"], onChange: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   tags        (default [])
   *   placeholder (default "Add a tag…")
   *   label       (default "Tags")
   *   max         (default 24)
   *   onChange    (default null)  called with the tag array
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TagInputLoader.create: container not found");

    var doc = global.document;
    var tags = (options.tags || []).map(String);
    var max = Math.max(1, options.max != null ? options.max : 24);
    var label = options.label || "Tags";

    el.classList.add("orbit-loader-taginput");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", label);

    var field = doc.createElement("input");
    field.className = "tti-field";
    field.type = "text";
    field.setAttribute("aria-label", label);
    field.placeholder = options.placeholder || "Add a tag…";
    el.appendChild(field);

    function emit() { if (typeof options.onChange === "function") options.onChange(tags.slice()); }

    function render() {
      while (el.firstChild) el.removeChild(el.firstChild);
      tags.forEach(function (t, i) {
        var chip = doc.createElement("span");
        chip.className = "tti-chip";
        var text = doc.createElement("span");
        text.textContent = t;
        chip.appendChild(text);
        var x = doc.createElement("button");
        x.type = "button";
        x.className = "tti-remove";
        x.setAttribute("aria-label", "Remove " + t);
        x.innerHTML = "<svg viewBox='0 0 24 24' width='10' height='10' fill='none' stroke='currentColor'" +
          " stroke-width='2.6' stroke-linecap='round' aria-hidden='true'><path d='M6 6l12 12M18 6L6 18'/></svg>";
        x.addEventListener("click", function (ev) { ev.stopPropagation(); removeAt(i); });
        chip.appendChild(x);
        el.appendChild(chip);
      });
      el.appendChild(field);
      field.placeholder = tags.length ? "" : (options.placeholder || "Add a tag…");
      if (field.parentNode === el) el.classList.toggle("is-full", tags.length >= max);
    }

    function add(raw) {
      var t = String(raw || "").trim();
      if (!t || tags.length >= max) return false;
      if (tags.indexOf(t) >= 0) return false;
      tags.push(t);
      render();
      emit();
      return true;
    }

    function removeAt(i) {
      if (i < 0 || i >= tags.length) return;
      tags.splice(i, 1);
      render();
      emit();
      field.focus();
    }

    field.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === ",") {
        ev.preventDefault();
        if (add(field.value)) field.value = "";
      } else if (ev.key === "Backspace" && !field.value && tags.length) {
        ev.preventDefault();
        removeAt(tags.length - 1);
      }
    });

    field.addEventListener("blur", function () {
      if (add(field.value)) field.value = "";
    });

    render();

    return {
      el: el,
      field: field,
      add: add,
      remove: removeAt,
      tags: function () { return tags.slice(); },
      set: function (next) { tags = (next || []).map(String).slice(0, max); render(); },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-taginput", "is-full");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.TagInputLoader) {
    global.TagInputLoader.create = create;
    global.TagInputLoader.wrap = create;
  } else {
    global.TagInputLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["taginput"] = '''/* TagInputLoader — tags wrap, the field takes whatever is left. */

.orbit-loader-taginput {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  width: 100%;
  min-height: 30px;
  padding: 3px 6px;
  border: 1px solid var(--tl-border, #33312c);
  border-radius: 8px;
  background: var(--tl-raised, #262420);
}

.orbit-loader-taginput:focus-within { border-color: #45423a; }

.tti-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 5px;
  border-radius: 5px;
  background: rgba(217, 119, 87, 0.14);
  color: #e8a08b;
  font: 500 10px/1.6 var(--tl-font-head, "Poppins", Arial, sans-serif);
}

.tti-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
  padding: 0;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: inherit;
  opacity: 0.65;
  cursor: pointer;
}

.tti-remove:hover { opacity: 1; background: rgba(255, 255, 255, 0.1); }
.tti-remove:focus-visible { outline: 1px solid var(--tl-accent, #d97757); opacity: 1; }

.tti-field {
  flex: 1 1 60px;
  min-width: 60px;
  height: 22px;
  padding: 0 2px;
  border: 0;
  background: transparent;
  color: var(--tl-text, #faf9f5);
  font: 400 11px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
}

.tti-field:focus { outline: none; }
.tti-field::placeholder { color: #6f6d65; }

.orbit-loader-taginput.is-full .tti-field { opacity: 0.4; }
'''

LOADERS["voting"] = r'''/*!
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
        { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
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
'''
CSS["voting"] = '''/* VotingLoader — arrow, score, arrow, all on one baseline. */

.orbit-loader-voting {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 7px;
  border: 1px solid var(--tl-border, #33312c);
  border-radius: 999px;
  background: var(--tl-raised, #262420);
}

.tvt-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--tl-muted, #8f8d84);
  cursor: pointer;
  transition: color 120ms ease, background-color 120ms ease;
}

.tvt-btn:hover { color: var(--tl-text, #faf9f5); background: rgba(255, 255, 255, 0.07); }
.tvt-btn:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 1px; }

.tv-up[aria-pressed="true"] { color: #d97757; background: rgba(217, 119, 87, 0.16); }
.tv-down[aria-pressed="true"] { color: #6a9bcc; background: rgba(106, 155, 204, 0.16); }

.tv-score {
  min-width: 16px;
  text-align: center;
  font: 600 11px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  font-variant-numeric: tabular-nums;
  color: var(--tl-text, #faf9f5);
}
'''

LOADERS["subscribe"] = r'''/*!
 * SubscribeLoader — an inline subscribe field: submit, and the field is
 * replaced by a drawn tick and a line of confirmation. The swap is the
 * feedback; a form that clears itself silently reads as a failure.
 * Sibling style module, container-based. Needs only subscribe.css.
 *
 *   var s = SubscribeLoader.create(el, { onSubscribe: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   placeholder (default "you@example.com")
   *   buttonLabel (default "Subscribe")
   *   successText (default "You're on the list.")
   *   onSubscribe (default null)  called with the address
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SubscribeLoader.create: container not found");

    var doc = global.document;
    var successText = options.successText || "You're on the list.";

    el.classList.add("orbit-loader-subscribe");
    el.innerHTML = "";

    var form = doc.createElement("form");
    form.className = "tsub-form";
    form.setAttribute("novalidate", "");

    var field = doc.createElement("input");
    field.type = "email";
    field.className = "tsub-field";
    field.setAttribute("aria-label", "Email address");
    field.placeholder = options.placeholder || "you@example.com";
    field.required = true;

    var submit = doc.createElement("button");
    submit.type = "submit";
    submit.className = "tsub-submit";
    submit.textContent = options.buttonLabel || "Subscribe";

    var error = doc.createElement("p");
    error.className = "tsub-error";
    error.setAttribute("role", "alert");
    error.hidden = true;

    form.appendChild(field);
    form.appendChild(submit);
    el.appendChild(form);
    el.appendChild(error);

    var result = null;
    var anim = null;

    function validEmail(v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    }

    function showSuccess(address) {
      form.remove();
      error.remove();
      result = doc.createElement("div");
      result.className = "tsub-done";
      var mark = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
      mark.setAttribute("viewBox", "0 0 24 24");
      mark.setAttribute("width", "14");
      mark.setAttribute("height", "14");
      mark.setAttribute("aria-hidden", "true");
      mark.setAttribute("class", "tsub-tick");
      var p = doc.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", "M4 12.5l5 5L20 6.5");
      mark.appendChild(p);
      var words = doc.createElement("span");
      words.textContent = successText;
      result.appendChild(mark);
      result.appendChild(words);
      result.setAttribute("role", "status");
      el.appendChild(result);
      if (!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        var len = 0;
        try { len = p.getTotalLength(); } catch (err) { len = 22; }
        p.style.strokeDasharray = len + " " + len;
        p.style.strokeDashoffset = len;
        anim = p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
          { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
        var mine = anim;
        anim.onfinish = function () { if (anim === mine) anim = null; };
      }
      if (typeof options.onSubscribe === "function") options.onSubscribe(address);
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var v = field.value.trim();
      if (!validEmail(v)) {
        error.hidden = false;
        error.textContent = "Enter an email address like you@example.com.";
        field.setAttribute("aria-invalid", "true");
        field.focus();
        return;
      }
      field.removeAttribute("aria-invalid");
      showSuccess(v);
    });

    field.addEventListener("input", function () {
      if (!error.hidden) { error.hidden = true; field.removeAttribute("aria-invalid"); }
    });

    return {
      el: el,
      field: field,
      submit: function (address) {
        if (address) field.value = String(address);
        form.dispatchEvent(new global.Event("submit", { cancelable: true, bubbles: true }));
      },
      isDone: function () { return !!result; },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-subscribe");
        result = null;
      }
    };
  }

  if (global.SubscribeLoader) {
    global.SubscribeLoader.create = create;
    global.SubscribeLoader.wrap = create;
  } else {
    global.SubscribeLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["subscribe"] = '''/* SubscribeLoader — a field and a button on one line, then a tick. */

.orbit-loader-subscribe { display: block; width: 100%; }

.tsub-form { display: flex; gap: 6px; }

.tsub-field {
  flex: 1 1 auto;
  min-width: 0;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--tl-border, #33312c);
  border-radius: 7px;
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  font: 400 11.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
}

.tsub-field:focus { outline: none; border-color: var(--tl-accent, #d97757); }
.tsub-field::placeholder { color: #6f6d65; }
.tsub-field[aria-invalid="true"] { border-color: #e5484d; }

.tsub-submit {
  height: 30px;
  padding: 0 12px;
  border: 0;
  border-radius: 7px;
  background: var(--tl-accent, #d97757);
  color: #141413;
  font: 600 11px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
}

.tsub-submit:hover { filter: brightness(1.06); }
.tsub-submit:focus-visible { outline: 2px solid #faf9f5; outline-offset: 2px; }

.tsub-error {
  margin: 6px 0 0;
  font: 400 10.5px/1.4 var(--tl-font-head, "Poppins", Arial, sans-serif);
  color: #e5484d;
}

.tsub-done {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 30px;
  color: #a9b98c;
  font: 500 11.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
}

.tsub-tick { flex: none; }
.tsub-tick path { fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
'''

LOADERS["fab"] = r'''/*!
 * FabLoader — a floating action button that opens into its actions. The
 * actions fan out with a stagger and are hidden from the tab order while
 * closed, which is what makes an expanding FAB usable with a keyboard.
 * Sibling style module, container-based. Needs only fab.css.
 *
 *   var f = FabLoader.create(el, { actions: [{ label, icon }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   actions  (default [])    [{ label, icon: "<svg path d>" }]
   *   label    (default "Actions")
   *   durationMs(default 260)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("FabLoader.create: container not found");

    var doc = global.document;
    var actions = options.actions || [];
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 260);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-fab");
    el.innerHTML = "";

    var list = doc.createElement("div");
    list.className = "tfab-list";
    list.setAttribute("role", "menu");
    list.setAttribute("aria-label", options.label || "Actions");

    var items = actions.map(function (a, i) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "tfab-action";
      b.setAttribute("role", "menuitem");
      b.setAttribute("tabindex", "-1");
      b.style.setProperty("--tfab-i", String(i));
      if (a.icon) {
        b.innerHTML = "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor'" +
          " stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + a.icon + "'/></svg>" +
          "<span>" + String(a.label || "Action") + "</span>";
      } else {
        b.textContent = String(a.label || "Action");
      }
      b.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (typeof a.onClick === "function") a.onClick();
        close();
      });
      list.appendChild(b);
      return b;
    });

    var trigger = doc.createElement("button");
    trigger.type = "button";
    trigger.className = "tfab-trigger";
    trigger.setAttribute("aria-label", options.label || "Actions");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-haspopup", "menu");
    trigger.innerHTML = "<svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor'" +
      " stroke-width='2.2' stroke-linecap='round' aria-hidden='true'><path d='M12 6v12M6 12h12'/></svg>";

    var plus = trigger.querySelector("svg");
    el.appendChild(list);
    el.appendChild(trigger);

    var open = false;

    function openMenu() {
      if (open) return;
      open = true;
      el.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      items.forEach(function (b) { b.setAttribute("tabindex", "0"); });
      if (!reducedMotion) {
        plus.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(135deg)" }],
          { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
        items.forEach(function (b, i) {
          b.animate([{ opacity: 0, transform: "translateY(6px) scale(0.92)" }, { opacity: 1, transform: "none" }],
            { duration: durationMs, delay: i * 40, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" });
        });
      }
      if (items[0]) items[0].focus();
    }

    function close() {
      if (!open) return;
      open = false;
      el.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      items.forEach(function (b) { b.setAttribute("tabindex", "-1"); });
      if (!reducedMotion) {
        plus.animate([{ transform: "rotate(135deg)" }, { transform: "rotate(0deg)" }],
          { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      }
      trigger.focus();
    }

    function toggle() { if (open) close(); else openMenu(); }

    trigger.addEventListener("click", function (ev) { ev.stopPropagation(); toggle(); });

    el.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && open) { ev.preventDefault(); close(); }
    });

    return {
      el: el,
      trigger: trigger,
      items: items,
      open: openMenu,
      close: close,
      toggle: toggle,
      isOpen: function () { return open; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-fab", "is-open");
      }
    };
  }

  if (global.FabLoader) {
    global.FabLoader.create = create;
    global.FabLoader.wrap = create;
  } else {
    global.FabLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["fab"] = '''/* FabLoader — the trigger stays put; the actions fan upward out of it. */

.orbit-loader-fab {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.tfab-list {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  pointer-events: none;
}

.orbit-loader-fab.is-open .tfab-list { pointer-events: auto; }

.tfab-action {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  font: 500 10.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 160ms ease, transform 160ms ease, background-color 120ms ease;
  pointer-events: none;
}

.orbit-loader-fab.is-open .tfab-action {
  opacity: 1;
  transform: none;
  pointer-events: auto;
  transition-delay: calc(var(--tfab-i, 0) * 40ms);
}

.tfab-action:hover { background: #2c2a25; }
.tfab-action:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }

.tfab-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 50%;
  background: var(--tl-accent, #d97757);
  color: #141413;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
}

.tfab-trigger:hover { filter: brightness(1.06); }
.tfab-trigger:focus-visible { outline: 2px solid #faf9f5; outline-offset: 3px; }
'''

LOADERS["charcounter"] = r'''/*!
 * CharCounterLoader — a live "182 / 200" under a field, warm past 80% and red
 * when it is over. It counts characters, not words, because that is what a
 * limit usually is; the reader hears the number through aria-live, politely.
 * Sibling style module, container-based. Needs only charcounter.css.
 *
 *   var c = CharCounterLoader.create(el, { target: textarea, max: 200 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   target (default null)   the field to watch (selector or element)
   *   max    (default 280)    the limit
   *   warnAt (default 0.8)    fraction of max at which it turns warm
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CharCounterLoader.create: container not found");

    var doc = global.document;
    var target = options.target;
    if (typeof target === "string") target = doc.querySelector(target);
    if (!target) throw new Error("CharCounterLoader.create: target field not found");

    var max = Math.max(1, options.max != null ? options.max : 280);
    var warnAt = options.warnAt != null ? options.warnAt : 0.8;

    el.classList.add("orbit-loader-charcounter");
    el.setAttribute("aria-live", "polite");

    var used = doc.createElement("span");
    used.className = "tcc-used";
    var limit = doc.createElement("span");
    limit.className = "tcc-limit";

    el.appendChild(used);
    el.appendChild(limit);

    function update() {
      var n = target.value ? target.value.length : 0;
      used.textContent = String(n);
      limit.textContent = " / " + max;
      var ratio = n / max;
      el.classList.toggle("is-warm", ratio >= warnAt && ratio <= 1);
      el.classList.toggle("is-over", ratio > 1);
      target.setAttribute("aria-describedby", el.id || "");
      el.setAttribute("data-count", String(n));
    }

    target.addEventListener("input", update);
    update();

    return {
      el: el,
      count: function () { return target.value ? target.value.length : 0; },
      update: update,
      isRunning: function () { return false; },
      destroy: function () {
        target.removeEventListener("input", update);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-charcounter", "is-warm", "is-over");
        el.removeAttribute("aria-live");
        el.removeAttribute("data-count");
      }
    };
  }

  if (global.CharCounterLoader) {
    global.CharCounterLoader.create = create;
    global.CharCounterLoader.wrap = create;
  } else {
    global.CharCounterLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["charcounter"] = '''/* CharCounterLoader — a right-aligned count under a field. */

.orbit-loader-charcounter {
  display: block;
  text-align: right;
  font: 500 10px/1.4 var(--tl-font-head, "Poppins", Arial, sans-serif);
  font-variant-numeric: tabular-nums;
  color: var(--tl-muted, #8f8d84);
}

.orbit-loader-charcounter.is-warm { color: #d9a757; }
.orbit-loader-charcounter.is-over { color: #e5484d; }

.tcc-limit { opacity: 0.7; }
'''

for name, js in LOADERS.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(CSS[name])
    print("wrote", name)
