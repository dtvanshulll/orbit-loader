/*!
 * KbdLoader — the key cap: a shortcut rendered as real <kbd> caps that
 * depress in sequence when the shortcut fires. It is the small component a
 * command palette, a tooltip or a search field uses to say "press this".
 * Sibling style module, container-based. Needs only kbd.css.
 *
 *   var k = KbdLoader.create(el, { keys: "Cmd+K", listen: true });
 *   k.press();      // play the press for a shortcut the caller detected
 *   k.describe();   // "Keyboard shortcut: Command K"
 *
 * Why caps and not a styled <span>: <kbd> is what a screen reader announces
 * as keyboard input, and a cap that physically travels is the only honest way
 * to show a key going down. The motion is a press, never a loop — a shortcut
 * sits still until someone presses it.
 */
(function (global) {
  "use strict";

  /* Key legends are typography, not iconography: these characters are what is
     printed on the cap (⌘, ⇧, ⌥, ↵). Every other symbol in TraceLoop is a
     Lucide stroke path; a key legend has no such geometry. */
  var LEGEND = {
    cmd: "\u2318", command: "\u2318", meta: "\u2318", ctrl: "\u2303", control: "\u2303",
    alt: "\u2325", option: "\u2325", shift: "\u21E7", enter: "\u21B5", return: "\u21B5",
    esc: "Esc", escape: "Esc", tab: "Tab", up: "\u2191", down: "\u2193",
    left: "\u2190", right: "\u2192", space: "Space", backspace: "\u232B", del: "\u2326"
  };
  var NAME = {
    cmd: "Command", command: "Command", meta: "Command", ctrl: "Control",
    control: "Control", alt: "Option", option: "Option", shift: "Shift",
    enter: "Enter", return: "Enter", esc: "Escape", escape: "Escape", tab: "Tab",
    up: "Up arrow", down: "Down arrow", left: "Left arrow", right: "Right arrow",
    space: "Space", backspace: "Backspace", del: "Delete"
  };

  /**
   * options:
   *   keys      (default "Cmd+K")  the shortcut: "Cmd+K", "Shift+Enter", or an array
   *   listen    (default false)    own the real keystroke and press the caps yourself
   *   size      (default "md")     "sm" | "md" | "lg"
   *   variant   (default "cap")    "cap" (raised) | "flat" (quiet, inline)
   *   color     (default null)     accent for the pressed fill
   *   durationMs(default 140)      how long a cap stays down
   *   onPress   (default null)     called when the shortcut (or a cap) fires
   *   label     (default null)     overrides the spoken description
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("KbdLoader.create: container not found");

    var doc = global.document;
    var size = options.size === "sm" || options.size === "lg" ? options.size : "md";
    var variant = options.variant === "flat" ? "flat" : "cap";
    var durationMs = Math.max(30, options.durationMs != null ? options.durationMs : 140);
    var onPress = typeof options.onPress === "function" ? options.onPress : null;
    var listen = !!options.listen;

    var parts = normalise(options.keys != null ? options.keys : "Cmd+K");
    var combo = toCombo(parts);
    var spoken = options.label || ("Keyboard shortcut: " + parts.map(function (p) {
      return NAME[p.toLowerCase()] || p;
    }).join(" "));

    var prevColor = el.style.color;
    if (options.color != null) el.style.color = options.color;
    el.classList.add("orbit-loader-kbd");
    el.classList.add("orbit-loader-kbd-" + size);
    if (variant === "flat") el.classList.add("orbit-loader-kbd-flat");
    el.setAttribute("aria-label", spoken);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    var caps = [];
    var timers = [];
    for (var i = 0; i < parts.length; i++) {
      if (i) {
        var sep = doc.createElement("span");
        sep.className = "orbit-loader-kbd-sep";
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "+";
        el.appendChild(sep);
      }
      var cap = doc.createElement("kbd");
      cap.className = "orbit-loader-kbd-cap";
      cap.textContent = legendOf(parts[i]);
      el.appendChild(cap);
      caps.push(cap);
    }

    function normalise(value) {
      var list = typeof value === "string" ? value.split("+") : value.slice ? value.slice() : [String(value)];
      var out = [];
      for (var i = 0; i < list.length; i++) {
        var raw = String(list[i]).replace(/^\s+|\s+$/g, "");
        if (!raw) continue;
        // "Cmd" and "cmd+k" both mean the same key; keep the author's casing
        // where it is already a single letter (so "K" stays "K").
        out.push(raw.length === 1 ? raw.toUpperCase() : raw);
      }
      return out.length ? out : ["Cmd", "K"];
    }

    function legendOf(part) {
      var lower = part.toLowerCase();
      if (LEGEND[lower]) return LEGEND[lower];
      if (part.length === 1) return part.toUpperCase();
      return part.charAt(0).toUpperCase() + part.slice(1);
    }

    /** The pressed state: caps go down left to right, then come back up.
        Under reduced motion the stagger is skipped (the checked-but-unused
        flag becomes the branch): all caps press and release together, so
        the state change still reads without the wave. */
    function press() {
      stop();
      for (var i = 0; i < caps.length; i++) {
        (function (cap, index) {
          cap.classList.add("is-down");
          var delay = reducedMotion ? durationMs : durationMs + index * 40;
          var t = global.setTimeout(function () {
            cap.classList.remove("is-down");
            if (index === caps.length - 1) timers.length = 0;
          }, delay);
          timers.push(t);
        })(caps[i], i);
      }
      if (onPress) onPress(combo);
    }

    function stop() {
      for (var i = 0; i < timers.length; i++) global.clearTimeout(timers[i]);
      timers = [];
      for (var j = 0; j < caps.length; j++) caps[j].classList.remove("is-down");
    }

    /**
     * Match the real keyboard against this shortcut. Deliberately strict: the
     * modifier set must be exactly what the label says, so Cmd+K does not fire
     * for Cmd+Shift+K.
     */
    function onKeyDown(e) {
      if (!matches(e)) return;
      e.preventDefault();
      press();
    }

    function matches(e) {
      var last = parts[parts.length - 1].toLowerCase();
      var key = (e.key || "").toLowerCase();
      if (last.length === 1) {
        if (key !== last) return false;
      } else if (key !== last && key !== last.replace("esc", "escape") &&
                 key !== last.replace("enter", "return")) {
        return false;
      }
      var want = { meta: false, ctrl: false, alt: false, shift: false };
      for (var i = 0; i < parts.length - 1; i++) {
        var m = parts[i].toLowerCase();
        if (m === "cmd" || m === "command" || m === "meta") want.meta = true;
        else if (m === "ctrl" || m === "control") want.ctrl = true;
        else if (m === "alt" || m === "option") want.alt = true;
        else if (m === "shift") want.shift = true;
      }
      return e.metaKey === want.meta && e.ctrlKey === want.ctrl &&
        e.altKey === want.alt && e.shiftKey === want.shift;
    }

    if (listen) global.addEventListener("keydown", onKeyDown);

    // Pointer presses are for touch users and demos: the cap reacts to being
    // tapped, which is what teaches the shortcut before anyone types it.
    for (var c = 0; c < caps.length; c++) {
      caps[c].addEventListener("pointerdown", press);
    }

    /** Why: a caller that already detected the shortcut (an editor, a menu)
        needs the visual without a second listener fighting this one. */
    function setKeys(value) {
      stop();
      el.textContent = "";
      parts = normalise(value);
      combo = toCombo(parts);
      caps = [];
      for (var i = 0; i < parts.length; i++) {
        if (i) {
          var sep = doc.createElement("span");
          sep.className = "orbit-loader-kbd-sep";
          sep.setAttribute("aria-hidden", "true");
          sep.textContent = "+";
          el.appendChild(sep);
        }
        var cap = doc.createElement("kbd");
        cap.className = "orbit-loader-kbd-cap";
        cap.textContent = legendOf(parts[i]);
        cap.addEventListener("pointerdown", press);
        el.appendChild(cap);
        caps.push(cap);
      }
      el.setAttribute("aria-label", "Keyboard shortcut: " + parts.map(function (p) {
        return NAME[p.toLowerCase()] || p;
      }).join(" "));
    }

    function toCombo(list) {
      var out = [];
      for (var i = 0; i < list.length; i++) {
        var l = list[i].toLowerCase();
        if (l === "cmd" || l === "command" || l === "meta") out.push("meta");
        else if (l === "ctrl" || l === "control") out.push("ctrl");
        else if (l === "alt" || l === "option") out.push("alt");
        else if (l === "shift") out.push("shift");
        else out.push(l);
      }
      return out.join("+");
    }

    return {
      el: el,
      press: press,
      stop: stop,
      setKeys: setKeys,
      /** Why: the caller may show the combo in its own copy ("the ⌘K menu"). */
      describe: function () {
        return el.getAttribute("aria-label");
      },
      combo: function () { return combo; },
      /** Truthful: only true while a cap is actually travelling. */
      isRunning: function () { return timers.length > 0; },
      destroy: function () {
        stop();
        if (listen) global.removeEventListener("keydown", onKeyDown);
        for (var i = 0; i < caps.length; i++) caps[i].removeEventListener("pointerdown", press);
        el.classList.remove("orbit-loader-kbd", "orbit-loader-kbd-" + size, "orbit-loader-kbd-flat");
        el.removeAttribute("aria-label");
        el.textContent = "";
        el.style.color = prevColor;
      }
    };
  }

  var api = { create: create, wrap: create };

  if (global.KbdLoader) {
    global.KbdLoader.create = create;
    global.KbdLoader.wrap = create;
  } else {
    global.KbdLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
