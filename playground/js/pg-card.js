/*!
 * pg-card — card assembly: head, note, the side-by-side showcase
 * (live demo left, usage code right), and the action row with the
 * tuning panel below. Part of the old playground.js, split under the
 * 400-line ceiling; see pg-data.js for the module map.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var buildSnippet = PG.buildSnippet;
  var copy = PG.copy;
  var render = PG.render;
  // Tuning mutates cfg.options (or a scene's part options) in place;
  // the reset needs the config as it arrived. Options are plain JSON
  // data (the config block already round-trips them through JSON), so
  // a JSON copy is a deep copy.
  function deepCopyOptions(opts) {
    return JSON.parse(JSON.stringify(opts || {}));
  }
  // Scenes keep their defaults per part, so Reset restores every
  // part's options, not just one.
  function originalPartsOf(cfg) {
    return (cfg.parts || []).map(function (p) { return deepCopyOptions(p.options); });
  }
  function buildCard(cfg, index) {
    var isScene = !!cfg.parts;
    var card = { cfg: cfg, controller: null,
      originalOptions: deepCopyOptions(cfg.options),
      originalParts: isScene ? originalPartsOf(cfg) : null };
    var el = document.createElement("section");
    el.className = "pg-card";

    // Card anatomy: head row — title, category chip and style tag —
    // then note, the showcase row (live demo and usage code side by
    // side on desktop, demo first when stacked), and an action row
    // (Reset on the left, Tune on the right) with the tuning panel
    // opening beneath it. The Copy and expand controls live in the
    // code panel's own header, right above the code they act on.
    var head = document.createElement("div");
    head.className = "pg-card-head";
    var title = document.createElement("h3");
    var nameText = document.createTextNode(cfg.name || "");
    title.appendChild(nameText);
    card.nameText = nameText; // the search highlight rewrites this node
    var tag = document.createElement("span");
    tag.className = "pg-style-tag";
    tag.textContent = cfg.style;
    title.appendChild(tag);
    head.appendChild(title);
    // Scene cards wear their primary category — the one place the
    // card's identity is restated inside the showcase itself.
    if (cfg.category) {
      var chip = document.createElement("span");
      chip.className = "pg-cat-chip";
      chip.textContent = cfg.category;
      head.appendChild(chip);
    }
    el.appendChild(head);

    if (cfg.note) {
      var note = document.createElement("p");
      note.className = "pg-note";
      note.textContent = cfg.note;
      el.appendChild(note);
    }

    // The showcase row: demo on the left, code on the right — one
    // horizontal section, not a vertical stack of panels.
    var showcase = document.createElement("div");
    showcase.className = "pg-showcase";

    var stage = document.createElement("div");
    stage.className = "pg-stage";
    card.stage = stage;
    showcase.appendChild(stage);

    // The side column: one panel with two tabs — the usage code and the
    // tuning controls. They share the space because they answer the same
    // question ("what does this card actually do?"); tabs keep the demo
    // mounted while you move between them, so nothing restarts.
    var side = document.createElement("div");
    side.className = "pg-side";
    showcase.appendChild(side);

    var code = document.createElement("div");
    code.className = "pg-code";
    var codeHead = document.createElement("div");
    codeHead.className = "pg-code-head";
    var codeLabel = document.createElement("span");
    codeLabel.className = "pg-code-label";
    codeLabel.textContent = "Usage";
    codeHead.appendChild(codeLabel);
    var codeActions = document.createElement("div");
    codeActions.className = "pg-code-actions";
    // Expand toggle: only rendered once the code actually overflows the
    // panel's cap (see refreshCodePanel); expands to a viewport-bound
    // maximum so even the longest scene recipe stays contained.
    var expand = document.createElement("button");
    expand.className = "pg-expand";
    expand.innerHTML = PG.ICON_CHEVRON;
    expand.setAttribute("aria-label", "Expand code");
    expand.setAttribute("aria-expanded", "false");
    expand.title = "Expand code";
    expand.addEventListener("click", function () {
      var isOpen = code.classList.toggle("is-expanded");
      expand.setAttribute("aria-expanded", isOpen ? "true" : "false");
      expand.setAttribute("aria-label", isOpen ? "Collapse code" : "Expand code");
      expand.title = isOpen ? "Collapse code" : "Expand code";
    });
    codeActions.appendChild(expand);
    var copyCode = document.createElement("button");
    copyCode.className = "pg-copy";
    copyCode.innerHTML = PG.ICON_COPY;
    copyCode.setAttribute("aria-label", "Copy code");
    copyCode.title = "Copy code";
    copyCode.dataset.label = "Copy code";
    copyCode.addEventListener("click", function () { copy(buildSnippet(card), copyCode); });
    codeActions.appendChild(copyCode);
    codeHead.appendChild(codeActions);
    code.appendChild(codeHead);

    // The small usage snippet — this is a library, so the card shows
    // the code you would actually write, not the playground's config.
    var snippet = document.createElement("pre");
    snippet.className = "pg-snippet";
    snippet.textContent = buildSnippet(card);
    card.snippet = snippet;
    code.appendChild(snippet);
    side.appendChild(code);
    el.appendChild(showcase);

    // Measure whether the code overflows the compact cap and wire the
    // expand toggle accordingly. Re-run after every snippet update —
    // tuning changes the code, so the toggle must track it.
    card.refreshCodePanel = function () {
      var overflows = snippet.scrollHeight > snippet.clientHeight + 1;
      code.classList.toggle("can-expand", overflows);
      if (!overflows && code.classList.contains("is-expanded")) {
        code.classList.remove("is-expanded");
        expand.setAttribute("aria-expanded", "false");
      }
    };
    card.refreshCodePanel();

    // ---- the tabbed side panel: Code (default) / Tune ----
    // The old bottom "Tune" button and its dropdown are gone: the tuning
    // controls are one of two tabs beside the demo, so the card has a
    // single, honest place for "how do I use it" and "what if I change
    // it". The demo itself is never rebuilt by a tab switch.
    var codePanel = document.createElement("div");
    codePanel.className = "pg-tabpanel-code";
    codePanel.appendChild(code);

    var tunePanel = document.createElement("div");
    tunePanel.className = "pg-tabpanel-tune";
    var controls = isScene ? PG.buildSceneControls(card) : PG.buildControls(card);
    if (controls.childNodes.length) {
      // The panel's own open state is now the tab's, so the controls are
      // always "open"; visibility is the tab panel's job.
      controls.classList.add("is-open");
      tunePanel.appendChild(controls);
    } else {
      // No tunable options is a real answer, not a gap to fill with
      // invented controls: say so plainly.
      var empty = document.createElement("p");
      empty.className = "pg-tune-empty";
      empty.textContent = "Nothing to tune here — this style runs on its documented defaults.";
      tunePanel.appendChild(empty);
    }

    var tabs = PG.tabs({
      defaultId: "code",
      items: [
        { id: "code", label: "Code", icon: PG.ICONS.code, panel: codePanel },
        { id: "tune", label: "Tune", icon: PG.ICONS.sliders, panel: tunePanel }
      ]
    });
    side.appendChild(tabs.root);
    side.appendChild(codePanel);
    side.appendChild(tunePanel);
    card.tabs = tabs;
    card.tunePanel = tunePanel;
    card.codePanel = codePanel;

    // ---- Reset: the one action left in the card's own row ----
    // It is not a second tuning interface: it restores the card to the
    // options it arrived with, and stays hidden until something differs
    // (interactive cards keep it, because it also resets their state).
    var reset = document.createElement("button");
    reset.className = "pg-action pg-reset is-hidden";
    reset.textContent = "Reset";
    reset.addEventListener("click", function () {
      if (isScene) {
        for (var p = 0; p < card.cfg.parts.length; p++) {
          card.cfg.parts[p].options = deepCopyOptions(card.originalParts[p]);
        }
      } else {
        card.cfg.options = deepCopyOptions(card.originalOptions);
      }
      // Rebuild in place: the Tune tab stays open with the restored
      // values instead of snapping back to Code.
      var fresh = isScene ? PG.buildSceneControls(card) : PG.buildControls(card);
      fresh.classList.add("is-open");
      if (controls.parentNode) controls.parentNode.replaceChild(fresh, controls);
      else tunePanel.appendChild(fresh);
      controls = fresh;
      // Re-render even if the card was deactivated while you were away: the
      // demo state (open panel, step, typed text) is rebuilt from the options.
      if (card.live || card.stage) render(card);
      if (card.snippet) card.snippet.textContent = PG.buildSnippet(card);
      if (card.refreshCodePanel) card.refreshCodePanel();
      if (card.updateDirty) card.updateDirty();
      if (card.tabs) card.tabs.refresh();
    });
    // ---- Pin: drop a live clone into the compare strip (pg-compare.js) ----
    var pin = document.createElement("button");
    pin.className = "pg-action pg-pin";
    pin.textContent = "Pin";
    pin.setAttribute("aria-pressed", "false");
    pin.setAttribute("aria-label", "Pin to compare strip");
    pin.addEventListener("click", function () {
      var on = PG.compare.toggle(card);
      pin.setAttribute("aria-pressed", on ? "true" : "false");
      pin.classList.toggle("is-pinned", on);
    });
    var actions = document.createElement("div");
    actions.className = "pg-actions";
    actions.appendChild(reset);
    actions.appendChild(pin);
    el.appendChild(actions);

    // Dirty tracking: the Reset button exists only while the current
    // options differ from the ones the card arrived with. Options are
    // plain JSON data, so a stringify compare is a deep compare —
    // scenes compare every part's options.
    card.updateDirty = function () {
      var now, was;
      if (isScene) {
        now = JSON.stringify(card.cfg.parts.map(function (p) { return p.options; }));
        was = JSON.stringify(card.originalParts);
      } else {
        now = JSON.stringify(card.cfg.options);
        was = JSON.stringify(card.originalOptions);
      }
      // Interactive cards keep Reset visible even when untouched —
      // it also restores the demo's interaction state (closed panels,
      // step 0, cleared text), not just the options.
      var interactive = PG.interact && PG.interact.gates(cfg);
      reset.classList.toggle("is-hidden", !interactive && now === was);
      // With Tune gone from this row, an untouched card has nothing to
      // show here at all — collapse the row rather than leave a gap.
      actions.classList.toggle("is-empty", reset.classList.contains("is-hidden"));
    };
    // Run once at build: interactive cards must show Reset from the
    // first paint, not only after the first edit.
    card.updateDirty();

    card.el = el;
    return card;
  }

  PG.buildCard = buildCard;
})(typeof window !== "undefined" ? window : this);
