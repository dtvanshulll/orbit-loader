/*!
 * TraceLoop — SCENE CONFIGS, part fifteen: batch two of the template harvest —
 * the pricing pair, onboarding, service status, booking, the article with its
 * table of contents, an author page, and a data grid with its controls.
 *
 * Composition patterns come from the MIT sources logged in
 * docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md: Colorlib stratos/pricing
 * (plan cards + a comparison table with a highlighted column and tooltip
 * markers), pressroom/article (TOC aside beside a prose column), and the
 * 100-free-admin-dashboards set (crew/onboarding stage list, lodgewise room
 * tiles). Markup is ours, inline styled, on the palette and the 4px grid.
 *
 * One part only where motion carries state: the article's reading bar. The rest
 * are finished surfaces and are static.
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
  var RULE = "border-top:1px solid #33312c";
  var LINE = "border-bottom:1px solid #33312c";
  var CHIP = "padding:2px 7px;border-radius:4px;background:#262420;border:1px solid #45423a;" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;color:#e8e6dc";

  var CHECK = "m4 12 5 5L20 6";
  var DASH = "M5 12h14";
  var INFO = "M12 8h.01M11 12h1v4h1M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20";
  var CAL = "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z";
  var CLOCK = "M12 6v6l4 2M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20";

  function ic(d, w, color, sw) {
    return "<svg viewBox='0 0 24 24' width='" + w + "' height='" + w +
      "' fill='none' stroke='" + color + "' stroke-width='" + (sw || 2) +
      "' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + d + "'/></svg>";
  }
  function yes() { return ic(CHECK, 13, "#faf9f5"); }
  function no() { return "<span style='" + MUTED + "'>—</span>"; }

  list.push(

  /* ---------------- Pricing (2) ---------------- */
  {
    name: "Pricing Calculator",
    style: "static",
    category: "Pricing",
    motion: "static",
    note: "Price follows usage: a range sets the volume, the plan totals recompute, and the recommended plan is flagged. From stratos's calc-plus-grid composition",
    tags: ['pricing','calculator','slider','usage','plans','saas','billing'],
    box: {
      width: 440, height: 296, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px'>" +
            "<span style='" + MONO + ";font-size:10px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + "'>Monthly events</span>" +
            "<b style='" + HEAD + ";font-size:15px;color:#faf9f5'>250,000</b>" +
          "</div>" +
          "<div style='position:relative;height:22px;display:flex;align-items:center'>" +
            "<div style='position:absolute;left:0;right:0;height:4px;border-radius:2px;background:#33312c'></div>" +
            "<div style='position:absolute;left:0;width:52%;height:4px;border-radius:2px;background:#e8e6dc'></div>" +
            "<span style='position:absolute;left:52%;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:#faf9f5;border:2px solid #141413;box-shadow:0 0 0 1px #45423a'></span>" +
          "</div>" +
          "<div style='display:flex;justify-content:space-between;margin-top:6px;" + MONO + ";font-size:9.5px;" + MUTED + "'><span>10k</span><span>1M</span></div>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:16px'>" +
            "<div style='padding:12px;border-radius:8px;border:1px solid #33312c;background:#1c1b19'>" +
              "<div style='" + HEAD + ";font-size:11.5px;" + QUIET + "'>Starter</div>" +
              "<div style='" + HEAD + ";font-size:18px;font-weight:600;color:#faf9f5;margin:4px 0 2px'>£29</div>" +
              "<div style='" + MONO + ";font-size:9.5px;" + MUTED + "'>+ £0.60 / 1k over</div></div>" +
            "<div style='padding:12px;border-radius:8px;border:1px solid #45423a;background:#262420;position:relative'>" +
              "<span style='position:absolute;top:-9px;left:12px;" + CHIP + "'>fits you</span>" +
              "<div style='" + HEAD + ";font-size:11.5px;color:#e8e6dc'>Team</div>" +
              "<div style='" + HEAD + ";font-size:18px;font-weight:600;color:#faf9f5;margin:4px 0 2px'>£79</div>" +
              "<div style='" + MONO + ";font-size:9.5px;" + MUTED + "'>+ £0.40 / 1k over</div></div>" +
            "<div style='padding:12px;border-radius:8px;border:1px solid #33312c;background:#1c1b19'>" +
              "<div style='" + HEAD + ";font-size:11.5px;" + QUIET + "'>Business</div>" +
              "<div style='" + HEAD + ";font-size:18px;font-weight:600;color:#faf9f5;margin:4px 0 2px'>£219</div>" +
              "<div style='" + MONO + ";font-size:9.5px;" + MUTED + "'>flat to 2M</div></div>" +
          "</div>" +
          "<p style='margin:14px 0 0;" + BODY + ";font-size:11.5px;line-height:1.5;" + QUIET + "'>At 250k events, Team costs £79 and Business £219 — the calculator recommends the cheaper fit, not the bigger plan.</p>" +
        "</div>"
    },
    parts: []
  },
  {
    name: "Pricing Matrix",
    style: "static",
    category: "Pricing",
    motion: "static",
    note: "Every plan against every feature: the middle column carries the highlight and the tooltips carry the detail, so the table reads in two passes — scan the ✓ column, then read the row you care about",
    tags: ['pricing','comparison','matrix','table','features','plans','tooltip'],
    box: {
      width: 440, height: 372, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<table style='width:100%;border-collapse:collapse;" + BODY + ";font-size:12px'>" +
            "<thead><tr>" +
              "<th style='text-align:left;padding:0 0 8px;" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Feature</th>" +
              "<th style='padding:0 0 8px;" + HEAD + ";font-size:11.5px;font-weight:600;" + QUIET + "'>Starter</th>" +
              "<th style='padding:0 0 8px;background:#262420;border-radius:6px 6px 0 0;" + HEAD + ";font-size:11.5px;font-weight:600;color:#faf9f5'>Team</th>" +
              "<th style='padding:0 0 8px;" + HEAD + ";font-size:11.5px;font-weight:600;" + QUIET + "'>Business</th>" +
            "</tr></thead>" +
            "<tbody style='color:#e8e6dc'>" +
              "<tr>" +
                "<td style='padding:8px 0;border-bottom:1px solid #33312c'>Seats</td>" +
                "<td style='text-align:center;padding:8px 0;border-bottom:1px solid #33312c'>10</td>" +
                "<td style='text-align:center;padding:8px 4px;background:#262420;border-bottom:1px solid #45423a'>Unlimited</td>" +
                "<td style='text-align:center;padding:8px 0;border-bottom:1px solid #33312c'>Unlimited</td></tr>" +
              "<tr>" +
                "<td style='padding:8px 0;border-bottom:1px solid #33312c'>Guest seats " + ic(INFO, 11, "#6d6c6a") + "</td>" +
                "<td style='text-align:center;padding:8px 0;border-bottom:1px solid #33312c'>5 / project</td>" +
                "<td style='text-align:center;padding:8px 4px;background:#262420;border-bottom:1px solid #45423a'>5 / project</td>" +
                "<td style='text-align:center;padding:8px 0;border-bottom:1px solid #33312c'>Unlimited</td></tr>" +
              "<tr>" +
                "<td style='padding:8px 0;border-bottom:1px solid #33312c'>Release notes</td>" +
                "<td style='text-align:center;padding:8px 0;border-bottom:1px solid #33312c'>" + no() + "</td>" +
                "<td style='text-align:center;padding:8px 4px;background:#262420;border-bottom:1px solid #45423a'>" + yes() + "</td>" +
                "<td style='text-align:center;padding:8px 0;border-bottom:1px solid #33312c'>" + yes() + "</td></tr>" +
              "<tr>" +
                "<td style='padding:8px 0;border-bottom:1px solid #33312c'>Audit log</td>" +
                "<td style='text-align:center;padding:8px 0;border-bottom:1px solid #33312c'>" + no() + "</td>" +
                "<td style='text-align:center;padding:8px 4px;background:#262420;border-bottom:1px solid #45423a'>" + no() + "</td>" +
                "<td style='text-align:center;padding:8px 0;border-bottom:1px solid #33312c'>" + yes() + "</td></tr>" +
              "<tr>" +
                "<td style='padding:8px 0'>SSO / SAML</td>" +
                "<td style='text-align:center;padding:8px 0'>" + no() + "</td>" +
                "<td style='text-align:center;padding:8px 4px;background:#262420;border-bottom:1px solid #45423a;border-radius:0 0 6px 6px'>" + yes() + "</td>" +
                "<td style='text-align:center;padding:8px 0'>" + yes() + "</td></tr>" +
            "</tbody>" +
          "</table>" +
          "<p style='margin:12px 0 0;" + MONO + ";font-size:9.5px;" + MUTED + "'>Hover the ⓘ for what a row actually means.</p>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Onboarding ---------------- */
  {
    name: "Onboarding Stages",
    style: "static",
    category: "Onboarding",
    motion: "static",
    note: "Onboarding as a stage list with counts, not a tour: each row says what is done and what is left, and the whole panel reads as progress without a single animation",
    tags: ['onboarding','setup','checklist','steps','progress','activation'],
    box: {
      width: 420, height: 288, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px'>" +
            "<h4 style='margin:0;" + HEAD + ";font-size:14px;font-weight:600;color:#faf9f5'>Set up your workspace</h4>" +
            "<span style='" + MONO + ";font-size:11px;" + QUIET + "'>3 of 5</span>" +
          "</div>" +
          "<div style='height:4px;border-radius:2px;background:#33312c;margin-bottom:16px'>" +
            "<div style='width:60%;height:4px;border-radius:2px;background:#e8e6dc'></div></div>" +
          "<ul style='list-style:none;margin:0;padding:0;display:grid;gap:8px'>" +
            "<li style='display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='width:18px;height:18px;border-radius:50%;background:#faf9f5;display:grid;place-items:center'>" + ic(CHECK, 11, "#141413", 3) + "</span>" +
              "<span style='flex:1;" + HEAD + ";font-size:12.5px;color:#faf9f5;text-decoration:line-through;text-decoration-color:#6d6c6a'>Connect a data source</span>" +
              "<span style='" + MONO + ";font-size:10px;" + MUTED + "'>5 / 5</span></li>" +
            "<li style='display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='width:18px;height:18px;border-radius:50%;background:#faf9f5;display:grid;place-items:center'>" + ic(CHECK, 11, "#141413", 3) + "</span>" +
              "<span style='flex:1;" + HEAD + ";font-size:12.5px;color:#faf9f5;text-decoration:line-through;text-decoration-color:#6d6c6a'>Invite your team</span>" +
              "<span style='" + MONO + ";font-size:10px;" + MUTED + "'>4 / 4</span></li>" +
            "<li style='display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;background:#1c1b19;border:1px solid #45423a'>" +
              "<span style='width:18px;height:18px;border-radius:50%;border:2px solid #e8e6dc'></span>" +
              "<span style='flex:1;" + HEAD + ";font-size:12.5px;color:#faf9f5'>Configure billing</span>" +
              "<span style='" + CHIP + "'>now</span></li>" +
            "<li style='display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='width:18px;height:18px;border-radius:50%;border:1px solid #45423a'></span>" +
              "<span style='flex:1;" + HEAD + ";font-size:12.5px;" + QUIET + "'>Publish the workspace</span>" +
              "<span style='" + MONO + ";font-size:10px;" + MUTED + "'>0 / 5</span></li>" +
          "</ul>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Status ---------------- */
  {
    name: "Service Status",
    style: "static",
    category: "Status",
    motion: "static",
    note: "Uptime as a strip of days, not a percentage: each service gets thirty cells and the eye finds the outage without reading a number",
    tags: ['status','uptime','health','monitoring','outage','incident','ops'],
    box: {
      width: 440, height: 300, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px'>" +
            "<h4 style='margin:0;" + HEAD + ";font-size:14px;font-weight:600;color:#faf9f5'>All systems</h4>" +
            "<span style='" + MONO + ";font-size:10.5px;" + QUIET + "'>90-day uptime 99.98%</span>" +
          "</div>" +
          "<ul style='list-style:none;margin:0;padding:0;display:grid;gap:12px'>" +
            "<li>" +
              "<div style='display:flex;justify-content:space-between;margin-bottom:5px'>" +
                "<span style='" + HEAD + ";font-size:12px;color:#faf9f5'>API</span>" +
                "<span style='" + MONO + ";font-size:10px;" + MUTED + "'>100.00%</span></div>" +
              "<div style='display:flex;gap:2px'>" +
                ("<span style='flex:1;height:14px;border-radius:2px;background:#45423a'></span>").repeat(30) +
              "</div></li>" +
            "<li>" +
              "<div style='display:flex;justify-content:space-between;margin-bottom:5px'>" +
                "<span style='" + HEAD + ";font-size:12px;color:#faf9f5'>Dashboard</span>" +
                "<span style='" + MONO + ";font-size:10px;" + MUTED + "'>99.95%</span></div>" +
              "<div style='display:flex;gap:2px'>" +
                ("<span style='flex:1;height:14px;border-radius:2px;background:#45423a'></span>").repeat(27) +
                "<span style='flex:1;height:14px;border-radius:2px;background:#faf9f5'></span>" +
                ("<span style='flex:1;height:14px;border-radius:2px;background:#45423a'></span>").repeat(2) +
              "</div></li>" +
            "<li>" +
              "<div style='display:flex;justify-content:space-between;margin-bottom:5px'>" +
                "<span style='" + HEAD + ";font-size:12px;color:#faf9f5'>Webhooks</span>" +
                "<span style='" + MONO + ";font-size:10px;" + MUTED + "'>99.90%</span></div>" +
              "<div style='display:flex;gap:2px'>" +
                ("<span style='flex:1;height:14px;border-radius:2px;background:#45423a'></span>").repeat(12) +
                "<span style='flex:1;height:14px;border-radius:2px;background:#8f8d84'></span>" +
                ("<span style='flex:1;height:14px;border-radius:2px;background:#45423a'></span>").repeat(17) +
              "</div></li>" +
          "</ul>" +
          "<div style='display:flex;gap:12px;align-items:center;margin-top:14px;padding-top:10px;" + RULE + ";" + MONO + ";font-size:9.5px;" + MUTED + "'>" +
            "<span style='display:flex;align-items:center;gap:4px'><span style='width:8px;height:8px;border-radius:2px;background:#45423a'></span>ok</span>" +
            "<span style='display:flex;align-items:center;gap:4px'><span style='width:8px;height:8px;border-radius:2px;background:#8f8d84'></span>degraded</span>" +
            "<span style='display:flex;align-items:center;gap:4px'><span style='width:8px;height:8px;border-radius:2px;background:#faf9f5'></span>outage</span>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Booking ---------------- */
  {
    name: "Booking Slots",
    style: "static",
    category: "Booking",
    motion: "static",
    note: "A date strip, the times that date actually has, and a confirm bar that only lights once a slot is chosen. Nothing is clickable that leads nowhere",
    tags: ['booking','scheduling','calendar','slots','appointment','reservation'],
    box: {
      width: 440, height: 300, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;align-items:center;gap:6px;margin-bottom:14px'>" +
            "<button type='button' aria-label='Previous week' style='width:26px;height:26px;border-radius:6px;border:1px solid #33312c;background:transparent;color:#b0aea5;cursor:pointer'>‹</button>" +
            "<span style='flex:1;text-align:center;" + HEAD + ";font-size:12.5px;font-weight:600;color:#faf9f5'>November 2026</span>" +
            "<button type='button' aria-label='Next week' style='width:26px;height:26px;border-radius:6px;border:1px solid #33312c;background:transparent;color:#b0aea5;cursor:pointer'>›</button>" +
          "</div>" +
          "<div style='display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-bottom:16px'>" +
            ("<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:11px;" + QUIET + "'>").replace("'", "'") +
            "Mon 16</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:11px;" + QUIET + "'>Tue 17</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px solid #45423a;background:#262420;" + HEAD + ";font-size:11px;font-weight:600;color:#faf9f5'>Wed 18</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:11px;" + QUIET + "'>Thu 19</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:11px;" + QUIET + "'>Fri 20</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px dashed #33312c;" + HEAD + ";font-size:11px;color:#6d6c6a'>Sat 21</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px dashed #33312c;" + HEAD + ";font-size:11px;color:#6d6c6a'>Sun 22</span>" +
          "</div>" +
          "<div style='display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:16px'>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:11.5px;" + SOFT + "'>09:00</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px solid #45423a;background:#faf9f5;" + HEAD + ";font-size:11.5px;font-weight:600;color:#141413'>09:30</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:11.5px;" + SOFT + "'>10:00</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px dashed #33312c;" + HEAD + ";font-size:11.5px;color:#6d6c6a;text-decoration:line-through'>10:30</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:11.5px;" + SOFT + "'>11:00</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:11.5px;" + SOFT + "'>11:30</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px dashed #33312c;" + HEAD + ";font-size:11.5px;color:#6d6c6a;text-decoration:line-through'>13:00</span>" +
            "<span style='padding:8px 0;text-align:center;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:11.5px;" + SOFT + "'>13:30</span>" +
          "</div>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
            "<span style='" + HEAD + ";font-size:12px;" + SOFT + "'>Wed 18 · 09:30</span>" +
            "<button type='button' style='padding:8px 14px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:12px;font-weight:600;cursor:pointer'>Confirm</button>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Article ---------------- */
  {
    name: "Article with Contents",
    style: "progress",
    category: "Article",
    motion: "functional",
    note: "Long-form reading: a sticky table of contents beside the prose, and a reading bar that fills as the piece is read — the one motion on the page, because it is the one thing worth knowing",
    tags: ['article','blog','editorial','reading','toc','longform','news'],
    box: {
      width: 460, height: 380, borderRadius: 8,
      html:
        "<div class='tl-readbar' style='height:4px'></div>" +
        "<div style='padding:20px 22px;display:grid;grid-template-columns:112px 1fr;gap:0 20px'>" +
          "<aside style='padding-top:2px'>" +
            "<p style='margin:0 0 8px;" + MONO + ";font-size:9.5px;letter-spacing:0.1em;text-transform:uppercase;" + MUTED + "'>In this piece</p>" +
            "<nav style='display:grid;gap:6px;" + HEAD + ";font-size:11px;line-height:1.35'>" +
              "<span style='color:#faf9f5;border-left:2px solid #faf9f5;padding-left:8px'>Two closures</span>" +
              "<span style='" + QUIET + ";border-left:2px solid #33312c;padding-left:8px'>Raising £480k</span>" +
              "<span style='" + QUIET + ";border-left:2px solid #33312c;padding-left:8px'>What they bought</span>" +
              "<span style='" + QUIET + ";border-left:2px solid #33312c;padding-left:8px'>Does it work</span>" +
            "</nav>" +
          "</aside>" +
          "<div>" +
            "<h3 style='margin:0 0 6px;" + HEAD + ";font-size:19px;line-height:1.25;font-weight:600;color:#faf9f5'>The town that bought its own high street</h3>" +
            "<p style='margin:0 0 10px;" + BODY + ";font-size:12.5px;line-height:1.6;" + SOFT + "'>The Nationwide went first, in the February. The Halifax followed six weeks later, and with it the last cash machine on the north side of the river.</p>" +
            "<p style='margin:0 0 10px;" + BODY + ";font-size:12.5px;line-height:1.6;" + QUIET + "'>What was left was a row of dark shops and a question the council had been avoiding since the ring road: who is the high street for, when the banks have gone?</p>" +
            "<p style='margin:0;" + BODY + ";font-size:12.5px;line-height:1.6;" + QUIET + "'>The answer took a community bond, eleven months and a haberdasher who would not stop asking.</p>" +
          "</div>" +
        "</div>",
      styleCss: "position:relative"
    },
    parts: [
      { style: "progress", el: ".tl-readbar", options: { d: { shape: "underline", args: [416, 3] }, strokeWidth: 3, headRadius: 2, color: "#faf9f5", guideOpacity: 0.25, to: 0.42 } }
    ]
  },

  /* ---------------- Profile ---------------- */
  {
    name: "Author Profile",
    style: "static",
    category: "Profile",
    motion: "static",
    note: "Who wrote this: face, one-line bio, the three numbers that matter, and their latest pieces. No social buttons — a byline is not a follower count",
    tags: ['profile','author','byline','bio','team','person','posts'],
    box: {
      width: 420, height: 300, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;gap:14px;align-items:center;margin-bottom:14px'>" +
            "<span style='width:52px;height:52px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + HEAD + ";font-size:16px;font-weight:600;color:#faf9f5'>MK</span>" +
            "<div>" +
              "<div style='" + HEAD + ";font-size:14px;font-weight:600;color:#faf9f5'>Mara Kell</div>" +
              "<div style='" + BODY + ";font-size:12px;" + QUIET + "'>Writes about towns, transport and the people who fix both.</div>" +
            "</div>" +
          "</div>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr 1fr;gap:0;" + RULE + ";border-bottom:1px solid #33312c;padding:10px 0;margin-bottom:14px'>" +
            "<div style='text-align:center'><b style='" + HEAD + ";font-size:14px;color:#faf9f5'>148</b><div style='" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>pieces</div></div>" +
            "<div style='text-align:center;border-left:1px solid #33312c;border-right:1px solid #33312c'><b style='" + HEAD + ";font-size:14px;color:#faf9f5'>12</b><div style='" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>awards</div></div>" +
            "<div style='text-align:center'><b style='" + HEAD + ";font-size:14px;color:#faf9f5'>2014</b><div style='" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>since</div></div>" +
          "</div>" +
          "<ul style='list-style:none;margin:0;padding:0;display:grid;gap:8px'>" +
            "<li style='display:flex;justify-content:space-between;gap:10px;" + BODY + ";font-size:12.5px;color:#e8e6dc'>" +
              "<span>The town that bought its own high street</span><span style='" + MONO + ";font-size:10px;" + MUTED + ";white-space:nowrap'>12 Nov</span></li>" +
            "<li style='display:flex;justify-content:space-between;gap:10px;" + BODY + ";font-size:12.5px;color:#e8e6dc'>" +
              "<span>Night buses, counted properly</span><span style='" + MONO + ";font-size:10px;" + MUTED + ";white-space:nowrap'>29 Oct</span></li>" +
            "<li style='display:flex;justify-content:space-between;gap:10px;" + BODY + ";font-size:12.5px;color:#e8e6dc'>" +
              "<span>The last ticket office</span><span style='" + MONO + ";font-size:10px;" + MUTED + ";white-space:nowrap'>14 Oct</span></li>" +
          "</ul>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Data Table ---------------- */
  {
    name: "Data Grid Controls",
    style: "static",
    category: "Data Table",
    motion: "static",
    note: "The toolbar a data grid actually needs: column toggles, density, and a filter chip you can see the effect of — shown on the grid itself, not promised",
    tags: ['table','grid','columns','density','filter','toolbar','data'],
    box: {
      width: 460, height: 372, borderRadius: 8,
      html:
        "<div style='padding:18px 20px'>" +
          "<div style='display:flex;gap:6px;align-items:center;margin-bottom:12px;flex-wrap:wrap'>" +
            "<button type='button' style='padding:7px 10px;border-radius:6px;border:1px solid #45423a;background:#262420;color:#faf9f5;" + HEAD + ";font-size:11px;font-weight:500;cursor:pointer'>Columns 5/9</button>" +
            "<button type='button' style='padding:7px 10px;border-radius:6px;border:1px solid #33312c;background:transparent;color:#b0aea5;" + HEAD + ";font-size:11px;cursor:pointer'>Density</button>" +
            "<button type='button' style='padding:7px 10px;border-radius:6px;border:1px solid #33312c;background:transparent;color:#b0aea5;" + HEAD + ";font-size:11px;cursor:pointer'>Export</button>" +
            "<span style='margin-left:auto;display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:99px;background:#262420;border:1px solid #45423a;" + HEAD + ";font-size:11px;color:#faf9f5'>" +
              "status: active" +
              "<button type='button' aria-label='Clear filter' style='width:16px;height:16px;border-radius:50%;border:0;background:#45423a;color:#faf9f5;font-size:9px;line-height:1;cursor:pointer'>×</button></span>" +
          "</div>" +
          "<table style='width:100%;border-collapse:collapse;" + BODY + ";font-size:12px'>" +
            "<thead><tr>" +
              "<th style='text-align:left;padding:0 0 7px;border-bottom:1px solid #45423a;" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;font-weight:500;color:#faf9f5'>Invoice</th>" +
              "<th style='text-align:left;padding:0 0 7px;border-bottom:1px solid #45423a;" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Client</th>" +
              "<th style='text-align:right;padding:0 0 7px;border-bottom:1px solid #45423a;" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Amount</th>" +
              "<th style='text-align:right;padding:0 0 7px;border-bottom:1px solid #45423a;" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Status</th>" +
            "</tr></thead>" +
            "<tbody style='color:#e8e6dc'>" +
              "<tr><td style='padding:7px 0;border-bottom:1px solid #33312c;" + MONO + ";font-size:11px'>0142</td><td style='padding:7px 0;border-bottom:1px solid #33312c'>Northwind Studio</td><td style='text-align:right;padding:7px 0;border-bottom:1px solid #33312c'>£828.00</td><td style='text-align:right;padding:7px 0;border-bottom:1px solid #33312c'><span style='" + CHIP + "'>paid</span></td></tr>" +
              "<tr><td style='padding:7px 0;border-bottom:1px solid #33312c;" + MONO + ";font-size:11px'>0141</td><td style='padding:7px 0;border-bottom:1px solid #33312c'>Kite Labs</td><td style='text-align:right;padding:7px 0;border-bottom:1px solid #33312c'>£480.00</td><td style='text-align:right;padding:7px 0;border-bottom:1px solid #33312c'><span style='" + CHIP + "'>paid</span></td></tr>" +
              "<tr><td style='padding:7px 0;border-bottom:1px solid #33312c;" + MONO + ";font-size:11px'>0140</td><td style='padding:7px 0;border-bottom:1px solid #33312c'>Sable &amp; Co</td><td style='text-align:right;padding:7px 0;border-bottom:1px solid #33312c'>£1,240.00</td><td style='text-align:right;padding:7px 0;border-bottom:1px solid #33312c'><span style='" + CHIP + "'>due</span></td></tr>" +
              "<tr><td style='padding:7px 0;border-bottom:1px solid #33312c;" + MONO + ";font-size:11px'>0139</td><td style='padding:7px 0;border-bottom:1px solid #33312c'>Vertice</td><td style='text-align:right;padding:7px 0;border-bottom:1px solid #33312c'>£310.00</td><td style='text-align:right;padding:7px 0;border-bottom:1px solid #33312c'><span style='" + CHIP + "'>overdue</span></td></tr>" +
              "<tr><td style='padding:7px 0;" + MONO + ";font-size:11px'>0138</td><td style='padding:7px 0'>Acme</td><td style='text-align:right;padding:7px 0'>£76.00</td><td style='text-align:right;padding:7px 0'><span style='" + CHIP + "'>draft</span></td></tr>" +
            "</tbody>" +
          "</table>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-top:10px;" + MONO + ";font-size:10px;" + MUTED + "'>" +
            "<span>5 of 148 rows</span>" +
            "<span style='display:flex;gap:4px'>" +
              "<button type='button' style='width:24px;height:24px;border-radius:4px;border:1px solid #33312c;background:transparent;color:#8f8d84;cursor:pointer'>‹</button>" +
              "<button type='button' style='width:24px;height:24px;border-radius:4px;border:1px solid #45423a;background:#262420;color:#faf9f5;cursor:pointer'>1</button>" +
              "<button type='button' style='width:24px;height:24px;border-radius:4px;border:1px solid #33312c;background:transparent;color:#8f8d84;cursor:pointer'>›</button>" +
            "</span>" +
          "</div>" +
        "</div>"
    },
    parts: []
  }
  );
})(typeof window !== "undefined" ? window : this);
