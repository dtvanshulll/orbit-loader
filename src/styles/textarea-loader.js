/*!
 * TextareaLoader — the form family's last missing primitive (audit roadmap):
 * a textarea that grows with its content between a row floor and ceiling,
 * with an optional live counter and an invalid state that shakes once and
 * says why. The counter reuses the character-counter vocabulary rather than
 * inventing a second one; the shake is the shake-loader's transform, not a
 * new motion. Sibling style module, container-based. Needs only textarea.css.
 *
 *   var t = TextareaLoader.create(el, { label: "Notes", maxLength: 240 });
 *   t.invalid("Say a little more");
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   label      (default null)     visible label above the field
   *   value      (default '')       initial text
   *   placeholder(default '')
   *   minRows    (default 3)        height floor, in rows
   *   maxRows    (default 8)        height ceiling; beyond it the field scrolls
   *   maxLength  (default 0)        0 = no counter; otherwise a live count
   *   onInput    (default null)     called with the value as it changes
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TextareaLoader.create: container not found");

    var doc = global.document;
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var minRows = Math.max(1, options.minRows || 3);
    var maxRows = Math.max(minRows, options.maxRows || 8);
    var maxLength = options.maxLength > 0 ? Math.floor(options.maxLength) : 0;

    el.classList.add("orbit-loader-textarea");
    if (reduced) el.classList.add("tlta-no-anim");
    /* idempotent create: a re-render without destroy must not stack a
       second field beside the first */
    if (el.dataset.tltaBuilt) { el.innerHTML = ""; }
    el.dataset.tltaBuilt = "1";

    var label = null;
    var fieldId = "tlta-field-" + Math.floor(Math.random() * 1e6);
    if (options.label) {
      label = doc.createElement("label");
      label.className = "tlta-label";
      label.setAttribute("for", fieldId);
      label.textContent = options.label;
      el.appendChild(label);
    }

    var field = doc.createElement("textarea");
    field.className = "tlta-field";
    field.id = fieldId;
    field.rows = minRows;
    field.placeholder = options.placeholder || "";
    field.value = options.value != null ? String(options.value) : "";
    if (maxLength) field.maxLength = maxLength;
    el.appendChild(field);

    var foot = doc.createElement("div");
    foot.className = "tlta-foot";
    var msg = doc.createElement("span");
    msg.className = "tlta-msg";
    msg.setAttribute("role", "status");
    foot.appendChild(msg);
    var count = null;
    if (maxLength) {
      count = doc.createElement("span");
      count.className = "tlta-count";
      foot.appendChild(count);
    }
    el.appendChild(foot);
    field.setAttribute("aria-describedby", msg.id = "tlta-msg-" + fieldId.slice(-6));

    /* Autosize: measure one line, set the height in px between the row
       bounds. Runs on input and once at create so initial value sizes it. */
    function resize() {
      var cs = global.getComputedStyle(field);
      var line = parseFloat(cs.lineHeight) || 20;
      var padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      var border = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      field.style.height = "auto";
      var content = field.scrollHeight - padY - border;
      var rows = Math.min(maxRows, Math.max(minRows, Math.round(content / line)));
      field.style.height = (rows * line + padY + border) + "px";
      field.style.overflowY = content > rows * line ? "auto" : "hidden";
      if (count) {
        count.textContent = field.value.length + " / " + maxLength;
        count.classList.toggle("is-full", field.value.length >= maxLength);
      }
    }

    function onInput() {
      resize();
      if (typeof options.onInput === "function") options.onInput(field.value);
    }

    field.addEventListener("input", onInput);

    /* Invalid: the message is durable text (never motion alone); the shake is
       a one-shot 320ms wobble, skipped entirely under reduced motion. */
    function invalid(message) {
      msg.textContent = message || "Check this field";
      field.setAttribute("aria-invalid", "true");
      el.classList.add("is-invalid");
      if (!reduced && field.animate) {
        field.animate(
          [
            { transform: "translateX(0)" },
            { transform: "translateX(-5px)" },
            { transform: "translateX(5px)" },
            { transform: "translateX(-3px)" },
            { transform: "translateX(3px)" },
            { transform: "translateX(0)" }
          ],
          { duration: 320, easing: "ease-out" }
        );
      }
    }

    function clearInvalid() {
      msg.textContent = "";
      field.removeAttribute("aria-invalid");
      el.classList.remove("is-invalid");
    }

    resize();

    return {
      el: el,
      field: field,
      get: function () { return field.value; },
      set: function (v) {
        field.value = String(v == null ? "" : v);
        resize();
      },
      invalid: invalid,
      clearInvalid: clearInvalid,
      focus: function () { field.focus(); },
      isRunning: function () { return false; },
      destroy: function () {
        el.classList.remove("orbit-loader-textarea", "tlta-no-anim", "is-invalid");
        delete el.dataset.tltaBuilt;
        el.innerHTML = "";
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.TextareaLoader) {
    global.TextareaLoader.create = create;
    global.TextareaLoader.wrap = create;
  } else {
    global.TextareaLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
