/*!
 * TerminalLoader — a console that runs commands and prints their output
 * (OPTIMISATIONS study: primereact terminal). You own the command handler;
 * this owns the transcript: prompt line, typed echo, streamed output lines,
 * a caret that blinks only while "running".
 * Sibling style module, container-based. Needs only terminal.css.
 *
 *   var t = TerminalLoader.create(el, { onCommand: function (cmd, done) {...} });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   prompt     (default "$")
   *   greeting   (default "")   initial lines (string or array)
   *   onCommand  (default null) (cmd, done) — call done(lines) to print
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("TerminalLoader.create: container not found");

    var doc = global.document;
    var prompt = options.prompt != null ? options.prompt : "$";

    el.classList.add("orbit-loader-terminal");
    var runawayTimer = null;
    var controller = null; // the returned api, bound so onCommand can call back

    var scroll = doc.createElement("div");
    scroll.className = "tlte-scroll";
    el.appendChild(scroll);

    var line = doc.createElement("div");
    line.className = "tlte-line";
    var ps = doc.createElement("span");
    ps.className = "tlte-prompt";
    ps.textContent = prompt;
    var input = doc.createElement("input");
    input.type = "text";
    input.className = "tlte-input";
    input.setAttribute("aria-label", "Terminal command");
    input.spellcheck = false;
    line.appendChild(ps);
    line.appendChild(input);
    el.appendChild(line);

    var caret = doc.createElement("span");
    caret.className = "tlte-caret";
    caret.textContent = "▊";
    caret.hidden = true;
    line.appendChild(caret);

    function print(text, cls) {
      var div = doc.createElement("div");
      div.className = "tlte-out" + (cls ? " " + cls : "");
      div.textContent = text;
      scroll.appendChild(div);
      scroll.scrollTop = scroll.scrollHeight;
      return div;
    }

    if (options.greeting) {
      (Array.isArray(options.greeting) ? options.greeting : [options.greeting])
        .forEach(function (g) { print(g); });
    }

    var busy = false;
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !busy) {
        var cmd = input.value.trim();
        input.value = "";
        if (!cmd) return;
        print(prompt + " " + cmd, "tlte-echo");
        if (typeof options.onCommand !== "function") return;
        busy = true;
        caret.hidden = false;
        var finished = false;
        var done = function (lines) {
          if (finished) return;
          finished = true;
          busy = false;
          caret.hidden = true;
          (Array.isArray(lines) ? lines : (lines != null ? [lines] : []))
            .forEach(function (l) { print(l); });
        };
        options.onCommand.call(controller, cmd, done);
        // A handler that never calls done must not hold the caret forever.
        runawayTimer = global.setTimeout(function () { done(null); }, 8000);
      }
    });

    controller = {
      el: el,
      print: print,
      input: input,
      focus: function () { input.focus(); },
      clear: function () { scroll.innerHTML = ""; },
      isRunning: function () { return busy; },
      destroy: function () {
        // An in-flight command's runaway timer must not fire against
        // detached DOM after teardown (compare/beams clear theirs too).
        if (runawayTimer) { global.clearTimeout(runawayTimer); runawayTimer = null; }
        el.classList.remove("orbit-loader-terminal");
        if (scroll.parentNode) scroll.parentNode.removeChild(scroll);
        if (line.parentNode) line.parentNode.removeChild(line);
      }
    };
    return controller;
  }

  var api = { create: create, wrap: create };
  if (global.TerminalLoader) {
    global.TerminalLoader.create = create;
    global.TerminalLoader.wrap = create;
  } else {
    global.TerminalLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
