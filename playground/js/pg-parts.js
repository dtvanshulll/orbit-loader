/*!
 * pg-parts — tuning for scene cards and list content. Scenes animate
 * a whole mockup through several loaders (cfg.parts), so their tuning
 * panel is one group per part, each part's options built by the same
 * optionControl the style cards use. List options (stepper steps,
 * timeline entries, dropdown items, command rows) get a per-item text
 * editor: every label is editable, items can be added and removed,
 * and every edit re-renders the demo and the copied code.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var render = PG.render;
  var optionControl = PG.optionControl;
  var makeBuckets = PG.makeBuckets;
  var addTo = PG.addTo;
  var finishPanel = PG.finishPanel;

  /* ---- list (items) editor ----
   *
   * One text input per entry, a remove button per row, an add button
   * at the end. Mutating the array in place keeps the snippet and the
   * demo in sync — render() rebuilds the controller from the config,
   * so count changes are as safe as label changes.
   */
  function itemsEditor(key, value, redraw, styleName) {
    var isObjects = value.length > 0 && typeof value[0] === "object";
    var wrap = document.createElement("div");
    wrap.className = "pg-items";

    function row(index) {
      var line = document.createElement("div");
      line.className = "pg-item-row";
      if (isObjects) {
        var obj = value[index];
        var labelInput = document.createElement("input");
        labelInput.type = "text";
        labelInput.value = obj.label != null ? obj.label : "";
        labelInput.placeholder = "label";
        labelInput.addEventListener("input", function () { obj.label = labelInput.value; redraw(); });
        line.appendChild(labelInput);
        if ("hint" in obj) {
          var hintInput = document.createElement("input");
          hintInput.type = "text";
          hintInput.className = "pg-item-hint";
          hintInput.value = obj.hint != null ? obj.hint : "";
          hintInput.placeholder = "hint";
          hintInput.addEventListener("input", function () { obj.hint = hintInput.value; redraw(); });
          line.appendChild(hintInput);
        }
      } else {
        var input = document.createElement("input");
        input.type = "text";
        input.value = value[index];
        input.addEventListener("input", function () { value[index] = input.value; redraw(); });
        line.appendChild(input);
      }
      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "pg-item-remove";
      remove.innerHTML = "&times;";
      remove.setAttribute("aria-label", "Remove item " + (index + 1));
      remove.addEventListener("click", function () {
        if (value.length <= 2) return;   // a list needs at least two
        value.splice(index, 1);
        redraw();
        rebuild();
      });
      line.appendChild(remove);
      return line;
    }

    function rebuild() {
      while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
      for (var i = 0; i < value.length; i++) wrap.appendChild(row(i));
      var actions = document.createElement("div");
      actions.className = "pg-item-actions";
      var add = document.createElement("button");
      add.type = "button";
      add.className = "pg-item-add";
      add.textContent = "+ Add item";
      add.addEventListener("click", function () {
        if (value.length >= 8) return;  // the demos read best small
        value.push(isObjects ? { label: "New item" } : "New item");
        redraw();
        rebuild();
      });
      actions.appendChild(add);
      wrap.appendChild(actions);
    }
    rebuild();
    return wrap;
  }

  /* ---- scene (parts) controls ----
   *
   * One group per animated part, labeled by the loader that drives it
   * (and the selector when the part targets a named element). The
   * group's fields are whatever that part's options support — same
   * builders, same grouping, nothing simulated.
   */
  function buildSceneControls(card) {
    var cfg = card.cfg;
    var parts = cfg.parts || [];
    var grid = document.createElement("div");
    grid.className = "pg-controls";
    var redraw = function () {
      render(card);
      if (card.snippet) card.snippet.textContent = PG.buildSnippet(card);
      if (card.refreshCodePanel) card.refreshCodePanel();
      if (card.updateDirty) card.updateDirty();
    };

    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      var opts = part.options || (part.options = {});
      var box = document.createElement("div");
      box.className = "pg-group";
      var head = document.createElement("div");
      head.className = "pg-group-head";
      var name = PG.GLOBALS[part.style] || part.style;
      head.textContent = name.replace(/Loader$/, "") + (part.el && part.el !== ".tb-host" ? " \u00b7 " + part.el.replace(/^\./, "") : "");
      box.appendChild(head);
      var fields = document.createElement("div");
      fields.className = "pg-group-fields";
      box.appendChild(fields);

      var any = false;
      for (var key in opts) {
        if (!Object.prototype.hasOwnProperty.call(opts, key)) continue;
        var built = optionControl(key, opts[key], opts, redraw, part.style);
        if (!built) continue;
        if (built.wide) built.el.classList.add("pg-wide");
        fields.appendChild(built.el);
        any = true;
      }
      if (any) grid.appendChild(box);
    }

    if (!grid.children.length) return grid;
    var hint = document.createElement("div");
    hint.className = "pg-controls-hint";
    hint.textContent = "Edits update the demo and the Usage code live.";
    grid.insertBefore(hint, grid.firstChild);
    return grid;
  }

  PG.itemsEditor = itemsEditor;
  PG.buildSceneControls = buildSceneControls;
})(typeof window !== "undefined" ? window : this);
