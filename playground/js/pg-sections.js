/*!
 * pg-sections — section registry and headings. Part of the old playground.js, split under the 400-line ceiling;
 * see pg-data.js for the module map.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  // Card sections: every animation belongs to one of three groups,
  // rendered as titled sections so the growing library stays scannable.
  var SECTIONS = [
    { label: "Looping loaders", styles: ["orbit", "dot", "ripple", "pulse", "chase", "typing", "handshake", "skeleton", "marquee"] },
    { label: "UI transitions", styles: ["tab", "page", "button", "toast", "progress", "route", "pathwipe"] },
    { label: "Components", styles: ["search", "modal", "accordion", "drawer", "dropdown", "input", "stepper", "tooltip", "timeline", "command", "checkbox", "radio", "slider", "switch", "highlight", "compare", "like", "flip", "avatar", "pagination", "shimmer", "otp", "rating", "kbd", "carousel", "reveal", "magnetic", "dock", "beams", "scrollprogress", "textrotate", "combobox", "segment", "contextmenu", "split", "chat", "thread", "statusdot", "alert", "lift", "linkunderline", "ticker", "sparkline", "meter", "progressring", "notificationbadge", "countdown", "quotefade", "tilt", "typewriter", "zoom", "speeddial", "chip", "toggletip", "themeswitch", "copybutton", "bookmark", "iconbutton", "stepperinput", "taginput", "voting", "subscribe", "fab", "charcounter", "tabbar", "menubar", "actionlist", "actionbar", "scrolltop", "coachmark", "breadcrumb", "sortheader", "sortable", "swipe", "treeview", "toaststack", "dropzone", "attachment", "popover", "creditcard", "cookiebar", "sharebar", "blurup", "ripplebutton", "textmask", "maskinput", "swatch", "progresspills", "scrollshadow", "stickyheader", "emptystate", "liquidhover", "glowfollow", "cursortrail", "elasticstack", "cellglide", "flipmove", "charflip", "wordmorph", "letterstagger", "coverflow", "kinetictext", "pixeldissolve", "cursorcard", "hoverpreview", "sharedtooltip", "deckfan", "aurora", "rays", "lightlines", "wavegrid", "gridplane", "gooeymorph", "cornerbrackets", "scattersettle", "stackcards", "banner"] }
  ];

  function sectionFor(style) {
    for (var i = 0; i < SECTIONS.length; i++) {
      if (SECTIONS[i].styles.indexOf(style) >= 0) return SECTIONS[i];
    }
    return null;
  }

  // Section anchors are derived from the label so the sidebar can deep-link
  // and the scroll-margin rules in CSS line up with the sticky header.
  function slugify(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function buildSection(sec, index) {
    var wrap = document.createElement("section");
    // Scene sections (no styles of their own — they hold category
    // cards) get pg-section-scenes so CSS can give their stages the
    // taller showcase height real-UI demos need.
    wrap.className = "pg-section" + (sec.styles.length ? "" : " pg-section-scenes");
    wrap.id = "sec-" + slugify(sec.label);

    // One header line: ordinal, name, count, then a rule that eats the
    // remaining width — a section break you can scan without reading.
    var head = document.createElement("div");
    head.className = "pg-section-head";
    var num = document.createElement("span");
    num.className = "pg-section-num";
    num.textContent = (index + 1 < 10 ? "0" : "") + (index + 1);
    var h = document.createElement("h2");
    h.className = "pg-section-title";
    h.textContent = sec.label;
    var count = document.createElement("span");
    count.className = "pg-section-count";
    var rule = document.createElement("span");
    rule.className = "pg-section-rule";
    head.appendChild(num);
    head.appendChild(h);
    head.appendChild(count);
    head.appendChild(rule);

    var grid = document.createElement("div");
    grid.className = "pg-section-grid";
    wrap.appendChild(head);
    wrap.appendChild(grid);
    return { el: wrap, grid: grid, styles: sec.styles, label: sec.label, countEl: count };
  }

  // The components library: real-world blocks (inspired by shadcnblocks'
  // category map) built as mockups and animated by the existing styles.
  // Each category becomes its own titled section after the style groups.
  var SCENE_SECTIONS = [
    "Navbar", "Hero", "Stats", "FAQ", "Feedback", "CTA", "Pricing", "Newsletter", "Testimonial", "Application Shell", "Countdown", "Stepper", "Feature Grid", "Banners & Toasts", "Footer", "Data Table", "Team", "Leaderboard", "Audio Player", "Contact", "Reviews", "Sidebar", "Dashboard", "Chart Card", "Kanban", "Calendar", "Gallery", "Bento", "Shopping Cart", "Checkout", "Product Card", "About", "Inbox", "Issue List", "Settings", "Order History", "Integrations", "Activity", "File Manager", "Empty State", "Search",
    "Authentication", "Form", "Button", "Social", "Upload", "Download", "List", "Rating", "Poll", "Chat", "Checklist", "Annotation", "Confirmation", "Breadcrumbs", "Pagination"
  ];

  PG.SECTIONS = SECTIONS;
  PG.SCENE_SECTIONS = SCENE_SECTIONS;
  PG.buildSection = buildSection;
  // pg-nav.js derives section anchors from labels through this — it
  // was never exported, so every scene-category sidebar click threw
  // "slugify is not defined" after applying its filter and silently
  // skipped the jump.
  PG.slugify = slugify;
})(typeof window !== "undefined" ? window : this);
