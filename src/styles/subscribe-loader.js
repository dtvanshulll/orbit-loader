/*!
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
