/*!
 * LightboxLoader — a full-screen viewer for one image with thumbnails
 * (OPTIMISATIONS study: primereact galleria; the entrance borrows the
 * zoom vocabulary's scale-and-settle, in place — not a shared-element fly).
 * Arrows and Escape work, and the backdrop is a real button.
 * Sibling style module, container-based. Needs only lightbox.css.
 *
 *   var l = LightboxLoader.create(el, { items: [{ src, alt }…] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items     (default [])  [{ src, alt }]
   *   index     (default 0)   item shown in the trigger strip
   *   onIndex   (default null) called with the index on change
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("LightboxLoader.create: container not found");

    var doc = global.document;
    var items = options.items || [];
    var index = Math.max(0, Math.min(items.length - 1, options.index || 0));

    el.classList.add("orbit-loader-lightbox");

    // Trigger: the current image as a thumbnail button.
    var thumb = doc.createElement("button");
    thumb.type = "button";
    thumb.className = "tllb-thumb";
    thumb.setAttribute("aria-label", "Open image viewer");
    thumb.setAttribute("aria-haspopup", "dialog");
    var thumbImg = doc.createElement("img");
    thumbImg.className = "tllb-img";
    thumbImg.alt = "";
    thumb.appendChild(thumbImg);
    el.appendChild(thumb);

    // Viewer: fixed overlay with backdrop, image, caption, arrows.
    var viewer = doc.createElement("div");
    viewer.className = "tllb-viewer";
    viewer.setAttribute("role", "dialog");
    viewer.setAttribute("aria-modal", "true");
    viewer.setAttribute("aria-label", "Image viewer");
    viewer.hidden = true;

    var stage = doc.createElement("img");
    stage.className = "tllb-stage";
    stage.alt = "";

    var caption = doc.createElement("div");
    caption.className = "tllb-caption";

    var prevBtn = doc.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "tllb-nav tllb-prev";
    prevBtn.setAttribute("aria-label", "Previous image");
    prevBtn.innerHTML = "<svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='m15 18-6-6 6-6'/></svg>";

    var nextBtn = doc.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "tllb-nav tllb-next";
    nextBtn.setAttribute("aria-label", "Next image");
    nextBtn.innerHTML = "<svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='m9 6 6 6-6 6'/></svg>";

    var closeBtn = doc.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "tllb-close";
    closeBtn.setAttribute("aria-label", "Close viewer");
    closeBtn.innerHTML = "<svg viewBox='0 0 24 24' width='16' height='16' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' aria-hidden='true'><path d='M18 6 6 18M6 6l12 12'/></svg>";

    viewer.appendChild(stage);
    viewer.appendChild(caption);
    viewer.appendChild(prevBtn);
    viewer.appendChild(nextBtn);
    viewer.appendChild(closeBtn);
    doc.body.appendChild(viewer);

    function paint() {
      var it = items[index];
      if (!it) return;
      stage.src = it.src || "";
      stage.alt = it.alt || "";
      caption.textContent = it.alt ? it.alt + " · " + (index + 1) + " of " + items.length
                                    : (index + 1) + " of " + items.length;
      thumbImg.src = it.src || "";
    }
    paint();

    var open = false;
    var trap = null;

    function show() {
      if (open || !items.length) return;
      open = true;
      viewer.hidden = false;
      if (global.TraceLoopInternals && global.TraceLoopInternals.trapFocus) {
        trap = global.TraceLoopInternals.trapFocus(viewer, { autoFocus: false });
      }
      closeBtn.focus();
      // A scale-in-place entrance — the fly-from-thumbnail-rect trick is
      // ZoomLoader's, not this style's (that would need the stage to
      // start at the thumb's coordinates, which the fixed centered stage
      // doesn't do).
      if (!global.matchMedia("(prefers-reduced-motion: reduce)").matches && stage.animate) {
        stage.animate(
          [
            { transform: "scale(0.4)", opacity: 0 },
            { transform: "scale(1)", opacity: 1 }
          ],
          { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
      }
    }
    function hide() {
      if (!open) return;
      open = false;
      if (trap) { trap.destroy(); trap = null; }
      viewer.hidden = true;
      thumb.focus();
    }
    function go(dir) {
      index = (index + dir + items.length) % items.length;
      paint();
      if (typeof options.onIndex === "function") options.onIndex(index);
    }

    // Named handlers: destroy() removes them explicitly, the hygiene
    // every peer in the group keeps.
    function onPrev() { go(-1); }
    function onNext() { go(1); }
    function onKey(e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (e.key === "Escape") { e.preventDefault(); hide(); }
    }
    thumb.addEventListener("click", show);
    closeBtn.addEventListener("click", hide);
    prevBtn.addEventListener("click", onPrev);
    nextBtn.addEventListener("click", onNext);
    viewer.addEventListener("keydown", onKey);

    return {
      el: el,
      open: show,
      close: hide,
      go: go,
      index: function () { return index; },
      isOpen: function () { return open; },
      isRunning: function () { return false; },
      destroy: function () {
        hide();
        if (trap) { trap.destroy(); trap = null; }
        thumb.removeEventListener("click", show);
        closeBtn.removeEventListener("click", hide);
        prevBtn.removeEventListener("click", onPrev);
        nextBtn.removeEventListener("click", onNext);
        viewer.removeEventListener("keydown", onKey);
        if (viewer.parentNode) viewer.parentNode.removeChild(viewer);
        el.classList.remove("orbit-loader-lightbox");
        if (thumb.parentNode) thumb.parentNode.removeChild(thumb);
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.LightboxLoader) {
    global.LightboxLoader.create = create;
    global.LightboxLoader.wrap = create;
  } else {
    global.LightboxLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
