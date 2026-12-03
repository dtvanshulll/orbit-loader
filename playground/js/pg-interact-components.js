/*!
 * pg-interact-components: the handlers that make every Components-catalog demo
 * behave like its component.
 *
 * The root cause of "it looks complete but does nothing" was structural: the
 * interaction tables covered 26 styles, so every other component rendered its
 * preview and wired nothing. Each handler here binds the component's own
 * controls to its controller's real API — no new interaction model, no fake
 * state, no generic "do something" pattern. If a loader exposes a method, a
 * control calls it; if it exposes none, the control does not exist.
 *
 * Load order: after pg-interact-handlers.js (it reads PG.interactTables).
 */
(function (global) {
  "use strict";

  var doc = global.document;
  var tables = global.PG && global.PG.interactTables;
  if (!tables) return;
  // Resolved at call time: this file loads before pg-interact.js defines the
  // helpers, so capturing the function at load would capture undefined and
  // every handler would silently do nothing (which is how the first version of
  // this file shipped dead controls).
  function press(el, fn, label) {
    if (!el) return;
    var helpers = global.PG.interactHelpers || {};
    if (helpers.pressable) helpers.pressable(el, fn, label);
  }
  /* A hard bind for controls the loader created itself (a dialog's X, a
     banner's dismiss). pressable() defers to whatever was bound first, which is
     right for shared surfaces and wrong for a control that must answer. */
  function bind(el, fn, label) {
    if (!el || el.__tlBound) return;
    el.__tlBound = true;
    if (!el.hasAttribute("tabindex") && el.tagName !== "BUTTON") el.setAttribute("tabindex", "0");
    if (label && !el.getAttribute("aria-label")) el.setAttribute("aria-label", label);
    el.addEventListener("click", function (e) { e.stopPropagation(); fn(e); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); fn(e); }
    });
  }

  function esc(card, fn) {
    var helpers = global.PG.interactHelpers || {};
    if (helpers.escKey) helpers.escKey(card, fn);
  }

  function all(root, sel) {
    return root ? [].slice.call(root.querySelectorAll(sel)) : [];
  }

  function each(root, sel, fn) {
    var list = all(root, sel);
    for (var i = 0; i < list.length; i++) fn(list[i], i);
  }

  var EXTRA = {
    /* ---- overlays and menus ---- */

    contextmenu: function (x) {
      // The menu's rows are the action: clicking one closes the menu the way a
      // real context menu does, instead of leaving it open over the page.
      each(x.el, ".tcm-item", function (item) {
        press(item, function () { x.c.close(); }, (item.textContent || "Menu item").trim());
      });
      x.btn("Open menu", function () { if (x.c.openAtCenter) x.c.openAtCenter(); }, "Open the context menu");
    },

    menubar: function (x) {
      each(x.el, ".tmb-btn", function (b, i) {
        press(b, function () {
          if (x.c.isOpen && x.c.isOpen() && x.c.close) x.c.close();
          else x.c.openIndex(i);
        }, "Open menu " + (i + 1));
      });
      each(x.el, ".tmb-item", function (item) {
        press(item, function () { x.c.close(); }, (item.textContent || "Menu item").trim());
      });
      x.esc && x.esc(function () { x.c.close(); });
    },

    modal: function (x) {
      // Close is wired to the dialog's own X, so the button a user sees in the
      // panel is the one that closes it — not a strip action standing in.
      var xBtn = x.el.querySelector(".orbit-loader-modal-close");
      if (xBtn) bind(xBtn, function () { x.c.close(); }, "Close the dialog");
      x.btn("Open", function () { x.c.open(); }, "Open the dialog");
      x.esc && x.esc(function () { x.c.close(); });
    },

    drawer: function (x) {
      x.btn("Open", function () { x.c.open(); }, "Slide the panel in");
      x.btn("Close", function () { x.c.close(); }, "Slide the panel out");
      if (x.c.backdrop) {
        bind(x.c.backdrop, function () { x.c.close(); }, "Close the drawer");
      }
      esc(x.card, function () { x.c.close(); });
    },

    coachmark: function (x) {
      x.btn("Start tour", function () { x.c.show(); }, "Show the tour step");
      x.btn("Next", function () { x.c.next(); }, "Next step");
      x.btn("Finish", function () { x.c.finish(); }, "Finish the tour");
      esc(x.card, function () { if (x.c.finish) x.c.finish(); });
    },

    toaststack: function (x) {
      x.btn("Add toast", function () { x.c.push(); }, "Push a toast onto the stack");
      x.btn("Clear", function () { x.c.clear(); }, "Dismiss every toast");
    },

    creditcard: function (x) {
      bind(x.el, function () { x.c.flip(); }, "Flip the card");
      x.btn("Flip", function () { x.c.flip(); }, "Flip the card");
    },

    banner: function (x) {
      var xBtn = x.el.querySelector(".tb-x");
      if (xBtn) bind(xBtn, function () { x.c.dismiss(); }, "Dismiss the banner");
      x.btn("Show", function () { x.c.show(); }, "Show the banner");
    },

    /* ---- navigation ---- */

    breadcrumb: function (x) {
      each(x.el, ".tbc-link", function (link, i) {
        press(link, function () { x.c.set(i); }, "Go to " + (link.textContent || "").trim());
      });
      x.btn("Walk the trail", function () { x.c.play(); }, "Step through the trail");
    },

    scrolltop: function (x) {
      press(x.el, function () { x.c.goUp(); }, "Scroll back to the top");
      x.btn("Scroll up", function () { x.c.goUp(); }, "Scroll back to the top");
    },

    actionbar: function (x) {
      each(x.el, ".tab-act", function (b) {
        press(b, function () { x.c.hide(); }, (b.textContent || "Action").trim() + " the selected rows");
      });
      x.btn("Show", function () { x.c.show(); }, "Show the action bar");
    },

    menubutton: function (x) {
      x.btn("Open", function () { x.c.open(); }, "Open the menu");
    },

    /* ---- data ---- */

    sortable: function (x) {
      // Reordering is a drag in real use; a press moves the row one step so the
      // demo can be tried with a mouse, a finger or the keyboard.
      each(x.el, ".tso-row", function (row, i) {
        press(row, function () {
          var n = x.c.rows ? x.c.rows().length : 0;
          if (n > 1 && x.c.move) x.c.move(i, (i + 1) % n);
        }, "Move row " + (i + 1) + " down");
      });
      x.btn("Shuffle", function () {
        if (x.c.move && x.c.rows && x.c.rows().length > 1) x.c.move(0, x.c.rows().length - 1);
      }, "Reorder the list");
    },

    treeview: function (x) {
      // The rows already toggle themselves inside the loader, and a tree row is
      // not a button: making it pressable invented a control with no chrome of
      // its own (the design audit said so). The strip carries the bulk actions.
      x.btn("Expand all", function () { if (x.c.expandAll) x.c.expandAll(); }, "Expand every branch");
      x.btn("Collapse all", function () { if (x.c.collapseAll) x.c.collapseAll(); }, "Collapse every branch");
    },

    timeline: function (x) {
      each(x.el, ".tlt-item", function (item, i) {
        press(item, function () { if (x.c.reveal) x.c.reveal(i); }, "Reveal step " + (i + 1));
      });
      x.btn("Reveal all", function () { if (x.c.revealAll) x.c.revealAll(); }, "Reveal the whole timeline");
      x.btn("Reset", function () { if (x.c.reset) x.c.reset(); }, "Reset the timeline");
    },

    stepper: function (x) {
      each(x.el, ".tls-step", function (step, i) {
        press(step, function () { if (x.c.setStep) x.c.setStep(i); }, "Go to step " + (i + 1));
      });
      x.btn("Next", function () { if (x.c.next) x.c.next(); }, "Advance one step");
      x.btn("Back", function () { if (x.c.previous) x.c.previous(); }, "Go back one step");
    },

    /* ---- media ---- */

    carousel: function (x) {
      each(x.el, ".tc-viewport", function (v) {
        bind(v, function () { x.c.next(); }, "Next slide");
      });
      each(x.el, ".tc-arrow", function (b, i) {
        press(b, function () { if (i === 0) x.c.prev(); else x.c.next(); }, i === 0 ? "Previous slide" : "Next slide");
      });
      each(x.el, ".tc-dot", function (dot, i) {
        press(dot, function () { x.c.go(i); }, "Go to slide " + (i + 1));
      });
    },

    coverflow: function (x) {
      bind(x.el, function () { if (x.c.next) x.c.next(); }, "Next cover");
      each(x.el, ".tcf-card, .tcf-item", function (cardEl, i) {
        press(cardEl, function () { if (x.c.set) x.c.set(i); }, "Bring card " + (i + 1) + " forward");
      });
      x.btn("Next", function () { if (x.c.next) x.c.next(); }, "Next cover");
      x.btn("Previous", function () { if (x.c.prev) x.c.prev(); }, "Previous cover");
    },

    compare: function (x) {
      x.btn("Replay", function () { if (x.c.play) x.c.play(); }, "Sweep the comparison");
      x.btn("50/50", function () { if (x.c.set) x.c.set(0.5); }, "Split the comparison evenly");
    },

    /* ---- actions ---- */

    linkunderline: function (x) {
      // Underline crawling is a hover/focus affordance — there is no click
      // behaviour to fake. Focus is how a keyboard user gets it, so the handler
      // makes the link focusable and lets the loader's own hover state answer.
      // The loader can mount on the link itself or on its container; handle
      // both, or the handler silently wires nothing (which is what a probe
      // caught here).
      var links = x.el.tagName === "A" ? [x.el] : [].slice.call(x.el.querySelectorAll("a"));
      links.forEach(function (a) {
        if (!a.hasAttribute("tabindex")) a.setAttribute("tabindex", "0");
        // A click focuses a real link, and this component's underline is its
        // focus state — so the press is honest rather than decorative.
        a.addEventListener("click", function (e) { e.preventDefault(); a.focus(); });
        a.addEventListener("focus", function () { a.classList.add("is-active"); });
        a.addEventListener("blur", function () { a.classList.remove("is-active"); });
      });
    },

    iconbutton: function (x) {
      press(x.el, function () { x.c.press(); }, "Press the icon button");
    },

    ripplebutton: function (x) {
      press(x.el, function (e) {
        if (x.c.ripple) x.c.ripple(e);
      }, "Press and watch the ripple");
    },

    sharebar: function (x) {
      /* The style binds its own trigger toggle - pressing it here too
         double-bound the open (the FAB lesson). The share targets are
         the handler's job: the style never wires them. */
      each(x.el, ".tsb-target", function (t) {
        press(t, function () { x.c.close(); }, "Share to " + (t.textContent || "target").trim());
      });
    },

    iconswap: function (x) {
      /* The style moves the consumer's markup into face A and swaps on
         toggle() only - it binds no click of its own, so without this the
         demo button did nothing and both icons sat stacked. */
      pressable(x.el, function () { x.c.toggle(); }, "Swap the icon");
    },

    emptystate: function (x) {
      press(x.el, function () { if (x.c.play) x.c.play(); }, "Play the empty state");
    },

    /* ---- fields ---- */

    maskinput: function (x) {
      if (x.c.input) {
        x.c.input.addEventListener("input", function () {
          if (x.c.set) x.c.set(x.c.input.value);
        });
        x.c.input.addEventListener("change", function () {
          if (x.c.set) x.c.set(x.c.input.value);
        });
      }
      x.btn("Format a sample", function () { if (x.c.set) x.c.set("1234567890"); }, "Fill the field");
    },

    stepperinput: function (x) {
      each(x.el, ".tsi-btn", function (b, i) {
        press(b, function () {
          var v = Number(x.c.value ? x.c.value() : 0) || 0;
          if (x.c.set) x.c.set(v + (i === 0 ? -1 : 1));
        }, i === 0 ? "Decrease" : "Increase");
      });
      if (x.c.field) {
        var apply = function () { if (x.c.set) x.c.set(Number(x.c.field.value) || 0); };
        x.c.field.addEventListener("input", apply);
        x.c.field.addEventListener("change", apply);
      }
    },

    taginput: function (x) {
      if (x.c.field) {
        x.c.field.addEventListener("keydown", function (e) {
          if (e.key !== "Enter") return;
          e.preventDefault();
          var text = x.c.field.value.trim();
          if (text && x.c.add) x.c.add(text);
        });
      }
      each(x.el, ".tti-remove", function (b, i) {
        press(b, function () { if (x.c.remove) x.c.remove(i); }, "Remove tag " + (i + 1));
      });
    },

    cookiebar: function (x) {
      each(x.el, ".tcb-btn", function (b) {
        press(b, function () { if (x.c.dismiss) x.c.dismiss(); else if (x.c.close) x.c.close(); },
          (b.textContent || "Choose").trim());
      });
    },

    subscribe: function (x) {
      // x.c.submit is the controller method, not the element — the button is
      // found in the demo, which is what a user clicks.
      var submitBtn = x.el.querySelector(".tsub-submit");
      if (submitBtn) press(submitBtn, function () { if (x.c.submit) x.c.submit(); }, "Join the list");
    },

    gooeymorph: function (x) {
      if (x.c.button) press(x.c.button, function () { x.c.toggle(); }, "Open the search");
      if (x.c.input) {
        x.c.input.addEventListener("input", function () {
          if (x.c.query) x.c.query(x.c.input.value);
        });
      }
    },

    slider: function (x) {
      // A slider is dragged, but a tap should also move the thumb — that is
      // what a phone user does before dragging.
      if (x.c.row && x.c.set) {
        press(x.c.row, function (e) {
          var r = x.c.row.getBoundingClientRect();
          if (!r.width) return;
          var pct = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
          x.c.set(Math.round(pct * 100));
        }, "Set the volume");
      }
      x.btn("Half", function () { if (x.c.set) x.c.set(50); }, "Set the slider to the middle");
    },

    compare: function (x) {
      bind(x.el, function () { if (x.c.play) x.c.play(); }, "Sweep the comparison");
      x.btn("Replay", function () { if (x.c.play) x.c.play(); }, "Sweep the comparison");
      x.btn("50/50", function () { if (x.c.set) x.c.set(0.5); }, "Split the comparison evenly");
    },

    dropzone: function (x) {
      bind(x.el, function () { if (x.c.reset) x.c.reset(); }, "Reset the drop zone");
      x.btn("Reset", function () { if (x.c.reset) x.c.reset(); }, "Clear the drop zone");
    },

    split: function (x) {
      // The divider is dragged; a click evens the panes, which is the gesture a
      // keyboard user can repeat without a drag.
      var divider = x.el.querySelector(".tsplit-divider");
      if (divider) bind(divider, function () { if (x.c.setSize) x.c.setSize(0.5); }, "Even the panes");
    },

    thread: function (x) {
      each(x.el, ".tth-jump", function (b) {
        press(b, function () { if (x.c.stick) x.c.stick(); }, "Jump to the newest message");
      });
      x.btn("New message", function () {
        if (x.c.append) x.c.append("<div style='background:#1c1b19;border:1px solid #33312c;border-radius:9px;padding:7px 10px'>Newest message, appended just now.</div>");
      }, "Append a message");
    }
  };

  // These replace the partial handlers in pg-interact-handlers.js rather than
  // deferring to them: a handler that wires one control out of four is the bug
  // this pass exists to remove, and keeping it because "a handler exists" is
  // how the gap survived in the first place.
  for (var key in EXTRA) {
    tables.HANDLERS[key] = EXTRA[key];
  }
})(typeof window !== "undefined" ? window : this);
