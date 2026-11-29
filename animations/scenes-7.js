/*!
 * TraceLoop — SCENE CONFIGS, part seven: the missing chrome — navbars,
 * sidebars, buttons, placeholder screens, breadcrumbs, pagination and a
 * command palette. Same contract as scenes.js; icons are sourced Lucide
 * paths (better-icons).
 */
(function (global) {
  "use strict";
  var list = global.ORBIT_ANIMATIONS = global.ORBIT_ANIMATIONS || [];

  var SHADOW = "0 2px 8px rgba(0, 0, 0, 0.22)";
  var CARD = "background:#1c1b19;border:1px solid #33312c;border-radius:10px;box-shadow:" + SHADOW + ";";
  var DISPLAY = "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);";
  var BODY = "font-family:var(--pg-font-body,Lora,Georgia,serif);";

  // Sourced Lucide paths (better-icons get lucide:<name>).
  var BELL = "M10.268 21a2 2 0 0 0 3.464 0m-10.47-5.674A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326";
  var USER = "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2";
  var CHEVD = "m6 9l6 6l6-6";
  var CHEVR = "m9 18 6-6-6-6";
  var PLUS = "M5 12h14m-7-7v14";
  var HOME = "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z";
  var GEAR = "M9.671 4.136a2.34 2.34 0 0 1 4.659 0a2.34 2.34 0 0 0 3.319 1.915a2.34 2.34 0 0 1 2.33 4.033a2.34 2.34 0 0 0 0 3.831a2.34 2.34 0 0 1-2.33 4.033a2.34 2.34 0 0 0-3.319 1.915a2.34 2.34 0 0 1-4.659 0a2.34 2.34 0 0 0-3.32-1.915a2.34 2.34 0 0 1-2.33-4.033a2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915";
  var FOLDER = "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z";
  var CHECK = "M20 6L9 17l-5-5";

  function ic(d, w, h, color, extra) {
    return "<svg viewBox='0 0 24 24' width='" + w + "' height='" + h + "' aria-hidden='true' fill='none' stroke='" + color + "' stroke-linecap='round' stroke-linejoin='round' stroke-width='2'>" + (extra || "") + "<path d='" + d + "'/></svg>";
  }
  function navLink(label) {
    return "<span style='" + DISPLAY + "font-size:11px;font-weight:500;color:#b0aea5'>" + label + "</span>";
  }
  function skelLine(w, h, r) {
    return "<span style='display:block;width:" + w + "px;height:" + h + "px;border-radius:" + (r || 4) + "px;background:#262420'></span>";
  }

  list.push(
  {
    name: "Navbar Search",
    category: "Navbar",
    style: "search",
    motion: "micro",
    note: "A navbar search that widens from its magnifier when it's needed",
    box: {
      width: 320, height: 60,
      html: "<div style='display:flex;align-items:center;gap:14px;height:52px;padding:0 16px;background:#1c1b19;border-bottom:1px solid #33312c;box-sizing:border-box'>" +
            "<span style='width:9px;height:9px;border-radius:3px;background:#d97757;flex:none'></span>" +
            "<span style='" + DISPLAY + "font-size:12px;font-weight:600;color:#faf9f5;flex:none'>TraceLoop</span>" +
            "<span style='display:flex;gap:12px;flex:none'>" + navLink("Styles") + navLink("Docs") + "</span>" +
            "<span class='tl-navsearch' style='position:relative;height:30px;margin-left:auto;flex:none'></span>" +
            "</div>",
      styleCss: CARD
    },
    parts: [
      { style: "search", el: ".tl-navsearch",
        options: { collapsedWidth: 28, expandedWidth: 112, placeholder: "Search docs", durationMs: 420, restMs: 1600, color: "#d97757" } }
    ]
  },
  {
    name: "Navbar Account",
    category: "Navbar",
    style: "dropdown",
    motion: "state",
    note: "An account menu dropping from the navbar's avatar, its border tracing as it lands",
    box: {
      width: 320, height: 196,
      html: "<div style='display:flex;align-items:center;gap:14px;height:52px;padding:0 16px;background:#1c1b19;border-bottom:1px solid #33312c;box-sizing:border-box'>" +
            "<span style='width:9px;height:9px;border-radius:3px;background:#d97757;flex:none'></span>" +
            "<span style='" + DISPLAY + "font-size:12px;font-weight:600;color:#faf9f5;flex:none'>TraceLoop</span>" +
            "<span style='display:flex;gap:12px;flex:none'>" + navLink("Styles") + navLink("Docs") + "</span>" +
            "<span class='tl-account' style='position:relative;margin-left:auto;flex:none;display:flex;align-items:center'></span>" +
            "</div>",
      styleCss: CARD
    },
    parts: [
      { style: "dropdown", el: ".tl-account",
        options: { items: ["Profile", "Settings", "API keys", "Sign out"], trigger: "mara.l", durationMs: 320, restMs: 1600, color: "#d97757", placement: "bottom" } }
    ]
  },
  {
    name: "Sidebar Icons",
    category: "Sidebar",
    style: "static",
    motion: "static",
    note: "A collapsed icon rail with tooltips on hover and one active item marked by background.",
    box: {
      width: 320, height: 176,
      html: "<div style='display:flex;height:100%;box-sizing:border-box'>" +
            "<div style='width:56px;background:#1c1b19;border-right:1px solid #33312c;padding:12px 0;flex:none;display:flex;flex-direction:column;align-items:center;gap:6px'>" +
            "<span style='width:36px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;color:#8f8d84'>" + ic(HOME, 17, 17, "#8f8d84") + "</span>" +
            "<span class='tl-rail-active' style='position:relative;width:36px;height:36px;border-radius:9px;background:#262420;display:flex;align-items:center;justify-content:center;color:#d97757'>" + ic(FOLDER, 17, 17, "#d97757") + "</span>" +
            "<span style='width:36px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;color:#8f8d84'>" + ic(PLUS, 17, 17, "#8f8d84") + "</span>" +
            "<span style='margin-top:auto;width:36px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;color:#8f8d84'>" + ic(GEAR, 17, 17, "#8f8d84") + "</span>" +
            "</div>" +
            "<div style='flex:1;padding:16px;display:flex;flex-direction:column;gap:9px'>" +
            "<div style='" + DISPLAY + "font-size:11px;font-weight:600;color:#faf9f5'>Projects</div>" +
            "<div style='" + DISPLAY + "font-size:10px;line-height:1.85;color:#b0aea5'>traceloop<br>playground<br>docs<br>examples</div>" +
            "</div></div>",
      styleCss: "position:relative;background:#0f0e0d;border:1px solid #33312c;border-radius:10px;box-shadow:" + SHADOW + ";overflow:hidden;"
    },
    parts: []
  },
  {
    name: "Settings Sidebar",
    category: "Sidebar",
    style: "accordion",
    motion: "state",
    note: "A settings nav whose group expands while its edge draws — the section opens to its items",
    box: {
      width: 320, height: 200,
      html: "<div style='padding:12px 14px;display:flex;flex-direction:column;gap:8px;height:100%;box-sizing:border-box'>" +
            "<div style='" + DISPLAY + "font-size:12px;font-weight:600;color:#faf9f5;padding:2px 4px'>Settings</div>" +
            "<div style='background:#262420;border:1px solid #33312c;border-radius:8px;padding:9px 12px;display:flex;align-items:center;gap:8px'>" +
            "<span style='color:#8f8d84;display:flex'>" + ic(USER, 14, 14, "#8f8d84", "<circle cx='12' cy='7' r='4'/>") + "</span>" +
            "<span style='" + DISPLAY + "font-size:11.5px;font-weight:500;color:#b0aea5'>Profile</span></div>" +
            "<div class='tl-group' style='background:#262420;border:1px solid #33312c;border-radius:8px;overflow:hidden'>" +
            "<div style='height:36px;display:flex;align-items:center;gap:8px;padding:0 12px'>" +
            "<span style='color:#d97757;display:flex'>" + ic(GEAR, 14, 14, "#d97757") + "</span>" +
            "<span style='" + DISPLAY + "font-size:11.5px;font-weight:500;color:#faf9f5'>Workspace</span>" +
            "<span style='margin-left:auto;color:#8f8d84;display:flex'>" + ic(CHEVD, 13, 13, "#8f8d84") + "</span></div>" +
            "<div style='padding:2px 12px 10px;display:flex;flex-direction:column;gap:7px'>" +
            "<span style='" + DISPLAY + "font-size:10.5px;color:#b0aea5'>Members &middot; 8</span>" +
            "<span style='" + DISPLAY + "font-size:10.5px;color:#b0aea5'>Domains &middot; 3</span>" +
            "<span style='" + DISPLAY + "font-size:10.5px;color:#b0aea5'>Usage limits</span></div></div>" +
            "</div>",
      styleCss: CARD
    },
    parts: [
      { style: "accordion", el: ".tl-group",
        options: { durationMs: 420, restMs: 1600, closedHeight: 36, color: "#d97757" } }
    ]
  },
  {
    name: "Button Loading",
    category: "Button",
    style: "button",
    motion: "micro",
    note: "A submit button that fills with progress, then hands itself to a check",
    box: {
      width: 320, height: 88,
      html: "<div style='display:flex;align-items:center;justify-content:center;gap:12px;height:100%;box-sizing:border-box'>" +
            "<button class='tl-save' style='position:relative;" + DISPLAY + "font-size:12.5px;font-weight:600;color:#faf9f5;background:#262420;border:1px solid #45423a;border-radius:8px;padding:9px 22px;cursor:pointer;overflow:hidden'>Save changes</button>" +
            "<span style='" + DISPLAY + "font-size:10.5px;color:#8f8d84'>fills, then confirms</span>" +
            "</div>",
      styleCss: CARD
    },
    parts: [
      { style: "button", el: ".tl-save",
        options: { variant: "fill", durationMs: 1400, color: "#d97757" } }
    ]
  },
  {
    name: "Icon Buttons",
    category: "Button",
    style: "shimmer",
    motion: "micro",
    note: "A toolbar of icon buttons; the live one is raised in the accent and catches a shine — attention without a pulsing silhouette",
    box: {
      width: 320, height: 76,
      html: "<div style='display:flex;align-items:center;justify-content:center;gap:10px;height:100%;box-sizing:border-box'>" +
            iconBtn(BELL, false) +
            iconBtn(PLUS, false) +
            "<span class='tl-live-btn tl-live-raised' style='position:relative;overflow:hidden;width:38px;height:38px;border-radius:9px;background:#2b2320;border:1px solid #d97757;display:flex;align-items:center;justify-content:center;color:#d97757'>" + ic(GEAR, 17, 17, "#d97757") + "</span>" +
            iconBtn(FOLDER, false) +
            "</div>",
      styleCss: CARD
    },
    parts: [
      { style: "shimmer", el: ".tl-live-btn",
        options: { durationMs: 1500, gapMs: 1600, width: 72, intensity: 0.45, color: "#ffd9c8" } }
    ]
  },
  {
    name: "Breadcrumb Trail",
    category: "Breadcrumbs",
    style: "static",
    motion: "static",
    note: "A breadcrumb trail with the current page in full contrast and separators between levels.",
    tags: ['breadcrumbs','navigation','path'],
    box: {
      width: 320, height: 60,
      html: "<div style='display:flex;align-items:center;gap:8px;height:100%;padding:0 18px;box-sizing:border-box'>" +
            "<span style='color:#8f8d84;display:flex'>" + ic(HOME, 13, 13, "#8f8d84") + "</span>" +
            "<span style='" + DISPLAY + "font-size:11.5px;color:#8f8d84'>Home</span>" +
            "<span style='color:#45423a;display:flex'>" + ic(CHEVR, 11, 11, "#45423a") + "</span>" +
            "<span style='" + DISPLAY + "font-size:11.5px;color:#8f8d84'>Library</span>" +
            "<span style='color:#45423a;display:flex'>" + ic(CHEVR, 11, 11, "#45423a") + "</span>" +
            "<span class='tl-crumb' style='position:relative;" + DISPLAY + "font-size:11.5px;font-weight:600;color:#faf9f5;padding-bottom:3px'>Orbit loader</span>" +
            "</div>",
      styleCss: CARD
    },
    parts: []
  },
  {
    name: "Pagination",
    category: "Pagination",
    style: "static",
    motion: "static",
    note: "A pager with numbered pages, arrows and the active page filled — the state is the indicator.",
    tags: ['pagination','pages','next','previous'],
    box: {
      width: 320, height: 64,
      html: "<div style='display:flex;align-items:center;justify-content:center;gap:6px;height:100%;box-sizing:border-box'>" +
            "<span style='color:#45423a;display:flex;padding:0 4px'>" + ic(CHEVR, 13, 13, "#45423a") + "</span>" +
            page("1", false) +
            "<span class='tl-page' style='position:relative;width:28px;height:28px;border-radius:50%;background:#262420;display:flex;align-items:center;justify-content:center;" + DISPLAY + "font-size:11px;font-weight:600;color:#faf9f5'>2</span>" +
            page("3", false) +
            "<span style='" + DISPLAY + "font-size:11px;color:#45423a;padding:0 2px'>&hellip;</span>" +
            page("8", false) +
            "<span style='color:#b0aea5;display:flex;padding:0 4px'>" + ic(CHEVR, 13, 13, "#b0aea5") + "</span>" +
            "</div>",
      styleCss: CARD
    },
    parts: []
  },
  
  );

  function iconBtn(d, active) {
    return "<span style='width:38px;height:38px;border-radius:9px;background:#262420;border:1px solid #33312c;display:flex;align-items:center;justify-content:center;color:#8f8d84'>" + ic(d, 17, 17, "#8f8d84") + "</span>";
  }
  function skelRow(n) {
    return "<div style='display:flex;align-items:center;gap:10px'>" +
      "<span style='width:26px;height:26px;border-radius:50%;background:#262420;flex:none'></span>" +
      "<div style='flex:1;display:flex;flex-direction:column;gap:6px'>" +
      "<span class='tl-skl-" + n + "' style='position:relative;display:block;width: 72%;height:8px;border-radius:4px;background:#262420'></span>" +
      "<span style='display:block;width: 44%;height:7px;border-radius:4px;background:#262420'></span></div></div>";
  }
  function page(n) {
    return "<span style='width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;" + DISPLAY + "font-size:11px;color:#8f8d84'>" + n + "</span>";
  }
})(typeof window !== "undefined" ? window : this);
