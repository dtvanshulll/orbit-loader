/*!
 * TraceLoop — SCENE CONFIGS, part sixteen: batch three of the harvest, first
 * half — help centre, notification centre, team directory, map + area table,
 * live sensor tiles, and a report page.
 *
 * Compositions from the MIT sources in
 * docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md: acreage/help.html,
 * acreage/notifications.html, acreage/team.html, acreage/farm-map.html,
 * acreage/weather-and-soil.html and acreage/harvest-report.html from
 * mmrahmanbappi/100-free-admin-dashboards. Markup is ours, inline styled, on
 * the palette and the 4px grid. All finished surfaces — static.
 */
(function (global) {
  "use strict";
  var list = global.ORBIT_ANIMATIONS = global.ORBIT_ANIMATIONS || [];

  var HEAD = "font-family:var(--pg-font-head,Poppins,Arial,sans-serif)";
  var BODY = "font-family:var(--pg-font-body,Lora,Georgia,serif)";
  var MONO = "font-family:var(--pg-font-mono,ui-monospace,SFMono-Regular,Menlo,monospace)";
  var MUTED = "color:#8f8d84";
  var QUIET = "color:#b0aea5";
  var SOFT = "color:#e8e6dc";
  var INK = "color:#faf9f5";
  var RULE = "border-top:1px solid #33312c";
  var CHIP = "padding:2px 6px;border-radius:4px;background:#262420;border:1px solid #45423a;" + MONO + ";font-size:8.5px;letter-spacing:0.04em;text-transform:uppercase;color:#e8e6dc;white-space:nowrap";
  var CARD = "border-radius:8px;background:#1c1b19;border:1px solid #33312c";

  var SEARCH = "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4";
  var PLUS = "M12 5v14M5 12h14";
  var DOWN = "M12 3v12M7 10l5 5 5-5M4 21h16";
  var MAP = "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14";

  function ic(d, w, color, sw) {
    return "<svg viewBox='0 0 24 24' width='" + w + "' height='" + w +
      "' fill='none' stroke='" + color + "' stroke-width='" + (sw || 2) +
      "' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + d + "'/></svg>";
  }
  function spark(pts, color) {
    return "<svg viewBox='0 0 120 36' preserveAspectRatio='none' style='width:100%;height:26px;display:block' aria-hidden='true'>" +
      "<polyline points='" + pts + "' fill='none' stroke='" + color + "' stroke-width='2'/></svg>";
  }

  list.push(

  /* ---------------- Help ---------------- */
  {
    name: "Help Center",
    style: "static",
    category: "Help",
    motion: "static",
    note: "Answers before a ticket: a search that names real things, the questions as disclosure rows, and the contact card as the honest last resort",
    tags: ['help','support','faq','documentation','answers','contact'],
    box: {
      width: 440, height: 400, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='" + HEAD + ";font-size:16px;font-weight:600;" + INK + "'>Help center</div>" +
          "<div style='" + BODY + ";font-size:12px;" + QUIET + ";margin:2px 0 12px'>Answers to common questions.</div>" +
          "<div style='display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:8px;background:#262420;border:1px solid #33312c;margin-bottom:14px'>" +
            ic(SEARCH, 14, "#8f8d84") +
            "<span style='" + BODY + ";font-size:12px;" + MUTED + "'>Search fields, people, reports</span>" +
          "</div>" +
          "<div style='display:grid;grid-template-columns:1.5fr 1fr;gap:10px'>" +
            "<div style='padding:14px;" + CARD + "'>" +
              "<div style='" + HEAD + ";font-size:12.5px;font-weight:600;" + INK + ";margin-bottom:8px'>Questions</div>" +
              "<div style='display:grid;gap:0'>" +
                "<div style='padding:8px 0;border-bottom:1px solid #33312c'>" +
                  "<div style='" + HEAD + ";font-size:12px;" + SOFT + "'>How do I invite my team?</div>" +
                  "<div style='" + BODY + ";font-size:11px;line-height:1.45;" + QUIET + ";margin-top:3px'>Open Team, click Invite member and enter their email.</div></div>" +
                "<div style='padding:8px 0;border-bottom:1px solid #33312c'>" +
                  "<div style='" + HEAD + ";font-size:12px;" + SOFT + "'>Can I export my data?</div>" +
                  "<div style='" + BODY + ";font-size:11px;line-height:1.45;" + QUIET + ";margin-top:3px'>Yes. Every list has an Export button that downloads a spreadsheet.</div></div>" +
                "<div style='padding:8px 0'>" +
                  "<div style='" + HEAD + ";font-size:12px;" + SOFT + "'>How do I switch to dark mode?</div>" +
                  "<div style='" + BODY + ";font-size:11px;line-height:1.45;" + QUIET + ";margin-top:3px'>Click the moon button at the top of any page. Your choice is remembered.</div></div>" +
              "</div>" +
            "</div>" +
            "<div style='padding:14px;" + CARD + ";display:flex;flex-direction:column'>" +
              "<div style='" + HEAD + ";font-size:12.5px;font-weight:600;" + INK + ";margin-bottom:6px'>Still stuck?</div>" +
              "<p style='margin:0 0 10px;" + BODY + ";font-size:11px;line-height:1.5;" + QUIET + "'>Our support team usually replies within a few hours on working days.</p>" +
              "<button type='button' style='margin-top:auto;padding:8px 12px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:11.5px;font-weight:600;cursor:pointer'>Contact support</button>" +
            "</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Inbox ---------------- */
  {
    name: "Notification Center",
    style: "static",
    category: "Inbox",
    motion: "static",
    note: "A notifications page, not a toast pile: one list, unread marked at the top, and a mark-all action that is honest about what it does",
    tags: ['notifications','inbox','activity','unread','feed','alerts'],
    box: {
      width: 440, height: 360, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:12px'>" +
            "<div><div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Notifications</div>" +
            "<div style='" + BODY + ";font-size:11.5px;" + QUIET + "'>Everything that needs your attention.</div></div>" +
            "<button type='button' style='padding:7px 10px;border-radius:6px;border:1px solid #33312c;background:transparent;color:#b0aea5;" + HEAD + ";font-size:11px;cursor:pointer'>Mark all as read</button>" +
          "</div>" +
          "<ul style='list-style:none;margin:0;padding:0;display:grid;gap:2px'>" +
            "<li style='display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;background:#262420'>" +
              "<span style='width:28px;height:28px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:10px;" + INK + "'>IH</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>Top field drilled with winter wheat</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + MUTED + "'>Isaac Hughes · 6 hours ago</div></div>" +
              "<span style='" + CHIP + "'>new</span></li>" +
            "<li style='display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;background:#262420'>" +
              "<span style='width:28px;height:28px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:10px;" + INK + "'>ZI</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>Vet visit for the dairy herd</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + MUTED + "'>Zoe Ito · 10 hours ago</div></div>" +
              "<span style='" + CHIP + "'>new</span></li>" +
            "<li style='display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;background:#262420'>" +
              "<span style='width:28px;height:28px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:10px;" + INK + "'>NS</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>Tractor 2 back from service</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + MUTED + "'>Noah Sato · 10 hours ago</div></div>" +
              "<span style='" + CHIP + "'>new</span></li>" +
            "<li style='display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px'>" +
              "<span style='width:28px;height:28px;border-radius:50%;background:#262420;display:grid;place-items:center;" + MONO + ";font-size:10px;" + QUIET + "'>GW</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:12px;" + SOFT + "'>Grain sold: 120 tonnes of barley</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + MUTED + "'>Gabriel Walsh · 18 hours ago</div></div></li>" +
            "<li style='display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px'>" +
              "<span style='width:28px;height:28px;border-radius:50%;background:#262420;display:grid;place-items:center;" + MONO + ";font-size:10px;" + QUIET + "'>WK</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:12px;" + SOFT + "'>Soil samples sent to the lab</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + MUTED + "'>Wen Kowalski · 9 hours ago</div></div></li>" +
          "</ul>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Team ---------------- */
  {
    name: "Team Directory",
    style: "static",
    category: "Team",
    motion: "static",
    note: "Who can sign in, what they can do, and whether they have said yes yet — role and invitation state on every card",
    tags: ['team','members','people','directory','roles','invite','workspace'],
    box: {
      width: 440, height: 276, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:14px'>" +
            "<div><div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Team</div>" +
            "<div style='" + BODY + ";font-size:11.5px;" + QUIET + "'>People who can sign in to this workspace.</div></div>" +
            "<button type='button' style='display:inline-flex;align-items:center;gap:5px;padding:7px 10px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:11px;font-weight:600;cursor:pointer'>" + ic(PLUS, 12, "#141413") + "Invite member</button>" +
          "</div>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px'>" +
            "<div style='padding:12px;" + CARD + ";display:flex;align-items:center;gap:10px'>" +
              "<span style='width:30px;height:30px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:10px;" + INK + "'>MC</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>Maya Chen</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + MUTED + "'>Admin</div></div>" +
              "<span style='" + CHIP + "'>invited</span></div>" +
            "<div style='padding:12px;" + CARD + ";display:flex;align-items:center;gap:10px'>" +
              "<span style='width:30px;height:30px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:10px;" + INK + "'>ZL</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>Zoe Larsen</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + MUTED + "'>Manager</div></div>" +
              "<span style='" + CHIP + "'>active</span></div>" +
            "<div style='padding:12px;" + CARD + ";display:flex;align-items:center;gap:10px'>" +
              "<span style='width:30px;height:30px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:10px;" + INK + "'>OJ</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>Omar Jensen</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + MUTED + "'>Analyst</div></div>" +
              "<span style='" + CHIP + "'>active</span></div>" +
            "<div style='padding:12px;" + CARD + ";display:flex;align-items:center;gap:10px'>" +
              "<span style='width:30px;height:30px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:10px;" + INK + "'>SM</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>Sofia Morris</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + MUTED + "'>Support</div></div>" +
              "<span style='" + CHIP + "'>active</span></div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Maps ---------------- */
  {
    name: "Location Finder",
    style: "static",
    category: "Maps",
    motion: "static",
    note: "A schematic map where circle size is the measure, and the same measure as a table beside it — the map shows where, the table says how much",
    tags: ['map','locations','fields','sites','bubble','schematic','geo'],
    box: {
      width: 460, height: 316, borderRadius: 8,
      html:
        "<div style='padding:20px 22px;display:grid;grid-template-columns:1fr 168px;gap:16px'>" +
          "<div>" +
            "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + "'>Map view</div>" +
            "<div style='" + BODY + ";font-size:11px;" + QUIET + ";margin-bottom:10px'>Circle size shows volume</div>" +
            "<svg viewBox='0 0 260 210' style='width:100%;background:#141413;border:1px solid #33312c;border-radius:8px' role='img' aria-label='Site map'>" +
              [40,80,120,160,200].map(function(y){return "<path d='M0 "+y+" H260' stroke='#33312c' stroke-width='1' fill='none'/>";}).join("") +
              [52,104,156,208].map(function(x){return "<path d='M"+x+" 0 V210' stroke='#33312c' stroke-width='1' fill='none'/>";}).join("") +
              "<circle cx='70' cy='70' r='30' fill='#45423a' stroke='#8f8d84' stroke-width='1'/>" +
              "<circle cx='180' cy='60' r='16' fill='#45423a' stroke='#8f8d84' stroke-width='1'/>" +
              "<circle cx='120' cy='150' r='24' fill='#45423a' stroke='#8f8d84' stroke-width='1'/>" +
              "<circle cx='215' cy='160' r='10' fill='#45423a' stroke='#8f8d84' stroke-width='1'/>" +
              "<text x='70' y='74' text-anchor='middle' fill='#faf9f5' font-size='9' font-family='monospace'>295</text>" +
              "<text x='180' y='64' text-anchor='middle' fill='#faf9f5' font-size='9' font-family='monospace'>86</text>" +
              "<text x='120' y='154' text-anchor='middle' fill='#faf9f5' font-size='9' font-family='monospace'>210</text>" +
              "<text x='215' y='164' text-anchor='middle' fill='#faf9f5' font-size='9' font-family='monospace'>52</text>" +
            "</svg>" +
          "</div>" +
          "<div>" +
            "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:10px'>By area</div>" +
            "<div style='display:grid;gap:9px'>" +
              "<div><div style='display:flex;justify-content:space-between;" + HEAD + ";font-size:11px;" + SOFT + "'><span>Top field</span><span style='" + MONO + ";font-size:10px;" + MUTED + "'>295</span></div>" +
              "<div style='height:4px;border-radius:2px;background:#33312c;margin-top:4px'><div style='width:47%;height:4px;border-radius:2px;background:#8f8d84'></div></div></div>" +
              "<div><div style='display:flex;justify-content:space-between;" + HEAD + ";font-size:11px;" + SOFT + "'><span>Long meadow</span><span style='" + MONO + ";font-size:10px;" + MUTED + "'>1,471</span></div>" +
              "<div style='height:4px;border-radius:2px;background:#33312c;margin-top:4px'><div style='width:85%;height:4px;border-radius:2px;background:#8f8d84'></div></div></div>" +
              "<div><div style='display:flex;justify-content:space-between;" + HEAD + ";font-size:11px;" + SOFT + "'><span>River field</span><span style='" + MONO + ";font-size:10px;" + MUTED + "'>1,354</span></div>" +
              "<div style='height:4px;border-radius:2px;background:#33312c;margin-top:4px'><div style='width:69%;height:4px;border-radius:2px;background:#8f8d84'></div></div></div>" +
              "<div><div style='display:flex;justify-content:space-between;" + HEAD + ";font-size:11px;" + SOFT + "'><span>Hill paddock</span><span style='" + MONO + ";font-size:10px;" + MUTED + "'>409</span></div>" +
              "<div style='height:4px;border-radius:2px;background:#33312c;margin-top:4px'><div style='width:84%;height:4px;border-radius:2px;background:#8f8d84'></div></div></div>" +
            "</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Stats ---------------- */
  {
    name: "Environment Monitor",
    style: "static",
    category: "Stats",
    motion: "static",
    note: "Live sensor tiles: a status LED, the reading, and the last hour as a sparkline — health first, number second, trend third",
    tags: ['sensors','monitoring','environment','weather','soil','telemetry','live'],
    box: {
      width: 440, height: 320, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:14px'>" +
            "<div><div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Weather and soil</div>" +
            "<div style='" + BODY + ";font-size:11.5px;" + QUIET + "'>Live readings from field sensors.</div></div>" +
            "<span style='" + CHIP + "'>live</span>" +
          "</div>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px'>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='display:flex;align-items:center;gap:5px;" + BODY + ";font-size:10.5px;" + QUIET + "'><span style='width:6px;height:6px;border-radius:50%;background:#e8e6dc'></span>Healthy</div>" +
              "<div style='" + HEAD + ";font-size:11.5px;" + SOFT + ";margin:3px 0'>Top field soil</div>" +
              "<div style='" + HEAD + ";font-size:19px;font-weight:600;" + INK + "'>88.6</div>" +
              spark("0,26 12,33 24,29 36,26 48,18 60,27 72,22 84,19 96,17 108,15 120,4", "#e8e6dc") + "</div>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='display:flex;align-items:center;gap:5px;" + BODY + ";font-size:10.5px;" + QUIET + "'><span style='width:6px;height:6px;border-radius:50%;background:#e8e6dc'></span>Healthy</div>" +
              "<div style='" + HEAD + ";font-size:11.5px;" + SOFT + ";margin:3px 0'>River field soil</div>" +
              "<div style='" + HEAD + ";font-size:19px;font-weight:600;" + INK + "'>52.0</div>" +
              spark("0,32 12,31 24,32 36,33 48,31 60,29 72,25 84,21 96,20 108,8 120,4", "#b0aea5") + "</div>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='display:flex;align-items:center;gap:5px;" + BODY + ";font-size:10.5px;" + QUIET + "'><span style='width:6px;height:6px;border-radius:50%;background:#8f8d84'></span>Watch</div>" +
              "<div style='" + HEAD + ";font-size:11.5px;" + SOFT + ";margin:3px 0'>Rain gauge</div>" +
              "<div style='" + HEAD + ";font-size:19px;font-weight:600;" + INK + "'>18 mm</div>" +
              spark("0,30 12,28 24,30 36,26 48,24 60,26 72,22 84,24 96,18 108,12 120,6", "#8f8d84") + "</div>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='display:flex;align-items:center;gap:5px;" + BODY + ";font-size:10.5px;" + QUIET + "'><span style='width:6px;height:6px;border-radius:50%;background:#e8e6dc'></span>Healthy</div>" +
              "<div style='" + HEAD + ";font-size:11.5px;" + SOFT + ";margin:3px 0'>Air temperature</div>" +
              "<div style='" + HEAD + ";font-size:19px;font-weight:600;" + INK + "'>14.2°</div>" +
              spark("0,20 12,22 24,18 36,20 48,16 60,18 72,14 84,16 96,12 108,10 120,8", "#e8e6dc") + "</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Reports ---------------- */
  {
    name: "Report Page",
    style: "static",
    category: "Reports",
    motion: "static",
    note: "A report opens with its totals, shows the shape over time, then earns trust in the breakdown — period picker and export live in the page head, not a menu",
    tags: ['report','kpi','analytics','export','summary','period','pdf'],
    box: {
      width: 460, height: 424, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:12px'>" +
            "<div><div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Harvest report</div>" +
            "<div style='" + BODY + ";font-size:11.5px;" + QUIET + "'>Yields, prices and income.</div></div>" +
            "<div style='display:flex;gap:6px'>" +
              "<span style='padding:7px 10px;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:11px;" + QUIET + "'>This quarter ▾</span>" +
              "<button type='button' style='display:inline-flex;align-items:center;gap:5px;padding:7px 10px;border-radius:6px;border:1px solid #45423a;background:#262420;color:#faf9f5;" + HEAD + ";font-size:11px;cursor:pointer'>" + ic(DOWN, 12, "#faf9f5") + "PDF</button>" +
            "</div>" +
          "</div>" +
          "<div style='display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px'>" +
            "<div style='padding:10px;" + CARD + "'><div style='" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>Yield / ha</div>" +
              "<div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + ";margin:2px 0'>8.4 t</div><div style='" + MONO + ";font-size:9.5px;" + QUIET + "'>+8.9%</div></div>" +
            "<div style='padding:10px;" + CARD + "'><div style='" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>Income</div>" +
              "<div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + ";margin:2px 0'>£61.7k</div><div style='" + MONO + ";font-size:9.5px;" + QUIET + "'>+8.8%</div></div>" +
            "<div style='padding:10px;" + CARD + "'><div style='" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>Costs</div>" +
              "<div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + ";margin:2px 0'>£52.4k</div><div style='" + MONO + ";font-size:9.5px;" + QUIET + "'>+4.7%</div></div>" +
            "<div style='padding:10px;" + CARD + "'><div style='" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>Margin</div>" +
              "<div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + ";margin:2px 0'>15.1%</div><div style='" + MONO + ";font-size:9.5px;" + QUIET + "'>+1.9%</div></div>" +
          "</div>" +
          "<div style='padding:12px;" + CARD + ";margin-bottom:10px'>" +
            "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + SOFT + ";margin-bottom:6px'>Yield per hectare over time</div>" +
            "<svg viewBox='0 0 380 90' style='width:100%' role='img' aria-label='Yield trend'>" +
              "<path d='M0 78 H380' stroke='#33312c' stroke-width='1'/>" +
              "<path d='M0 40 H380' stroke='#33312c' stroke-width='1'/>" +
              "<polyline points='0,70 47,66 95,60 142,62 190,52 237,48 285,40 332,30 380,22' fill='none' stroke='#faf9f5' stroke-width='2'/>" +
            "</svg>" +
          "</div>" +
          "<div style='padding:12px;" + CARD + "'>" +
            "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + SOFT + ";margin-bottom:8px'>Breakdown</div>" +
            "<div style='display:grid;gap:6px'>" +
              "<div style='display:flex;justify-content:space-between;" + BODY + ";font-size:11.5px;" + SOFT + "'><span>Winter wheat · 62 ha</span><span style='" + MONO + ";font-size:10.5px;" + MUTED + "'>£38,200</span></div>" +
              "<div style='display:flex;justify-content:space-between;" + BODY + ";font-size:11.5px;" + SOFT + "'><span>Spring barley · 41 ha</span><span style='" + MONO + ";font-size:10.5px;" + MUTED + "'>£19,400</span></div>" +
              "<div style='display:flex;justify-content:space-between;" + BODY + ";font-size:11.5px;" + SOFT + "'><span>Oilseed rape · 18 ha</span><span style='" + MONO + ";font-size:10.5px;" + MUTED + "'>£4,100</span></div>" +
            "</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  }
  );
})(typeof window !== "undefined" ? window : this);
