/*
 * audit-probe — Phase 24 health probe. Injected into the live playground
 * to measure what every card actually does on its own, with no clicks:
 *
 *   live        the card is currently rendered (lazy activation)
 *   html        how much markup the stage holds (0 = blank stage)
 *   anims       WAAPI animations in the stage subtree
 *   running     how many of those are actually running
 *   cssAnims    CSS animations/transitions currently running
 *   hidden      descendants that are invisible (opacity 0 / hidden)
 *   isRunning   the controller's own answer, when it has one
 *
 * window.__audit(from, to) walks a slice of the catalog, scrolling each
 * card into view first so lazy activation has rendered it.
 */
(function () {
  "use strict";

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function cssRunning(el) {
    var n = 0;
    var all = el.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var cs = getComputedStyle(all[i]);
      if (cs.animationName && cs.animationName !== "none" && cs.animationPlayState === "running") n++;
      if (cs.transitionProperty && cs.transitionProperty !== "none" && cs.transitionDuration !== "0s") n++;
    }
    return n;
  }

  window.__audit = function (from, to, settle) {
    var dbg = window.__playgroundDebug;
    if (!dbg) return Promise.reject(new Error("__playgroundDebug missing"));
    var cards = dbg.cards;
    var out = [];
    var i = from;
    settle = settle || 220;

    function step() {
      if (i >= to || i >= cards.length) return Promise.resolve(out);
      var c = cards[i];
      var stage = c.stage;
      stage.scrollIntoView({ block: "center", behavior: "instant" });
      return wait(settle).then(function () {
        var anims = [];
        try { anims = stage.getAnimations({ subtree: true }); } catch (e) { anims = []; }
        var running = 0, paused = 0;
        for (var a = 0; a < anims.length; a++) {
          if (anims[a].playState === "running") running++;
          else if (anims[a].playState === "paused") paused++;
        }
        // "visible ink": characters of text the user can actually see
        // (an empty stack, a blank toast list or a 0-value counter shows
        // up here long before it shows up in a screenshot).
        var vtext = (function () {
          var out = 0;
          var walk = function (node) {
            for (var k = 0; k < node.childNodes.length; k++) {
              var ch = node.childNodes[k];
              if (ch.nodeType === 3) {
                var host = ch.parentNode;
                var hcs = getComputedStyle(host);
                if (hcs.opacity !== "0" && hcs.visibility !== "hidden" && hcs.display !== "none") {
                  out += ch.nodeValue.trim().length;
                }
              } else if (ch.nodeType === 1) {
                var cs2 = getComputedStyle(ch);
                if (cs2.display === "none" || cs2.visibility === "hidden" || cs2.opacity === "0") continue;
                walk(ch);
              }
            }
          };
          walk(stage);
          return out;
        })();
        var hidden = 0;
        var all = stage.querySelectorAll("*");
        for (var h = 0; h < all.length; h++) {
          var cs = getComputedStyle(all[h]);
          if (cs.opacity === "0" || cs.visibility === "hidden" || cs.display === "none") hidden++;
        }
        out.push({
          i: i,
          name: c.cfg.name,
          style: c.cfg.style,
          dest: window.PG.destOfCard(c.cfg),
          live: !!c.live,
          html: stage.innerHTML.length,
          anims: anims.length,
          running: running,
          paused: paused,
          css: cssRunning(stage),
          hidden: hidden,
          vtext: vtext,
          ctrl: !!c.controller,
          isRunning: (c.controller && typeof c.controller.isRunning === "function")
            ? !!c.controller.isRunning() : null,
          w: stage.offsetWidth,
          h: stage.offsetHeight
        });
        i++;
        return step();
      });
    }
    return step();
  };
})();
