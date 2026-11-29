/*
 * audit-scenarios — Phase 24 lifecycle checks that a static probe cannot
 * see: does a card survive Tune, Reset, a section switch, scrolling away
 * and back, and a resize?
 *
 * window.__scenario(name) runs one scenario against a named card and
 * returns what it observed. Each one reproduces a real user path from
 * the audit brief.
 */
(function () {
  "use strict";

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function cardNamed(name) {
    var cards = window.__playgroundDebug.cards;
    for (var i = 0; i < cards.length; i++) if (cards[i].cfg.name === name) return cards[i];
    return null;
  }
  function animsOf(card) {
    try { return card.stage.getAnimations({ subtree: true }); } catch (e) { return []; }
  }
  /* A card is "moving" if either the WAAPI subtree is running or the
     controller says so — rAF-driven styles (dot, orbit) have no
     animations to count, and one-shot styles rest between cycles. */
  function runningOf(card) {
    var live = animsOf(card).filter(function (a) { return a.playState === "running"; }).length;
    var c = card.controller;
    if (c && typeof c.isRunning === "function" && c.isRunning()) return live + 1;
    return live;
  }
  function alive(card) {
    var c = card.controller;
    return !!(c && (typeof c.isRunning !== "function" || c.isRunning() || animsOf(card).length));
  }

  var scenarios = {
    /* switch to the Tune tab and back to Code — the demo must not restart */
    tune: function (name) {
      var card = cardNamed(name);
      if (!card) return Promise.resolve("missing");
      var tabs = card.el.querySelectorAll(".pg-tab");
      var log = {};
      card.stage.scrollIntoView({ block: "center", behavior: "instant" });
      return wait(300).then(function () {
        log.before = runningOf(card);
        log.defaultTab = card.tabs ? card.tabs.current() : null;
        if (tabs.length < 2) { log.note = "no tabs"; return log; }
        tabs[1].click();
        return wait(350).then(function () {
          log.tuneSelected = tabs[1].getAttribute("aria-selected");
          log.panelVisible = !card.tunePanel.hidden;
          log.openRunning = runningOf(card);
          log.liveWhileOpen = !!card.live;
          tabs[0].click();
          return wait(350).then(function () {
            log.codeSelected = tabs[0].getAttribute("aria-selected");
            log.closedRunning = runningOf(card);
            log.liveAfter = !!card.live;
            return log;
          });
        });
      });
    },

    /* the card's own Reset control */
    reset: function (name) {
      var card = cardNamed(name);
      if (!card) return Promise.resolve("missing");
      card.stage.scrollIntoView({ block: "center", behavior: "instant" });
      return wait(300).then(function () {
        var btn = card.el.querySelector(".pg-actions .pg-reset");
        var before = runningOf(card);
        if (!btn) return { note: "no reset button", before: before };
        btn.click();
        return wait(400).then(function () {
          return { before: before, after: runningOf(card), live: !!card.live, alive: alive(card) };
        });
      });
    },

    /* leave the destination and come back */
    dest: function (name) {
      var card = cardNamed(name);
      if (!card) return Promise.resolve("missing");
      var tabs = document.querySelectorAll("#pg-dest-tabs [data-dest]");
      var log = {};
      card.stage.scrollIntoView({ block: "center", behavior: "instant" });
      return wait(300).then(function () {
        log.before = runningOf(card);
        tabs[2].click();                       // blocks
        return wait(500).then(function () {
          log.awayLive = !!card.live;
          tabs[0].click();                     // animations
          return wait(600).then(function () {
            card.stage.scrollIntoView({ block: "center", behavior: "instant" });
            return wait(500).then(function () {
              log.backLive = !!card.live;
              log.backRunning = runningOf(card);
              log.html = card.stage.innerHTML.length;
              return log;
            });
          });
        });
      });
    },

    /* scroll far away, then back */
    scroll: function (name) {
      var card = cardNamed(name);
      if (!card) return Promise.resolve("missing");
      card.stage.scrollIntoView({ block: "center", behavior: "instant" });
      var log = {};
      return wait(300).then(function () {
        log.before = runningOf(card);
        window.scrollTo(0, 0);
        return wait(900).then(function () {
          log.awayLive = !!card.live;
          card.stage.scrollIntoView({ block: "center", behavior: "instant" });
          return wait(600).then(function () {
            log.backLive = !!card.live;
            log.backRunning = runningOf(card);
            return log;
          });
        });
      });
    },

    /* a viewport resize while the card is on screen */
    resize: function (name) {
      var card = cardNamed(name);
      if (!card) return Promise.resolve("missing");
      card.stage.scrollIntoView({ block: "center", behavior: "instant" });
      return wait(300).then(function () {
        var before = runningOf(card);
        window.dispatchEvent(new Event("resize"));
        return wait(400).then(function () {
          return { before: before, after: runningOf(card), live: !!card.live, html: card.stage.innerHTML.length };
        });
      });
    }
  };

  window.__scenario = function (name, cardName) {
    return scenarios[name](cardName);
  };
  window.__scenarioList = Object.keys(scenarios);
})();
