/*!
 * pg-compare — pinned compare strip (OPTIMISATIONS.md #15).
 *
 * A "Pin" action on each card pins a live clone of the card's current stage
 * into a fixed strip along the bottom of the page, so two or three styles of
 * the same group can be watched side by side while tuning. Pins are compact
 * stage-only clones: they re-render from the pinned card's cfg snapshot, they
 * never take keyboard focus, and they cap at three.
 *
 * API: PG.compare.toggle(card), PG.compare.count(), PG.compare.clear().
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};

  var MAX_PINS = 3;
  var pins = [];   // { cfg snapshot, el, controller, label }
  var strip = null;

  function ensureStrip() {
    if (strip) return strip;
    strip = document.createElement("div");
    strip.className = "pg-compare";
    strip.setAttribute("aria-label", "Pinned compare strip");
    var head = document.createElement("div");
    head.className = "pg-compare-head";
    var label = document.createElement("span");
    label.textContent = "Compare";
    var clear = document.createElement("button");
    clear.type = "button";
    clear.className = "pg-compare-clear";
    clear.textContent = "Clear";
    clear.addEventListener("click", function () { api.clear(); });
    head.appendChild(label);
    head.appendChild(clear);
    strip.appendChild(head);
    var tray = document.createElement("div");
    tray.className = "pg-compare-tray";
    strip.appendChild(tray);
    document.body.appendChild(strip);
    return strip;
  }

  function renderPin(pin) {
    if (pin.controller) pin.controller.destroy();
    pin.stage.innerHTML = "";
    var box = document.createElement("div");
    box.setAttribute("style",
      "width:" + pin.cfg.box.width + "px;height:" + pin.cfg.box.height + "px;border-radius:8px;" +
      "overflow:hidden;position:relative;background:" + (pin.cfg.box.background || "#141413") +
      ";" + (pin.cfg.box.styleCss || ""));
    box.innerHTML = pin.cfg.box.html || "";
    pin.stage.appendChild(box);
    var GLOBALS = PG.GLOBALS, CONTAINER_STYLES = PG.CONTAINER_STYLES;
    var opts = {};
    for (var k in pin.cfg.options) {
      if (Object.prototype.hasOwnProperty.call(pin.cfg.options, k)) opts[k] = pin.cfg.options[k];
    }
    var mountEl = pin.cfg.mount ? box.querySelector(pin.cfg.mount) || box : box;
    if (pin.cfg.parts) {
      pin.controller = PG.buildScene(pin.cfg, box);
    } else if (CONTAINER_STYLES[pin.cfg.style]) {
      pin.controller = window[GLOBALS[pin.cfg.style]].create(mountEl, opts);
    } else {
      var resolved = PG.resolveD ? PG.resolveD(opts.d, box) : null;
      if (resolved) {
        opts.d = resolved.d;
        if (resolved.guideD) opts.guideD = resolved.guideD;
        if (resolved.viewBox) opts.viewBox = resolved.viewBox;
      }
      pin.controller = window[GLOBALS[pin.cfg.style]].wrap(mountEl, opts);
    }
  }

  var api = PG.compare = {
    toggle: function (card) {
      var existing = null;
      for (var i = 0; i < pins.length; i++) {
        if (pins[i].id === card.cfg.name) { existing = pins[i]; break; }
      }
      if (existing) { api.unpin(existing); return false; }
      if (pins.length >= MAX_PINS) api.unpin(pins[0]);
      var strip = ensureStrip();
      var pin = {
        id: card.cfg.name,
        label: card.cfg.name,
        cfg: JSON.parse(JSON.stringify(card.cfg)),
        stage: document.createElement("div"),
        controller: null
      };
      pin.stage.className = "pg-compare-cell";
      var cap = document.createElement("div");
      cap.className = "pg-compare-cap";
      cap.textContent = pin.label;
      var unpin = document.createElement("button");
      unpin.type = "button";
      unpin.className = "pg-compare-unpin";
      unpin.textContent = "×";
      unpin.setAttribute("aria-label", "Unpin " + pin.label);
      unpin.addEventListener("click", function () { api.unpin(pin); });
      cap.appendChild(unpin);
      var slot = document.createElement("div");
      slot.className = "pg-compare-stage";
      pin.stage.appendChild(cap);
      pin.stage.appendChild(slot);
      pin.stageEl = slot;
      // render into the slot
      var savedStage = pin.stage;
      pin.stage = slot;
      renderPin(pin);
      pin.stage = savedStage;
      strip.querySelector(".pg-compare-tray").appendChild(pin.stage);
      pins.push(pin);
      strip.classList.add("is-active");
      document.body.classList.add("has-compare-strip");
      return true;
    },
    unpin: function (pin) {
      var i = pins.indexOf(pin);
      if (i < 0) return;
      pins.splice(i, 1);
      if (pin.controller) pin.controller.destroy();
      if (pin.stage.parentNode) pin.stage.parentNode.removeChild(pin.stage);
      if (!pins.length && strip) {
        strip.classList.remove("is-active");
        document.body.classList.remove("has-compare-strip");
      }
    },
    clear: function () {
      while (pins.length) api.unpin(pins[0]);
    },
    count: function () { return pins.length; },
    isPinned: function (card) {
      return pins.some(function (p) { return p.id === card.cfg.name; });
    }
  };

  PG.compare = api;
})(typeof window !== "undefined" ? window : this);
