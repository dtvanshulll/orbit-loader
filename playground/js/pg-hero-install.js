/*!
 * pg-hero-install — the hero's install command: a copyable
 * `npm install traceloop`, wired to the site's existing clipboard
 * helper (PG.copy, from pg-snippet.js).
 */
(function (global) {
  "use strict";

  var doc = global.document;

  function boot() {
    var copyBtn = doc.getElementById("pg-hero-install-copy");
    var snippetEl = doc.getElementById("pg-hero-install-snippet");
    if (copyBtn && snippetEl && global.PG && global.PG.copy && global.PG.ICON_COPY) {
      copyBtn.innerHTML = global.PG.ICON_COPY;
      copyBtn.addEventListener("click", function () {
        global.PG.copy(snippetEl.textContent, copyBtn);
      });
    }
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof window !== "undefined" ? window : this);
