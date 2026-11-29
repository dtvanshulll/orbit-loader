/*!
 * TraceLoop — SCENE CONFIGS, part twenty-one: batch five of the harvest,
 * second half — a conference event page, a week schedule and a styleguide
 * page.
 *
 * Compositions from the MIT sources in
 * docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md: summit-conf/index.html,
 * stonebridge/whats-on.html and stratos/components.html
 * (ColorlibHQ/bootstrap-templates). Markup is ours, inline styled, on the
 * palette and the 4px grid. All static.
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
  var LINE = "border-bottom:1px solid #33312c";
  var CHIP = "padding:2px 7px;border-radius:4px;background:#262420;border:1px solid #45423a;" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;color:#e8e6dc;white-space:nowrap";
  var CARD = "border-radius:8px;background:#1c1b19;border:1px solid #33312c";

  list.push(

  /* ---------------- Events ---------------- */
  {
    name: "Event Page",
    style: "static",
    category: "Events",
    motion: "static",
    note: "A conference that opens with its numbers, shows the speakers as people not logos, and prices tickets without tiers of nonsense",
    tags: ['event','conference','summit','speakers','tickets','agenda','venue'],
    box: {
      width: 460, height: 420, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='" + HEAD + ";font-size:17px;font-weight:600;" + INK + ";margin-bottom:2px'>Summit Twenty-Seven</div>" +
          "<div style='" + BODY + ";font-size:11.5px;" + QUIET + ";margin-bottom:10px'>14–16 May 2027 · Piece Hall, Halifax</div>" +
          "<div style='display:grid;grid-template-columns:repeat(4,1fr);gap:0;padding:10px 0;border-top:1px solid #33312c;border-bottom:1px solid #33312c;margin-bottom:12px'>" +
            "<div style='text-align:center'><div style='" + HEAD + ";font-size:16px;font-weight:600;" + INK + "'>3</div><div style='" + MONO + ";font-size:8.5px;" + MUTED + "'>days</div></div>" +
            "<div style='text-align:center;border-left:1px solid #33312c;border-right:1px solid #33312c'><div style='" + HEAD + ";font-size:16px;font-weight:600;" + INK + "'>42</div><div style='" + MONO + ";font-size:8.5px;" + MUTED + "'>speakers</div></div>" +
            "<div style='text-align:center;border-right:1px solid #33312c'><div style='" + HEAD + ";font-size:16px;font-weight:600;" + INK + "'>1,200</div><div style='" + MONO + ";font-size:8.5px;" + MUTED + "'>capped</div></div>" +
            "<div style='text-align:center'><div style='" + HEAD + ";font-size:16px;font-weight:600;" + INK + "'>11</div><div style='" + MONO + ";font-size:8.5px;" + MUTED + "'>years</div></div>" +
          "</div>" +
          "<div style='" + MONO + ";font-size:9px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + ";margin-bottom:6px'>Who's talking</div>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px'>" +
            "<div style='display:flex;align-items:center;gap:8px;padding:8px;" + CARD + "'>" +
              "<span style='width:28px;height:28px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:9px;" + INK + "'>AK</span>" +
              "<div style='min-width:0'><div style='" + HEAD + ";font-size:11px;font-weight:600;" + INK + "'>Ama Kwesi</div>" +
              "<div style='" + BODY + ";font-size:9.5px;" + MUTED + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>Design systems at scale</div></div></div>" +
            "<div style='display:flex;align-items:center;gap:8px;padding:8px;" + CARD + "'>" +
              "<span style='width:28px;height:28px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:9px;" + INK + "'>RL</span>" +
              "<div style='min-width:0'><div style='" + HEAD + ";font-size:11px;font-weight:600;" + INK + "'>Rosa Lindt</div>" +
              "<div style='" + BODY + ";font-size:9.5px;" + MUTED + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>The maintenance year</div></div></div>" +
          "</div>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px'>" +
            "<div style='padding:12px;" + CARD + ";text-align:center'>" +
              "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + "'>Standard</div>" +
              "<div style='" + HEAD + ";font-size:17px;font-weight:600;" + INK + ";margin:4px 0'>£340</div>" +
              "<div style='" + MONO + ";font-size:9px;" + MUTED + "'>all three days</div>" +
              "<button type='button' style='margin-top:8px;width:100%;padding:7px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:11px;font-weight:600;cursor:pointer'>Buy</button></div>" +
            "<div style='padding:12px;" + CARD + ";text-align:center'>" +
              "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + "'>Workshop</div>" +
              "<div style='" + HEAD + ";font-size:17px;font-weight:600;" + INK + ";margin:4px 0'>£580</div>" +
              "<div style='" + MONO + ";font-size:9px;" + MUTED + "'>adds a workshop day</div>" +
              "<button type='button' style='margin-top:8px;width:100%;padding:7px;border-radius:6px;border:1px solid #33312c;background:transparent;color:#b0aea5;" + HEAD + ";font-size:11px;cursor:pointer'>Buy</button></div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Schedule ---------------- */
  {
    name: "Week Schedule",
    style: "static",
    category: "Schedule",
    motion: "static",
    note: "A week as it actually runs: day headings, times on the left, descriptions that admit the coffee goes on too long — no cards, just rhythm",
    tags: ['schedule','week','programme','events','timetable','community','whats on'],
    box: {
      width: 440, height: 380, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<h3 style='margin:0 0 10px;" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>The whole week, as it actually runs</h3>" +
          "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:6px'>Sunday</div>" +
          "<div style='display:grid;gap:8px;margin-bottom:12px'>" +
            "<div style='display:flex;gap:10px;padding:9px 10px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='" + MONO + ";font-size:10.5px;" + SOFT + ";width:52px;white-space:nowrap'>10.30am</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>Sunday Morning</div>" +
              "<div style='" + BODY + ";font-size:10.5px;line-height:1.45;" + QUIET + "'>Songs, a talk, coffee afterwards that goes on longer than the service.</div></div>" +
              "<span style='" + CHIP + "'>75 min</span></div>" +
            "<div style='display:flex;gap:10px;padding:9px 10px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='" + MONO + ";font-size:10.5px;" + SOFT + ";width:52px;white-space:nowrap'>6.00pm</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>Sunday Evening</div>" +
              "<div style='" + BODY + ";font-size:10.5px;line-height:1.45;" + QUIET + "'>Quieter, shorter, same room. Ends on time because the buses do.</div></div>" +
              "<span style='" + CHIP + "'>45 min</span></div>" +
          "</div>" +
          "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:6px'>Tuesday</div>" +
          "<div style='display:grid;gap:8px'>" +
            "<div style='display:flex;gap:10px;padding:9px 10px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='" + MONO + ";font-size:10.5px;" + SOFT + ";width:52px;white-space:nowrap'>9.00am</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>Community Pantry</div>" +
              "<div style='" + BODY + ";font-size:10.5px;line-height:1.45;" + QUIET + "'>Pay what you can. Bring a bag, leave the shelf for the next person.</div></div>" +
              "<span style='" + CHIP + "'>2 hrs</span></div>" +
            "<div style='display:flex;gap:10px;padding:9px 10px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='" + MONO + ";font-size:10.5px;" + SOFT + ";width:52px;white-space:nowrap'>2.00pm</span>" +
              "<div style='flex:1;min-width:0'><div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>Bereavement Café</div>" +
              "<div style='" + BODY + ";font-size:10.5px;line-height:1.45;" + QUIET + "'>Tea, no agenda, a quiet room at the back for anyone who needs it.</div></div>" +
              "<span style='" + CHIP + "'>90 min</span></div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Styleguide ---------------- */
  {
    name: "Styleguide Page",
    style: "static",
    category: "Styleguide",
    motion: "static",
    note: "The page a design system ships to its users: a contents rail on the left, and each element shown as a labelled row of its own variants",
    tags: ['styleguide','components','design system','docs','variants','reference'],
    box: {
      width: 460, height: 400, borderRadius: 8,
      html:
        "<div style='padding:20px 22px;display:grid;grid-template-columns:104px 1fr;gap:0 18px'>" +
          "<aside>" +
            "<div style='" + MONO + ";font-size:9px;letter-spacing:0.1em;text-transform:uppercase;" + MUTED + ";margin-bottom:8px'>On this page</div>" +
            "<nav style='display:grid;gap:6px;" + HEAD + ";font-size:11px'>" +
              "<span style='color:#faf9f5;border-left:2px solid #faf9f5;padding-left:8px'>Buttons</span>" +
              "<span style='" + QUIET + ";border-left:2px solid #33312c;padding-left:8px'>Badges</span>" +
              "<span style='" + QUIET + ";border-left:2px solid #33312c;padding-left:8px'>Alerts</span>" +
              "<span style='" + QUIET + ";border-left:2px solid #33312c;padding-left:8px'>Chips</span>" +
            "</nav>" +
          "</aside>" +
          "<div style='display:grid;gap:12px'>" +
            "<div>" +
              "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:6px'>Buttons</div>" +
              "<div style='display:flex;gap:6px;flex-wrap:wrap;align-items:center'>" +
                "<span style='padding:7px 12px;border-radius:6px;background:#faf9f5;color:#141413;" + HEAD + ";font-size:11px;font-weight:600'>Primary</span>" +
                "<span style='padding:7px 12px;border-radius:6px;border:1px solid #45423a;background:#262420;color:#faf9f5;" + HEAD + ";font-size:11px'>Secondary</span>" +
                "<span style='padding:7px 12px;border-radius:6px;border:1px solid #33312c;color:#b0aea5;" + HEAD + ";font-size:11px'>Ghost</span>" +
              "</div>" +
            "</div>" +
            "<div>" +
              "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:6px'>Badges</div>" +
              "<div style='display:flex;gap:6px;flex-wrap:wrap'>" +
                "<span style='" + CHIP + "'>new</span>" +
                "<span style='" + CHIP + "'>beta</span>" +
                "<span style='" + CHIP + "'>deprecated</span>" +
              "</div>" +
            "</div>" +
            "<div>" +
              "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:6px'>Alerts</div>" +
              "<div style='padding:9px 12px;border-radius:8px;background:#262420;border:1px solid #45423a;border-left:3px solid #e8e6dc;" + BODY + ";font-size:11px;" + SOFT + "'>Deploy queued. The next window is Sunday 02:00 UTC.</div>" +
            "</div>" +
            "<div>" +
              "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:6px'>Chips</div>" +
              "<div style='display:flex;gap:6px;flex-wrap:wrap;align-items:center'>" +
                "<span style='" + CHIP + "'>filter ×</span>" +
                "<span style='" + CHIP + "'>status: live ×</span>" +
              "</div>" +
            "</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  }
  );
})(typeof window !== "undefined" ? window : this);
