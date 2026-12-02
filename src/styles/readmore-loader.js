/*!
 * ReadMoreLoader — the truncation disclosure: a text block clamped to
 * a few lines with a "Read more" control; expanding releases the clamp
 * and the control flips to "Read less". The long description, the
 * release note, the product blurb — content that must not push the
 * page apart until someone asks for it.
 *
 *   var rm = ReadMoreLoader.create(el, { lines: 3 });
 *   rm.toggle();
 *
 * Why height, not a fade: the text below the cut is not decoration
 * appearing — it is the page making room for content the reader asked
 * for. The clamp releases (a height ease to the measured full height,
 * then the clamp is removed entirely so reflows stay honest), and
 * collapsing re-clamps before easing back. A crossfade would leave the
 * layout lying about where the text ends.
 *
 * The cut edge carries a fade-out mask (not a hard line), so the last
 * visible line reads as "there is more", not "the text is broken".
 *
 * The control is a real button with aria-expanded and aria-controls —
 * the disclosure is state, not decoration, so it is announced. Reduced
 * motion: the clamp toggles instantly; the state change is the point.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   lines      (default 3)     visible lines while clamped
   *   moreLabel  (default "Read more")
   *   lessLabel  (default "Read less")
   *   durationMs (default 320)   one expand or collapse
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ReadMoreLoader.create: container not found");

    var doc = global.document;
    var lines = Math.max(1, options.lines != null ? options.lines : 3);
    var moreLabel = options.moreLabel != null ? String(options.moreLabel) : "Read more";
    var lessLabel = options.lessLabel != null ? String(options.lessLabel) : "Read less";
    var durationMs = Math.max(80, options.durationMs != null ? options.durationMs : 320);
    var reduced = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-readmore");

    /* The original content moves into an inner div: the clamp and the
       mask apply to the wrapper, the caller's markup and styles stay
       untouched inside it. */
    var inner = doc.createElement("div");
    inner.className = "trm-inner";
    while (el.firstChild) inner.appendChild(el.firstChild);
    el.appendChild(inner);

    var btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "trm-toggle";
    btn.setAttribute("aria-expanded", "false");
    btn.textContent = moreLabel;
    el.appendChild(btn);

    var regionId = "trm-region-" + Math.floor(Math.random() * 1e6);
    inner.id = regionId;
    btn.setAttribute("aria-controls", regionId);

    var lineHeight = parseFloat(global.getComputedStyle(inner).lineHeight) || 20;
    var clampedHeight = Math.round(lineHeight * lines);
    var open = false;
    var anim = null;

    function fullHeight() {
      inner.style.maxHeight = "none";
      var h = inner.scrollHeight;
      inner.style.maxHeight = "";
      return h;
    }

    function applyClamp() {
      inner.style.maxHeight = clampedHeight + "px";
      inner.classList.add("is-clamped");
    }

    function toggle() {
      open = !open;
      btn.textContent = open ? lessLabel : moreLabel;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (reduced || !inner.animate) {
        if (open) { inner.style.maxHeight = "none"; inner.classList.remove("is-clamped"); }
        else applyClamp();
        return;
      }
      if (anim) anim.cancel();
      var from = inner.getBoundingClientRect().height;
      var to = open ? fullHeight() : clampedHeight;
      inner.classList.toggle("is-clamped", !open);
      if (open) inner.style.maxHeight = to + "px";
      anim = inner.animate(
        [{ height: from + "px" }, { height: to + "px" }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      anim.onfinish = function () {
        anim = null;
        /* An open block loses the inline clamp entirely: later reflows
           (fonts, resize) must not re-truncate expanded text. */
        if (open) inner.style.maxHeight = "none";
        else inner.style.maxHeight = clampedHeight + "px";
      };
    }

    applyClamp();
    btn.addEventListener("click", toggle);

    return {
      el: el,
      toggle: toggle,
      open: function () { if (!open) toggle(); },
      close: function () { if (open) toggle(); },
      isOpen: function () { return open; },
      destroy: function () {
        btn.removeEventListener("click", toggle);
        if (anim) anim.cancel();
        inner.style.maxHeight = "";
        inner.classList.remove("is-clamped");
        while (inner.firstChild) el.insertBefore(inner.firstChild, inner);
        el.removeChild(inner);
        el.removeChild(btn);
        el.classList.remove("orbit-loader-readmore");
      },
      isRunning: function () { return !!anim; }
    };
  }

  global.ReadMoreLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
