/*!
 * TraceLoop — SCENE CONFIGS, part twenty: batch five of the harvest, first
 * half — a forum thread, a lesson plan, an order-complete page and a customers
 * table.
 *
 * Compositions from the MIT sources in
 * docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md: roundtable/thread.html,
 * syllabus/lesson.html, threshold/thanks.html and northstar/customers.html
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
  var CHECK = "m4 12 5 5L20 6";

  function ic(d, w, color, sw) {
    return "<svg viewBox='0 0 24 24' width='" + w + "' height='" + w +
      "' fill='none' stroke='" + color + "' stroke-width='" + (sw || 2) +
      "' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + d + "'/></svg>";
  }

  list.push(

  /* ---------------- Forum ---------------- */
  {
    name: "Forum Thread",
    style: "static",
    category: "Forum",
    motion: "static",
    note: "A thread with its votes attached to the post, not floating beside it, replies indented under the OP, and a composer that states the house rules",
    tags: ['forum','thread','discussion','votes','replies','community','comments'],
    box: {
      width: 460, height: 400, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='" + MONO + ";font-size:10px;" + MUTED + ";margin-bottom:8px'>Threads / CSS</div>" +
          "<div style='display:flex;gap:12px'>" +
            "<div style='display:flex;flex-direction:column;align-items:center;gap:2px;padding-top:2px'>" +
              "<span style='" + MONO + ";font-size:11px;" + INK + "'>148</span>" +
              "<span style='" + MONO + ";font-size:9px;" + MUTED + "'>votes</span>" +
            "</div>" +
            "<div style='flex:1;min-width:0'>" +
              "<h3 style='margin:0 0 6px;" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Why does <span style='" + MONO + ";font-size:13px;background:#262420;padding:1px 5px;border-radius:4px'>text-wrap: balance</span> do nothing here?</h3>" +
              "<div style='" + BODY + ";font-size:11.5px;line-height:1.55;" + QUIET + ";margin-bottom:4px'>I set it on the hero heading and the line breaks do not move. Same markup balances fine in a plain page.</div>" +
              "<div style='" + MONO + ";font-size:9.5px;" + MUTED + "'>Priya Raman · 2 hours ago · 6 replies</div>" +
            "</div>" +
          "</div>" +
          "<div style='margin-top:12px;padding:10px 0 0;" + RULE + ";display:grid;gap:8px'>" +
            "<div style='display:flex;gap:8px'>" +
              "<span style='width:22px;height:22px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:8.5px;" + INK + "'>TO</span>" +
              "<div style='flex:1;min-width:0'><div style='" + BODY + ";font-size:11.5px;line-height:1.5;" + SOFT + "'>It only balances down to a line count the width can actually produce — at 4 lines and a narrow column there is nothing to trade.</div>" +
              "<div style='" + MONO + ";font-size:9px;" + MUTED + "'>Tomas Okafor · 1 hour ago</div></div>" +
            "</div>" +
            "<div style='display:flex;gap:8px'>" +
              "<span style='width:22px;height:22px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:8.5px;" + INK + "'>MV</span>" +
              "<div style='flex:1;min-width:0'><div style='" + BODY + ";font-size:11.5px;line-height:1.5;" + SOFT + "'>Check the computed style — a set <span style='" + MONO + ";font-size:10px'>max-width</span> in ch units wins every time.</div>" +
              "<div style='" + MONO + ";font-size:9px;" + MUTED + "'>Mira Voss · 38 min ago</div></div>" +
            "</div>" +
          "</div>" +
          "<div style='margin-top:12px;padding:10px;border-radius:8px;background:#262420;border:1px solid #33312c'>" +
            "<div style='" + BODY + ";font-size:11px;" + MUTED + ";margin-bottom:6px'>Add a reply — one question per thread, code in fences.</div>" +
            "<button type='button' style='padding:7px 12px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:11px;font-weight:600;cursor:pointer'>Reply</button>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Education ---------------- */
  {
    name: "Lesson Plan",
    style: "static",
    category: "Education",
    motion: "static",
    note: "A lesson page: course eyebrow, honest duration, the player as an admitted placeholder, timed sections down the page and a try-it exercise at the foot",
    tags: ['lesson','course','education','curriculum','player','exercise','learning'],
    box: {
      width: 460, height: 400, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + ";margin-bottom:6px'>Typography for Interfaces · Module 01 · Lesson 3</div>" +
          "<h3 style='margin:0 0 4px;" + HEAD + ";font-size:17px;font-weight:600;" + INK + "'>Seeing rhythm, colour and texture</h3>" +
          "<div style='" + BODY + ";font-size:11px;" + QUIET + ";margin-bottom:12px'>17 minutes · Free sample · Updated March 2026</div>" +
          "<div style='height:90px;border-radius:8px;background:#262420;border:1px solid #33312c;display:grid;place-items:center;margin-bottom:12px'>" +
            "<span style='width:34px;height:34px;border-radius:50%;background:#faf9f5;display:grid;place-items:center'>" +
            "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='#141413' stroke-width='2' stroke-linejoin='round'><path d='M8 5.5v13l11-6.5z'/></svg></span>" +
          "</div>" +
          "<div style='display:grid;gap:7px;margin-bottom:12px'>" +
            "<div style='display:flex;gap:10px;align-items:baseline'>" +
              "<span style='" + MONO + ";font-size:10px;" + MUTED + ";width:38px'>00:00</span>" +
              "<span style='" + HEAD + ";font-size:12.5px;font-weight:600;" + INK + "'>Rhythm</span>" +
              "<span style='flex:1;border-bottom:1px solid #33312c;transform:translateY(-3px)'></span></div>" +
            "<div style='display:flex;gap:10px;align-items:baseline'>" +
              "<span style='" + MONO + ";font-size:10px;" + MUTED + ";width:38px'>05:40</span>" +
              "<span style='" + HEAD + ";font-size:12.5px;" + SOFT + "'>Colour</span>" +
              "<span style='flex:1;border-bottom:1px solid #33312c;transform:translateY(-3px)'></span></div>" +
            "<div style='display:flex;gap:10px;align-items:baseline'>" +
              "<span style='" + MONO + ";font-size:10px;" + MUTED + ";width:38px'>11:15</span>" +
              "<span style='" + HEAD + ";font-size:12.5px;" + SOFT + "'>Texture</span>" +
              "<span style='flex:1;border-bottom:1px solid #33312c;transform:translateY(-3px)'></span></div>" +
          "</div>" +
          "<div style='padding:12px;" + CARD + ";border-style:dashed'>" +
            "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + ";margin-bottom:4px'>Try this now</div>" +
            "<div style='" + BODY + ";font-size:11.5px;line-height:1.5;" + QUIET + "'>Open the last interface you shipped and count the type sizes. If the answer is more than five, one of them is doing the work of whitespace.</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Confirmation ---------------- */
  {
    name: "Order Complete",
    style: "static",
    category: "Confirmation",
    motion: "static",
    note: "The page after the action: what happened, exactly when it resolves, and the one honest growth ask — stated as arithmetic, not a nag",
    tags: ['confirmation','waitlist','success','complete','receipt','referral','onboarding'],
    box: {
      width: 440, height: 340, borderRadius: 8,
      html:
        "<div style='padding:24px 22px;text-align:center'>" +
          "<span style='width:40px;height:40px;border-radius:50%;background:#faf9f5;display:inline-grid;place-items:center;margin-bottom:10px'>" + ic(CHECK, 18, "#141413", 3) + "</span>" +
          "<h3 style='margin:0 0 6px;" + HEAD + ";font-size:18px;font-weight:600;" + INK + "'>You are on the list.</h3>" +
          "<p style='margin:0 0 14px;" + BODY + ";font-size:12.5px;line-height:1.55;" + QUIET + "'>Position <b style='" + INK + "'>1,401</b>. We let in about eighty people a week, so that is roughly a fortnight. You will get one email when it is your turn and nothing before it.</p>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:left;margin-bottom:12px'>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + ";margin-bottom:4px'>Move up the list</div>" +
              "<div style='" + BODY + ";font-size:11px;line-height:1.5;" + QUIET + "'>Anyone who joins through your link puts you five places forward. Ten of them and you are in this week.</div></div>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + ";margin-bottom:4px'>While you wait</div>" +
              "<div style='" + BODY + ";font-size:11px;line-height:1.5;" + QUIET + "'>The changelog is public. Read what shipped this month before you decide to stay.</div></div>" +
          "</div>" +
          "<div style='padding:10px;border-radius:8px;background:#262420;border:1px solid #45423a;display:flex;align-items:center;gap:8px'>" +
            "<span style='flex:1;text-align:left;" + MONO + ";font-size:10.5px;" + SOFT + "'>traceloop.dev/r/PRIYA-401</span>" +
            "<button type='button' style='padding:6px 10px;border-radius:6px;border:1px solid #45423a;background:transparent;color:#faf9f5;" + HEAD + ";font-size:10.5px;cursor:pointer'>Copy</button>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Customers ---------------- */
  {
    name: "Customers Table",
    style: "static",
    category: "Customers",
    motion: "static",
    note: "Accounts judged by health, not just spend: plan, MRR, tenure, a health bar with its score beside it, and a status that agrees with the bar",
    tags: ['customers','accounts','saas','health','mrr','churn','crm'],
    box: {
      width: 460, height: 320, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:10px'>" +
            "<div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Customers</div>" +
            "<span style='" + BODY + ";font-size:11px;" + QUIET + "'>12 accounts · sorted by health</span>" +
          "</div>" +
          "<table style='width:100%;border-collapse:collapse;" + BODY + ";font-size:11.5px'>" +
            "<thead><tr>" +
              "<th style='text-align:left;padding:0 0 6px;" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Account</th>" +
              "<th style='text-align:left;padding:0 0 6px;" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Plan</th>" +
              "<th style='text-align:right;padding:0 0 6px;" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;font-weight:500;" + MUTED + "'>MRR</th>" +
              "<th style='text-align:left;padding:0 0 6px;width:114px;padding-right:2px;" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Health</th>" +
            "</tr></thead>" +
            "<tbody style='color:#e8e6dc'>" +
              "<tr><td style='padding:7px 0;" + LINE + ";" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + "'>Northwind Logistics</td>" +
                "<td style='padding:7px 0;" + LINE + ";font-size:11px'>Business</td>" +
                "<td style='text-align:right;padding:7px 0;" + LINE + ";" + MONO + ";font-size:10.5px'>£249</td>" +
                "<td style='padding:7px 0;" + LINE + "'><div style='display:flex;align-items:center;gap:6px;padding-right:2px'>" +
                  "<span style='flex:1;height:4px;border-radius:2px;background:#33312c'><span style='display:block;width:92%;height:4px;border-radius:2px;background:#e8e6dc'></span></span>" +
                  "<span style='" + MONO + ";font-size:9.5px;" + SOFT + "'>92</span></div></td></tr>" +
              "<tr><td style='padding:7px 0;" + LINE + ";" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + "'>Kite Labs</td>" +
                "<td style='padding:7px 0;" + LINE + ";font-size:11px'>Team</td>" +
                "<td style='text-align:right;padding:7px 0;" + LINE + ";" + MONO + ";font-size:10.5px'>£79</td>" +
                "<td style='padding:7px 0;" + LINE + "'><div style='display:flex;align-items:center;gap:6px;padding-right:2px'>" +
                  "<span style='flex:1;height:4px;border-radius:2px;background:#33312c'><span style='display:block;width:74%;height:4px;border-radius:2px;background:#b0aea5'></span></span>" +
                  "<span style='" + MONO + ";font-size:9.5px;" + SOFT + "'>74</span></div></td></tr>" +
              "<tr><td style='padding:7px 0;" + LINE + ";" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + "'>Sable &amp; Co</td>" +
                "<td style='padding:7px 0;" + LINE + ";font-size:11px'>Business</td>" +
                "<td style='text-align:right;padding:7px 0;" + LINE + ";" + MONO + ";font-size:10.5px'>£219</td>" +
                "<td style='padding:7px 0;" + LINE + "'><div style='display:flex;align-items:center;gap:6px;padding-right:2px'>" +
                  "<span style='flex:1;height:4px;border-radius:2px;background:#33312c'><span style='display:block;width:58%;height:4px;border-radius:2px;background:#8f8d84'></span></span>" +
                  "<span style='" + MONO + ";font-size:9.5px;" + SOFT + "'>58</span></div></td></tr>" +
              "<tr><td style='padding:7px 0;" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + "'>Vertice</td>" +
                "<td style='padding:7px 0;font-size:11px'>Starter</td>" +
                "<td style='text-align:right;padding:7px 0;" + MONO + ";font-size:10.5px'>£29</td>" +
                "<td style='padding:7px 0;'><div style='display:flex;align-items:center;gap:6px;padding-right:2px'>" +
                  "<span style='flex:1;height:4px;border-radius:2px;background:#33312c'><span style='display:block;width:31%;height:4px;border-radius:2px;background:#6d6c6a'></span></span>" +
                  "<span style='" + MONO + ";font-size:9.5px;" + SOFT + "'>31</span></div></td></tr>" +
            "</tbody>" +
          "</table>" +
          "<div style='" + MONO + ";font-size:9.5px;" + MUTED + ";margin-top:8px'>Health blends logins, invoice age and support tone — the formula is documented.</div>" +
        "</div>"
    },
    parts: []
  }
  );
})(typeof window !== "undefined" ? window : this);
