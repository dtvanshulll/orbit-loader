/*!
 * catalog/groups.js — THE CATEGORY TAXONOMY.
 *
 * One source of truth for how every style is grouped, used by the playground
 * (sections + the category dropdown), by the MCP server (search and listing),
 * and by scripts/check-groups.js (which fails the build if a style is in no
 * group or in two).
 *
 * Rules this file encodes:
 *   1. One primary group per style, chosen by what the style *does*, never by
 *      how it looks. A pulsing button is a button.
 *   2. Group names are the words a developer would use ("Inputs & Forms"),
 *      not internal vocabulary.
 *   3. Ten groups, not thirty. If a group grows past ~25 styles, split it;
 *      if one falls under 3, fold it into a neighbour.
 *   4. Blocks keep their own `category` (Dashboard, Pricing, …) and are not
 *      listed here — a block is a composition, not a style.
 *
 * Load order: this is a plain script, loaded before the pg-* modules.
 */
(function (global) {
  "use strict";

  var GROUPS = [
    {
      id: "text",
      label: "Text & Typography",
      icon: "type",
      note: "letters, words and numbers that move",
      styles: [
        "typewriter", "textrotate", "textmask",
        "wordmorph", "charflip", "letterstagger", "highlight", "quotefade",
        "linkunderline", "textilluminate"
      ,
        "readmore"
      ]
    },
    {
      id: "buttons",
      label: "Buttons & Actions",
      icon: "pointer",
      note: "things you press",
      styles: [
        "button", "like", "bookmark", "copybutton", "iconbutton",
        "ripplebutton", "voting", "magnetic", "fab", "sharebar", "liquidhover"
      ,
        "splitbutton", "press", "iconswap"
      ,
        "draghandle"]
    },
    {
      id: "forms",
      label: "Inputs & Fields",
      icon: "form",
      note: "where you type, drop and paste",
      styles: [
        "input", "search", "combobox", "otp", "taginput", "maskinput",
        "stepperinput", "subscribe", "dropzone", "attachment", "creditcard",
        "kbd"
      ,
        "editable", "mention", "cascade"
      ,
        "datepicker", "textarea", "richtext"
      ,
        "timepicker"
      ,
        "charcounter", "gooeymorph"
      ,
        "passwordstrength"
      ,
        "colorpicker"
      ,
        "signaturepad"
      ]
    },
    {
      id: "controls",
      label: "Selection & Controls",
      icon: "sliders",
      note: "controls that pick a value",
      styles: [
        "checkbox", "radio", "slider", "switch", "rating", "swatch",
        "chip", "segment", "stepper"
      ,
        "knob", "themeswitch"
      ,
        "rangeslider"
      ]
    },
    {
      id: "nav",
      label: "Navigation",
      icon: "compass",
      note: "where you are and where you can go",
      styles: [
        "tab", "tabbar", "menubar", "breadcrumb", "pagination", "scrolltop",
        "scrollprogress", "stickyheader", "scrollshadow"
      ]
    },
    {
      id: "feedback",
      label: "Feedback & Status",
      icon: "activity",
      note: "progress, confirmation and state",
      styles: [
        "toast", "toaststack", "progress", "progressring", "progresspills",
        "meter", "notificationbadge", "statusdot", "countdown", "alert",
        "banner", "ticker", "sparkline", "shake", "pop", "wiggle", "flash"
      ,
        "countup", "cookiebar"
      ,
        "successcheck"
      ,
        "confetti"
      ]
    },
    {
      id: "overlays",
      label: "Overlays",
      icon: "layers",
      note: "anything that sits on top of the page",
      styles: [
        "modal", "drawer", "tooltip", "toggletip", "popover", "contextmenu",
        "dropdown", "command", "coachmark"
      ,
        "floatingpanel"
      ,
        "speeddial", "sharedtooltip", "cursorcard", "terminal"
      ]
    },
    {
      id: "cards",
      label: "Cards & Containers",
      icon: "panels",
      note: "containers that answer the pointer",
      styles: [
        "accordion", "split", "dock", "emptystate", "cellglide",
        "elasticstack", "lift", "cornerbrackets", "blurup",
        "swipe", "flip", "chat", "thread"
      ,
        "tilt", "glowfollow", "deckfan"
      ]
    },
    {
      id: "media",
      label: "Media & Galleries",
      icon: "image",
      note: "pictures that respond to the pointer",
      styles: [
        "avatar", "zoom", "carousel", "coverflow", "hoverpreview",
        "cursortrail",
        "pixeldissolve", "compare"
      ,
        "waveform"
      ,
        "videoscrubber"
      ,
        "masonry"
      ,
        "lightbox"
      ]
    },
    {
      id: "data",
      label: "Data & Lists",
      icon: "table",
      note: "tables, trees and selection",
      styles: [
        "timeline", "sortheader", "sortable", "treeview", "actionlist",
        "actionbar"
      ,
        "picklist", "datascroller"
      ,
        "table"
      ,
        "shuffle", "flipmove"
      ,
        "hoveractions"
      ]
    },
    {
      id: "loaders",
      label: "Loaders",
      icon: "loader",
      note: "waiting, drawn",
      styles: [
        "orbit", "dot", "ripple", "pulse", "chase", "typing", "handshake",
        "skeleton", "marquee", "scrollvelocity", "kinetictext", "gyro"
      ,
        "shimmer"
      ]
    },
    {
      id: "transitions",
      label: "Transitions",
      icon: "route",
      note: "one screen becoming another",
      styles: ["page", "route", "pathwipe", "swap", "reveal", "stackcards", "scattersettle"]
    },
    {
      id: "scenes",
      label: "Backgrounds & Effects",
      icon: "sparkles",
      note: "decorative scenes, CSS only",
      styles: ["aurora", "rays", "lightlines", "wavegrid", "gridplane", "dither", "particlefield", "solid3d", "cubefield", "wireglobe", "depthstack", "beams"]
    }
  ];

  var byStyle = {};
  for (var g = 0; g < GROUPS.length; g++) {
    var group = GROUPS[g];
    for (var s = 0; s < group.styles.length; s++) byStyle[group.styles[s]] = group.id;
  }

  /** The group id for a style, or "" when the style is unclassified. */
  function groupOf(style) {
    return byStyle[style] || "";
  }

  /** The group object for a style, or null. */
  function groupFor(style) {
    var id = groupOf(style);
    for (var g = 0; g < GROUPS.length; g++) if (GROUPS[g].id === id) return GROUPS[g];
    return null;
  }

  var api = { GROUPS: GROUPS, groupOf: groupOf, groupFor: groupFor, byStyle: byStyle };
  global.TraceLoopGroups = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : this);
