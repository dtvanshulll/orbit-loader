/*!
 * ThreadLoader — a chat transcript that behaves: it sticks to the newest
 * message while you are at the bottom, stops sticking the moment you scroll
 * up to read, and offers a jump back. Appending a message is the only event
 * it needs.
 * Sibling style module, container-based. Needs only thread.css.
 *
 *   var t = ThreadLoader.create(el, { target: ".tth-scroll" });
 *   t.append("<p>New message</p>");
 *
 * Why "sticky" is a state and not just scrollTop = scrollHeight: a transcript
 * that yanks itself to the bottom while you are reading history is the worst
 * common bug in chat UIs. The loader remembers whether you were at the bottom
 * before the append and only then follows.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   target     (default the element)  the scroll container (selector or el)
   *   threshold  (default 48)           px from the bottom that still counts as "at the bottom"
   *   smooth     (default true)         ease the follow
   *   jumpLabel  (default "New messages")
   *   autoStart  (default true)         start following
   *   startAtBottom (default true)      open on the newest message, not the oldest
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ThreadLoader.create: container not found");

    var doc = global.document;
    var threshold = Math.max(0, options.threshold != null ? options.threshold : 48);
    var smooth = options.smooth !== false;
    var jumpLabel = options.jumpLabel != null ? options.jumpLabel : "New messages";

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var target = options.target;
    if (!target) {
      // No target named: the element itself is the scroller.
      target = el;
      if (global.getComputedStyle(el).overflowY === "visible") {
        el.classList.add("tth-scroll");
        el.style.overflowY = "auto";
      }
    } else if (typeof target === "string") {
      target = el.querySelector(target) || doc.querySelector(target);
    }
    if (!target) throw new Error("ThreadLoader.create: scroll target not found");

    el.classList.add("orbit-loader-thread");

    var jump = doc.createElement("button");
    jump.type = "button";
    jump.className = "tth-jump";
    jump.setAttribute("aria-label", jumpLabel);
    jump.textContent = jumpLabel;
    jump.hidden = true;
    el.appendChild(jump);

    var sticky = true;
    var following = options.autoStart !== false;
    var startAtBottom = options.startAtBottom !== false;

    function distance() {
      return target.scrollHeight - target.scrollTop - target.clientHeight;
    }

    function atBottom() {
      return distance() <= threshold;
    }

    function toBottom(animate) {
      var top = target.scrollHeight;
      if (animate && smooth && !reducedMotion && target.scrollTo) {
        try { target.scrollTo({ top: top, behavior: "smooth" }); } catch (err) { target.scrollTop = top; }
      } else {
        target.scrollTop = top;
      }
    }

    function onScroll() {
      sticky = atBottom();
      if (sticky) jump.hidden = true;
      else if (target.scrollHeight > target.clientHeight + threshold) {
        // Reading history: the jump button is the only way back down.
        jump.hidden = false;
      }
    }

    /**
     * Follow only when the reader was already at the bottom. The second pass
     * is needed because the appended node's height is not in scrollHeight
     * until layout has run — measuring once leaves the transcript a few pixels
     * short of the bottom, which then reads as "not sticky".
     */
    function follow() {
      if (!(following && sticky)) return;
      toBottom(false);
      global.setTimeout(function () { if (following && sticky) toBottom(false); }, 0);
    }

    function append(html) {
      var node;
      if (html == null) {
        // A bare append() still appends: a default message beats a TypeError
        html = "<div>Newest message, appended just now.</div>";
      }
      if (typeof html === "string") {
        node = doc.createElement("div");
        node.className = "tth-item";
        // append() is a PUBLIC method a consumer calls with their own
        // content — this is set as markup, unescaped. Pass pre-sanitized
        // HTML or a DOM node; never route user-typed chat text through
        // the string path (chat text is data, not markup).
        node.innerHTML = html;
      } else {
        node = html;
        node.classList.add("tth-item");
      }
      var wrap = doc.createElement("div");
      wrap.className = "tth-item";
      wrap.appendChild(node);
      target.appendChild(wrap);
      follow();
      onScroll();
      return wrap;
    }

    function stick() {
      following = true;
      sticky = true;
      jump.hidden = true;
      toBottom(false);
    }

    function stop() {
      following = false;
    }

    target.addEventListener("scroll", onScroll, { passive: true });
    jump.addEventListener("click", stick);

    // A transcript opens on the newest message, not on the oldest — that is
    // where a reader's attention belongs, and it makes "sticky" true from the
    // first frame instead of only after the user scrolls down.
    if (startAtBottom) target.scrollTop = target.scrollHeight;
    onScroll();

    return {
      el: el,
      target: target,
      scroller: target,
      append: append,
      stick: stick,
      stop: stop,
      atBottom: atBottom,
      isSticky: function () { return sticky && following; },
      isRunning: function () { return false; },   // no animation of its own
      destroy: function () {
        target.removeEventListener("scroll", onScroll);
        jump.removeEventListener("click", stick);
        if (jump.parentNode) jump.parentNode.removeChild(jump);
        el.classList.remove("orbit-loader-thread");
        if (el === target) el.style.overflowY = "";
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.ThreadLoader) {
    global.ThreadLoader.create = create;
    global.ThreadLoader.wrap = create;
  } else {
    global.ThreadLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
