/*!
 * pg-interact-displays: controls for the components that were listed as
 * "display-only" — determinate meters, status dots, tickers, one-shot reveals.
 *
 * These are not buttons, and pretending they are would be wrong. But each one
 * holds a *value*, a *state* or a *one-shot* that a developer wants to try, and
 * every one of these loaders already exposes the method for it (set, next,
 * play, sweep, reveal, press). A card whose component has those methods and no
 * way to call them is the same defect as a dead button, in a quieter form.
 *
 * Rules kept: no new state is invented, no control exists that the controller
 * cannot honour, and nothing here loops for decoration.
 *
 * Load order: after pg-interact-components.js (it extends the same table).
 */
(function (global) {
  "use strict";

  var tables = global.PG && global.PG.interactTables;
  if (!tables) return;

  function press(el, fn, label) {
    if (!el) return;
    var helpers = global.PG.interactHelpers || {};
    if (helpers.pressable) helpers.pressable(el, fn, label);
  }

  var DISPLAY = {
    meter: function (x) {
      x.btn("30%", function () { x.c.set(30); }, "Set the meter to 30");
      x.btn("75%", function () { x.c.set(75); }, "Set the meter to 75");
      x.btn("95%", function () { x.c.set(95); }, "Set the meter to 95");
    },

    progressring: function (x) {
      x.btn("25%", function () { x.c.set(25); }, "Set the dial to 25");
      x.btn("100%", function () { x.c.set(100); }, "Complete the dial");
    },

    progresspills: function (x) {
      x.btn("Next step", function () {
        var done = x.c.done ? x.c.done() : 0;
        x.c.set(done + 1);
      }, "Advance the step");
      x.btn("Restart", function () { x.c.set(0); }, "Back to the first step");
    },

    statusdot: function (x) {
      var order = ["online", "busy", "away", "offline"];
      // The dot is 8px: making it pressable created a target the design audit
      // rejects, correctly. The strip button is the control; the dot is a mark.

      x.btn("Next state", function () {
        var now = x.c.state ? x.c.state() : "online";
        var i = order.indexOf(now);
        x.c.set(order[(i + 1) % order.length]);
      }, "Cycle the presence state");
    },

    countdown: function (x) {
      x.btn("Restart", function () { x.c.start(); }, "Run the countdown again");
      x.btn("10s", function () { x.c.set(10); }, "Set the clock to ten seconds");
    },

    ticker: function (x) {
      x.btn("Pause", function () { x.c.stop(); }, "Stop the stream");
      x.btn("Play", function () { x.c.start(); }, "Start the stream");
    },

    sparkline: function (x) {
      x.btn("Draw again", function () { x.c.play(); }, "Redraw the line");
    },

    reveal: function (x) {
      press(x.el, function () { if (x.c.start) x.c.start(); }, "Reveal the section again");
      x.btn("Replay", function () { x.c.reset(); x.c.start(); }, "Reveal from the top");
      x.btn("Reset", function () { x.c.reset(); }, "Back to the hidden state");
    },

    flip: function (x) {
      press(x.el, function () { x.c.play(); }, "Flip the card");
      x.btn("Flip", function () { x.c.play(); }, "Flip the card");
      x.btn("Reset", function () { x.c.reset(); }, "Back to the front");
    },

    shimmer: function (x) {
      x.btn("Sweep", function () { x.c.sweep(); }, "Run one shine");
    },

    alert: function (x) {
      press(x.el, function () { x.c.play(); }, "Draw the accent edge again");
      x.btn("Replay edge", function () { x.c.play(); }, "Draw the accent edge again");
    },

    lift: function (x) {
      press(x.el, function () {
        if (x.c.isLifted && x.c.isLifted()) x.c.settle(); else x.c.lift();
      }, "Lift the card");
    },

    textrotate: function (x) {
      press(x.el, function () { x.c.next(); }, "Next word");
      x.btn("Next word", function () { x.c.next(); }, "Next word");
    },

    quotefade: function (x) {
      press(x.el, function () { x.c.next(); }, "Next quote");
      x.btn("Next quote", function () { x.c.next(); }, "Next quote");
    },

    textmask: function (x) {
      x.btn("Replay", function () { x.c.reset(); x.c.play(); }, "Run the mask again");
    },

    charflip: function (x) {
      press(x.el, function () { x.c.play(); }, "Flip the letters");
      x.btn("Replay", function () { x.c.play(); }, "Flip the letters again");
      x.btn("Change text", function () { x.c.setText("ORBIT"); }, "Flip in a different word");
    },

    wordmorph: function (x) {
      press(x.el, function () { x.c.next(); }, "Morph to the next word");
      x.btn("Next word", function () { x.c.next(); }, "Morph to the next word");
    },

    letterstagger: function (x) {
      press(x.el, function () { x.c.play(); }, "Stagger the letters");
      x.btn("Replay", function () { x.c.play(); }, "Stagger the letters again");
    },

    pixeldissolve: function (x) {
      press(x.el, function () { x.c.reveal(); }, "Dissolve the image in");
      x.btn("Dissolve", function () { x.c.reveal(); }, "Dissolve the image in");
      x.btn("Reset", function () { x.c.reset(); }, "Back to the pixel blocks");
    },

    kbd: function (x) {
      press(x.el, function () { x.c.press(); }, "Press the key");
      x.btn("Press", function () { x.c.press(); }, "Press the key");
      x.btn("Cmd+K", function () { x.c.setKeys("Cmd+K"); }, "Switch to a two-key chord");
    },

    avatar: function (x) {
      var states = ["online", "busy", "away", "offline"];
      press(x.el, function () {
        var now = x.c.presence ? x.c.presence() : "online";
        x.c.setPresence(states[(states.indexOf(now) + 1) % states.length]);
      }, "Cycle the presence ring");
      x.btn("Next presence", function () {
        var now = x.c.presence ? x.c.presence() : "online";
        x.c.setPresence(states[(states.indexOf(now) + 1) % states.length]);
      }, "Cycle the presence ring");
      x.btn("Spread", function () { if (x.c.spread) x.c.spread(); }, "Fan the stack out");
    },

    beams: function (x) {
      press(x.el, function () { if (x.c.refresh) x.c.refresh(); }, "Redraw the connections");
      x.btn("Redraw", function () { if (x.c.refresh) x.c.refresh(); }, "Redraw the connections");
    },

    notificationbadge: function (x) {
      x.btn("+1", function () {
        var v = Number(x.c.value ? x.c.value() : 0) || 0;
        x.c.set(v + 1);
      }, "Add one notification");
      x.btn("Clear", function () { x.c.set(0); }, "Clear the badge");
    },

    scrollprogress: function (x) {
      // The bar reads the page's scroll; in a demo box there is nothing to
      // scroll, so the control sets a value the way a scroll would.
      x.btn("40%", function () { if (x.c.update) x.c.update(40); }, "Show the bar at 40%");
      x.btn("100%", function () { if (x.c.update) x.c.update(100); }, "Show the bar complete");
    }
  };

  // Extend, never replace: the components file already owns the interactive
  // styles, and a second table that overwrites it would undo that work.
  for (var key in DISPLAY) {
    if (!tables.HANDLERS[key]) tables.HANDLERS[key] = DISPLAY[key];
  }
})(typeof window !== "undefined" ? window : this);
