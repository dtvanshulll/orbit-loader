/*!
 * BlurUpLoader — an image that arrives softly: a tinted placeholder holds the
 * box at the right size, and when the real source loads it fades through blur
 * to sharp. It reserves the space first, so the page never jumps.
 * Sibling style module, container-based. Needs only blurup.css.
 *
 *   var b = BlurUpLoader.create(el, { src: "cover.jpg", width: 280, height: 120 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   src       (default required)  the real image
   *   width     (default 280)
   *   height    (default 140)
   *   alt       (default "")
   *   durationMs(default 700)
   *   onLoad    (default null)      fired once the real image reveals
   *   onError   (default null)      fired once the image fails
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("BlurUpLoader.create: container not found");

    var doc = global.document;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 700);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-blurup");
    el.style.aspectRatio = (Number(options.width) || 280) + " / " + (Number(options.height) || 140);
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", options.alt || "Image");

    var img = doc.createElement("img");
    img.className = "tbu-img";
    img.alt = options.alt || "";
    img.decoding = "async";
    img.loading = "lazy";
    el.appendChild(img);

    var revealed = false;

    function reveal() {
      if (revealed) return;
      revealed = true;
      el.classList.add("is-loaded");
      if (reducedMotion) return;
      img.animate([{ filter: "blur(10px)", opacity: 0.6, transform: "scale(1.03)" },
                   { filter: "blur(0)", opacity: 1, transform: "none" }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    }

    // Terminal-event callbacks, like chat's onDone / speeddial's onSelect:
    // setSrc() callers had no way to know when reveal or failure actually
    // happened short of polling loaded().
    img.addEventListener("load", function () {
      reveal();
      if (typeof options.onLoad === "function") options.onLoad();
    });
    img.addEventListener("error", function () {
      el.classList.add("is-error");
      if (typeof options.onError === "function") options.onError();
    });
    if (options.src) img.src = options.src;

    /** Clearing the source drops back to the placeholder — useful when a list
        recycles its rows. */
    function setSrc(src, alt) {
      revealed = false;
      el.classList.remove("is-loaded", "is-error");
      if (alt != null) { img.alt = alt; el.setAttribute("aria-label", alt); }
      if (src) img.src = src;
    }

    return {
      el: el,
      img: img,
      setSrc: setSrc,
      loaded: function () { return revealed; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-blurup", "is-loaded", "is-error");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.style.removeProperty("aspect-ratio");
      }
    };
  }

  if (global.BlurUpLoader) {
    global.BlurUpLoader.create = create;
    global.BlurUpLoader.wrap = create;
  } else {
    global.BlurUpLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
