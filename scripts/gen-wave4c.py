# gen-wave4c.py — scroll shadow, sticky header, empty state (the last three).
import io

LOADERS = {}
CSS = {}

LOADERS["scrollshadow"] = r'''/*!
 * ScrollShadowLoader — the two soft edges that tell you a scroll container
 * continues both ways. They exist only while there is more in that direction,
 * which is the whole point: a permanent fade is a lie.
 * Sibling style module, container-based. Needs only scrollshadow.css.
 *
 *   var s = ScrollShadowLoader.create(el, { target: el });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   target (default the element)  the scroller
   *   size   (default 14)           px of fade
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ScrollShadowLoader.create: container not found");

    var doc = global.document;
    var target = options.target || el;
    if (typeof target === "string") target = doc.querySelector(target);
    var size = Math.max(2, options.size != null ? options.size : 14);

    el.classList.add("orbit-loader-scrollshadow");
    el.style.setProperty("--tss-size", size + "px");

    var top = doc.createElement("span");
    top.className = "tss-top";
    top.setAttribute("aria-hidden", "true");
    var bottom = doc.createElement("span");
    bottom.className = "tss-bottom";
    bottom.setAttribute("aria-hidden", "true");
    el.appendChild(top);
    el.appendChild(bottom);

    var ticking = false;

    function apply() {
      ticking = false;
      var scrollable = target.scrollHeight > target.clientHeight + 1;
      var atTop = target.scrollTop <= 1;
      var atEnd = target.scrollTop + target.clientHeight >= target.scrollHeight - 1;
      el.classList.toggle("has-top", scrollable && !atTop);
      el.classList.toggle("has-bottom", scrollable && !atEnd);
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      global.requestAnimationFrame(apply);
    }

    target.addEventListener("scroll", onScroll, { passive: true });
    apply();

    return {
      el: el,
      refresh: apply,
      isRunning: function () { return ticking; },
      destroy: function () {
        target.removeEventListener("scroll", onScroll);
        if (top.parentNode) top.parentNode.removeChild(top);
        if (bottom.parentNode) bottom.parentNode.removeChild(bottom);
        el.classList.remove("orbit-loader-scrollshadow", "has-top", "has-bottom");
        el.style.removeProperty("--tss-size");
      }
    };
  }

  if (global.ScrollShadowLoader) {
    global.ScrollShadowLoader.create = create;
    global.ScrollShadowLoader.wrap = create;
  } else {
    global.ScrollShadowLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["scrollshadow"] = '''/* ScrollShadowLoader — two edges that appear only while there is more. */

.orbit-loader-scrollshadow {
  position: relative;
  display: block;
}

.tss-top, .tss-bottom {
  position: absolute;
  left: 0;
  right: 0;
  height: var(--tss-size, 14px);
  pointer-events: none;
  opacity: 0;
  transition: opacity 180ms ease;
  z-index: 2;
}

.tss-top { top: 0; background: linear-gradient(to bottom, rgba(10, 10, 9, 0.55), transparent); }
.tss-bottom { bottom: 0; background: linear-gradient(to top, rgba(10, 10, 9, 0.55), transparent); }

.orbit-loader-scrollshadow.has-top .tss-top { opacity: 1; }
.orbit-loader-scrollshadow.has-bottom .tss-bottom { opacity: 1; }
'''

LOADERS["stickyheader"] = r'''/*!
 * StickyHeaderLoader — a header that compacts once you scroll: shorter, with a
 * shadow and a smaller title. One passive listener, one rAF per burst, and the
 * threshold is crossed only once per direction so it never flutters.
 * Sibling style module, container-based. Needs only stickyheader.css.
 *
 *   var h = StickyHeaderLoader.create(el, { after: 40 });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   after   (default 40)      px before it compacts
   *   target  (default window)  the scroller
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("StickyHeaderLoader.create: container not found");

    var doc = global.document;
    var target = options.target || global;
    if (typeof target === "string") target = doc.querySelector(target);
    var after = Math.max(1, options.after != null ? options.after : 40);

    el.classList.add("orbit-loader-stickyheader");

    var compact = false;
    var ticking = false;

    function offset() {
      return target === global
        ? (global.pageYOffset || doc.documentElement.scrollTop || 0)
        : target.scrollTop;
    }

    function apply() {
      ticking = false;
      var next = offset() > after;
      if (next === compact) return;
      compact = next;
      el.classList.toggle("is-compact", compact);
      el.setAttribute("data-compact", compact ? "true" : "false");
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      global.requestAnimationFrame(apply);
    }

    target.addEventListener("scroll", onScroll, { passive: true });
    apply();

    return {
      el: el,
      refresh: apply,
      compact: function () { return compact; },
      isRunning: function () { return ticking; },
      destroy: function () {
        target.removeEventListener("scroll", onScroll);
        el.classList.remove("orbit-loader-stickyheader", "is-compact");
        el.removeAttribute("data-compact");
      }
    };
  }

  if (global.StickyHeaderLoader) {
    global.StickyHeaderLoader.create = create;
    global.StickyHeaderLoader.wrap = create;
  } else {
    global.StickyHeaderLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["stickyheader"] = '''/* StickyHeaderLoader — same header, two heights. */

.orbit-loader-stickyheader {
  position: sticky;
  top: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 12px;
  background: #201f1c;
  border-bottom: 1px solid transparent;
  transition: padding 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
}

.orbit-loader-stickyheader.is-compact {
  padding: 6px 12px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
  border-color: var(--tl-border, #33312c);
}

.orbit-loader-stickyheader.is-compact .tsh-title { font-size: 11px; }

.tsh-title {
  font: 600 13px/1.3 var(--tl-font-head, "Poppins", Arial, sans-serif);
  transition: font-size 180ms ease;
}

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-stickyheader, .tsh-title { transition: none; }
}
'''

LOADERS["emptystate"] = r'''/*!
 * EmptyStateLoader — the screen with nothing on it yet: a small stroke drawing
 * of the thing that will be here, a line saying what goes here, and one action.
 * The icon is a real SVG path so it can be drawn rather than pasted.
 * Sibling style module, container-based. Needs only emptystate.css.
 *
 *   var e = EmptyStateLoader.create(el, { title: "No boards yet" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   icon      (default a folder path "" )  an SVG path d
   *   title     (default "Nothing here yet")
   *   text      (default "")
   *   action    (default "Create one")
   *   onAction  (default null)
   *   durationMs(default 700)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("EmptyStateLoader.create: container not found");

    var doc = global.document;
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 700);
    var d = options.icon || "M3 7a1 1 0 011-1h5l2 2h9a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1z";

    el.classList.add("orbit-loader-emptystate");
    el.innerHTML = "";

    var svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "30");
    svg.setAttribute("height", "30");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "tes-icon");
    var path = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    svg.appendChild(path);

    var title = doc.createElement("p");
    title.className = "tes-title";
    title.textContent = options.title || "Nothing here yet";

    var text = doc.createElement("p");
    text.className = "tes-text";
    text.textContent = options.text || "";
    text.hidden = !options.text;

    var action = doc.createElement("button");
    action.type = "button";
    action.className = "tes-action";
    action.textContent = options.action || "Create one";
    action.addEventListener("click", function () {
      if (typeof options.onAction === "function") options.onAction();
    });

    el.appendChild(svg);
    el.appendChild(title);
    el.appendChild(text);
    el.appendChild(action);

    var anim = null;

    function play() {
      if (reducedMotion) return;
      var len = 0;
      try { len = path.getTotalLength(); } catch (err) { len = 40; }
      path.style.strokeDasharray = len + " " + len;
      path.style.strokeDashoffset = len;
      anim = path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    play();

    return {
      el: el,
      play: play,
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-emptystate");
      }
    };
  }

  if (global.EmptyStateLoader) {
    global.EmptyStateLoader.create = create;
    global.EmptyStateLoader.wrap = create;
  } else {
    global.EmptyStateLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["emptystate"] = '''/* EmptyStateLoader — centred icon, line, one action. */

.orbit-loader-emptystate {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 18px 14px;
  text-align: center;
}

.tes-icon { color: #6f6d65; margin-bottom: 2px; overflow: visible; }
.tes-icon path { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }

.tes-title {
  margin: 0;
  font: 600 11.5px/1.4 var(--tl-font-head, "Poppins", Arial, sans-serif);
  color: var(--tl-text, #faf9f5);
}

.tes-text {
  margin: 0;
  max-width: 200px;
  font: 400 10.5px/1.5 var(--tl-font-body, "Lora", Georgia, serif);
  color: var(--tl-muted, #8f8d84);
}

.tes-text[hidden] { display: none; }

.tes-action {
  margin-top: 7px;
  padding: 5px 11px;
  border-radius: 6px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  font: 500 10px/1.3 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
}

.tes-action:hover { background: #2c2a25; }
.tes-action:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }
'''

for name, js in LOADERS.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(CSS[name])
    print("wrote", name)
