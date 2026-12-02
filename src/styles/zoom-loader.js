/*!
 * ZoomLoader — the shared-element image preview: the thumbnail
 * zooms from its own rect to a centered large box while a backdrop
 * fades in, and reverses back INTO the thumbnail on close — the
 * image appears to grow out of the page and return to it, instead of
 * a dialog merely appearing. Sibling style module, container-based
 * (the container is the thumbnail). Needs only zoom.css; does NOT
 * require orbit-loader.js.
 *
 * Mechanism: on open(), the loader clones the thumbnail's look into
 * a fresh overlay (backdrop + stage + clone) built EVERY open — no
 * state survives a close, so an open arriving mid-close can never
 * pile up leftovers. The clone is pinned to the thumbnail's measured
 * rect and carried by ONE transform (translate + scale,
 * transform-origin top-left keeps the math exact) to the target:
 * centered in the stage, scaled to fit within maxWidth/maxHeight
 * while preserving the thumbnail's aspect. close() cancels the open
 * animation, pins the clone at its current rect and flies it home to
 * the thumbnail's CURRENT rect; cleanup is backed by a timeout as
 * well as the finish event, so a lost event can never strand the
 * overlay.
 *
 * One-shot, triggered:
 *   zm.open();     // zoom out of the thumbnail
 *   zm.close();    // zoom back into it
 *   zm.toggle();
 * Escape and a backdrop click also close. start() runs the demo loop.
 *
 * Usage:
 *   var zm = ZoomLoader.create(imgEl, { maxWidth: 0.85, maxHeight: 0.85 });
 *   imgEl.addEventListener('click', function () { zm.toggle(); });
 *
 * Accessibility: the overlay is a role="dialog" with an aria-label
 * (or the image's alt); Escape always works. The thumbnail itself is
 * never moved — the zoom is a clone, so layout never shifts.
 */
(function (global) {
  "use strict";

  /**
   * Attach a shared-element zoom to `el` (an element or selector —
   * the thumbnail; an <img> uses its own src, any other element is
   * cloned as-is).
   *
   * options:
   *   maxWidth   (default 0.85)   target width as a fraction of the stage
   *   maxHeight  (default 0.85)   target height as a fraction of the stage
   *   label      (default null)   the overlay's aria-label; defaults to
   *                               the image's alt or 'Image preview'
   *   color      (default null)   backdrop tint; omit for the default
   *   durationMs (default 380)    one zoom
   *   restMs     (default 1600)   the demo loop's pause per state
   *   backdropPosition (default 'fixed') 'fixed' for real pages;
   *                               'absolute' for preview stages
   *   autoStart  (default true)   run the demo loop immediately
   *
   * Reduced motion is checked once at creation: if set, open/close
   * snap (the clone appears at the target rect and removes at once).
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) throw new Error("ZoomLoader.create: thumbnail not found");
    var maxWidth = Math.min(1, Math.max(0.1,
      options.maxWidth != null ? options.maxWidth : 0.85));
    var maxHeight = Math.min(1, Math.max(0.1,
      options.maxHeight != null ? options.maxHeight : 0.85));
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 380);
    var restMs = options.restMs != null ? options.restMs : 1600;
    var backdropPosition = options.backdropPosition === "absolute" ? "absolute" : "fixed";
    var autoStart = options.autoStart !== false;
    var label = options.label != null ? options.label :
      (el.getAttribute && el.getAttribute("alt")) || "Image preview";

    // The overlay lives on the thumbnail's nearest POSITIONED ancestor
    // — the visual container the thumbnail sits in — so the preview
    // stage covers that container, not the thumbnail itself (a stage
    // the same size as the thumb would zoom inward, not outward). If
    // none is positioned, use the parent and give it the fixup.
    var host = el.offsetParent && el.offsetParent !== document.body ?
      el.offsetParent : (el.parentElement || el);
    var forcedHostPosition = global.getComputedStyle(host).position === "static";
    if (forcedHostPosition) host.style.position = "relative";
    el.classList.add("orbit-loader-zoom");

    // Checked once at creation, not live — same reasoning as the core.
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var isOpen = false;
    var overlay = null;   // { backdrop, stage, clone } while open
    var anims = [];
    var timer = null;
    var running = false;

    function track(anim) {
      if (!anim) return null;
      anims.push(anim);
      anim.addEventListener("finish", function () {
        var i = anims.indexOf(anim);
        if (i >= 0) anims.splice(i, 1);
      });
      return anim;
    }

    function cancelAnims() {
      while (anims.length) {
        var a = anims.pop();
        if (a && a.cancel) a.cancel();
      }
    }

    /** Remove the overlay synchronously. close() removes it
        ASYNCHRONOUSLY (the fly-home animation runs first) while
        isOpen is already false — so any open() arriving mid-close
        tears the leftover down first, and every open() builds a FRESH
        overlay, so no state can survive a close. */
    function clearOverlay() {
      cancelAnims();
      if (overlay && overlay.backdrop.parentNode) {
        overlay.backdrop.parentNode.removeChild(overlay.backdrop);
      }
      if (overlay && overlay.stage.parentNode) {
        overlay.stage.parentNode.removeChild(overlay.stage);
      }
      overlay = null;
    }

    /** The clone that flies: an <img> clones its src; any other
        thumbnail is cloned node-wise. */
    function buildClone() {
      var clone = document.createElement("div");
      clone.className = "orbit-loader-zoom-clone";
      if (el.tagName === "IMG") {
        var img = document.createElement("img");
        img.src = el.src;
        img.alt = "";
        clone.appendChild(img);
      } else {
        var deep = el.cloneNode(true);
        deep.removeAttribute && deep.removeAttribute("id");
        clone.appendChild(deep);
      }
      return clone;
    }

    /** The target rect, stage-relative: centered in the stage, scaled
        to fit within the stage's width/height fractions while
        preserving the thumbnail's aspect ratio. */
    function targetRect(from, stageRect) {
      var vw = Math.max(1, stageRect.width);
      var vh = Math.max(1, stageRect.height);
      var aspect = from.width / Math.max(1, from.height);
      var tw = vw * maxWidth;
      var th = tw / aspect;
      if (th > vh * maxHeight) {
        th = vh * maxHeight;
        tw = th * aspect;
      }
      return {
        left: (vw - tw) / 2,
        top: (vh - th) / 2,
        width: tw,
        height: th
      };
    }

    /** The single transform that carries a clone pinned at `from` to
        `to`: translate the top-left delta, scale by the size ratio
        (transform-origin top-left keeps the math exact). */
    function flyTransform(from, to) {
      var sx = to.width / Math.max(1, from.width);
      var sy = to.height / Math.max(1, from.height);
      var dx = to.left - from.left;
      var dy = to.top - from.top;
      return "translate(" + dx + "px, " + dy + "px) scale(" + sx + ", " + sy + ")";
    }

    /** Open: build a fresh overlay, fade the backdrop, fly the clone
        from the thumbnail's rect to the target. All clone coordinates
        are stage-relative, so the same math serves `fixed` overlays
        (stage = viewport) and `absolute` preview stages. */
    function open() {
      if (isOpen) return;
      isOpen = true;
      clearOverlay();   // an interrupted close leaves nothing behind
      var rect = el.getBoundingClientRect();
      var backdrop = document.createElement("div");
      backdrop.className = "orbit-loader-zoom-backdrop";
      backdrop.style.position = backdropPosition;
      if (options.color != null) backdrop.style.background = options.color;
      var stage = document.createElement("div");
      stage.className = "orbit-loader-zoom-stage";
      stage.style.position = backdropPosition;
      stage.setAttribute("role", "dialog");
      stage.setAttribute("aria-label", label);
      host.appendChild(backdrop);
      host.appendChild(stage);
      var stageRect = stage.getBoundingClientRect();
      var to = targetRect(rect, stageRect);
      var from = {
        left: rect.left - stageRect.left,
        top: rect.top - stageRect.top,
        width: rect.width,
        height: rect.height
      };
      var clone = buildClone();
      clone.style.position = "absolute";
      clone.style.transformOrigin = "0 0";
      clone.style.left = from.left + "px";
      clone.style.top = from.top + "px";
      clone.style.width = from.width + "px";
      clone.style.height = from.height + "px";
      stage.appendChild(clone);
      overlay = { backdrop: backdrop, stage: stage, clone: clone };
      backdrop.classList.add("tl-open");
      backdrop.addEventListener("click", onCloseRequest);
      global.addEventListener("keydown", onKey);
      if (reducedMotion) {
        clone.style.transform = flyTransform(from, to);
        return;
      }
      track(clone.animate(
        [{ transform: "none" }, { transform: flyTransform(from, to) }],
        { duration: durationMs, easing: "cubic-bezier(0.2, 0, 0.2, 1)",
          fill: "forwards" }));
    }

    /** Close: cancel the open animation, pin the clone at its CURRENT
        on-screen rect, fly it home to the thumbnail's CURRENT rect,
        then remove the overlay — cleanup backed by a timeout AND the
        finish event, so a lost event can never strand the overlay. */
    function close() {
      if (!isOpen) return;
      isOpen = false;
      global.removeEventListener("keydown", onKey);
      if (!overlay) { clearOverlay(); return; }
      var clone = overlay.clone;
      if (reducedMotion || !clone) { clearOverlay(); return; }
      cancelAnims();
      var current = clone.getBoundingClientRect();
      var stageRect = overlay.stage.getBoundingClientRect();
      var currentRel = {
        left: current.left - stageRect.left,
        top: current.top - stageRect.top,
        width: current.width,
        height: current.height
      };
      var home = el.getBoundingClientRect();
      var homeRel = {
        left: home.left - stageRect.left,
        top: home.top - stageRect.top,
        width: home.width,
        height: home.height
      };
      clone.style.left = currentRel.left + "px";
      clone.style.top = currentRel.top + "px";
      clone.style.width = currentRel.width + "px";
      clone.style.height = currentRel.height + "px";
      clone.style.transform = "none";
      var anim = clone.animate(
        [{ transform: "none" }, { transform: flyTransform(currentRel, homeRel) }],
        { duration: Math.max(1, durationMs * 0.8),
          easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
      var done = false;
      var finish = function () {
        if (done) return;
        done = true;
        clearOverlay();
      };
      anim.onfinish = finish;
      track(anim);
      // A lost finish event must not strand the overlay; 60ms covers a
      // dropped onfinish without visibly outliving the animation.
      global.setTimeout(finish, durationMs * 0.8 + 60);
    }

    function onCloseRequest() { close(); }
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
    }

    function toggle() { if (isOpen) close(); else open(); }

    // Demo loop: open, rest, close, rest.
    function demoStep() { if (isOpen) close(); else open(); }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      timer = global.setInterval(demoStep, durationMs + restMs);
    }

    function stop() {
      running = false;
      if (timer != null) { global.clearInterval(timer); timer = null; }
      // A preview loop that stops mid-open must not leave a modal
      // overlay stranded on the page — snap it down.
      isOpen = false;
      clearOverlay();
    }

    function destroy() {
      stop();
      global.removeEventListener("keydown", onKey);
      el.classList.remove("orbit-loader-zoom");
      if (forcedHostPosition) host.style.position = "";
    }

    function isRunning() { return running || isOpen || anims.length > 0; }

    if (autoStart) start();

    return {
      el: el,
      open: open,
      close: close,
      toggle: toggle,
      start: start,
      stop: stop,
      destroy: destroy,
      isRunning: isRunning
    };
  }

  if (global) global.ZoomLoader = {
    create: create,
    wrap: create
  };
})(typeof window !== "undefined" ? window : undefined);
