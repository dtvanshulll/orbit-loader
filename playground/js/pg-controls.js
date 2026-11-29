/*!
 * pg-controls — generated tuning controls per animation option.
 * Part of the old playground.js, split under the 400-line ceiling;
 * see pg-data.js for the module map.
 *
 * Controls are grouped by what they change — content, structure, size,
 * timing, behavior, appearance — so the panel reads like a real
 * inspector instead of a flat pile of sliders. Groups render only when
 * the component actually has options in them.
 *
 * The per-option builder (optionControl) is shared with pg-parts.js,
 * which uses it to build per-part controls for scene cards — one
 * source of truth for how every option type renders.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var RANGES = PG.RANGES;
  var LETTER_SHAPES = PG.LETTER_SHAPES;
  var render = PG.render;

  // Options that take a fixed set of values. Rendered as selects, not
  // text inputs — the legal values are known, so they should be shown.
  var SELECTS = {
    side: ["left", "right", "top", "bottom"],
    tone: ["info", "success", "warning", "error"],
    placement: ["auto", "top", "bottom"],
    shape: ["wave", "zigzag", "diagonal", "arc"],
    variant: null, // the legal values differ per style; built below
    direction: null
  };
  // A few styles accept fewer values than the general table — scope
  // the select so it never offers a value the loader would ignore.
  var SELECT_OVERRIDES = {
    banner: { side: ["top", "bottom"] },
    toast: { variant: ["edge", "bar", "ring"] },
    page: { variant: ["default", "curtain", "iris", "slide", "bars"] },
    button: { variant: ["trace", "fill", "ripple"] },
    route: { variant: ["wipe", "slide"] },
    solid3d: { shape: ["icosahedron", "sphere", "torus", "box"], material: ["matte", "metal", "glass", "wire"] }
  };

  // Groups, in the order they should appear in the panel. An option
  // key maps to its group; anything unmapped falls into "Other" at
  // the end (rare — most keys are listed).
  var GROUPS = [
    ["Content", ["label", "value", "text", "message", "items", "title", "placeholder", "trigger", "d"]],
    ["Structure", ["dots", "rings", "segments", "segmentFraction", "steps", "thickness"]],
    ["Size", ["strokeWidth", "dotRadius", "radius", "closedHeight", "collapsedWidth", "expandedWidth", "lift", "offset", "headRadius"]],
    ["Timing", ["durationMs", "exitMs", "restMs", "staggerMs"]],
    ["Behavior", ["side", "direction", "variant", "tone", "placement", "autoStart", "check", "backdropPosition", "shape", "detail"]],
    ["Appearance", ["color", "guideOpacity", "startScale", "maxOpacity", "edgeColor"]]
  ];
  var GROUP_OF = {};
  GROUPS.forEach(function (g) {
    g[1].forEach(function (k) { GROUP_OF[k] = g[0]; });
  });

  // Human-readable labels for the option keys — the panel speaks the
  // user's language, not the API's camelCase.
  var LABELS = {
    durationMs: "Duration (ms)", exitMs: "Exit (ms)", restMs: "Rest (ms)",
    staggerMs: "Stagger (ms)", strokeWidth: "Stroke width",
    dotRadius: "Dot radius", closedHeight: "Closed height",
    collapsedWidth: "Collapsed width", expandedWidth: "Expanded width",
    segmentFraction: "Segment fraction", guideOpacity: "Guide opacity",
    startScale: "Start scale", maxOpacity: "Max opacity",
    headRadius: "Head radius", edgeColor: "Edge color",
    backdropPosition: "Backdrop", autoStart: "Auto start"
  };
  function label(key) { return LABELS[key] || key; }

  function field(labelText, input) {
    var wrap = document.createElement("div");
    wrap.className = "pg-field";
    var label = document.createElement("label");
    label.textContent = labelText;
    wrap.appendChild(label);
    wrap.appendChild(input);
    return wrap;
  }

  function numInput(value, min, max, step, onInput) {
    var input = document.createElement("input");
    input.type = "range";
    input.min = min; input.max = max; input.step = step;
    input.value = value;
    var text = document.createElement("input");
    text.type = "number";
    text.min = min; text.max = max; text.step = step;
    text.value = value;
    input.addEventListener("input", function () { text.value = input.value; onInput(parseFloat(input.value)); });
    text.addEventListener("input", function () {
      if (text.value === "") return;
      input.value = text.value;
      onInput(parseFloat(text.value));
    });
    var both = document.createElement("div");
    both.className = "pg-pair";
    input.style.flex = "1";
    both.appendChild(input);
    both.appendChild(text);
    return both;
  }

  function selectInput(value, values, onInput) {
    var sel = document.createElement("select");
    values.forEach(function (v) {
      var o = document.createElement("option");
      o.value = v; o.textContent = v;
      if (v === value) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () { onInput(sel.value); });
    // The wrapper carries the styled chevron (a masked pseudo-element
    // colored by tokens) — the bare select keeps native popup behavior.
    var wrap = document.createElement("span");
    wrap.className = "pg-select";
    wrap.appendChild(sel);
    return wrap;
  }

  function textInput(value, onInput) {
    var input = document.createElement("input");
    input.type = "text";
    input.value = value != null ? value : "";
    input.addEventListener("input", function () { onInput(input.value); });
    return input;
  }

  /**
   * Build the control for one option. Returns a .pg-field element, or
   * null when the option has no meaningful control (playground-internal
   * keys, raw path data). `opts` is the object the control mutates —
   * cfg.options for style cards, a part's options for scenes.
   */
  function optionControl(key, value, opts, redraw, styleName) {
    // Staging and wiring options, not demo surface: triggers are click
    // wiring, backdropPosition is where the demo stage sits, `to` is a
    // static-fill fraction. None of them make sense as demo controls.
    if (key === "triggers" || key === "backdropPosition" || key === "to") return null;

    if (key === "d" && typeof value === "object" && (LETTER_SHAPES[value.shape] || value.shape === "text")) {
      // The alphabet box: type a letter or word, the animation redraws.
      var alpha = document.createElement("input");
      alpha.type = "text";
      alpha.value = value.args[0];
      alpha.maxLength = LETTER_SHAPES[value.shape] ? 1 : 24;
      alpha.addEventListener("input", function () {
        if (!alpha.value) return;
        var up = alpha.value.toUpperCase();
        alpha.value = up;
        opts.d.args[0] = up;
        redraw();
      });
      var alphaField = field(value.shape === "text" ? "text (A-Z 0-9)" : "letter (A-Z 0-9)", alpha);
      alphaField.classList.add("pg-wide");
      return { group: "Content", el: alphaField, wide: true };
    }

    if (key === "d" || key === "guideD" || key === "viewBox") return null;

    if (key === "color") {
      var picker = document.createElement("input");
      picker.type = "color";
      picker.value = /^#[0-9a-f]{6}$/i.test(value) ? value : "#faf9f5";
      var hex = document.createElement("input");
      hex.type = "text";
      hex.value = value != null ? value : "";
      picker.addEventListener("input", function () { hex.value = picker.value; opts.color = picker.value; redraw(); });
      hex.addEventListener("input", function () { opts.color = hex.value; redraw(); });
      var pair = document.createElement("div");
      pair.className = "pg-pair";
      picker.style.flex = "1"; hex.style.flex = "1";
      pair.appendChild(picker); pair.appendChild(hex);
      return { group: "Appearance", el: field("Color", pair) };
    }

    // String content the component actually renders — editable text,
    // wired to the real option (Phase 4: no simulated controls).
    if (typeof value === "string") {
      if (SELECTS[key] || key === "variant" || key === "direction") {
        var values = SELECTS[key];
        var scoped = SELECT_OVERRIDES[styleName] && SELECT_OVERRIDES[styleName][key];
        if (scoped) {
          values = scoped;
        } else if (key === "variant") {
          values = ["cover", "iris", "slide", "bars", "curtain", "wipe", "bar", "ring", "edge", "indeterminate", "fill", "ripple", "trace", "default", "little"].indexOf(value) >= 0
            ? ["cover", "iris", "slide", "bars", "curtain", "wipe", "bar", "ring", "edge", "indeterminate", "fill", "ripple", "trace", "default", "little"]
            : ["fill", "ripple"];
        } else if (key === "direction") {
          values = ["left", "right", "up", "down"].indexOf(value) >= 0
            ? ["left", "right", "up", "down"]
            : ["forward", "reverse"];
        }
        return { group: GROUP_OF[key] || "Behavior",
          el: field(label(key), selectInput(value, values, function (v) { opts[key] = v; redraw(); })) };
      }
      return { group: GROUP_OF[key] || "Content",
        el: field(label(key), textInput(value, function (v) { opts[key] = v; redraw(); })) };
    }

    // Boolean options get a checkbox — native, compact, real.
    if (typeof value === "boolean") {
      var box = document.createElement("label");
      box.className = "pg-check";
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = value;
      cb.addEventListener("change", function () { opts[key] = cb.checked; redraw(); });
      box.appendChild(cb);
      var span = document.createElement("span");
      span.textContent = label(key);
      box.appendChild(span);
      var wrap = document.createElement("div");
      wrap.className = "pg-field";
      wrap.appendChild(box);
      return { group: "Behavior", el: wrap };
    }

    // Lists of content (stepper steps, timeline entries, dropdown
    // items): the per-item text editor in pg-parts.js. Object lists
    // without a label key (trigger wiring) get no editor.
    if (Array.isArray(value) && PG.itemsEditor) {
      var editable = value.length === 0 || typeof value[0] === "string" ||
        (typeof value[0] === "object" && value[0] != null && "label" in value[0]);
      if (editable) {
        var editor = PG.itemsEditor(key, value, redraw, styleName);
        if (editor) return { group: "Content", el: editor, wide: true };
      }
    }

    if (RANGES[key]) {
      var r = RANGES[key];
      return { group: GROUP_OF[key] || "Other",
        el: field(label(key), numInput(value, r[0], r[1], r[2], function (v) { opts[key] = v; redraw(); })) };
    }

    return null;
  }

  /**
   * Group buckets for a controls panel: an ordered list of used group
   * containers. Groups with no controls never render — no empty
   * headers. An "Other" bucket catches options no group claims, so an
   * unknown key can never crash the build.
   */
  function makeBuckets() {
    var buckets = [];
    var byName = {};
    GROUPS.forEach(function (g) {
      var box = document.createElement("div");
      box.className = "pg-group";
      var head = document.createElement("div");
      head.className = "pg-group-head";
      head.textContent = g[0];
      box.appendChild(head);
      var fields = document.createElement("div");
      fields.className = "pg-group-fields";
      box.appendChild(fields);
      buckets.push([g[0], box, fields]);
      byName[g[0]] = { box: box, fields: fields, used: false };
    });
    (function () {
      var box = document.createElement("div");
      box.className = "pg-group";
      var fields = document.createElement("div");
      fields.className = "pg-group-fields";
      box.appendChild(fields);
      buckets.push(["Other", box, fields]);
      byName.Other = { box: box, fields: fields, used: false };
    })();
    return { buckets: buckets, byName: byName };
  }

  /** Place a built control into its group bucket. */
  function addTo(buckets, groupName, control) {
    var target = null;
    for (var i = 0; i < buckets.length; i++) {
      if (buckets[i][0] === groupName) { target = buckets[i]; break; }
    }
    if (!target) target = buckets[buckets.length - 1];
    if (control.wide) control.el.classList.add("pg-wide");
    target[2].appendChild(control.el);
    return target;
  }

  /** Finish a panel: drop unused groups, solo-group header, hint. */
  function finishPanel(grid, buckets, byName) {
    var used = buckets.filter(function (b) { return byName[b[0]].used; });
    if (used.length === 1) {
      used[0][2].classList.add("pg-solo");
      used[0][1].removeChild(used[0][1].firstChild);
      // One group spans the full panel — a lone group in a two-column
      // grid would strand the right half again.
      grid.classList.add("pg-one");
    }
    used.forEach(function (b) { grid.appendChild(b[1]); });
    /* No hint line. The panel used to open with "Edits update the demo and
       the Usage code live." — the kind of sentence a generator writes when it
       has nothing to say. The controls are labelled, the code panel is visible
       beside them, and the Reset row only appears once something changed, so
       the behaviour explains itself. */
    return used.length > 0;
  }

  function buildControls(card) {
    var cfg = card.cfg;
    var opts = cfg.options;
    var grid = document.createElement("div");
    grid.className = "pg-controls";
    // Every control redraws the stage AND refreshes the Usage snippet —
    // the code block must always show what the card now does, not what
    // it did at page load. Dirty tracking rides along so Reset only
    // shows while there is something to restore.
    var redraw = function () {
      // Live retune first (OPTIMISATIONS.md #10): a controller that exposes
      // update() re-applies simple options in place — no destroy, no DOM
      // rebuild, no lost animation position. It returns false for changes
      // it cannot apply (a new `d`, a different variant), and any scene
      // card or controller without update() falls through to the rebuild,
      // which stays the guaranteed-correct path.
      var live = false;
      if (card.controller && typeof card.controller.update === "function" && !card.cfg.parts) {
        try { live = card.controller.update(opts) === true; } catch (e) { live = false; }
      }
      if (live) {
        if (card.snippet) card.snippet.textContent = PG.buildSnippet(card);
        if (card.refreshCodePanel) card.refreshCodePanel();
        if (card.updateDirty) card.updateDirty();
        return;
      }
      render(card);
      if (card.snippet) card.snippet.textContent = PG.buildSnippet(card);
      if (card.refreshCodePanel) card.refreshCodePanel();
      if (card.updateDirty) card.updateDirty();
    };
    var made = makeBuckets();
    for (var key in opts) {
      if (!Object.prototype.hasOwnProperty.call(opts, key)) continue;
      var built = optionControl(key, opts[key], opts, redraw, cfg.style);
      if (!built) continue;
      var target = addTo(made.buckets, built.group, built);
      made.byName[target[0]].used = true;
    }
    finishPanel(grid, made.buckets, made.byName);
    return grid;
  }

  PG.buildControls = buildControls;
  PG.optionControl = optionControl;
  PG.makeBuckets = makeBuckets;
  PG.addTo = addTo;
  PG.finishPanel = finishPanel;
  PG.ctrlLabel = label;
})(typeof window !== "undefined" ? window : this);
