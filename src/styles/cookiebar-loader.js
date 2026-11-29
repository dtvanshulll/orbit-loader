/*!
 * CookieBarLoader — the consent bar: it rises once, and the decision is
 * reported, never assumed. Accept and decline are the same size and weight,
 * because a bar that makes "no" harder than "yes" is not a choice.
 * Sibling style module, container-based. Needs only cookiebar.css.
 *
 *   var c = CookieBarLoader.create(el, { onChoose: function (choice) {} });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   text        (default "We use cookies to understand how this page is used.")
   *   acceptLabel (default "Accept") / declineLabel (default "Decline")
   *   onChoose    (default null)  called with "accept" | "decline"
   *   autoShow    (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CookieBarLoader.create: container not found");

    var doc = global.document;
    el.classList.add("orbit-loader-cookiebar");
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Cookie consent");
    el.innerHTML = "";

    var text = doc.createElement("p");
    text.className = "tcb-text";
    text.textContent = options.text || "We use cookies to understand how this page is used.";

    var row = doc.createElement("div");
    row.className = "tcb-actions";

    var decline = doc.createElement("button");
    decline.type = "button";
    decline.className = "tcb-btn";
    decline.textContent = options.declineLabel || "Decline";

    var accept = doc.createElement("button");
    accept.type = "button";
    accept.className = "tcb-btn is-primary";
    accept.textContent = options.acceptLabel || "Accept";

    row.appendChild(decline);
    row.appendChild(accept);
    el.appendChild(text);
    el.appendChild(row);

    function choose(choice) {
      if (typeof options.onChoose === "function") options.onChoose(choice);
      hide();
    }

    accept.addEventListener("click", function () { choose("accept"); });
    decline.addEventListener("click", function () { choose("decline"); });

    function show() { el.classList.add("is-up"); el.hidden = false; }
    function hide() { el.classList.remove("is-up"); }

    el.hidden = true;
    if (options.autoShow !== false) show();

    return {
      el: el,
      show: show,
      hide: hide,
      isVisible: function () { return el.classList.contains("is-up"); },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-cookiebar", "is-up");
        el.hidden = false;
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.CookieBarLoader) {
    global.CookieBarLoader.create = create;
    global.CookieBarLoader.wrap = create;
  } else {
    global.CookieBarLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
