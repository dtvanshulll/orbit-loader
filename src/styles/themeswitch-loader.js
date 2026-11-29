/*!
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
