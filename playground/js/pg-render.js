/*!
 * pg-render — config to live animation: path resolution, box build, render. Part of the old playground.js, split under the 400-line ceiling;
 * see pg-data.js for the module map.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var GLOBALS = PG.GLOBALS;
  var CONTAINER_STYLES = PG.CONTAINER_STYLES;

  // Cards whose path needs a real measurement (textBox) can't be drawn
  // while they're hidden — a hidden element measures 0x0, which
  // collapses the box to nothing. Those cards queue here and re-render
  // when something makes them visible. With lazy activation (below)
  // this queue is only a safety net for out-of-band render() calls on
  // hidden cards, e.g. a Tune edit racing a filter change.
  var pendingMeasure = [];

  // Turn a `d` recipe into { d, guideD, viewBox }. "textBox" is resolved
  // against the animation's own box element (it measures real layout).
  // Scene parts pass bare d strings (underline rules, icon outlines)
  // with no viewBox; without one the svg falls back to 0 0 100 100 and
  // the path renders as a sliver. Measure the path once and frame it.
  function viewBoxOf(d, host) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.style.cssText = "position:absolute;left:-9999px;top:0;width:10px;height:10px;overflow:visible";
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
    host.appendChild(svg);
    var b = p.getBBox();
    host.removeChild(svg);
    var pad = 4;
    return "" + (b.x - pad) + " " + (b.y - pad) + " " + (b.width + pad * 2) + " " + (b.height + pad * 2);
  }

  function resolveD(spec, boxEl) {
    if (spec == null) return {}; // the loader supplies its own path (e.g. progress ring preset)
    if (typeof spec === "string") return { d: spec };
    var args = (spec.args || []).slice();
    if (spec.shape === "textBox") {
      var box = OrbitLoaderShapes.textBoxForElement(boxEl, args[0], args[1]);
      return { d: box.d, viewBox: box.viewBox };
    }
    var result = OrbitLoaderShapes[spec.shape].apply(null, args);
    if (typeof result === "string") return { d: result };
    return { d: result.d, guideD: result.guideD, viewBox: result.viewBox };
  }

  function buildBox(box) {
    var el = document.createElement("div");
    el.className = "orbit-loader-wrap";
    var s = [];
    if (box.width) s.push("width:" + box.width + "px");
    if (box.height) s.push("height:" + box.height + "px");
    if (box.background) s.push("background:" + box.background);
    if (box.borderRadius) s.push("border-radius:" + box.borderRadius + "px");
    if (box.border) s.push("border:" + box.border);
    if (box.styleCss) s.push(box.styleCss);
    if (box.boxShadow) s.push("box-shadow:" + box.boxShadow);
    if (box.padding) s.push("padding:" + box.padding);
    if (box.fontSize) s.push("font-size:" + box.fontSize + "px");
    if (box.fontWeight) s.push("font-weight:" + box.fontWeight);
    if (box.color) s.push("color:" + box.color);
    if (box.position) s.push("position:" + box.position);
    // Flex layout keys: demo boxes center their own content (button
    // labels, icon rows) — without these the label hugs the top edge.
    if (box.display) s.push("display:" + box.display);
    if (box.alignItems) s.push("align-items:" + box.alignItems);
    if (box.justifyContent) s.push("justify-content:" + box.justifyContent);
    if (box.flexDirection) s.push("flex-direction:" + box.flexDirection);
    if (box.gap != null) s.push("gap:" + box.gap + "px");
    if (box.top != null) s.push("top:" + box.top + "px");
    if (box.left != null) s.push("left:" + box.left + "px");
    if (box.right != null) s.push("right:" + box.right + "px");
    if (box.bottom != null) s.push("bottom:" + box.bottom + "px");
    el.style.cssText = s.join(";");
    if (box.content) el.textContent = box.content;
    // box.html is repo-authored config markup (a stroke icon), never user
    // input — that's why innerHTML is acceptable in this one place.
    if (box.html) el.innerHTML = box.html;
    return el;
  }

  // Interaction-first gate: Components and Blocks cards render silent
  // (no demo loop) and get wired for real input by pg-interact. The
  // gate is re-checked on every render so Tune edits rewire cleanly.
  //
  // The gate is destination-scoped, not style-scoped: an Animations card
  // is something you watch, so a one-shot style there must play its
  // demo loop on arrival. Applying the gate by style alone silenced
  // every transition style in the Animations destination — the tab
  // underline, page bar, button, toast, route and path-wipe cards sat
  // frozen at their first frame (found by the Phase 24 audit).
  function gatedStyle(style) {
    if (!PG.interact) return false;
    return PG.interact.autoStartFor(style) === false;
  }

  function interactiveOpts(cfg) {
    if (!gatedStyle(cfg.style)) return false;
    if (PG.destOfCard && PG.destOfCard(cfg) === "animations") return false;
    return true;
  }

  // (Re)draw one animation into its stage. Called on activation and
  // after every edit — cheap, since each style's create() is trivial.
  function render(card) {
    var cfg = card.cfg;
    if (PG.interact) PG.interact.disarm(card);
    // A card in a hidden subtree would measure a 0x0 box — every
    // loader that sizes itself from the DOM at create time (button's
    // rounded-rect viewBox, textBox shapes, scene paths' getBBox)
    // draws degenerate or shifted geometry that nothing corrects
    // later, because no resize event fires when the subtree becomes
    // visible. Queue ANY hidden card, not just the measurement-path
    // ones; renderPending() re-renders them once the catalog shows.
    if (!card.stage.offsetWidth) {
      if (pendingMeasure.indexOf(card) < 0) pendingMeasure.push(card);
      return;
    }
    if (card.controller) card.controller.destroy();
    card.controller = null;
    clearSkeleton(card);
    card.stage.innerHTML = "";
    var boxEl = buildBox(cfg.box || {});
    card.stage.appendChild(boxEl);
    // Stage sizing: scene stages hug their mockup's height instead of
    // holding a fixed tall panel — a 60px navbar floating in 300px of
    // dark space reads as dead weight. Scenes that anchor overlays to
    // the stage itself (absolute boxes, backdrop-positioned parts)
    // still need the tall stage, so they opt back in via a class.
    if (cfg.parts) {
      var needsTall = (cfg.box && cfg.box.position === "absolute") ||
        cfg.parts.some(function (p) {
          return p.options && p.options.backdropPosition === "absolute";
        });
      card.stage.classList.toggle("pg-stage-abs", needsTall);
    }
    // Scene configs animate a whole component mockup: several loaders,
    // each bound to one element inside box.html via part.el.
    if (cfg.parts) {
      card.controller = buildScene(cfg, boxEl);
      card.resolved = null;
      card.live = true; // scenes deactivate too — without this they ran
      if (PG.interact) {
        PG.interact.arm(card, boxEl, card.controller.parts);
      }
      // The code cap depends on the rendered stage's height — scenes
      // return early below, so refresh here or their expand toggle
      // never learns the real overflow.
      if (card.refreshCodePanel) card.refreshCodePanel();
      return;           // forever offscreen (the lazy-activation leak)
    }
    var opts = {};
    for (var k in cfg.options) {
      if (Object.prototype.hasOwnProperty.call(cfg.options, k)) opts[k] = cfg.options[k];
    }
    if (interactiveOpts(cfg)) opts.autoStart = false;
    // Some components own a slot inside the box rather than the box itself
    // (a scroll bar beside a scrolling panel, a word slot inside a sentence,
    // a button inside its stage). `mount` names that element; without it the
    // loader gets the whole box, which is the common case.
    var mountEl = boxEl;
    if (cfg.mount) mountEl = boxEl.querySelector(cfg.mount) || boxEl;
    if (CONTAINER_STYLES[cfg.style]) {
      card.controller = window[GLOBALS[cfg.style]].create(mountEl, opts);
    } else {
      var resolved = resolveD(opts.d, boxEl);
      opts.d = resolved.d;
      if (resolved.guideD) opts.guideD = resolved.guideD;
      if (resolved.viewBox) opts.viewBox = resolved.viewBox;
      card.resolved = resolved;
      card.controller = GLOBALS[cfg.style] && window[GLOBALS[cfg.style]].wrap(mountEl, opts);
    }
    card.live = true;
    if (PG.interact) {
      PG.interact.arm(card, boxEl,
        [{ style: cfg.style, el: mountEl, c: card.controller, opts: opts }]);
    }
    // The code cap depends on the rendered stage's height budget —
    // re-measure the expand toggle whenever the card is (re)drawn.
    if (card.refreshCodePanel) card.refreshCodePanel();
  }

  /*
   * Lazy activation: a card's animation only exists while its stage is
   * near the viewport. Measured baseline before this: entering the
   * catalog started 300 concurrent animations with 174 of 176 stages
   * offscreen — 98% of the work was invisible. One observer drives
   * every card: approaching the viewport (by rootMargin) renders and
   * starts it; leaving that margin destroys the controller, empties
   * the stage, and pins the stage's last height as a min-height so the
   * page doesn't jump while you scroll. Re-entering re-renders from
   * cfg — the tuned options live there, so nothing is lost.
   */
  var LAZY_MARGIN = "600px 0px 600px 0px";

  /* The placeholder for a deactivated stage is the library's own
     skeleton (SkeletonLoader, autoStart:false — static blocks, zero
     animation offscreen, per the motion rules). An empty pinned-height
     stage read as a dead hole in the grid; a skeleton reads as "content
     is coming", which is literally what it is. It mounts on
     deactivation and is destroyed on reactivation — never shimmering
     (it would be invisible offscreen anyway and 300 stopped loops is
     the exact problem lazy activation exists to prevent). */
  /* The placeholder never shimmers far offscreen — it is invisible there
     and hundreds of looping bands is the exact problem lazy activation
     exists to prevent. But a static gray bar flashing past during a fast
     scroll reads as broken, not as loading. A second, wider ring starts
     the shimmer for skeletons near the viewport (where they can actually
     be seen) and stops it beyond — a few dozen bands at most, and the
     placeholder reads as "coming" exactly when it is visible. */
  var SKELETON_RING = "1400px 0px 1400px 0px";
  var skeletonIO = null;

  function ensureSkeletonRing() {
    if (skeletonIO || !("IntersectionObserver" in global)) return;
    skeletonIO = new global.IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var card = entries[i].target.__card;
        if (!card || !card.skeleton) continue;
        if (entries[i].isIntersecting) card.skeleton.start();
        else card.skeleton.stop();
      }
    }, { rootMargin: SKELETON_RING });
  }

  function mountSkeleton(card) {
    if (card.skeleton || !global.SkeletonLoader) return;
    var host = global.document.createElement("div");
    host.className = "pg-stage-skeleton";
    card.stage.appendChild(host);
    try {
      card.skeleton = global.SkeletonLoader.create(host, {
        rows: card.stage.offsetHeight > 200 ? 3 : 2,
        autoStart: false
      });
    } catch (e) { card.skeleton = null; return; }
    ensureSkeletonRing();
    if (skeletonIO) skeletonIO.observe(card.stage);
  }

  function clearSkeleton(card) {
    if (!card.skeleton) return;
    if (skeletonIO) skeletonIO.unobserve(card.stage);
    try { card.skeleton.destroy(); } catch (e) { /* already gone */ }
    card.skeleton = null;
  }

  function activate(card) {
    if (card.live) return;
    clearSkeleton(card);
    card.stage.style.minHeight = ""; // release the placeholder
    render(card);
  }

  function deactivate(card) {
    if (card.skeleton) return; // already holding a placeholder
    if (card.live) {
      var h = card.stage.offsetHeight; // placeholder keeps the layout stable
      if (PG.interact) PG.interact.disarm(card);
      if (card.controller) card.controller.destroy();
      card.controller = null;
      clearSkeleton(card);
      card.stage.innerHTML = "";
      if (h > 0) card.stage.style.minHeight = h + "px";
    }
    /* A card the observer passes over that was never rendered (it built
       while its destination was hidden, so render() queued it) still
       gets the placeholder — otherwise the far end of the catalog is a
       field of empty holes until you scroll to it. */
    mountSkeleton(card);
    card.live = false;
  }

  function wireLazyRender(cards) {
    if (!("IntersectionObserver" in global)) {
      // Ancient browsers get the old behavior: render everything once.
      for (var i = 0; i < cards.length; i++) render(cards[i]);
      return;
    }
    var io = new global.IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var card = entries[i].target.__card;
        if (!card) continue;
        if (entries[i].isIntersecting) activate(card);
        else deactivate(card);
      }
    }, { rootMargin: LAZY_MARGIN });
    for (var c = 0; c < cards.length; c++) {
      cards[c].stage.__card = cards[c];
      io.observe(cards[c].stage);
    }
  }

  // Build a scene: one controller per part, wrapped in a composite so
  // the rest of the playground (destroy on re-render, filters) treats
  // it exactly like a single-style card.
  function buildScene(cfg, boxEl) {
    var parts = cfg.parts || [];
    var controllers = [];
    var infos = [];
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      var target = part.el ? boxEl.querySelector(part.el) : boxEl;
      if (!target) continue;
      var src = part.options || {};
      var opts = {};
      for (var k in src) {
        if (Object.prototype.hasOwnProperty.call(src, k)) opts[k] = src[k];
      }
      // A part may ask for a static fill (data-table bars, meters):
      // skip the demo loop; the fraction is painted once after create.
      // In an interaction-first card a progress part with no fraction
      // gets a believable static one — a frozen 0% bar reads broken.
      if (opts.to != null) opts.autoStart = false;
      else if (gatedStyle(part.style)) {
        opts.autoStart = false;
        if (part.style === "progress") opts.to = 0.65;
      }
      var c;
      if (CONTAINER_STYLES[part.style]) {
        c = window[GLOBALS[part.style]].create(target, opts);
      } else {
        var resolved = resolveD(opts.d, target);
        opts.d = resolved.d;
        if (resolved.guideD) opts.guideD = resolved.guideD;
        if (resolved.viewBox) opts.viewBox = resolved.viewBox;
        else if (opts.d && opts.viewBox == null) opts.viewBox = viewBoxOf(opts.d, boxEl);
        c = window[GLOBALS[part.style]].wrap(target, opts);
      }
      controllers.push(c);
      infos.push({ style: part.style, el: target, c: c, opts: opts,
        static: opts.to != null });
      if (opts.to != null && c.setProgress) c.setProgress(opts.to);
    }
    // Swap-driven state marks: a part may ask for the swap to toggle
    // "is-on" across elements it names (a wizard's step dots, a
    // settings card's tabs) — the indicator follows the panel that is
    // actually live, event-driven, no timing sync to drift.
    for (var w = 0; w < parts.length; w++) {
      var mark = parts[w].options && parts[w].options.onSwapMark;
      // `onSwap !== undefined` (not truthy): the controller exposes the
      // property even when no callback was passed to create().
      if (!mark || controllers[w].onSwap === undefined) continue;
      var marks = [];
      try { marks = Array.prototype.slice.call(boxEl.querySelectorAll(mark)); } catch (e) { marks = []; }
      if (!marks.length) continue;
      controllers[w].onSwap = function (i) {
        for (var m = 0; m < marks.length; m++) {
          marks[m].classList.toggle("is-on", m === i);
        }
      };
    }
    return {
      destroy: function () {
        for (var i = controllers.length - 1; i >= 0; i--) {
          try { controllers[i].destroy(); } catch (e) { /* already gone */ }
        }
      },
      isRunning: function () {
        for (var i = 0; i < controllers.length; i++) {
          if (controllers[i].isRunning && controllers[i].isRunning()) return true;
        }
        return false;
      },
      // Part info for pg-interact: what was rendered, where, with which
      // controller — the raw material for interaction wiring.
      parts: infos
    };
  }

  PG.resolveD = resolveD;
  PG.buildScene = buildScene;
  PG.buildBox = buildBox;
  PG.render = render;
  PG.wireLazyRender = wireLazyRender;
  // Re-render every card that was queued while hidden. Safe to call any
  // time — cards still hidden simply re-queue.
  PG.renderPending = function () {
    var list = pendingMeasure;
    pendingMeasure = [];
    for (var i = 0; i < list.length; i++) render(list[i]);
    // Belt and suspenders: every loader re-measures on resize, so one
    // dispatch after the reveal corrects any controller that still
    // holds stale metrics from a pass this queue didn't catch.
    if (list.length && global.dispatchEvent) {
      try { global.dispatchEvent(new global.Event("resize")); } catch (e) {}
    }
  };
})(typeof window !== "undefined" ? window : this);
