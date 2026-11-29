/*!
 * TraceLoop — SCENE CONFIGS, part three: Logos, Sidebar, Dashboard,
 * Chart Card, Kanban and Calendar. Same contract as scenes.js; the
 * chart scenes draw their own data lines — the loader's guide IS the
 * chart, the segment traces it.
 */
(function (global) {
  "use strict";
  var list = global.ORBIT_ANIMATIONS = global.ORBIT_ANIMATIONS || [];

  var SHADOW = "0 2px 8px rgba(0, 0, 0, 0.22)";
  var CARD = "background:#1c1b19;border:1px solid #33312c;border-radius:10px;box-shadow:" + SHADOW + ";";
  var DISPLAY = "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);";
  var BODY = "font-family:var(--pg-font-body,Lora,Georgia,serif);";
  var TREND = "m22 7l-8.5 8.5l-5-5L2 17" + "M16 7h6v6";
  var CHEVL = "m15 18l-6-6l6-6";
  var CHEVR = "m9 18l6-6l-6-6";
  function lucide(d, w, h, color, fill) {
    return "<svg viewBox='0 0 24 24' width='" + w + "' height='" + h + "' aria-hidden='true'><path d='" + d + "' fill='" + (fill || "none") + "' stroke='" + color + "' stroke-linecap='round' stroke-linejoin='round' stroke-width='2'/></svg>";
  }
  function navItem(label, active, ind) {
    return "<div style='display:flex;align-items:center;gap:8px;padding:7px 12px;" +
      (active ? "background:#262420;" : "") + "'>" +
      "<span style='width:7px;height:7px;border-radius:2px;background:" + (active ? "#d97757" : "#45423a") + ";flex:none'></span>" +
      (ind ? "<span class='tl-nav-ind' style='position:absolute;left:2px;width:4px;height:30px'></span>" : "") +
      "<span style='" + DISPLAY + "font-size:11px;font-weight:" + (active ? "600;color:#faf9f5" : "400;color:#8f8d84") + "'>" + label + "</span></div>";
  }

  list.push(
  {
    name: "Sidebar Active",
    category: "Sidebar",
    style: "static",
    motion: "static",
    note: "An application sidebar with one active row marked by an accent bar and a tinted background.",
    box: {
      width: 320, height: 180,
      html: "<div style='display:flex;height:100%;box-sizing:border-box'>" +
            "<div style='width:118px;background:#1c1b19;border-right:1px solid #33312c;padding:14px 0;flex:none;display:flex;flex-direction:column;gap:2px'>" +
            navItem("Overview", true, 1) +
            navItem("Deployments", false, 0) +
            navItem("Members", false, 0) +
            navItem("Settings", false, 0) +
            "<div style='margin-top:auto;display:flex;align-items:center;gap:7px;padding:10px 14px 0;border-top:1px solid #262420'>" +
            "<span style='width:18px;height:18px;border-radius:50%;background:#6a9bcc;flex:none'></span>" +
            "<span style='" + DISPLAY + "font-size:10px;font-weight:500;color:#b0aea5'>mara.l</span></div>" +
            "</div>" +
            "<div style='flex:1;padding:16px;display:flex;flex-direction:column;gap:8px'>" +
            "<div style='" + DISPLAY + "font-size:12px;font-weight:600;color:#faf9f5'>Overview</div>" +
            "<div style='" + DISPLAY + "font-size:10px;line-height:1.9;color:#8f8d84'>api-gateway — deployed 2m ago<br>" +
            "web-client — deployed 1h ago<br>" +
            "docs-site — deployed yesterday</div>" +
            "<div style='margin-top:auto;display:flex;gap:6px'>" +
            "<span style='background:#262420;border:1px solid #33312c;border-radius:6px;padding:4px 8px;font-size:9.5px;color:#8f8d84;" + DISPLAY + "'>4 synced</span>" +
            "<span style='background:#262420;border:1px solid #33312c;border-radius:6px;padding:4px 8px;font-size:9.5px;color:#8f8d84;" + DISPLAY + "'>2 building</span></div>" +
            "</div></div>",
      styleCss: "position:relative;background:#0f0e0d;border:1px solid #33312c;border-radius:10px;box-shadow:" + SHADOW + ";overflow:hidden;"
    },
    parts: []
  },

  {
    name: "Dashboard Mini",
    category: "Dashboard",
    style: "progress",
    motion: "functional",
    note: "An admin overview: stat tiles over a revenue line plotting itself",
    box: {
      width: 320, height: 208,
      html: "<div style='padding:14px 16px;display:flex;flex-direction:column;gap:10px;height:100%;box-sizing:border-box'>" +
            "<div style='display:flex;align-items:baseline'><span style='" + DISPLAY + "font-size:13px;font-weight:600;color:#faf9f5'>Overview</span><span style='" + DISPLAY + "margin-left:auto;font-size:10px;color:#8f8d84'>Last 30 days</span></div>" +
            "<div style='display:flex;gap:8px'>" +
            "<div style='flex:1;background:#262420;border:1px solid #33312c;border-radius:8px;padding:10px'><div style='" + DISPLAY + "font-size:9.5px;color:#8f8d84;text-transform:uppercase;letter-spacing:0.06em'>MRR</div><div style='" + DISPLAY + "font-size:16px;font-weight:600;color:#faf9f5'>$12.4k <span style=\"font-size:10px;font-weight:500;color:#788c5d\">+8%</span></div></div>" +
            "<div style='flex:1;background:#262420;border:1px solid #33312c;border-radius:8px;padding:10px'><div style='" + DISPLAY + "font-size:9.5px;color:#8f8d84;text-transform:uppercase;letter-spacing:0.06em'>Users</div><div style='" + DISPLAY + "font-size:16px;font-weight:600;color:#faf9f5'>1,284 <span style=\"font-size:10px;font-weight:500;color:#788c5d\">+3%</span></div></div>" +
            "</div>" +
            "<div class='tl-chart' style='position:relative;flex:1;min-height:56px'>" +
            "<div style='position:absolute;left:0;right:0;top:25%;height:1px;background:#262420'></div>" +
            "<div style='position:absolute;left:0;right:0;top:55%;height:1px;background:#262420'></div>" +
            "<div style='position:absolute;left:0;right:0;top:85%;height:1px;background:#262420'></div>" +
            "</div></div>",
      styleCss: CARD
    },
    parts: [
      { style: "orbit", el: ".tl-chart",
        options: { d: "M0,44 C24,38 40,18 64,26 C88,34 104,12 128,20 C152,28 168,8 192,15 C216,22 240,6 264,11 L286,8", viewBox: "0 0 288 56", durationMs: 3400, restMs: 2200, strokeWidth: 2, color: "#d97757", guideOpacity: 0.25, headRadius: 2.5 } }
    ]
  },

  {
    name: "Revenue Chart",
    category: "Chart Card",
    style: "progress",
    motion: "functional",
    note: "A chart card whose data line plots itself � the guide is the rest of the series",
    box: {
      width: 320, height: 212,
      html: "<div style='padding:14px 16px;display:flex;flex-direction:column;gap:10px;height:100%;box-sizing:border-box'>" +
            "<div style='display:flex;align-items:baseline'><span style='" + DISPLAY + "font-size:10px;color:#8f8d84;text-transform:uppercase;letter-spacing:0.06em'>Revenue</span><span style='" + DISPLAY + "margin-left:auto;display:flex;align-items:center;gap:4px;font-size:10.5px;font-weight:500;color:#788c5d'>" + lucide(TREND, 12, 12, "#788c5d") + "12.4%</span></div>" +
            "<div style='" + DISPLAY + "font-size:22px;font-weight:600;color:#faf9f5'>$48,240</div>" +
            "<div class='tl-chart' style='position:relative;flex:1;min-height:80px'>" +
            "<div style='position:absolute;left:0;right:0;top:20%;height:1px;background:#262420'></div>" +
            "<div style='position:absolute;left:0;right:0;top:50%;height:1px;background:#262420'></div>" +
            "<div style='position:absolute;left:0;right:0;top:80%;height:1px;background:#262420'></div>" +
            "</div>" +
            "<div style='display:flex;justify-content:space-between'><span style='" + DISPLAY + "font-size:9px;color:#8f8d84'>Mon</span><span style='" + DISPLAY + "font-size:9px;color:#8f8d84'>Wed</span><span style='" + DISPLAY + "font-size:9px;color:#8f8d84'>Fri</span><span style='" + DISPLAY + "font-size:9px;color:#8f8d84'>Sun</span></div>" +
            "</div>",
      styleCss: CARD
    },
    parts: [
      { style: "orbit", el: ".tl-chart",
        options: { d: "M0,78 C20,70 34,52 56,58 C78,64 92,30 116,38 C140,46 156,18 180,26 C204,34 222,10 246,20 C262,26 276,14 288,16", viewBox: "0 0 288 88", durationMs: 3600, restMs: 2400, strokeWidth: 2, color: "#d97757", guideOpacity: 0.25, headRadius: 2.5 } }
    ]
  },

  {
    name: "Kanban Board",
    category: "Kanban",
    style: "static",
    motion: "static",
    note: "A kanban board with three columns, card counts and tickets — density and alignment carry it.",
    box: {
      width: 328, height: 208,
      html: "<div style='display:flex;gap:8px;height:100%;padding:12px;box-sizing:border-box'>" +
            kanCol("To do", ["Bulk import CSV", "Drawer focus trap", "Empty-state copy"], false) +
            kanCol("Doing", ["Design tokens", "Checkout step"], true) +
            kanCol("Done", ["Auth panel swap", "Command palette", "Release notes"], false) +
            "</div>",
      styleCss: CARD
    },
    parts: []
  },

  {
    name: "Month Calendar",
    category: "Calendar",
    style: "static",
    motion: "static",
    note: "A month grid with the selected day filled and today marked by a ring — static, like every real calendar.",
    box: {
      width: 320, height: 224,
      html: "<div style='padding:14px 16px;display:flex;flex-direction:column;gap:8px;height:100%;box-sizing:border-box'>" +
            "<div style='display:flex;align-items:center'><span style='" + DISPLAY + "font-size:13px;font-weight:600;color:#faf9f5'>October 2026</span>" +
            "<span style='" + DISPLAY + "margin-left:auto;display:flex;gap:6px;color:#8f8d84'>" + lucide(CHEVL, 14, 14, "#8f8d84") + lucide(CHEVR, 14, 14, "#8f8d84") + "</span></div>" +
            "<div style='display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center'>" +
            dow() + calCells() +
            "</div>" +
            "<div style='display:flex;align-items:center;gap:14px;margin-top:auto;padding-top:2px'>" +
            "<span style='display:flex;align-items:center;gap:5px'><span style='width:8px;height:8px;border-radius:2px;background:#d97757;flex:none'></span><span style='" + DISPLAY + "font-size:9.5px;color:#8f8d84'>Today</span></span>" +
            "<span style='display:flex;align-items:center;gap:5px'><span style='width:8px;height:8px;border-radius:2px;background:#8f8d84;flex:none'></span><span style='" + DISPLAY + "font-size:9.5px;color:#8f8d84'>Weekend</span></span>" +
            "</div></div>",
      styleCss: CARD
    },
    parts: []
  },
  );

  function kanCol(name, tickets, active) {
    var cards = "";
    for (var i = 0; i < tickets.length; i++) {
      cards += "<div style='background:#262420;border:1px solid #33312c;border-radius:6px;padding:7px 8px;margin-top:6px'>" +
        "<div style='font-size:9.5px;font-weight:500;line-height:1.3;color:#faf9f5;" +
        "white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>" + tickets[i] + "</div>" +
        "<div style='display:flex;align-items:center;gap:5px;margin-top:5px'><span style='width:5px;height:5px;border-radius:50%;background:" +
        (active ? "#6a9bcc" : "#45423a") + "'></span><span style='" + DISPLAY + "font-size:8.5px;color:#8f8d84'>" +
        (active ? "Design" : "Dev") + "</span></div></div>";
    }
    return "<div style='flex:1;background:#1c1b19;border:1px solid #33312c;border-radius:8px;padding:8px;min-width:0'>" +
      "<div style='display:flex;align-items:center;position:relative;" + (active ? "" : "opacity:0.75") + "'>" +
      "<span style='" + DISPLAY + "font-size:10px;font-weight:600;color:#faf9f5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>" + name + "</span>" +
      "<span style='" + DISPLAY + "margin-left:auto;padding-left:6px;font-size:9px;color:#8f8d84;flex:none'>" + tickets.length + "</span>" +
      "</div>" + cards + "</div>";
  }

  function dow() {
    return "<span style='" + DISPLAY + "font-size:9px;color:#8f8d84'>S</span><span style='" + DISPLAY + "font-size:9px;color:#8f8d84'>M</span><span style='" + DISPLAY + "font-size:9px;color:#8f8d84'>T</span><span style='" + DISPLAY + "font-size:9px;color:#8f8d84'>W</span><span style='" + DISPLAY + "font-size:9px;color:#8f8d84'>T</span><span style='" + DISPLAY + "font-size:9px;color:#8f8d84'>F</span><span style='" + DISPLAY + "font-size:9px;color:#8f8d84'>S</span>";
  }
  function calCells() {
    var out = "";
    for (var d = 1; d <= 28; d++) {
      if (d === 17) {
        out += "<span class='tl-today' style='position:relative;display:flex;align-items:center;justify-content:center;height:24px;border-radius:6px;background:#d97757;color:#0f0e0d;font-size:10px;font-weight:600;" + DISPLAY + "'>" + d + "</span>";
      } else {
        out += "<span style='display:flex;align-items:center;justify-content:center;height:24px;border-radius:6px;color:#b0aea5;font-size:10px;" + DISPLAY + (d % 7 === 6 || d % 7 === 0 ? ";color:#8f8d84" : "") + "'>" + d + "</span>";
      }
    }
    return out;
  }
})(typeof window !== "undefined" ? window : this);
