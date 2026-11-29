/*
 * pg-dest — the four destinations: Animations, Components, Blocks and
 * About, plus the homepage. The playground is one page; a destination
 * is which slice of the library it is showing. The state lives on
 * <body> as pg-dest-<name> (with pg-intro kept in sync for the home
 * view, which the older CSS keyed off), sections are tagged with
 * data-dest at build time, and CSS does the showing and hiding — so
 * lazy activation, the scrollspy and the filters keep working untouched.
 *
 * The header tabs carry a sliding indicator: one underline element
 * measured against the active tab and moved with a transform, so it
 * travels between tabs instead of jumping. Reduced motion snaps it.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};

  var DESTS = ["home", "animations", "components", "blocks", "docs"];
  // Tab labels for the four browsable destinations (home is the brand
  // click; it needs no tab of its own).
  var TABS = [
    { dest: "animations", label: "Animations" },
    { dest: "components", label: "Components" },
    { dest: "blocks", label: "Blocks" },
    { dest: "docs", label: "Docs" }
  ];
  // The intro line each catalog destination opens with — context for
  // the search and the sections below it.
  var HEADS = PG.CONFIG.destHeads;

  var current = "home";
  var indicator = null;
  var tabButtons = [];

  function currentDest() { return current; }

  function destOfCard(cfg) {
    if (cfg.category) return "blocks";
    // Style demos: the components section's styles are the Components
    // destination; everything else is an animation.
    var comp = ["search", "modal", "accordion", "drawer", "dropdown", "input",
      "stepper", "tooltip", "timeline", "command", "checkbox", "radio", "slider", "switch", "highlight", "compare", "like", "flip", "avatar", "pagination", "shimmer", "otp", "rating", "kbd", "carousel", "reveal", "magnetic", "dock", "beams", "scrollprogress", "textrotate", "combobox", "segment", "contextmenu", "split", "chat", "thread", "statusdot", "alert", "lift", "linkunderline", "ticker", "sparkline", "meter", "progressring", "notificationbadge", "countdown", "quotefade", "tilt", "typewriter",
      "zoom", "speeddial", "chip", "toggletip", "themeswitch", "copybutton", "bookmark", "iconbutton", "stepperinput", "taginput", "voting", "subscribe", "fab", "charcounter", "tabbar", "menubar", "actionlist", "actionbar", "scrolltop", "coachmark", "breadcrumb", "sortheader", "sortable", "swipe", "treeview", "toaststack", "dropzone", "attachment", "popover", "creditcard", "cookiebar", "sharebar", "blurup", "ripplebutton", "textmask", "maskinput", "swatch", "progresspills", "scrollshadow", "stickyheader", "emptystate", "liquidhover", "glowfollow", "cursortrail", "elasticstack", "cellglide", "flipmove", "charflip", "wordmorph", "letterstagger", "coverflow", "kinetictext", "pixeldissolve", "cursorcard", "hoverpreview", "sharedtooltip", "deckfan", "aurora", "rays", "lightlines", "wavegrid", "gridplane", "gooeymorph", "cornerbrackets", "scattersettle", "stackcards", "banner"];
    return comp.indexOf(cfg.style) >= 0 ? "components" : "animations";
  }

  /** Move the sliding underline under the active tab. Measured, not
      indexed — it stays correct when labels wrap or the viewport
      changes, and re-runs on resize. */
  function placeIndicator() {
    if (!indicator) return;
    var active = null;
    for (var i = 0; i < tabButtons.length; i++) {
      if (tabButtons[i].getAttribute("data-dest") === current) { active = tabButtons[i]; break; }
    }
    if (!active) { indicator.style.opacity = "0"; return; }
    indicator.style.opacity = "1";
    indicator.style.width = active.offsetWidth + "px";
    indicator.style.transform = "translateX(" + active.offsetLeft + "px)";
  }

  function setDest(name) {
    if (DESTS.indexOf(name) < 0) name = "home";
    current = name;
    if (name === "animations" || name === "components" || name === "blocks") {
      PG._lastCatalogDest = name;
    }
    var body = document.body;
    for (var d = 0; d < DESTS.length; d++) {
      body.classList.remove("pg-dest-" + DESTS[d]);
    }
    // home keeps the legacy pg-intro class (the older CSS and the
    // search's entrance logic key off it); docs keeps pg-docs-open.
    if (name === "home") body.classList.add("pg-intro");
    else body.classList.remove("pg-intro");
    if (name !== "home" && name !== "docs") body.classList.add("pg-dest-" + name);
    if (name === "docs") body.classList.add("pg-docs-open");
    else body.classList.remove("pg-docs-open");

    // The catalog's intro line follows the destination.
    var head = document.getElementById("pg-dest-head");
    if (head) {
      var info = HEADS[name];
      if (info) {
        head.hidden = false;
        head.querySelector(".pg-dest-title").textContent = info.title;
        head.querySelector(".pg-dest-body").textContent = info.body;
      } else {
        head.hidden = true;
      }
    }
    // Search scope: the placeholder names the active section.
    var input = document.getElementById("pg-search-input");
    if (input) {
      var scope = PG.CONFIG.searchPlaceholders[name];
      if (scope) input.placeholder = scope;
    }
    for (var t = 0; t < tabButtons.length; t++) {
      var on = tabButtons[t].getAttribute("data-dest") === name;
      tabButtons[t].classList.toggle("is-on", on);
      tabButtons[t].setAttribute("aria-selected", on ? "true" : "false");
    }
    placeIndicator();
    // Sync the drawer's destination buttons too (phones navigate there
    // when the header tabs are hidden).
    var drawerBtns = document.querySelectorAll("#pg-nav-dests button");
    for (var db = 0; db < drawerBtns.length; db++) {
      drawerBtns[db].classList.toggle("is-on",
        drawerBtns[db].getAttribute("data-dest") === name);
    }
    try { document.dispatchEvent(new Event("pg-dest-change")); } catch (e) {}
    try { document.dispatchEvent(new Event("pg-intro-change")); } catch (e) {}
  }

  /** Build the header tabs and wire every destination entry point. */
  function initDestinations() {
    var nav = document.getElementById("pg-dest-tabs");
    if (nav) {
      indicator = document.createElement("span");
      indicator.className = "pg-dest-indicator";
      indicator.setAttribute("aria-hidden", "true");
      TABS.forEach(function (t) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pg-dest-tab";
        b.setAttribute("data-dest", t.dest);
        b.setAttribute("role", "tab");
        b.textContent = t.label;
        b.addEventListener("click", function () { setDest(t.dest); });
        nav.appendChild(b);
        tabButtons.push(b);
      });
      nav.appendChild(indicator);
      // Arrow keys walk the tabs, like a real tablist.
      nav.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var idx = -1;
        for (var i = 0; i < tabButtons.length; i++) {
          if (tabButtons[i].classList.contains("is-on")) { idx = i; break; }
        }
        if (idx < 0) return;
        var next = e.key === "ArrowRight" ? (idx + 1) % tabButtons.length
                                          : (idx + tabButtons.length - 1) % tabButtons.length;
        setDest(TABS[next].dest);
        tabButtons[next].focus();
        e.preventDefault();
      });
      global.addEventListener("resize", placeIndicator);
      // Web fonts land after first paint — re-measure once they do.
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(placeIndicator);
      }
    }
    // The brand wordmark goes home.
    var brand = document.querySelector(".pg-brand");
    if (brand) {
      brand.addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest(".pg-menu-btn")) return;
        setDest("home");
      });
    }
    // The drawer's destination switch (phones): same four targets as
    // the header tabs.
    var drawerNav = document.getElementById("pg-nav-dests");
    if (drawerNav) {
      TABS.forEach(function (t) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("data-dest", t.dest);
        b.textContent = t.label;
        b.addEventListener("click", function () {
          setDest(t.dest);
          // Navigating from the drawer closes it — the destination is
          // the answer to "where do I want to go", not a filter to
          // keep poking at.
          document.body.classList.remove("pg-sidebar-open");
        });
        drawerNav.appendChild(b);
      });
    }
    // Deep links: #animations, #components, #blocks, #docs (and the old
    // #about still resolves, so existing links keep working).
    function fromHash() {
      var h = (global.location.hash || "").replace("#", "");
      if (h === "about") h = "docs";
      if (DESTS.indexOf(h) >= 0 && h !== "home") setDest(h);
    }
    global.addEventListener("hashchange", fromHash);
    var browse = document.getElementById("pg-browse");
    if (browse) {
      browse.addEventListener("click", function (e) { e.preventDefault(); setDest("animations"); });
    }
    // Homepage overview cards route to their destinations.
    var cards = document.querySelectorAll("[data-dest-go]");
    for (var c = 0; c < cards.length; c++) {
      (function (el) {
        el.addEventListener("click", function () { setDest(el.getAttribute("data-dest-go")); });
      })(cards[c]);
    }
    fromHash();
    if (current === "home") setDest("home");
  }

  PG.DESTS = DESTS;
  PG.currentDest = currentDest;
  PG.destOfCard = destOfCard;
  PG.setDest = setDest;
  PG.initDestinations = initDestinations;
  PG.placeIndicator = placeIndicator;
})(typeof window !== "undefined" ? window : this);
