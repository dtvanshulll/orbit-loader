/*!
 * pg-interact — interaction-first mode for the Components and Blocks
 * destinations. Animations are something you watch; components and
 * blocks are something you use. This module:
 *
 *   1. gates which cards are interaction-first (everything outside the
 *      Animations destination),
 *   2. decides autoStart per style — ambient indicators (spinners,
 *      breathing rings, typing dots) keep playing because they are a
 *      state, not a scripted sequence; every one-shot style starts
 *      silent and waits for the user,
 *   3. wires each rendered part to its real interaction — clicking the
 *      dropdown opens it, typing fills the field, the stepper's Next
 *      advances — using the loaders' own public methods, and
 *   4. adds a slim "try it" strip (primary action + Reset) so every
 *      interactive card has an obvious, keyboard-reachable affordance
 *      even when its mockup has no natural trigger.
 *
 * Part of the playground; see pg-data.js for the module map.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var doc = global.document;

  /* Styles whose animation IS a continuous ambient state. Inside an
   * interaction-first card these keep running — freezing a dashboard's
   * spinner or a profile's presence ring reads as broken, and a loop
   * that never advances a state is not a scripted demo. */
  // shimmer is ambient too: a shine that runs while the card is on screen
  // is an attention state (a "live" button, a recommended tier), not a
  // scripted demo — freezing it left those blocks looking static.
  var AMBIENT = { orbit: 1, dot: 1, pulse: 1, chase: 1, ripple: 1, typing: 1, handshake: 1, skeleton: 1, marquee: 1, shimmer: 1,
    /* textilluminate is scroll-driven: its input is the reader's own
       scrolling, which exists on this page — gating it froze the sentence
       fully lit and the effect never demonstrated. */
    textilluminate: 1 };

  /* Styles whose *entrance is their resting state*: they are one-shot,
   * but if they do not play on arrival the card is empty (a flip card
   * parked edge-on, a typewriter with a blank line, a live counter
   * sitting at 0). They start on arrival and stay put afterwards, which
   * is exactly what a component preview needs — the strip still offers
   * a replay. */
  // Styles whose entrance IS their resting state: they play on arrival and
  // then hold. Reveal enters on first view by definition, and text rotate is
  // a live slot — silencing either would leave a blank or frozen card.
  var ARRIVAL = { flip: 1, typewriter: 1, countup: 1, avatar: 1, reveal: 1, textrotate: 1, beams: 1,
    ticker: 1, countdown: 1, quotefade: 1, progressring: 1,
    /* textmask: the mask travelling across the words IS the demo — gated
       silence left the card as plain text with no effect at all
       ("nothing happening"). */
    textmask: 1 };

  /** True when this card must wait for the user (Components, Blocks). */
  function gates(cfg) {
    return !!(PG.destOfCard && cfg && PG.destOfCard(cfg) !== "animations");
  }

  /** autoStart for one style inside an interaction-first card:
      false to silence the demo loop, null to leave the style's own
      default (ambient styles keep playing). */
  function autoStartFor(style) {
    if (ARRIVAL[style]) return null;   // plays on arrival; then holds
    return AMBIENT[style] ? null : false;
  }

  function live(card) { return !!(card && card.live); }

  /* ---- small helpers ---- */

  /* The thing a click is actually for. A single-style card renders its demo
     straight into the box, so binding the box made the whole stage a button:
     clicking the empty part of a demo started the animation. What a person
     means when they click is the control. */
  var CONTROL_SEL = "button, a[href], input, select, textarea, [role='button'], " +
    "[role='checkbox'], [role='switch'], [role='tab'], [role='radio'], [data-dismiss]";

  function controlIn(root) {
    if (!root || !root.querySelectorAll) return null;
    var found = root.querySelectorAll(CONTROL_SEL);
    for (var i = 0; i < found.length; i++) {
      var el = found[i];
      if (el === root) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;              // a stub is not a target
      if (el.closest && el.closest("[aria-hidden='true']")) continue;
      return el;
    }
    return null;
  }

  // Make a mockup element genuinely pressable: focusable, announced,
  // clickable, and keyboard-activatable with Enter or Space. When the element
  // is a whole card box, the press lands on the control inside it if there is
  // one; with no control, the backdrop itself stays inert and only the
  // component's own content answers.
  function pressable(el, fn, label) {
    if (!el || el.__tlPress) { if (el) el.__tlPress = fn; return; }
    el.__tlPress = fn;
    var control = el.__tlWholeBox ? el.__tlControl : null;
    /* The element bound here is the component itself (the renderer passes the
       mount element), so pressing it is correct as-is: clicks on the stage that
       surrounds it never reach this listener. Marking an inner span pressable
       instead only invented controls the design audit then failed for having no
       chrome of their own. */
    var target = control || el;
    target.setAttribute("tabindex", "0");
    target.setAttribute("role", "button");
    if (label) target.setAttribute("aria-label", label);
    target.style.cursor = "pointer";
    target.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!control && e.target === el && !el.__tlAllowBackdrop && el.__tlWholeBox) return; // a backdrop is not a button
      fn(e);
    });
    target.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault(); fn(e);
      }
    });
  }

  /* ---- per-card global listeners (Esc handling), cleaned up on
     re-render and deactivate so destroyed controllers never listen ---- */

  function onGlobal(card, fn) {
    card.__interactOff = card.__interactOff || [];
    card.__interactOff.push(fn);
  }
  function escKey(card, fn) {
    var handler = function (e) {
      if (live(card) && e.key === "Escape") fn(e);
    };
    doc.addEventListener("keydown", handler);
    onGlobal(card, function () { doc.removeEventListener("keydown", handler); });
  }

  /* ---- the "try it" strip ----
   * An interaction-first card's primary actions live in the card's
   * existing action row (left of the spacer, opposite Tune) so the
   * card bottom stays one quiet row instead of growing a second ragged
   * one. Cards without an action row fall back to a standalone strip
   * under the showcase. Reset is NOT offered here — the action row's
   * own Reset stays visible on interactive cards and restores both
   * options and demo state. */

  function ensureStrip(card) {
    // Only a standalone fallback strip gets removed here — when the
    // buttons live in the card's shared action row, that row must
    // survive re-renders (removing it would strip the card of its
    // Reset and Tune controls entirely).
    if (card.tryStrip && card.tryStrip.parentNode &&
        card.tryStrip.classList.contains("pg-try")) {
      card.tryStrip.parentNode.removeChild(card.tryStrip);
    }
    var actions = card.el.querySelector(".pg-actions");
    if (actions) {
      // Re-renders rebuild the wiring; the shared row must not
      // accumulate stale try-buttons from the previous render.
      var stale = actions.querySelectorAll(".pg-try-btn");
      for (var s = 0; s < stale.length; s++) {
        stale[s].parentNode.removeChild(stale[s]);
      }
    }
    var offered = { allow: true };
    var host;
    if (actions && actions.querySelector(".pg-actions-spacer")) {
      host = actions;
      host.classList.add("has-try");
    } else {
      host = doc.createElement("div");
      host.className = "pg-try";
      host.setAttribute("role", "toolbar");
      host.setAttribute("aria-label", "Try this demo");
      var showcase = card.el.querySelector(".pg-showcase");
      if (showcase && showcase.parentNode) {
        showcase.parentNode.insertBefore(host, showcase.nextSibling);
      }
    }
    card.tryStrip = host;
    var addAction = function (label, fn, title) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "pg-action pg-try-btn";
      b.textContent = label;
      if (title) { b.title = title; b.setAttribute("aria-label", title); }
      b.addEventListener("click", function () { if (live(card)) fn(); });
      if (host === actions) {
        actions.insertBefore(b, actions.querySelector(".pg-actions-spacer"));
      } else {
        host.appendChild(b);
      }
      return b;
    };
    return {
      el: host,
      fallback: host !== actions,
      btn: function (label, fn, title) {
        if (!offered.allow) return;
        if (card.cfg.parts) offered.allow = false;
        return addAction(label, fn, title);
      },
      reset: addAction
    };
  }

  /* ---- form-level validation ----
   * A scene may declare `form: { submit: "<selector>" }`. Its button
   * part stops being a plain demo trigger and becomes a real submit:
   * empty required fields fail the button and mark each empty input's
   * error state; filled fields run the submit sequence. This is the
   * difference between a mockup that plays and a form that behaves. */

  function wireForm(card, boxEl, infos, strip) {
    var form = card.cfg.form;
    if (!form || !form.submit) return;
    var submit = boxEl.querySelector(form.submit);
    if (!submit) return;
    var btnC = null, btnDur = 900, fields = [];
    for (var i = 0; i < infos.length; i++) {
      var inf = infos[i];
      if (inf.style === "button" && (inf.el === submit || inf.el.contains(submit))) {
        btnC = inf.c;
        btnDur = (inf.opts && inf.opts.durationMs) || 900;
        inf.suppress = true; // the generic button handler would double-fire
      } else if (inf.style === "input") {
        fields.push(inf);
      }
    }
    if (!btnC) return;
    function submitForm() {
      var empty = [];
      for (var f = 0; f < fields.length; f++) {
        var v = fields[f].el.querySelector(".orbit-loader-input-value");
        if (!v || !v.textContent) empty.push(fields[f].c);
      }
      if (empty.length) {
        btnC.fail();
        for (var e = 0; e < empty.length; e++) empty[e].error();
        return;
      }
      btnC.begin();
      global.setTimeout(function () {
        if (live(card)) btnC.success();
      }, btnDur);
    }
    pressable(submit, submitForm, "Submit the form");
    strip.btn("Submit", submitForm, "Submit the form");
  }

  /* ---- animations: the box is the control ----
   * A looping demo is the stage itself — there is no button inside it, and a
   * person who clicks the stage means "show me again". So the whole box
   * replays it: pointer anywhere inside, Enter or Space when it has focus.
   * Components never get this; their press belongs to their control.
   */
  function replay(card, infos) {
    var played = false;
    for (var i = 0; i < infos.length; i++) {
      var c = infos[i].c;
      if (!c) continue;
      if (typeof c.restart === "function") { c.restart(); played = true; }
      else if (typeof c.play === "function") { c.play(); played = true; }
      else if (typeof c.start === "function") { c.start(); played = true; }
    }
    if (!played && PG.render) PG.render(card);   // nothing to call: start over
  }

  function wireReplay(card, boxEl, infos) {
    if (!PG.destOfCard || PG.destOfCard(card.cfg) !== "animations") return;
    if (controlIn(boxEl)) return;                 // the demo's own control is the target
    if (boxEl.__tlReplay) return;
    boxEl.__tlReplay = true;
    boxEl.__tlWholeBox = true;
    boxEl.__tlAllowBackdrop = true;
    boxEl.setAttribute("tabindex", "0");
    boxEl.setAttribute("role", "button");
    boxEl.setAttribute("aria-label", "Replay the animation");
    // The counter is how a test proves the press landed on the box, not on a
    // child that happened to be under the pointer.
    boxEl.addEventListener("click", function () {
      boxEl.__tlReplayCount = (boxEl.__tlReplayCount || 0) + 1;
      if (live(card)) replay(card, infos);
    });
    boxEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        boxEl.__tlReplayCount = (boxEl.__tlReplayCount || 0) + 1;
        if (live(card)) replay(card, infos);
      }
    });
  }

  /* ---- arm / disarm ---- */

  function wireOne(card, boxEl, info, strip) {
    // Static fills (data-table bars, meters) have nothing to trigger.
    if (info.static) return;
    // A part bound to the whole scene container would turn every click
    // anywhere into an action — too broad; single-style cards bind the box
    // itself. That case now resolves the box's real control (or leaves the
    // backdrop inert), so a card stops being one giant button.
    if (card.cfg.parts && info.el === boxEl) return;
    if (info.el === boxEl) {
      info.el.__tlWholeBox = true;
      // Animations are the stage: anywhere in the box starts them, which is
      // what a looping demo promises. A component is a control inside a box —
      // there the press belongs to the control, and the backdrop is inert.
      var dest = PG.destOfCard ? PG.destOfCard(card.cfg) : "components";
      info.el.__tlAllowBackdrop = dest === "animations";
      info.el.__tlControl = dest === "animations" ? null : controlIn(boxEl);
    }
    var tables = PG.interactTables || {};
    var h = (tables.HANDLERS && tables.HANDLERS[info.style]) || (tables.GENERIC && tables.GENERIC[info.style]);
    if (!h) return;
    try {
      h({
        card: card, boxEl: boxEl, el: info.el, c: info.c, opts: info.opts || {},
        btn: function (label, fn, title) {
          return strip.btn(label, fn, title);
        }
      });
    } catch (e) {
      // One miswired handler must never abort the render pass — later
      // cards would all keep empty stages. Log it and move on.
      if (global.console && global.console.warn) {
        global.console.warn("interact: handler for " + info.style + " failed on " + (card.cfg.name || "card") + ": " + e.message);
      }
    }
  }

  /** Wire one rendered card for interaction. `infos` lists every
      rendered part ({style, el, c, opts, static}); single-style cards
      pass one entry. Called from pg-render after the controllers exist. */
  function arm(card, boxEl, infos) {
    if (!infos || !infos.length) return;
    // Animations are armed before the gates: a looping loader declares no
    // interaction gate, and the box-wide replay is still theirs to offer.
    wireReplay(card, boxEl, infos);
    if (!gates(card.cfg)) return;
    var strip = ensureStrip(card);
    // Form scenes first: the submit button claims the strip and
    // suppresses its own generic handler.
    if (card.cfg.form) wireForm(card, boxEl, infos, strip);
    for (var i = 0; i < infos.length; i++) {
      if (infos[i].suppress) continue;
      wireOne(card, boxEl, infos[i], strip);
    }
    // Reset is NOT added here: every card already owns one in its own action
    // row (pg-card), which restores the options as well as the demo state.
    // Adding a second "Reset" to the try strip printed the same word twice on
    // one card — one control, one job.
  }

  /** Drop global listeners before a card's stage is destroyed or
      rebuilt. The strip stays put — deactivated cards are offscreen,
      and pulling the row would make the page jump while you scroll.
      Its buttons no-op via the live() guard; the next render rebuilds
      the strip fresh. */
  function disarm(card) {
    var offs = card.__interactOff || [];
    for (var i = 0; i < offs.length; i++) offs[i]();
    card.__interactOff = [];
  }

  // Helpers the handler tables (pg-interact-handlers.js) reach back
  // into — kept internal, one object, not part of the public surface.
  PG.interactHelpers = { pressable: pressable, live: live, escKey: escKey };

  PG.interact = {
    gates: gates,
    autoStartFor: autoStartFor,
    arm: arm,
    disarm: disarm
  };
})(typeof window !== "undefined" ? window : this);
