/*!
 * AlertLoader — an inline alert that draws its accent edge once when it
 * appears, then holds. Where BannerLoader is a one-shot announcement that
 * slides in, this is the static message that lives inside a form.
 * Sibling style module, container-based. Needs only alert.css.
 *
 *   var a = AlertLoader.create(el, { tone: "warning", text: "Your card expires soon." });
 */
(function (global) {
  "use strict";
  var SVG_NS = "http://www.w3.org/2000/svg";
  var TONES = { info: 1, success: 1, warning: 1, error: 1 };

  /**
   * options:
   *   tone      (default "info")    "info" | "success" | "warning" | "error"
   *   title     (default "")        bold first line
   *   text      (default "")        the message
   *   durationMs(default 420)       the edge draw
   *   autoStart (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("AlertLoader.create: container not found");

    var doc = global.document;
    var tone = TONES[options.tone] ? options.tone : "info";
    var title = options.title != null ? String(options.title) : "";
    var text = options.text != null ? String(options.text) : "";
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 420);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-alert", "talert-" + tone);
    el.setAttribute("role", tone === "error" || tone === "warning" ? "alert" : "status");

    var edge = doc.createElementNS(SVG_NS, "svg");
    edge.setAttribute("class", "talert-edge");
    edge.setAttribute("aria-hidden", "true");
    var path = doc.createElementNS(SVG_NS, "path");
    edge.appendChild(path);
    el.appendChild(edge);

    var body = doc.createElement("div");
    body.className = "talert-body";
    if (title) {
      var h = doc.createElement("div");
      h.className = "talert-title";
      h.textContent = title;
      body.appendChild(h);
    }
    if (text) {
      var p = doc.createElement("div");
      p.className = "talert-text";
      p.textContent = text;
      body.appendChild(p);
    }
    el.appendChild(body);

    var anim = null;

    /** The edge draws once, top to bottom: the only motion an alert needs. */
    function play() {
      var h = Math.max(1, el.offsetHeight);
      edge.setAttribute("viewBox", "0 0 3 " + h);
      edge.setAttribute("width", 3);
      edge.setAttribute("height", h);
      path.setAttribute("d", "M1.5,0 L1.5," + h);
      if (reducedMotion) return;
      path.style.strokeDasharray = h + " " + h;
      path.style.strokeDashoffset = h;
      anim = path.animate([{ strokeDashoffset: h }, { strokeDashoffset: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    if (options.autoStart !== false) play();

    return {
      el: el,
      play: play,
      setText: function (next) { if (body.lastChild && text) body.lastChild.textContent = String(next); },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-alert", "talert-info", "talert-success", "talert-warning", "talert-error");
        el.removeAttribute("role");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.AlertLoader) {
    global.AlertLoader.create = create;
    global.AlertLoader.wrap = create;
  } else {
    global.AlertLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
