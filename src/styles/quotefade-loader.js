/*!
 * QuoteFadeLoader — a testimonial that rotates: one quote leaves as the next
 * arrives, with the author under it. The slot's height is reserved from the
 * tallest quote, so a longer testimonial never shoves the page.
 * Sibling style module, container-based. Needs only quotefade.css.
 *
 *   var q = QuoteFadeLoader.create(el, { quotes: [{ text, author }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   quotes     (default [])        [{ text, author }] or strings
   *   intervalMs (default 4200)
   *   durationMs (default 520)
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("QuoteFadeLoader.create: container not found");

    var raw = options.quotes && options.quotes.length ? options.quotes : ["A quote belongs here."];
    var quotes = raw.map(function (q) {
      return typeof q === "string" ? { text: q, author: "" } : { text: String(q.text || ""), author: String(q.author || "") };
    });
    var intervalMs = Math.max(600, options.intervalMs != null ? options.intervalMs : 4200);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 520);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var doc = global.document;
    el.classList.add("orbit-loader-quotefade");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", "Testimonial");
    // The quote changes without any user action, so screen readers need
    // aria-live to announce the swap — a static group label alone only
    // names the region, it never speaks the new quote.
    el.setAttribute("aria-live", "polite");

    var stage = doc.createElement("div");
    stage.className = "tqf-stage";
    el.appendChild(stage);

    var heightProbe = doc.createElement("div");
    heightProbe.className = "tqf-probe";
    heightProbe.setAttribute("aria-hidden", "true");
    el.appendChild(heightProbe);

    var index = 0;
    var current = null;
    var anims = [];
    var timer = null;

    function build(q) {
      var box = doc.createElement("div");
      box.className = "tqf-quote";
      var text = doc.createElement("p");
      text.className = "tqf-text";
      text.textContent = q.text;
      box.appendChild(text);
      if (q.author) {
        var who = doc.createElement("p");
        who.className = "tqf-author";
        who.textContent = q.author;
        box.appendChild(who);
      }
      return box;
    }

    /** Reserve the tallest quote's height once, so the block never jumps. */
    function reserve() {
      var tallest = 0;
      for (var i = 0; i < quotes.length; i++) {
        heightProbe.textContent = "";
        var probe = build(quotes[i]);
        probe.style.position = "static";
        probe.style.visibility = "hidden";
        heightProbe.appendChild(probe);
        tallest = Math.max(tallest, probe.offsetHeight);
      }
      heightProbe.style.height = tallest + "px";
      stage.style.minHeight = tallest + "px";
    }

    function show(next) {
      var going = current;
      index = (next + quotes.length) % quotes.length;
      var arriving = build(quotes[index]);
      arriving.classList.add("is-arriving");
      stage.appendChild(arriving);
      current = arriving;

      if (reducedMotion || !going) {
        if (going && going.parentNode) going.parentNode.removeChild(going);
        arriving.classList.remove("is-arriving");
        return;
      }
      var out = going.animate([{ opacity: 1 }, { opacity: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
      var into = arriving.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      anims.push(out, into);
      out.onfinish = function () {
        if (going.parentNode) going.parentNode.removeChild(going);
        var i = anims.indexOf(out); if (i >= 0) anims.splice(i, 1);
      };
      into.onfinish = function () {
        arriving.classList.remove("is-arriving");
        var i = anims.indexOf(into); if (i >= 0) anims.splice(i, 1);
      };
    }

    function start() {
      if (timer != null || reducedMotion || quotes.length < 2) return;
      timer = global.setInterval(function () { show(index + 1); }, intervalMs);
    }

    function stop() {
      if (timer != null) { global.clearInterval(timer); timer = null; }
    }

    current = build(quotes[0]);
    stage.appendChild(current);
    reserve();
    if (options.autoStart !== false) start();

    return {
      el: el,
      next: function () { show(index + 1); },
      start: start,
      stop: stop,
      index: function () { return index; },
      isRunning: function () { return anims.length > 0; },
      destroy: function () {
        stop();
        for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
        anims = [];
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-quotefade");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-live");
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.QuoteFadeLoader) {
    global.QuoteFadeLoader.create = create;
    global.QuoteFadeLoader.wrap = create;
  } else {
    global.QuoteFadeLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
