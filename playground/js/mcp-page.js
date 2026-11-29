/*!
 * mcp-page.js — the MCP documentation page's interactions: copy
 * buttons on every code panel and the client-configuration tabs.
 * Plain ES5, same conventions as the playground scripts.
 */
(function (global) {
  "use strict";

  var doc = global.document;

  /* ---- copy buttons ---- */
  var buttons = doc.querySelectorAll(".mcp-copy");
  for (var i = 0; i < buttons.length; i++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.getAttribute("data-copy") || "";
        function done(ok) {
          btn.classList.toggle("is-copied", ok);
          btn.textContent = ok ? "copied" : "copy";
          global.setTimeout(function () {
            btn.classList.remove("is-copied");
            btn.textContent = "copy";
          }, 1400);
        }
        if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
          global.navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
        } else {
          // Fallback: a temporary textarea + execCommand.
          var ta = doc.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "absolute";
          ta.style.left = "-9999px";
          doc.body.appendChild(ta);
          ta.select();
          var ok = false;
          try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
          doc.body.removeChild(ta);
          done(ok);
        }
      });
    })(buttons[i]);
  }

  /* ---- client tabs ---- */
  var tabs = doc.querySelectorAll(".mcp-tab");
  var panels = doc.querySelectorAll(".mcp-panel");
  function select(tab) {
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i] === tab;
      tabs[i].setAttribute("aria-selected", on ? "true" : "false");
    }
    for (var j = 0; j < panels.length; j++) {
      panels[j].hidden = panels[j].id !== tab.getAttribute("aria-controls");
    }
  }
  for (var t = 0; t < tabs.length; t++) {
    (function (tab) {
      tab.addEventListener("click", function () { select(tab); });
      tab.addEventListener("keydown", function (e) {
        // Roving arrows across the tab strip, per the tablist pattern.
        var list = Array.prototype.slice.call(tabs);
        var idx = list.indexOf(tab);
        var next = null;
        if (e.key === "ArrowRight") next = list[(idx + 1) % list.length];
        else if (e.key === "ArrowLeft") next = list[(idx - 1 + list.length) % list.length];
        else if (e.key === "Home") next = list[0];
        else if (e.key === "End") next = list[list.length - 1];
        if (next) { e.preventDefault(); next.focus(); select(next); }
      });
    })(tabs[t]);
  }
})(typeof window !== "undefined" ? window : undefined);
