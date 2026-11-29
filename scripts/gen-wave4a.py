# gen-wave4a.py — dropzone, attachment, popover, credit card, cookie bar, share bar.
import io

LOADERS = {}
CSS = {}

LOADERS["dropzone"] = r'''/*!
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
'''
CSS["dropzone"] = '''/* DropzoneLoader — a dashed target that lights while a drag is over it. */

.orbit-loader-dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: 100%;
  padding: 18px 12px;
  border: 1.5px dashed #45423a;
  border-radius: 10px;
  background: #1c1b19;
  color: var(--tl-muted, #8f8d84);
  text-align: center;
  cursor: pointer;
  transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease;
}

.orbit-loader-dropzone:hover { border-color: #5a564c; color: var(--tl-text, #faf9f5); }

.orbit-loader-dropzone:focus-visible {
  outline: 2px solid var(--tl-accent, #d97757);
  outline-offset: 2px;
}

.orbit-loader-dropzone.is-over {
  border-color: var(--tl-accent, #d97757);
  background: rgba(217, 119, 87, 0.09);
  color: #e8a08b;
}

.orbit-loader-dropzone.is-filled { border-style: solid; border-color: rgba(120, 140, 93, 0.6); color: #a9b98c; }

.tdz-hint {
  font: 500 10.5px/1.4 var(--tl-font-head, "Poppins", Arial, sans-serif);
  max-width: 190px;
}

.tdz-input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
'''

LOADERS["attachment"] = r'''/*!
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
      global.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
        if (typeof options.onRemove === "function") options.onRemove(name);
      }, 130);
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
      progress: function (next) { if (next != null) { value = Number(next); paint(); } return value; },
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
'''
CSS["attachment"] = '''/* AttachmentLoader — icon, name and size, with a progress track under them. */

.orbit-loader-attachment {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 9px 9px;
  border: 1px solid var(--tl-border, #33312c);
  border-radius: 8px;
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  transition: opacity 130ms ease, transform 130ms ease;
}

.orbit-loader-attachment.is-leaving { opacity: 0; transform: translateX(-4px); }

.tat-icon { display: inline-flex; color: #6a9bcc; flex: none; }

.tat-body { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 auto; }

.tat-name {
  font: 500 11px/1.4 var(--tl-font-head, "Poppins", Arial, sans-serif);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tat-meta { font: 400 9.5px/1.3 var(--tl-font-head, "Poppins", Arial, sans-serif); color: var(--tl-muted, #8f8d84); }

.tat-remove {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--tl-muted, #8f8d84);
  cursor: pointer;
}

.tat-remove:hover { color: #e5484d; background: rgba(229, 72, 77, 0.12); }
.tat-remove:focus-visible { outline: 1px solid var(--tl-accent, #d97757); }

.tat-track {
  position: absolute;
  left: 9px;
  right: 9px;
  bottom: 4px;
  height: 2px;
  border-radius: 2px;
  background: #3a3833;
  overflow: hidden;
}

.tat-track[hidden] { display: none; }

.tat-fill {
  display: block;
  height: 100%;
  background: #6a9bcc;
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.orbit-loader-attachment.is-done .tat-fill { background: #788c5d; }
'''

LOADERS["popover"] = r'''/*!
 * PopoverLoader — an anchored panel that holds real content: press the trigger,
 * the panel opens under it with an arrow, focus moves inside, Escape closes and
 * returns focus. Unlike ToggletipLoader it is for a form or a small menu, so it
 * takes the focus rather than sitting behind it.
 * Sibling style module, container-based. Needs only popover.css.
 *
 *   var p = PopoverLoader.create(triggerEl, { content: "<p>…</p>" });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   content   (default "")    the panel's HTML
   *   label     (default null)  accessible name for the panel
   *   placement (default "bottom")  "bottom" | "top"
   *   onOpen    (default null)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("PopoverLoader.create: trigger not found");

    var doc = global.document;
    var placement = options.placement === "top" ? "top" : "bottom";

    el.classList.add("orbit-loader-popover", "tpv-" + placement);
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-expanded", "false");
    el.setAttribute("aria-haspopup", "dialog");

    var panel = doc.createElement("div");
    panel.className = "tpv-panel";
    panel.setAttribute("role", "dialog");
    if (options.label) panel.setAttribute("aria-label", String(options.label));
    panel.hidden = true;
    panel.innerHTML = options.content || "";
    el.appendChild(panel);

    var open = false;

    function show() {
      if (open) return;
      open = true;
      panel.hidden = false;
      el.setAttribute("aria-expanded", "true");
      var focusable = panel.querySelector("input, button, a, select, textarea, [tabindex]");
      if (focusable) focusable.focus();
      if (typeof options.onOpen === "function") options.onOpen();
    }

    function hide() {
      if (!open) return;
      open = false;
      panel.hidden = true;
      el.setAttribute("aria-expanded", "false");
    }

    el.addEventListener("click", function (ev) {
      if (panel.contains(ev.target)) return;
      open ? hide() : show();
    });

    el.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "Spacebar") {
        ev.preventDefault();
        open ? hide() : show();
      } else if (ev.key === "Escape" && open) {
        ev.preventDefault();
        hide();
        el.focus();
      }
    });

    doc.addEventListener("pointerdown", function (ev) {
      if (open && !el.contains(ev.target)) hide();
    }, true);

    return {
      el: el,
      panel: panel,
      open: show,
      close: hide,
      toggle: function () { open ? hide() : show(); },
      isOpen: function () { return open; },
      isRunning: function () { return false; },
      destroy: function () {
        hide();
        if (panel.parentNode) panel.parentNode.removeChild(panel);
        el.classList.remove("orbit-loader-popover", "tpv-top", "tpv-bottom");
        el.removeAttribute("role");
        el.removeAttribute("tabindex");
        el.removeAttribute("aria-expanded");
        el.removeAttribute("aria-haspopup");
      }
    };
  }

  if (global.PopoverLoader) {
    global.PopoverLoader.create = create;
    global.PopoverLoader.wrap = create;
  } else {
    global.PopoverLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["popover"] = '''/* PopoverLoader — a panel with an arrow, anchored to its trigger. */

.orbit-loader-popover {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
}

.orbit-loader-popover:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; border-radius: 5px; }

.tpv-panel {
  position: absolute;
  z-index: 8;
  left: 0;
  width: max-content;
  max-width: 240px;
  padding: 10px 11px;
  border-radius: 9px;
  border: 1px solid var(--tl-border, #33312c);
  background: #1c1b19;
  color: var(--tl-text, #faf9f5);
  text-align: left;
  cursor: default;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
}

.orbit-loader-popover.tpv-bottom .tpv-panel { top: calc(100% + 8px); }
.orbit-loader-popover.tpv-top .tpv-panel { bottom: calc(100% + 8px); }

.tpv-panel::before {
  content: "";
  position: absolute;
  left: 14px;
  width: 8px;
  height: 8px;
  background: #1c1b19;
  border-left: 1px solid var(--tl-border, #33312c);
  border-top: 1px solid var(--tl-border, #33312c);
  transform: rotate(45deg);
}

.orbit-loader-popover.tpv-bottom .tpv-panel::before { top: -5px; }
.orbit-loader-popover.tpv-top .tpv-panel::before { bottom: -5px; transform: rotate(225deg); }

.tpv-panel[hidden] { display: none; }
'''

LOADERS["creditcard"] = r'''/*!
 * CreditCardLoader — a payment card that turns over when the security code is
 * focused, and turns back when it loses focus. The back face is rendered, not
 * confused for the front: this is a visual aid on top of a normal form.
 * Sibling style module, container-based. Needs only creditcard.css.
 *
 *   var c = CreditCardLoader.create(el, { number: "4242 4242 4242 4242" });
 *   c.flip();
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   number   (default "•••• •••• •••• ••••")
   *   name     (default "CARDHOLDER")
   *   expiry   (default "MM/YY")
   *   brand    (default "VISA")
   *   durationMs (default 520)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CreditCardLoader.create: container not found");

    var doc = global.document;
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 520);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-creditcard");
    el.style.setProperty("--tcc-duration", durationMs + "ms");
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", "Payment card preview");
    el.innerHTML = "";

    var inner = doc.createElement("div");
    inner.className = "tcc-inner";

    var front = doc.createElement("div");
    front.className = "tcc-face tcc-front";
    front.innerHTML =
      "<div class='tcc-row'><span class='tcc-chip'></span><span class='tcc-brand'>" + String(options.brand || "VISA") + "</span></div>" +
      "<div class='tcc-number'>" + String(options.number || "\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022") + "</div>" +
      "<div class='tcc-row tcc-bottom'><span>" + String(options.name || "CARDHOLDER") + "</span><span>" +
      String(options.expiry || "MM/YY") + "</span></div>";

    var back = doc.createElement("div");
    back.className = "tcc-face tcc-back";
    back.innerHTML = "<div class='tcc-stripe'></div>" +
      "<div class='tcc-cvv'><span class='tcc-cvv-label'>CVV</span><span class='tcc-cvv-value'>\u2022\u2022\u2022</span></div>";

    inner.appendChild(front);
    inner.appendChild(back);
    el.appendChild(inner);

    var flipped = false;
    var anim = null;

    function set(next) {
      flipped = !!next;
      el.classList.toggle("is-flipped", flipped);
      if (anim) { anim.cancel(); anim = null; }
      if (!reducedMotion) {
        anim = inner.animate(
          [{ transform: "rotateY(" + (flipped ? 0 : 180) + "deg)" },
           { transform: "rotateY(" + (flipped ? 180 : 0) + "deg)" }],
          { duration: durationMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
        var mine = anim;
        anim.onfinish = function () { if (anim === mine) anim = null; };
      }
    }

    set(false);

    return {
      el: el,
      flip: function () { set(!flipped); },
      set: set,
      flipped: function () { return flipped; },
      isRunning: function () { return !!anim; },
      destroy: function () {
        if (anim) { anim.cancel(); anim = null; }
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-creditcard", "is-flipped");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
        el.style.removeProperty("--tcc-duration");
      }
    };
  }

  if (global.CreditCardLoader) {
    global.CreditCardLoader.create = create;
    global.CreditCardLoader.wrap = create;
  } else {
    global.CreditCardLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["creditcard"] = '''/* CreditCardLoader — two faces on one rotating box. */

.orbit-loader-creditcard {
  display: block;
  width: 100%;
  max-width: 240px;
  perspective: 900px;
}

.tcc-inner {
  position: relative;
  width: 100%;
  aspect-ratio: 1.62;
  transform-style: preserve-3d;
  transition: transform var(--tcc-duration, 520ms) cubic-bezier(0.22, 1, 0.36, 1);
}

.orbit-loader-creditcard.is-flipped .tcc-inner { transform: rotateY(180deg); }

.tcc-face {
  position: absolute;
  inset: 0;
  border-radius: 11px;
  padding: 12px 13px;
  backface-visibility: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: linear-gradient(140deg, #2e2b26, #1c1b19);
  border: 1px solid var(--tl-border, #33312c);
  color: var(--tl-text, #faf9f5);
  font: 500 10px/1.3 var(--tl-font-head, "Poppins", Arial, sans-serif);
}

.tcc-back { transform: rotateY(180deg); }

.tcc-row { display: flex; align-items: center; justify-content: space-between; }

.tcc-chip {
  width: 24px;
  height: 17px;
  border-radius: 3px;
  background: linear-gradient(160deg, #d9a757, #a8843c);
  opacity: 0.85;
}

.tcc-brand { font: 600 9.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif); letter-spacing: 0.08em; color: #b0aea5; }

.tcc-number {
  font: 500 12.5px/1.4 ui-monospace, monospace;
  letter-spacing: 0.06em;
  color: #faf9f5;
}

.tcc-bottom { font-size: 9px; letter-spacing: 0.06em; color: #b0aea5; text-transform: uppercase; }

.tcc-stripe { height: 26px; margin: 4px -13px 0; background: #100f0e; }

.tcc-cvv { display: flex; align-items: center; justify-content: flex-end; gap: 7px; }

.tcc-cvv-label { font-size: 8.5px; color: #8f8d84; letter-spacing: 0.08em; }

.tcc-cvv-value {
  padding: 3px 8px;
  border-radius: 3px;
  background: rgba(250, 249, 245, 0.9);
  color: #141413;
  font: 500 10px/1.4 ui-monospace, monospace;
}

@media (prefers-reduced-motion: reduce) {
  .tcc-inner { transition: none; }
}
'''

LOADERS["cookiebar"] = r'''/*!
 * CookieBarLoader — the consent bar: it rises once, and the decision is
 * reported, never assumed. Accept and decline are the same size and weight,
 * because a bar that makes "no" harder than "yes" is not a choice.
 * Sibling style module, container-based. Needs only cookiebar.css.
 *
 *   var c = CookieBarLoader.create(el, { onChoose: function (choice) {} });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   text        (default "We use cookies to understand how this page is used.")
   *   acceptLabel (default "Accept") / declineLabel (default "Decline")
   *   onChoose    (default null)  called with "accept" | "decline"
   *   autoShow    (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("CookieBarLoader.create: container not found");

    var doc = global.document;
    el.classList.add("orbit-loader-cookiebar");
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Cookie consent");
    el.innerHTML = "";

    var text = doc.createElement("p");
    text.className = "tcb-text";
    text.textContent = options.text || "We use cookies to understand how this page is used.";

    var row = doc.createElement("div");
    row.className = "tcb-actions";

    var decline = doc.createElement("button");
    decline.type = "button";
    decline.className = "tcb-btn";
    decline.textContent = options.declineLabel || "Decline";

    var accept = doc.createElement("button");
    accept.type = "button";
    accept.className = "tcb-btn is-primary";
    accept.textContent = options.acceptLabel || "Accept";

    row.appendChild(decline);
    row.appendChild(accept);
    el.appendChild(text);
    el.appendChild(row);

    function choose(choice) {
      if (typeof options.onChoose === "function") options.onChoose(choice);
      hide();
    }

    accept.addEventListener("click", function () { choose("accept"); });
    decline.addEventListener("click", function () { choose("decline"); });

    function show() { el.classList.add("is-up"); el.hidden = false; }
    function hide() { el.classList.remove("is-up"); }

    el.hidden = true;
    if (options.autoShow !== false) show();

    return {
      el: el,
      show: show,
      hide: hide,
      isVisible: function () { return el.classList.contains("is-up"); },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-cookiebar", "is-up");
        el.hidden = false;
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    };
  }

  if (global.CookieBarLoader) {
    global.CookieBarLoader.create = create;
    global.CookieBarLoader.wrap = create;
  } else {
    global.CookieBarLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["cookiebar"] = '''/* CookieBarLoader — two equal choices, one bar. */

.orbit-loader-cookiebar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 11px;
  border-radius: 9px;
  border: 1px solid var(--tl-border, #33312c);
  background: #1c1b19;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.4);
  transform: translateY(10px);
  opacity: 0;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
}

.orbit-loader-cookiebar[hidden] { display: none; }

.orbit-loader-cookiebar.is-up { transform: none; opacity: 1; }

.tcb-text {
  flex: 1 1 auto;
  margin: 0;
  font: 400 10.5px/1.5 var(--tl-font-body, "Lora", Georgia, serif);
  color: #b0aea5;
}

.tcb-actions { display: flex; gap: 6px; flex: none; }

.tcb-btn {
  padding: 5px 10px;
  border-radius: 6px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  font: 500 10px/1.3 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
}

.tcb-btn:hover { background: #2c2a25; }
.tcb-btn:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }
.tcb-btn.is-primary { background: var(--tl-accent, #d97757); border-color: transparent; color: #141413; }

@media (prefers-reduced-motion: reduce) {
  .orbit-loader-cookiebar { transition: opacity 220ms ease; transform: none; }
}
'''

LOADERS["sharebar"] = r'''/*!
 * ShareBarLoader — one share button that fans its destinations out beside it.
 * The destinations are hidden from the tab order while closed and are real
 * links while open, so sharing is not a pointer-only gesture.
 * Sibling style module, container-based. Needs only sharebar.css.
 *
 *   var s = ShareBarLoader.create(el, { targets: [{ label, icon, href }] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   targets  (default [])    [{ label, icon, href }]
   *   label    (default "Share")
   *   open     (default false)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("ShareBarLoader.create: container not found");

    var doc = global.document;
    var targets = options.targets || [];
    var expanded = !!options.open;
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-sharebar");
    el.innerHTML = "";

    var list = doc.createElement("div");
    list.className = "tsb-list";
    list.setAttribute("role", "group");
    list.setAttribute("aria-label", "Share destinations");

    var items = targets.map(function (t) {
      var a = doc.createElement("a");
      a.className = "tsb-target";
      a.href = t.href || "#";
      a.setAttribute("aria-label", String(t.label || "Share"));
      a.setAttribute("tabindex", "-1");
      a.innerHTML = t.icon
        ? "<svg viewBox='0 0 24 24' width='13' height='13' fill='none' stroke='currentColor' stroke-width='1.9'" +
          " stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + t.icon + "'/></svg>"
        : String(t.label || "•");
      list.appendChild(a);
      return a;
    });

    var trigger = doc.createElement("button");
    trigger.type = "button";
    trigger.className = "tsb-trigger";
    trigger.setAttribute("aria-label", options.label || "Share");
    trigger.setAttribute("aria-expanded", expanded ? "true" : "false");
    trigger.textContent = options.label || "Share";
    trigger.addEventListener("click", toggle);

    el.appendChild(list);
    el.appendChild(trigger);

    function set(next) {
      expanded = !!next;
      el.classList.toggle("is-open", expanded);
      trigger.setAttribute("aria-expanded", expanded ? "true" : "false");
      items.forEach(function (a, i) {
        a.setAttribute("tabindex", expanded ? "0" : "-1");
        if (!expanded || reducedMotion) return;
        a.animate([{ opacity: 0, transform: "translateX(6px) scale(0.9)" }, { opacity: 1, transform: "none" }],
          { duration: 200, delay: i * 45, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" });
      });
    }

    function toggle() { set(!expanded); }

    set(expanded);

    return {
      el: el,
      trigger: trigger,
      items: items,
      open: function () { set(true); },
      close: function () { set(false); },
      toggle: toggle,
      isOpen: function () { return expanded; },
      isRunning: function () { return false; },
      destroy: function () {
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-sharebar", "is-open");
      }
    };
  }

  if (global.ShareBarLoader) {
    global.ShareBarLoader.create = create;
    global.ShareBarLoader.wrap = create;
  } else {
    global.ShareBarLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
'''
CSS["sharebar"] = '''/* ShareBarLoader — the targets sit beside the trigger and fan out. */

.orbit-loader-sharebar {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.tsb-list { display: inline-flex; align-items: center; gap: 4px; }

.tsb-target {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 6px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-muted, #8f8d84);
  font: 500 9.5px/1 var(--tl-font-head, "Poppins", Arial, sans-serif);
  text-decoration: none;
  opacity: 0;
  pointer-events: none;
  transition: opacity 160ms ease, transform 160ms ease, color 120ms ease;
}

.orbit-loader-sharebar.is-open .tsb-target { opacity: 1; pointer-events: auto; }
.tsb-target:hover { color: var(--tl-text, #faf9f5); }
.tsb-target:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 1px; }

.tsb-trigger {
  padding: 5px 10px;
  border-radius: 6px;
  border: 1px solid var(--tl-border, #33312c);
  background: var(--tl-raised, #262420);
  color: var(--tl-text, #faf9f5);
  font: 500 10px/1.3 var(--tl-font-head, "Poppins", Arial, sans-serif);
  cursor: pointer;
}

.tsb-trigger:hover { background: #2c2a25; }
.tsb-trigger:focus-visible { outline: 2px solid var(--tl-accent, #d97757); outline-offset: 2px; }
'''

for name, js in LOADERS.items():
    io.open("src/styles/%s-loader.js" % name, "w", encoding="utf-8", newline="\n").write(js)
    io.open("src/css/%s.css" % name, "w", encoding="utf-8", newline="\n").write(CSS[name])
    print("wrote", name)
