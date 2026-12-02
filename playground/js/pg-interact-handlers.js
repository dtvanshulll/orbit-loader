/*!
 * pg-interact-handlers — the per-style interaction tables for
 * pg-interact: HANDLERS for styles with a bespoke interaction
 * (search, modal, stepper, …) and GENERIC one-shot handlers for scene
 * parts (button, toast, swap, …). Registered onto PG.interactTables at
 * load; all DOM work goes through the helpers pg-interact exposes.
 *
 * Part of the playground; see pg-data.js for the module map.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var H = PG.interactHelpers;
  var pressable = H.pressable, live = H.live, escKey = H.escKey;
  var doc = global.document;

  /* ---- per-style handlers ----
   * Each receives { card, boxEl, el, c, opts, btn } and binds the
   * interaction that matches the component's real behavior. Loaders
   * that already wire their own events (dropdown, switch, command,
   * speeddial, tooltip-on-hover) need no handler — silence is their
   * initial state and the component responds on its own. */

  var HANDLERS = {
    search: function (x) {
      pressable(x.el, function () { x.c.open(); }, "Open the search field");
      x.btn("Search", function () { x.c.start(); }, "Run the search");
      escKey(x.card, function () { x.c.close(); });
    },

    modal: function (x) {
      x.btn("Open", function () { x.c.open(); }, "Open the dialog");
      escKey(x.card, function () { x.c.close(); });
    },

    accordion: function (x) {
      pressable(x.el, function () { x.c.toggle(); }, "Toggle the section");
      x.btn("Toggle", function () { x.c.toggle(); }, "Open or close the section");
    },

    drawer: function (x) {
      x.btn("Open", function () { x.c.open(); }, "Open the drawer");
      x.btn("Close", function () { x.c.close(); }, "Close the drawer");
      if (x.c.backdrop) {
        x.c.backdrop.addEventListener("click", function () { if (live(x.card)) x.c.close(); });
      }
      escKey(x.card, function () { x.c.close(); });
    },

    input: function (x) {
      var el = x.el;
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "textbox");
      if (x.opts.label) el.setAttribute("aria-label", x.opts.label);
      // A real value element even when the config typed none, so the
      // field accepts typing in every scene that uses it.
      var valueEl = el.querySelector(".orbit-loader-input-value");
      if (!valueEl) {
        valueEl = doc.createElement("span");
        valueEl.className = "orbit-loader-input-value";
        el.appendChild(valueEl);
      }
      // The field is the component; the box around it is not. Binding the box
      // made a click on empty backdrop focus the input.
      var field = el.querySelector(".orbit-loader-input-field") || el;
      field.addEventListener("click", function () { if (live(x.card)) x.c.focus(); });
      el.addEventListener("focus", function () { if (live(x.card)) x.c.focus(); });
      el.addEventListener("focusout", function () { if (live(x.card)) x.c.blur(); });
      el.addEventListener("keydown", function (e) {
        if (!live(x.card)) return;
        if (e.key === "Enter") { x.c.success(); return; }
        if (e.key === "Escape") { x.c.blur(); return; }
        if (e.key === "Backspace") {
          valueEl.textContent = valueEl.textContent.slice(0, -1);
          e.preventDefault(); return;
        }
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          valueEl.textContent += e.key;
          e.preventDefault();
        }
      });
      x.btn("Success", function () { x.c.success(); }, "Show the success state");
      x.btn("Error", function () { x.c.error(); }, "Show the error state");
    },

    stepper: function (x) {
      // A stepper's natural rest state is its first step current — the
      // loader's "nothing applied yet" (-1) is a consumer decision the
      // demo shouldn't inherit. Snap there unless the config set a
      // deliberate starting step.
      if (x.opts.step == null && x.c.setStep) x.c.setStep(0, true);
      x.btn("Back", function () { x.c.previous(); }, "Previous step");
      x.btn("Next", function () { x.c.next(); }, "Next step");
      var nodes = x.c.nodes || [];
      for (var i = 0; i < nodes.length; i++) {
        (function (idx) {
          var item = nodes[idx].item || nodes[idx];
          pressable(item, function () { x.c.setStep(idx); }, "Go to step " + (idx + 1));
        })(i);
      }
    },

    tooltip: function (x) {
      // Hover/focus wiring belongs to the loader (trigger: "hover");
      // the anchor still needs to be focusable for keyboard users.
      x.el.setAttribute("tabindex", "0");
      if ((x.opts.trigger || "hover") === "none") {
        pressable(x.el, function () { x.c.toggle(); }, "Toggle the hint");
      }
      x.btn("Toggle", function () { x.c.toggle(); }, "Show or hide the hint");
    },

    timeline: function (x) {
      var count = (x.opts.items || []).length;
      var n = 0;
      x.btn("Next", function () {
        n = Math.min(count, n + 1);
        x.c.reveal(n);
      }, "Reveal the next entry");
      var nodes = x.c.nodes || [];
      for (var i = 0; i < nodes.length; i++) {
        (function (idx) {
          // nodes entries are { row, dot, text } — the row is the
          // pressable surface.
          var item = nodes[idx].row || nodes[idx].item || nodes[idx];
          if (!item || !item.setAttribute) return;
          pressable(item, function () {
            n = idx + 1;
            x.c.reveal(n);
          }, "Reveal up to entry " + (idx + 1));
        })(i);
      }
    },

    highlight: function (x) {
      pressable(x.el, function () { x.c.toggle(); }, "Sweep the highlight");
      x.btn("Sweep", function () { x.c.toggle(); }, "Sweep or clear the highlight");
    },

    like: function (x) {
      // The host already toggles on click (that is the component's own
      // behaviour); the button is for the strip, where clicking a card
      // stage is not always obvious.
      x.btn("Like", function () { x.c.toggle(); }, "Like or unlike");
    },

    flip: function (x) {
      // An entrance plays once; the strip gets a replay so the motion is
      // observable without reloading the card.
      x.btn("Flip in", function () { x.c.reset(); x.c.play(); }, "Replay the flip-in entrance");
    },

    avatar: function (x) {
      // Presence is data: the strip walks the statuses so the ring change
      // is visible without hunting for a control that does not exist.
      var order = ["online", "busy", "away", "offline"];
      x.btn("Next status", function () {
        var next = order[(order.indexOf(x.c.presence()) + 1) % order.length];
        x.c.setPresence(next);
      }, "Cycle the presence status");
      if (x.c.discs && x.c.discs.length > 1) {
        pressable(x.el, function () { x.c.spread(!x.el.classList.contains("tav-spread")); },
          "Fan the avatar stack out");
      }
    },

    pagination: function (x) {
      x.btn("Next page", function () { x.c.next(); }, "Crawl the indicator to the next page");
    },

    shimmer: function (x) {
      x.btn("Shine", function () { x.c.stop(); x.c.sweep(); }, "Sweep the shine across once");
    },

    otp: function (x) {
      x.btn("Verify", function () { x.c.verify(); }, "Check the entered code");
      x.btn("Wrong code", function () {
        var wrong = [];
        for (var i = 0; i < (x.opts.length || 4); i++) wrong.push((i * 7 + 3) % 10);
        x.c.setValue(wrong.join(""));
        x.c.verify();
      }, "Fill an incorrect code and check it to see the error state");
      pressable(x.el, function () { x.c.reset(); }, "Clear the code");
    },

    rating: function (x) {
      // Read the value, then set a new one — the strip is the only way to
      // see the fill animation on demand without clicking the stars.
      x.btn("Rate 5", function () { x.c.set(5); }, "Fill all five stars");
      x.btn("Half step", function () { x.c.set(2.5); }, "Show a half-star fill");
    },

    reveal: function (x) {
      // In-view reveal only plays once; the strip is how you see it again.
      x.btn("Replay", function () { x.c.reset(); x.c.reveal(); }, "Reset and reveal again");
    },

    magnetic: function (x) {
      // Pointer-driven: the buttons give the same pull to touch/keyboard.
      x.btn("Pull", function () { x.c.pull(12, -8); }, "Lean it toward the top right");
      x.btn("Release", function () { x.c.release(); }, "Let it spring back");
    },

    beams: function (x) {
      x.btn("Re-measure", function () { x.c.refresh(); }, "Measure the nodes again and restart the light");
    },

    scrollprogress: function (x) {
      // The bar follows a real scroll; the strip drives that scroller so the
      // component can be judged without a mouse wheel.
      x.btn("Scroll panel", function () {
        var scroller = x.card && x.card.stage ? x.card.stage.querySelector(".tb-scroller") : null;
        if (!scroller) return;
        var atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
        scroller.scrollTop = atEnd ? 0 : scroller.scrollHeight;
        x.c.update();
      }, "Jump the panel to the other end");
    },

    textrotate: function (x) {
      x.btn("Next word", function () { x.c.next(); }, "Swap to the next word");
    },

    combobox: function (x) {
      x.btn("Focus", function () { x.c.focus(); x.c.open(); }, "Focus the input and open the list");
    },

    contextmenu: function (x) {
      // Right-click is the component's own trigger; touch and keyboard users
      // get the same menu from a button.
      x.btn("Open menu", function () { x.c.openAtCenter(); }, "Open the menu at the element's centre");
    },

    split: function (x) {
      x.btn("38 / 62", function () { x.c.setSize(38); }, "Reset the ratio");
      x.btn("65 / 35", function () { x.c.setSize(65); }, "Give the first pane more space");
    },

    chat: function (x) {
      x.btn("Replay", function () { x.c.replay(); }, "Play the message entrance again");
      x.btn("New text", function () {
        x.c.setText("Shipped at 4:10 — release notes attached.");
        x.c.replay();
      }, "Change the message and replay its entrance");
    },

    thread: function (x) {
      x.btn("New message", function () {
        x.c.append("<div style='background:#1c1b19;border:1px solid #33312c;border-radius:9px;padding:7px 10px'>Newest message, appended just now.</div>");
      }, "Append a message; the transcript follows only if you are at the bottom");
      x.btn("Jump to latest", function () { x.c.stick(); }, "Scroll to the newest message");
    },

    segment: function (x) {
      // Arrows and clicks are the component's own affordances; the strip
      // walks it for anyone judging the travel from a screenshot.
      x.btn("Next", function () { x.c.next(); }, "Slide the indicator one to the right");
      x.btn("Prev", function () { x.c.prev(); }, "Slide it back");
    },

    carousel: function (x) {
      // Dragging is the component's own affordance; the strip gives the
      // same move to anyone using a keyboard or watching a screenshot.
      x.btn("Next slide", function () { x.c.next(); }, "Snap to the next slide");
      x.btn("Previous slide", function () { x.c.prev(); }, "Snap back");
    },

    kbd: function (x) {
      // The real shortcut is listen:true, but a demo needs a button: press
      // the caps without reaching for the keyboard.
      x.btn("Press", function () { x.c.press(); }, "Press the caps");
      x.btn("Shift+Enter", function () {
        x.c.setKeys("Shift+Enter");
        global.setTimeout(function () { x.c.press(); }, 60);
      }, "Swap to another shortcut (nothing moves until it is pressed)");
    },

    tilt: function (x) {
      // Tilt is pointer-driven, so the strip leans it once for touch and
      // keyboard users who cannot hover.
      x.btn("Lean", function () {
        x.c.tilt(-7, 9);
        global.setTimeout(function () { x.c.flatten(); }, 900);
      }, "Lean the card and let it settle");
    },

    compare: function (x) {
      // Drag and arrow keys are the component's own affordances; the
      // strip gets a replay of the entrance and a nudge to the middle.
      x.btn("Replay", function () { x.c.play(); }, "Replay the divider's entrance");
    },

    zoom: function (x) {
      pressable(x.el, function () { x.c.toggle(); }, "Zoom the image");
    },

    banner: function (x) {
      // A banner's natural state on arrival is visible — it slid in
      // when the page loaded. Render it shown; the user dismisses it.
      if (x.c.show) x.c.show();
      x.btn("Show", function () { x.c.show(); }, "Show the banner again");
    },

    command: function (x) {
      escKey(x.card, function () { x.c.close(); });
    }
  };

  /* Generic one-shot handlers for scene parts — click the element and
   * it plays its own real behavior once. No loops, no scripts. */
  var GENERIC = {
    button: function (x) {
      var dur = x.opts.durationMs || 900;
      pressable(x.el, function () {
        x.c.begin();
        global.setTimeout(function () {
          if (live(x.card)) x.c.success();
        }, dur);
      }, "Run the action");
    },
    toast: function (x) {
      pressable(x.el, function () { x.c.begin(); }, "Show the toast");
      x.btn("Show toast", function () { x.c.begin(); }, "Show the toast");
      // A mockup may carry its own dismiss control — mark it with
      // data-dismiss and it wires to the loader's real dismiss().
      var xBtn = x.boxEl.querySelector("[data-dismiss]");
      if (xBtn) {
        xBtn.style.cursor = "pointer";
        xBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          if (live(x.card)) x.c.dismiss();
        });
      }
    },
    swap: function (x) {
      // A mockup may carry its own in-panel triggers ("Sign up" / "Log in").
      // Those swap the panels themselves — but the card-level pressable also
      // fires on the bubbled click, so the two swapped twice and landed back
      // on the panel you started on (the reported "clicking Sign up does
      // nothing"). Any click that started inside a trigger belongs to it.
      var triggerSels = [];
      var specs = x.opts.triggers || [];
      for (var i = 0; i < specs.length; i++) {
        if (specs[i] && specs[i].sel) triggerSels.push(specs[i].sel);
      }
      pressable(x.el, function (e) {
        var t = e && e.target;
        for (var s = 0; s < triggerSels.length; s++) {
          if (t && t.closest && t.closest(triggerSels[s])) return;
        }
        x.c.next();
      }, "Swap panels");
      x.btn("Swap", function () { x.c.next(); }, "Swap the panels");
    },
    countup: function (x) {
      // Rest at the real number — a zeroed stat reads as broken data.
      // The count-up plays on demand (click).
      if (x.c.finish) x.c.finish();
      pressable(x.el, function () { x.c.start(); }, "Count up");
    },
    shake: function (x) {
      pressable(x.el, function () { x.c.start(); }, "Shake");
    },
    confetti: function (x) {
      pressable(x.el, function () { x.c.play(); }, "Celebrate");
      x.btn("Celebrate", function () { x.c.play(); }, "Burst the confetti");
    },
    readmore: function (x) {
      pressable(x.el, function () { x.c.toggle(); }, "Toggle the disclosure");
    },
    waveform: function (x) {
      pressable(x.el, function () {
        if (x.c.value() >= 1) x.c.progress(0);
        if (x.c.isRunning()) x.c.pause(); else x.c.play();
      }, "Play or pause");
    },
    shuffle: function (x) {
      pressable(x.el, function () { x.c.shuffle(); }, "Shuffle the text");
    },
    typewriter: function (x) {
      // Click the line (or press Type) to write it again — the text
      // arrives in order, so re-typing is the natural replay.
      pressable(x.el, function () { x.c.clear(); x.c.type(); }, "Write the line again");
      x.btn("Type", function () { x.c.clear(); x.c.type(); }, "Write the line again");
    },
    progress: function (x) {
      var steps = [0.3, 0.6];
      var i = -1;
      pressable(x.el, function () {
        i += 1;
        if (i > steps.length) { i = 0; x.c.setProgress(0); return; }
        if (i === steps.length) { x.c.done(); return; }
        x.c.setProgress(steps[i]);
      }, "Change the progress");
    },
    tab: function (x) {
      // The loader already renders clickable labels when the config
      // provides `labels` (and wires their crawls itself) — wiring
      // them again here would fire two competing plays per click.
      // Only label-less rails get the fallback: click anywhere and
      // the underline advances to the next tab, its current position
      // read off the segment's dash pattern.
      if (x.el.querySelector(".orbit-loader-tab-label")) return;
      var tabs = Math.max(1, x.opts.tabs || 4);
      var segFrac = x.opts.segmentFraction != null ? x.opts.segmentFraction : 0.16;
      var idx = 0;
      pressable(x.el, function () { idx = (idx + 1) % tabs; goTo(idx); }, "Next tab");
      function goTo(target) {
        var seg = x.c.segment;
        var from = 0;
        if (seg) {
          var cs = global.getComputedStyle(seg);
          var parts = (cs.strokeDasharray || "0 0").split(/[\s,]+/);
          var total = (parseFloat(parts[0]) || 0) + (parseFloat(parts[1]) || 0);
          if (total > 0) from = -(parseFloat(cs.strokeDashoffset) || 0) / total;
        }
        x.c.play(from, (target + 0.5) / tabs - segFrac / 2);
      }
    }
  };


  PG.interactTables = { HANDLERS: HANDLERS, GENERIC: GENERIC };
})(typeof window !== "undefined" ? window : this);
