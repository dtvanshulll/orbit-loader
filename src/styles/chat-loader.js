/*!
 * ChatLoader — one chat message as a real row: an avatar, a bubble with the
 * text, and a timestamp line, entering once with a small rise from the side it
 * belongs to. It is the component every chat UI rebuilds and no library ships:
 * a message, not a list.
 * Sibling style module, container-based. Needs only chat.css.
 *
 *   var m = ChatLoader.create(el, { text: "Shipped.", side: "out" });
 *   m.setText("Shipped at 4:10.");   m.replay();
 *
 * Why the entrance is a rise and not a slide: a message arriving should feel
 * like it landed, not like it was thrown. One short travel, one fade, done.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   text      (default "")         the message body
   *   author    (default "")         name shown above the bubble (optional)
   *   side      (default "in")       "in" (left) | "out" (right)
   *   initials  (default "")         avatar initials; derived from author when empty
   *   presence  (default null)       "online" | "away" | "busy" | "offline"
   *   time      (default "")         timestamp line ("9:41")
   *   enter     (default "rise")     "rise" | "fade" | "none"
   *   durationMs(default 320)
   *   autoStart (default true)       play the entrance on creation
   *   color     (default null)       accent for the outgoing bubble
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ChatLoader.create: container not found");

    var doc = global.document;
    var text = options.text != null ? String(options.text) : "";
    var author = options.author != null ? String(options.author) : "";
    var side = options.side === "out" ? "out" : "in";
    var time = options.time != null ? String(options.time) : "";
    var presence = ["online", "away", "busy", "offline"].indexOf(options.presence) >= 0 ? options.presence : null;
    var enter = ["rise", "fade", "none"].indexOf(options.enter) >= 0 ? options.enter : "rise";
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 320);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    function initialsOf(name) {
      if (options.initials) return String(options.initials);
      var parts = String(name || "").replace(/[^\w\s]/g, " ").trim().split(/\s+/);
      if (!parts[0]) return "?";
      var first = parts[0].charAt(0);
      var last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
      return (first + last).toUpperCase();
    }

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-chat");
    el.classList.add("tchat-" + side);

    var avatar = doc.createElement("div");
    avatar.className = "tchat-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = initialsOf(author);
    if (presence) avatar.setAttribute("data-presence", presence);

    var body = doc.createElement("div");
    body.className = "tchat-body";

    var bubble = doc.createElement("div");
    bubble.className = "tchat-bubble";
    var bubbleText = doc.createTextNode(text);
    bubble.appendChild(bubbleText);

    var meta = doc.createElement("div");
    meta.className = "tchat-meta";
    var nameEl = doc.createElement("span");
    nameEl.className = "tchat-author";
    nameEl.textContent = author;
    var timeEl = doc.createElement("span");
    timeEl.className = "tchat-time";
    timeEl.textContent = time;
    meta.appendChild(nameEl);
    meta.appendChild(timeEl);

    body.appendChild(bubble);
    body.appendChild(meta);
    el.appendChild(avatar);
    el.appendChild(body);

    el.setAttribute("role", "group");
    el.setAttribute("aria-label", (author ? author + ": " : "") + text.slice(0, 80));

    var anim = null;

    function replay() {
      if (enter === "none" || reducedMotion) return;
      if (anim) anim.cancel();
      var from = enter === "rise"
        ? [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }]
        : [{ opacity: 0 }, { opacity: 1 }];
      anim = el.animate(from, { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    if (options.autoStart !== false) replay();

    return {
      el: el,
      bubble: bubble,
      avatar: avatar,
      replay: replay,
      setText: function (next) {
        bubbleText.nodeValue = String(next);
        el.setAttribute("aria-label", (author ? author + ": " : "") + String(next).slice(0, 80));
      },
      setTime: function (next) { timeEl.textContent = String(next); },
      text: function () { return bubbleText.nodeValue; },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-chat", "tchat-in", "tchat-out");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.style.color = prevColor;
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.ChatLoader) {
    global.ChatLoader.create = create;
    global.ChatLoader.wrap = create;
  } else {
    global.ChatLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
