/*!
 * CursorCardLoader — an inline link that raises a preview card which follows the
 * cursor. It is the pattern a "related work" list uses: the preview is anchored
 * to the pointer, not to the sentence, so it never covers the words you are
 * reading.
 * Sibling style module, container-based. Needs only cursorcard.css.
 *
 *   var c = CursorCardLoader.create(linkEl, { html: "<b>Preview</b>" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   html     (default "")    the card's content — trusted, unescaped
   *                            caller markup; never pass user input
   *   offset   (default 14)    px from the pointer
   *   clamp    (default 8)     px kept inside the viewport
   *   delay    (default 120)   ms before it shows
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CursorCardLoader.create: trigger not found");

    var doc = global.document;
    var offset = Math.max(0, options.offset != null ? options.offset : 14);
    var clamp = Math.max(0, options.clamp != null ? options.clamp : 8);
    var delay = Math.max(0, options.delay != null ? options.delay : 120);

    el.classList.add("orbit-loader-cursorcard");

    var card = doc.createElement("div");
    card.className = "tcc2-card";
    card.setAttribute("aria-hidden", "true");
    // Trusted caller markup, set as-is — same contract tooltip's rich
    // content documents; user-supplied text must be escaped first.
    card.innerHTML = options.html || "";
    doc.body.appendChild(card);

    var timer = null;
    var visible = false;

    /** Clamped to the viewport on both axes: a preview that runs off-screen is
        worse than no preview. */
    function place(ev) {
      var w = card.offsetWidth;
      var h = card.offsetHeight;
      var x = ev.clientX + offset;
      var y = ev.clientY + offset;
      if (x + w > global.innerWidth - clamp) x = ev.clientX - w - offset;
      if (y + h > global.innerHeight - clamp) y = ev.clientY - h - offset;
      card.style.transform = "translate(" + Math.max(clamp, x) + "px," + Math.max(clamp, y) + "px)";
    }

    function reveal(ev) {
      visible = true;
      card.classList.add("is-shown");
      place(ev);
    }

    function show(ev) {
      if (timer) global.clearTimeout(timer);
      if (!delay) { reveal(ev); return; }
      timer = global.setTimeout(function () { timer = null; reveal(ev); }, delay);
    }

    function hide() {
      if (timer) { global.clearTimeout(timer); timer = null; }
      visible = false;
      card.classList.remove("is-shown");
    }

    // Named: destroy() must remove all five — the anonymous versions
    // stayed attached to the caller's element after teardown.
    function onMove(ev) {
      if (visible) place(ev);
      else if (!timer && delay === 0) show(ev);
    }
    function onFocus() {
      var r = el.getBoundingClientRect();
      show({ clientX: r.left, clientY: r.bottom });
    }
    el.addEventListener("pointerenter", show);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", hide);
    el.addEventListener("focus", onFocus);
    el.addEventListener("blur", hide);
    // Alt-tab while hovered leaves the card stuck open — hide it.
    global.addEventListener("blur", onWindowBlur);
    function onWindowBlur() { if (visible) hide(); }

    return {
      el: el,
      card: card,
      show: function () {
        var r = el.getBoundingClientRect();
        show({ clientX: r.left, clientY: r.bottom });
      },
      hide: hide,
      isVisible: function () { return visible; },
      isRunning: function () { return false; },
      destroy: function () {
        hide();
        el.removeEventListener("pointerenter", show);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", hide);
        el.removeEventListener("focus", onFocus);
        el.removeEventListener("blur", hide);
        global.removeEventListener("blur", onWindowBlur);
        if (card.parentNode) card.parentNode.removeChild(card);
        el.classList.remove("orbit-loader-cursorcard");
      }
    };
  }

  if (global.CursorCardLoader) {
    global.CursorCardLoader.create = create;
    global.CursorCardLoader.wrap = create;
  } else {
    global.CursorCardLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
