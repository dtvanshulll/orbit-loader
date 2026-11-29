# gen-wave2a.py — chip, toggletip, theme switch, copy button, bookmark, icon button.
import io

LOADERS = {}
CSS = {}

LOADERS["chip"] = r'''/*!
 * ChipLoader — a compact pill for a tag, a filter or an entity, with an
 * optional remove button that is a real keyboard target. It exists because a
 * "tag" is not a badge: a badge labels, a chip can be dismissed.
 * Sibling style module, container-based. Needs only chip.css.
 *
 *   var c = ChipLoader.create(el, { label: "Design", removable: true,
 *                                   onRemove: function () {} });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   label      (default "")     the chip's text
   *   tone       (default "neutral") "neutral" | "accent" | "ok" | "warn"
   *   removable  (default false)  show the remove button
   *   avatar     (default null)   a short string or initials shown first
   *   onRemove   (default null)   called after the chip is removed
   *   removeLabel(default "Remove")
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ChipLoader.create: container not found");

    var doc = global.document;
    var label = options.label != null ? String(options.label) : "";
    var tone = ["neutral", "accent", "ok", "warn"].indexOf(options.tone) >= 0 ? options.tone : "neutral";
    var removable = !!options.removable;

    el.classList.add("orbit-loader-chip", "tchip-" + tone);
    el.setAttribute("data-tone", tone);

    if (options.avatar) {
      var av = doc.createElement("span");
      av.className = "tchip-avatar";
      av.textContent = String(options.avatar);
      av.setAttribute("aria-hidden", "true");
      el.appendChild(av);
    }

    var text = doc.createElement("span");
    text.className = "tchip-label";
    text.textContent = label;
    el.appendChild(text);

    var close = null;
    if (removable) {
      close = doc.createElement("button");
      close.type = "button";
      close.className = "tchip-remove";
      close.setAttribute("aria-label", (options.removeLabel || "Remove") + " " + label);
      close.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
        " stroke-width='2.4' stroke-linecap='round' aria-hidden='true'><path d='M6 6l12 12M18 6L6 18'/></svg>";
      close.addEventListener("click", function (ev) {
        ev.stopPropagation();
        api.remove();
      });
      el.appendChild(close);
    }

    var api = {
      el: el,
      label: function () { return label; },
      setLabel: function (next) {
        label = String(next);
        text.textContent = label;
        if (close) close.setAttribute("aria-label", (options.removeLabel || "Remove") + " " + label);
      },
      setTone: function (next) {
        if (["neutral", "accent", "ok", "warn"].indexOf(next) < 0) return;
        el.classList.remove("tchip-" + tone);
        tone = next;
        el.classList.add("tchip-" + tone);
        el.setAttribute("data-tone", tone);
      },
      remove: function () {
        el.classList.add("is-leaving");
        var done = function () {
          if (el.parentNode) el.parentNode.removeChild(el);
          if (typeof options.onRemove === "function") options.onRemove(label);
        };
        if (global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches) done();
        else global.setTimeout(done, 140);
      },
      /** Truthful: a chip has no animation of its own. */
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-chip", "tchip-" + tone, "is-leaving");
        el.removeAttribute("data-tone");
      }
    };
    return api;
  }

  if (global.ChipLoader) {
    global.ChipLoader.create = create;
    global.ChipLoader.wrap = create;
  } else {
    global.ChipLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["chip"] = '''/* ChipLoader — a pill with an optional dismiss button. */

.orbit-loader-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  padding: 3px 8px;
  border-radius: 999px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  font: 500 10.5px/1.5 var(--tl-font-head, "Poppins", Arial, sans-serif);
  transition: opacity 140ms ease, transform 140ms ease;
}

.orbit-loader-chip.is-leaving { opacity: 0; transform: scale(0.94); }

.tchip-avatar {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #3a3833;
  font-size: 8px;
  font-weight: 600;
  color: #d6d4cb;
}

.tchip-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.orbit-loader-chip[data-tone="accent"] { border-color: rgba(217, 119, 87, 0.5); color: #e8a08b; }
.orbit-loader-chip[data-tone="ok"] { border-color: rgba(120, 140, 93, 0.55); color: #a9b98c; }
.orbit-loader-chip[data-tone="warn"] { border-color: rgba(217, 167, 87, 0.55); color: #e0bd7f; }

.tchip-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  margin-right: -2px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  opacity: 0.6;
  cursor: pointer;
}

.tchip-remove:hover { opacity: 1; background: rgba(255, 255, 255, 0.09); }

.tchip-remove:focus-visible {
  outline: 2px solid var(--tl-accent, #d97757);
  outline-offset: 1px;
  opacity: 1;
}
'''

LOADERS["toggletip"] = r'''/*!
 * ToggletipLoader — a disclosure bubble opened by a button, not by hover. The
 * difference from TooltipLoader is not cosmetic: hover tooltips are unreachable
 * by touch and keyboard, so anything with content in it has to be a toggletip.
 * Sibling style module, container-based. Needs only toggletip.css.
 *
 *   var t = ToggletipLoader.create(triggerEl, { content: "Only you can see this." });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   content   (default "")     text or HTML shown in the bubble
   *   label     (default null)   the trigger's accessible name
   *   placement (default "top")  "top" | "bottom"
   *   icon      (default true)   show the small "i" glyph inside the trigger
   *   onToggle  (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ToggletipLoader.create: trigger not found");

    var doc = global.document;
    var content = options.content != null ? String(options.content) : "";
    var placement = options.placement === "bottom" ? "bottom" : "top";

    el.classList.add("orbit-loader-toggletip", "ttt-" + placement);
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-expanded", "false");
    el.setAttribute("aria-haspopup", "dialog");
    if (options.label) el.setAttribute("aria-label", String(options.label));

    if (options.icon !== false && !el.hasChildNodes()) {
      el.innerHTML = "<svg viewBox='0 0 24 24' width='13' height='13' fill='none' stroke='currentColor'" +
        " stroke-width='2' stroke-linecap='round' aria-hidden='true'>" +
        "<circle cx='12' cy='12' r='9'/><path d='M12 11v5M12 8h.01'/></svg>";
    }

    var bubble = doc.createElement("div");
    bubble.className = "ttt-bubble";
    bubble.setAttribute("role", "dialog");
    bubble.hidden = true;
    bubble.innerHTML = content;
    el.appendChild(bubble);

    var open = false;
    var anim = null;

    function show() {
      if (open) return;
      open = true;
      bubble.hidden = false;
      el.setAttribute("aria-expanded", "true");
      if (!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        anim = bubble.animate(
          [{ opacity: 0, transform: "translateY(" + (placement === "top" ? "4px" : "-4px") + ") scale(0.97)" },
           { opacity: 1, transform: "none" }],
          { duration: 160, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        var mine = anim;
        anim.onfinish = function () { if (anim === mine) anim = null; };
      }
      if (typeof options.onToggle === "function") options.onToggle(true);
    }

    function hide() {
      if (!open) return;
      open = false;
      bubble.hidden = true;
      el.setAttribute("aria-expanded", "false");
      if (anim) { anim.cancel(); anim = null; }
      if (typeof options.onToggle === "function") options.onToggle(false);
    }

    function toggle() { if (open) hide(); else show(); }

    function onKey(ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
        ev.preventDefault();
        toggle();
      } else if (ev.key === "Escape" && open) {
        ev.preventDefault();
        hide();
        el.focus();
      }
    }

    function onDoc(ev) {
      if (open && !el.contains(ev.target)) hide();
    }

    el.addEventListener("click", toggle);
    el.addEventListener("keydown", onKey);
    doc.addEventListener("pointerdown", onDoc, true);

    return {
      el: el,
      bubble: bubble,
      open: show,
      close: hide,
      toggle: toggle,
      isOpen: function () { return open; },
      isRunning: function () { return !!anim; },
      destroy: function () {
        hide();
        el.removeEventListener("click", toggle);
        el.removeEventListener("keydown", onKey);
        doc.removeEventListener("pointerdown", onDoc, true);
        if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
        el.classList.remove("orbit-loader-toggletip", "ttt-top", "ttt-bottom");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-expanded");
        el.removeAttribute("aria-haspopup");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.ToggletipLoader) {
    global.ToggletipLoader.create = create;
    global.ToggletipLoader.wrap = create;
  } else {
    global.ToggletipLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["toggletip"] = '''/* ToggletipLoader — a bubble anchored above or below its trigger. */

.orbit-loader-toggletip {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  color: var(--tl-muted, #8f8d84);
  cursor: pointer;
}

.orbit-loader-toggletip:hover { color: var(--tl-text, #faf9f5); }

.orbit-loader-toggletip:focus-visible {
  outline: 2px solid var(--tl-accent, #d97757);
  outline-offset: 2px;
}

.ttt-bubble {
  position: absolute;
  z-index: 5;
  left: 50%;
  width: max-content;
  max-width: 200px;
  padding: 7px 9px;
  border-radius: 7px;
  border: 1px solid var(--tl-border, #33312c);
  background: #1c1b19;
  color: var(--tl-text, #faf9f5);
  font: 400 10.5px/1.5 var(--tl-font-body, "Lora", Georgia, serif);
  text-align: left;
  transform: translateX(-50%);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
  cursor: default;
}

.orbit-loader-toggletip.ttt-top .ttt-bubble { bottom: calc(100% + 6px); }
.orbit-loader-toggletip.ttt-bottom .ttt-bubble { top: calc(100% + 6px); }

.ttt-bubble[hidden] { display: none; }
'''

LOADERS["themeswitch"] = r'''/*!
 * ThemeSwitchLoader — light / dark / system in one control, with a single
 * indicator that slides to the chosen mode. It reports the mode; applying it
 * is the app's job, which keeps the component honest about what it knows.
 * Sibling style module, container-based. Needs only themeswitch.css.
 *
 *   var t = ThemeSwitchLoader.create(el, { value: "dark",
 *                                          onChange: function (mode) {} });
 */
(function (global) {
  "use strict";
  var MODES = ["light", "dark", "system"];
  var ICONS = {
    light: "<circle cx='12' cy='12' r='4'/><path d='M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4'/>",
    dark: "<path d='M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z'/>",
    system: "<rect x='3' y='4' width='18' height='12' rx='2'/><path d='M8 20h8M12 16v4'/>"
  };

  /**
   * options:
   *   value     (default "system")  "light" | "dark" | "system"
   *   modes     (default all three)
   *   labels    (default {})        override one mode's spoken name
   *   onChange  (default null)      called with the new mode
   *   durationMs(default 260)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ThemeSwitchLoader.create: container not found");

    var doc = global.document;
    var modes = (options.modes && options.modes.length ? options.modes : MODES).filter(function (m) {
      return MODES.indexOf(m) >= 0;
    });
    if (!modes.length) modes = MODES.slice();
    var labels = options.labels || {};
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 260);
    var value = modes.indexOf(options.value) >= 0 ? options.value : modes[modes.length - 1];

    el.classList.add("orbit-loader-themeswitch");
    el.setAttribute("role", "radiogroup");
    el.setAttribute("aria-label", options.label != null ? String(options.label) : "Theme");
    el.style.setProperty("--tts-duration", durationMs + "ms");

    var thumb = doc.createElement("span");
    thumb.className = "tts-thumb";
    thumb.setAttribute("aria-hidden", "true");
    el.appendChild(thumb);

    var buttons = modes.map(function (m) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "tts-btn";
      b.setAttribute("role", "radio");
      b.setAttribute("data-mode", m);
      b.setAttribute("aria-label", labels[m] || m);
      b.innerHTML = "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor'" +
        " stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" + ICONS[m] + "</svg>";
      b.addEventListener("click", function () { choose(m); });
      b.addEventListener("keydown", onKey);
      el.appendChild(b);
      return b;
    });

    function onKey(ev) {
      var i = modes.indexOf(value);
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") { ev.preventDefault(); choose(modes[(i + 1) % modes.length]); }
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") { ev.preventDefault(); choose(modes[(i - 1 + modes.length) % modes.length]); }
      else if (ev.key === "Home") { ev.preventDefault(); choose(modes[0]); }
      else if (ev.key === "End") { ev.preventDefault(); choose(modes[modes.length - 1]); }
    }

    /** The indicator is measured from the chosen button, so it stays correct
        when the labels differ in width or the container is resized. */
    function place() {
      var i = modes.indexOf(value);
      var b = buttons[i];
      if (!b) return;
      thumb.style.width = b.offsetWidth + "px";
      thumb.style.transform = "translateX(" + b.offsetLeft + "px)";
    }

    function paint() {
      buttons.forEach(function (b, i) {
        var on = modes[i] === value;
        b.setAttribute("aria-checked", on ? "true" : "false");
        b.setAttribute("tabindex", on ? "0" : "-1");
      });
      el.setAttribute("data-mode", value);
      place();
    }

    function choose(next) {
      if (next === value || modes.indexOf(next) < 0) return;
      value = next;
      paint();
      var i = modes.indexOf(value);
      buttons[i].focus();
      if (typeof options.onChange === "function") options.onChange(value);
    }

    paint();
    if (typeof global.requestAnimationFrame === "function") global.requestAnimationFrame(place);

    return {
      el: el,
      buttons: buttons,
      value: function () { return value; },
      set: function (next) { if (modes.indexOf(next) >= 0) { value = next; paint(); } },
      refresh: place,
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-themeswitch");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-mode");
        el.style.removeProperty("--tts-duration");
      }
    };
  }

  if (global.ThemeSwitchLoader) {
    global.ThemeSwitchLoader.create = create;
    global.ThemeSwitchLoader.wrap = create;
  } else {
    global.ThemeSwitchLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["themeswitch"] = '''/* ThemeSwitchLoader — three icon buttons, one travelling thumb. */

.orbit-loader-themeswitch {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid var(--tl-border, #33312c);
  background: #1c1b19;
}

.tts-thumb {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 0;
  border-radius: 999px;
  background: var(--tl-raised, #262420);
  border: 1px solid rgba(255, 255, 255, 0.07);
  transition: transform var(--tts-duration, 260ms) cubic-bezier(0.22, 1, 0.36, 1),
              width var(--tts-duration, 260ms) cubic-bezier(0.22, 1, 0.36, 1);
  pointer-events: none;
}

.tts-btn {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--tl-muted, #8f8d84);
  cursor: pointer;
  transition: color 140ms ease;
}

.tts-btn[aria-checked="true"] { color: var(--tl-accent, #d97757); }
.tts-btn:hover { color: var(--tl-text, #faf9f5); }

.tts-btn:focus-visible {
  outline: 2px solid var(--tl-accent, #d97757);
  outline-offset: -2px;
  border-radius: 999px;
}

@media (prefers-reduced-motion: reduce) {
  .tts-thumb { transition: none; }
}
'''

LOADERS["copybutton"] = r'''/*!
 * CopyButtonLoader — copy a value, and say so: the label folds to a tick for a
 * moment, then returns. The confirmation is the feature; a copy button that
 * says nothing is a button people press three times.
 * Sibling style module, container-based. Needs only copybutton.css.
 *
 *   var c = CopyButtonLoader.create(el, { text: "npm i traceloop" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   text       (default the element's text)
   *   label      (default "Copy")
   *   copiedLabel(default "Copied")
   *   holdMs     (default 1400)  how long the confirmation stays
   *   onCopy     (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CopyButtonLoader.create: container not found");

    var doc = global.document;
    var text = options.text != null ? String(options.text) : el.textContent.trim();
    var label = options.label || "Copy";
    var copiedLabel = options.copiedLabel || "Copied";
    var holdMs = Math.max(200, options.holdMs != null ? options.holdMs : 1400);

    el.classList.add("orbit-loader-copybutton");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");

    var glyph = doc.createElement("span");
    glyph.className = "tcp-glyph";
    glyph.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
      " stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" +
      "<rect x='9' y='9' width='12' height='12' rx='2'/><path d='M5 15V5a2 2 0 012-2h10'/></svg>";
    var words = doc.createElement("span");
    words.className = "tcp-label";
    words.textContent = label;
    el.appendChild(glyph);
    el.appendChild(words);

    var timer = null;
    var copied = false;

    function finish() {
      copied = false;
      el.classList.remove("is-copied");
      words.textContent = label;
      glyph.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
        " stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" +
        "<rect x='9' y='9' width='12' height='12' rx='2'/><path d='M5 15V5a2 2 0 012-2h10'/></svg>";
      timer = null;
    }

    function confirmCopied() {
      copied = true;
      el.classList.add("is-copied");
      words.textContent = copiedLabel;
      glyph.innerHTML = "<svg viewBox='0 0 24 24' width='12' height='12' fill='none' stroke='currentColor'" +
        " stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M4 12.5l5 5L20 6.5'/></svg>";
      if (timer) global.clearTimeout(timer);
      timer = global.setTimeout(finish, holdMs);
      if (typeof options.onCopy === "function") options.onCopy(text);
    }

    function copy() {
      if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
        global.navigator.clipboard.writeText(text).then(confirmCopied, confirmCopied);
        return;
      }
      var ta = doc.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      doc.body.appendChild(ta);
      ta.select();
      try { doc.execCommand("copy"); } catch (err) { /* nothing to do */ }
      doc.body.removeChild(ta);
      confirmCopied();
    }

    function onKey(ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
        ev.preventDefault();
        copy();
      }
    }

    el.addEventListener("click", copy);
    el.addEventListener("keydown", onKey);

    return {
      el: el,
      copy: copy,
      text: function () { return text; },
      setText: function (next) { text = String(next); },
      copied: function () { return copied; },
      isRunning: function () { return timer != null; },
      destroy: function () {
        if (timer) { global.clearTimeout(timer); timer = null; }
        el.removeEventListener("click", copy);
        el.removeEventListener("keydown", onKey);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-copybutton", "is-copied");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
      }
    };
  }

  if (global.CopyButtonLoader) {
    global.CopyButtonLoader.create = create;
    global.CopyButtonLoader.wrap = create;
  } else {
    global.CopyButtonLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["copybutton"] = '''/* CopyButtonLoader — glyph + word; the confirmation swaps both. */

.orbit-loader-copybutton {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 7px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-muted, #8f8d84);
  font: 500 10.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
  transition: color 140ms ease, border-color 140ms ease, background-color 140ms ease;
}

.orbit-loader-copybutton:hover {
  color: var(--tl-text, #faf9f5);
  border-color: #45423a;
}

.orbit-loader-copybutton:focus-visible {
  outline: 2px solid var(--tl-accent, #d97757);
  outline-offset: 2px;
}

.orbit-loader-copybutton.is-copied {
  color: #a9b98c;
  border-color: rgba(120, 140, 93, 0.6);
  background: rgba(120, 140, 93, 0.1);
}

.tcp-glyph { display: inline-flex; }
'''

LOADERS["bookmark"] = r'''/*!
 * BookmarkLoader — a save toggle. Pressing it fills the outline from the tip
 * down and pops once; pressing again empties it quietly. State is carried by
 * aria-pressed, not by the fill alone.
 * Sibling style module, container-based. Needs only bookmark.css.
 *
 *   var b = BookmarkLoader.create(el, { saved: false, onChange: fn });
 */
(function (global) {
  "use strict";
  var PATH = "M7 4h10a1 1 0 011 1v15l-6-4-6 4V5a1 1 0 011-1z";

  /**
   * options:
   *   saved     (default false)
   *   label     (default "Save")
   *   onChange  (default null)  called with the new boolean
   *   durationMs(default 320)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("BookmarkLoader.create: container not found");

    var doc = global.document;
    var saved = !!options.saved;
    var label = options.label || "Save";
    var durationMs = Math.max(0, options.durationMs != null ? options.durationMs : 320);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-bookmark");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", label);

    var svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "tbm-svg");
    var outline = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    outline.setAttribute("d", PATH);
    outline.setAttribute("class", "tbm-outline");
    var fill = doc.createElementNS("http://www.w3.org/2000/svg", "path");
    fill.setAttribute("d", PATH);
    fill.setAttribute("class", "tbm-fill");
    svg.appendChild(fill);
    svg.appendChild(outline);
    el.appendChild(svg);

    var anim = null;

    function paint(animate) {
      el.setAttribute("aria-pressed", saved ? "true" : "false");
      el.classList.toggle("is-saved", saved);
      if (!animate || reducedMotion) { fill.style.opacity = saved ? "1" : "0"; return; }
      fill.style.opacity = saved ? "1" : "0";
      anim = svg.animate(
        saved ? [{ transform: "scale(0.86)" }, { transform: "scale(1.12)", offset: 0.55 }, { transform: "scale(1)" }]
              : [{ transform: "scale(1)" }, { transform: "scale(0.92)" }, { transform: "scale(1)" }],
        { duration: durationMs, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
    }

    function toggle() {
      saved = !saved;
      paint(true);
      if (typeof options.onChange === "function") options.onChange(saved);
    }

    function onKey(ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { ev.preventDefault(); toggle(); }
    }

    el.addEventListener("click", toggle);
    el.addEventListener("keydown", onKey);
    paint(false);

    return {
      el: el,
      svg: svg,
      toggle: toggle,
      set: function (next) { if (!!next !== saved) { saved = !!next; paint(true); } },
      value: function () { return saved; },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        el.removeEventListener("click", toggle);
        el.removeEventListener("keydown", onKey);
        if (svg.parentNode) svg.parentNode.removeChild(svg);
        el.classList.remove("orbit-loader-bookmark", "is-saved");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-label");
        el.removeAttribute("aria-pressed");
      }
    };
  }

  if (global.BookmarkLoader) {
    global.BookmarkLoader.create = create;
    global.BookmarkLoader.wrap = create;
  } else {
    global.BookmarkLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["bookmark"] = '''/* BookmarkLoader — one outline, one fill, one pop. */

.orbit-loader-bookmark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-muted, #8f8d84);
  cursor: pointer;
  transition: color 140ms ease, border-color 140ms ease;
}

.orbit-loader-bookmark:hover { color: var(--tl-text, #faf9f5); }
.orbit-loader-bookmark:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }
.orbit-loader-bookmark.is-saved { color: #d9a757; border-color: rgba(217, 167, 87, 0.5); }

.tbm-svg { display: block; overflow: visible; }

.tbm-outline { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linejoin: round; }

.tbm-fill {
  fill: currentColor;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linejoin: round;
  opacity: 0;
  transition: opacity 160ms ease;
}
'''

LOADERS["iconbutton"] = r'''/*!
 * IconButtonLoader — a small square icon button that answers a press with a
 * ring, not a bounce: the ring expands from the icon and fades, so the button
 * never moves under the pointer.
 * Sibling style module, container-based. Needs only iconbutton.css.
 *
 *   var b = IconButtonLoader.create(el, { label: "Settings" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   label      (default "Button")  accessible name
   *   tone       (default "neutral") "neutral" | "accent" | "danger"
   *   size       (default 30)        px
   *   onPress    (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("IconButtonLoader.create: container not found");

    var doc = global.document;
    var tone = ["neutral", "accent", "danger"].indexOf(options.tone) >= 0 ? options.tone : "neutral";
    var size = Math.max(18, options.size != null ? options.size : 30);

    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-iconbutton", "tib-" + tone);
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", options.label || "Button");
    el.style.setProperty("--tib-size", size + "px");

    var ring = doc.createElement("span");
    ring.className = "tib-ring";
    ring.setAttribute("aria-hidden", "true");
    el.appendChild(ring);

    var anim = null;

    function press() {
      el.classList.add("is-pressed");
      global.setTimeout(function () { el.classList.remove("is-pressed"); }, 120);
      if (reducedMotion) return;
      if (anim) anim.cancel();
      anim = ring.animate(
        [{ transform: "scale(0.55)", opacity: 0.5 }, { transform: "scale(1.35)", opacity: 0 }],
        { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      var mine = anim;
      anim.onfinish = function () { if (anim === mine) anim = null; };
      if (typeof options.onPress === "function") options.onPress();
    }

    function onKey(ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { ev.preventDefault(); press(); }
    }

    el.addEventListener("click", press);
    el.addEventListener("keydown", onKey);

    return {
      el: el,
      press: press,
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        el.removeEventListener("click", press);
        el.removeEventListener("keydown", onKey);
        if (ring.parentNode) ring.parentNode.removeChild(ring);
        el.classList.remove("orbit-loader-iconbutton", "tib-" + tone, "is-pressed");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-label");
        el.style.removeProperty("--tib-size");
      }
    };
  }

  if (global.IconButtonLoader) {
    global.IconButtonLoader.create = create;
    global.IconButtonLoader.wrap = create;
  } else {
    global.IconButtonLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["iconbutton"] = '''/* IconButtonLoader — the press ring expands behind the icon. */

.orbit-loader-iconbutton {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--tib-size, 30px);
  height: var(--tib-size, 30px);
  border-radius: 8px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-muted, #8f8d84);
  cursor: pointer;
  overflow: hidden;
  transition: color 120ms ease, background-color 120ms ease, transform 120ms ease;
}

.orbit-loader-iconbutton:hover { color: var(--tl-text, #faf9f5); background: #2c2a25; }
.orbit-loader-iconbutton.is-pressed { transform: scale(0.96); }
.orbit-loader-iconbutton:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }

.orbit-loader-iconbutton svg { position: relative; z-index: 1; }

.tib-ring {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: currentColor;
  opacity: 0;
  pointer-events: none;
}

.tib-accent { color: var(--tl-accent, #d97757); }
.tib-danger { color: #e5484d; }
'''

for name, js in LOADERS.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(CSS[name])
    print("wrote", name)
