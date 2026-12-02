/*!
 * build:css — concatenates the per-style CSS files (src/css/) into the
 * single dist/traceloop.css, in the same order the source files were
 * split from the old orbit-loader.css. The order matters: base tokens
 * first, then one block per style, variant overrides last.
 */
const fs = require("fs");
const order = [
  "base", "dot", "ripple", "pulse", "dot-ghosts", "typing", "skeleton", "marquee", "transitions",
  "search", "modal", "drawer", "accordion", "dropdown", "input", "stepper", "tooltip", "timeline",
  "command", "checkbox", "radio", "slider", "switch", "highlight", "compare", "like", "flip",
  "avatar", "pagination", "shimmer", "otp", "rating", "kbd", "carousel", "reveal", "magnetic",
  "dock", "beams", "scrollprogress", "textrotate", "combobox", "segment", "contextmenu", "split",
  "chat", "thread", "statusdot", "alert", "lift", "linkunderline", "ticker", "sparkline", "meter",
  "progressring", "notificationbadge", "countdown", "quotefade", "tilt", "zoom", "speeddial",
  "chip", "toggletip", "themeswitch", "copybutton", "bookmark", "iconbutton", "stepperinput",
  "taginput", "voting", "subscribe", "fab", "charcounter", "tabbar", "menubar", "actionlist",
  "actionbar", "scrolltop", "coachmark", "breadcrumb", "sortheader", "sortable", "swipe",
  "treeview", "toaststack", "dropzone", "attachment", "popover", "creditcard", "cookiebar",
  "sharebar", "blurup", "ripplebutton", "textmask", "maskinput", "swatch", "progresspills",
  "scrollshadow", "stickyheader", "emptystate", "liquidhover", "glowfollow", "cursortrail",
  "elasticstack", "cellglide", "flipmove", "charflip", "wordmorph", "letterstagger", "coverflow",
  "kinetictext", "pixeldissolve", "cursorcard", "hoverpreview", "sharedtooltip", "deckfan",
  "aurora", "rays", "lightlines", "wavegrid", "gridplane", "gooeymorph", "cornerbrackets",
  "scattersettle", "stackcards", "banner", "swap", "route", "page-variants", "pathwipe",
  "typewriter", "scrollvelocity", "dither", "textilluminate", "particlefield", "solid3d",
  "floatingpanel", "editable", "knob", "mention", "splitbutton", "picklist", "cascade", "lightbox",
  "datascroller", "terminal", "datepicker", "textarea", "table", "timepicker", "richtext", "cubefield", "wireglobe", "depthstack", "gyro", "iconswap",
  "signaturepad",
  "colorpicker",
  "rangeslider",
  "passwordstrength",
  "masonry",
  "videoscrubber",
  "waveform",
  "draghandle",
  "hoveractions",
  "readmore",
  "confetti",
  "successcheck"
];
fs.writeFileSync(
  "dist/traceloop.css",
  order.map(f => fs.readFileSync("src/css/" + f + ".css", "utf8")).join("")
);
console.log("dist/traceloop.css written (" + order.length + " parts)");
