/*!
 * SignaturePadLoader — the draw-to-sign pad: a canvas that captures
 * pointer strokes as smooth ink, with a clear affordance and a data
 * URL out at the end. The "sign here" field on agreements, deliveries
 * and consents.
 *
 *   var sp = SignaturePadLoader.create(box, { ink: "#faf9f5" });
 *   sp.toDataURL();   // png of the signature
 *
 * Why a canvas and not SVG paths: a signature is hundreds of points
 * per second of pointer travel; SVG nodes per point would drown the
 * DOM. Canvas takes the points and draws — the same reason every
 * signature pad library lands on canvas.
 *
 * Strokes are smoothed with quadratic midpoints (the classic technique:
 * draw to the midpoint of the last two samples, so fast strokes curve
 * instead of cornering), and coalesced events are used when the
 * browser offers them, so a fast signature keeps its tails.
 *
 * The pad is a labelled group with a Clear button — a canvas with no
 * name and no way out is a dead end for anyone who signed wrong.
 * Reduced motion: drawing is the input itself, not motion — unchanged.
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   ink        (default null)    stroke color; omit for currentColor
   *   lineWidth  (default 2)       stroke width, px
   *   height     (default 120)     the pad's height, px
   *   label      (default 'Signature') accessible name
   *   placeholder(default 'Sign here') shown while the pad is empty
   *   onChange   (default null)    called with (isEmpty) when ink
   *                                appears or the pad is cleared
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("SignaturePadLoader.create: container not found");

    var doc = global.document;
    var ink = options.ink != null ? options.ink : null;
    var lineWidth = Math.max(1, options.lineWidth != null ? options.lineWidth : 2);
    var height = Math.max(48, options.height != null ? options.height : 120);
    var label = options.label != null ? String(options.label) : "Signature";
    var placeholder = options.placeholder != null ? String(options.placeholder) : "Sign here";
    var onChange = typeof options.onChange === "function" ? options.onChange : null;

    el.classList.add("orbit-loader-signaturepad");
    el.style.height = height + "px";
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", label);

    var canvas = doc.createElement("canvas");
    canvas.className = "tsp-canvas";
    el.appendChild(canvas);
    var ctx = canvas.getContext("2d");

    var hint = doc.createElement("span");
    hint.className = "tsp-hint";
    hint.setAttribute("aria-hidden", "true");
    hint.textContent = placeholder;
    el.appendChild(hint);

    var clearBtn = doc.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "tsp-clear";
    clearBtn.textContent = "Clear";
    clearBtn.setAttribute("aria-label", "Clear the signature");
    el.appendChild(clearBtn);

    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var strokes = [];   /* arrays of {x, y} — kept so resize can redraw */
    var current = null;
    var dirty = false;

    function sizeCanvas() {
      var w = el.clientWidth || 300;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = ink || global.getComputedStyle(el).color || "#faf9f5";
      redraw();
    }

    function drawStroke(points) {
      if (points.length < 2) {
        if (points.length === 1) {
          /* a dot is a signature too — one tap, one round dot */
          ctx.beginPath();
          ctx.arc(points[0].x, points[0].y, lineWidth / 2, 0, Math.PI * 2);
          ctx.fillStyle = ctx.strokeStyle;
          ctx.fill();
        }
        return;
      }
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (var i = 1; i < points.length - 1; i++) {
        var mx = (points[i].x + points[i + 1].x) / 2;
        var my = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, mx, my);
      }
      ctx.stroke();
    }

    function redraw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < strokes.length; i++) drawStroke(strokes[i]);
    }

    function markDirty() {
      if (dirty) return;
      dirty = true;
      hint.style.opacity = "0";
      if (onChange) onChange(false);
    }

    function pointFrom(e) {
      var r = canvas.getBoundingClientRect();
      var list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      var events = (list && list.length) ? list : [e];
      var out = [];
      for (var i = 0; i < events.length; i++) {
        out.push({ x: events[i].clientX - r.left, y: events[i].clientY - r.top });
      }
      return out;
    }

    function onDown(e) {
      if (e.button !== 0) return;
      current = pointFrom(e);
      strokes.push(current);
      drawStroke(current);
      markDirty();
      e.preventDefault();
    }

    function onMove(e) {
      if (!current) return;
      var pts = pointFrom(e);
      for (var i = 0; i < pts.length; i++) current.push(pts[i]);
      drawStroke(current);
      e.preventDefault();
    }

    function onUp() { current = null; }

    function clear() {
      strokes = [];
      redraw();
      dirty = false;
      hint.style.opacity = "";
      if (onChange) onChange(true);
    }

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onUp);
    clearBtn.addEventListener("click", clear);
    global.addEventListener("resize", sizeCanvas);

    sizeCanvas();

    return {
      el: el,
      canvas: canvas,
      clear: clear,
      isEmpty: function () { return !dirty; },
      toDataURL: function () { return canvas.toDataURL("image/png"); },
      destroy: function () {
        global.removeEventListener("resize", sizeCanvas);
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("pointercancel", onUp);
        canvas.removeEventListener("pointerleave", onUp);
        clearBtn.removeEventListener("click", clear);
        while (el.firstChild) el.removeChild(el.firstChild);
        el.style.height = "";
        el.classList.remove("orbit-loader-signaturepad");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      },
      isRunning: function () { return !!current; }
    };
  }

  global.SignaturePadLoader = { create: create, wrap: create };
})(typeof window !== "undefined" ? window : this);
