/*!
 * DropzoneLoader — a file drop target. Dragging over it lights the border and
 * counts; dropping hands over the files; pressing it opens a picker; Enter
 * opens it too, because a div is not a button until you make it one.
 * Sibling style module, container-based. Needs only dropzone.css.
 *
 *   var d = DropzoneLoader.create(el, { accept: "image/*", onFiles: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   accept  (default "")      the input's accept filter
   *   multiple(default true)
   *   hint    (default "Drop files here or click to browse")
   *   onFiles (default null)    called with the FileList
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("DropzoneLoader.create: container not found");

    var doc = global.document;
    var multiple = options.multiple !== false;

    el.classList.add("orbit-loader-dropzone");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", options.hint || "Drop files here or click to browse");
    el.innerHTML = "<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor'" +
      " stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" +
      "<path d='M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3'/></svg>" +
      "<span class='tdz-hint'>" + (options.hint || "Drop files here or click to browse") + "</span>";

    var input = doc.createElement("input");
    input.type = "file";
    input.className = "tdz-input";
    if (options.accept) input.accept = String(options.accept);
    input.multiple = multiple;
    input.tabIndex = -1;
    el.appendChild(input);

    var depth = 0;

    function emit(files) {
      if (!files || !files.length) return;
      el.classList.add("is-filled");
      if (typeof options.onFiles === "function") options.onFiles(files);
    }

    el.addEventListener("dragenter", function (ev) {
      ev.preventDefault();
      depth += 1;
      el.classList.add("is-over");
    });
    el.addEventListener("dragover", function (ev) { ev.preventDefault(); });
    el.addEventListener("dragleave", function () {
      depth = Math.max(0, depth - 1);
      if (!depth) el.classList.remove("is-over");
    });
    el.addEventListener("drop", function (ev) {
      ev.preventDefault();
      depth = 0;
      el.classList.remove("is-over");
      emit(ev.dataTransfer && ev.dataTransfer.files);
    });

    el.addEventListener("click", function () { input.click(); });
    el.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") { ev.preventDefault(); input.click(); }
    });
    input.addEventListener("change", function () { emit(input.files); });

    return {
      el: el,
      input: input,
      isOver: function () { return el.classList.contains("is-over"); },
      reset: function () { el.classList.remove("is-filled"); input.value = ""; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-dropzone", "is-over", "is-filled");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.DropzoneLoader) {
    global.DropzoneLoader.create = create;
    global.DropzoneLoader.wrap = create;
  } else {
    global.DropzoneLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
