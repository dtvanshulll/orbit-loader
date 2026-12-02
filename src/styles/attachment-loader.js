/*!
 * AttachmentLoader — the file chip: name, size, a small progress track while it
 * uploads, and a dismiss button. It exists because the moment after a file is
 * chosen is the moment a user needs to see that it is going somewhere.
 * Sibling style module, container-based. Needs only attachment.css.
 *
 *   var a = AttachmentLoader.create(el, { name: "brief.pdf", size: "1.2 MB" });
 *   a.progress(60);
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   name     (default "file")   the file name
   *   size     (default "")       a human size
   *   progress (default -1)       0–100, or -1 for none
   *   onRemove (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("AttachmentLoader.create: container not found");

    var doc = global.document;
    var name = options.name != null ? String(options.name) : "file";
    var size = options.size != null ? String(options.size) : "";
    var value = options.progress != null ? Number(options.progress) : -1;
    // Read once at creation, like every sibling: gates the leave-delay
    // (a transition that will never play under reduced motion).
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-attachment");
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", "Attachment " + name);

    var icon = doc.createElement("span");
    icon.className = "tat-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor'" +
      " stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M14 3H7a1 1 0 00-1 1v16a1 1 0 001 1h10a1 1 0 001-1V7z'/><path d='M14 3v4h4'/></svg>";

    var body = doc.createElement("span");
    body.className = "tat-body";
    var nameEl = doc.createElement("span");
    nameEl.className = "tat-name";
    nameEl.textContent = name;
    var meta = doc.createElement("span");
    meta.className = "tat-meta";
    meta.textContent = size;
    body.appendChild(nameEl);
    body.appendChild(meta);

    var track = doc.createElement("span");
    track.className = "tat-track";
    var fill = doc.createElement("span");
    fill.className = "tat-fill";
    track.appendChild(fill);

    var close = doc.createElement("button");
    close.type = "button";
    close.className = "tat-remove";
    close.setAttribute("aria-label", "Remove " + name);
    close.innerHTML = "<svg viewBox='0 0 24 24' width='11' height='11' fill='none' stroke='currentColor'" +
      " stroke-width='2.4' stroke-linecap='round' aria-hidden='true'><path d='M6 6l12 12M18 6L6 18'/></svg>";
    close.addEventListener("click", function () {
      el.classList.add("is-leaving");
      // The 130ms delay exists only so the is-leaving transition can
      // play; under reduced motion there is no transition, so the wait
      // is pure dead time and the row leaves at once.
      var wait = reducedMotion ? 0 : 130;
      global.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
        if (typeof options.onRemove === "function") options.onRemove(name);
      }, wait);
    });

    el.appendChild(icon);
    el.appendChild(body);
    el.appendChild(close);
    el.appendChild(track);

    function paint() {
      var uploading = value >= 0 && value < 100;
      track.hidden = value < 0;
      el.classList.toggle("is-uploading", uploading);
      el.classList.toggle("is-done", value >= 100);
      fill.style.transform = "scaleX(" + (Math.max(0, Math.min(100, value)) / 100).toFixed(4) + ")";
      el.setAttribute("data-progress", String(Math.round(value)));
    }

    paint();

    return {
      el: el,
      progress: function (next) {
        if (next != null) {
          // Clamp the stored value too, not just the painted bar — a
          // caller passing 150 should read back 100, not 150.
          value = Math.max(0, Math.min(100, Number(next)));
          paint();
        }
        return value;
      },
      name: function () { return name; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-attachment", "is-uploading", "is-done", "is-leaving");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.removeAttribute("data-progress");
      }
    };
  }

  if (global.AttachmentLoader) {
    global.AttachmentLoader.create = create;
    global.AttachmentLoader.wrap = create;
  } else {
    global.AttachmentLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
