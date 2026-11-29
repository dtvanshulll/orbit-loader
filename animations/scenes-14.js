/*!
 * TraceLoop — SCENE CONFIGS, part fourteen: the pages a product needs and its
 * landing page forgets — error states, a document you send someone, a
 * changelog, and the keys a developer copies.
 *
 * Same contract as scenes.js. Composition patterns come from the MIT-licensed
 * sources logged in docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md (Colorlib
 * bootstrap-templates, srtdash-admin-dashboard, 100-free-admin-dashboards);
 * the markup is written for TraceLoop's palette and grid, and it is inline
 * styled — a block card's `styleCss` only reaches the box element, so rules
 * written there for inner classes would be silently dropped.
 *
 * These are finished surfaces, so they are `static`: no looping decoration, and
 * no parts, because nothing here needs to move to be understood.
 */
(function (global) {
  "use strict";
  var list = global.ORBIT_ANIMATIONS = global.ORBIT_ANIMATIONS || [];

  var SHADOW = "0 2px 8px rgba(0, 0, 0, 0.22)";
  var HEAD = "font-family:var(--pg-font-head,Poppins,Arial,sans-serif)";
  var BODY = "font-family:var(--pg-font-body,Lora,Georgia,serif)";
  var MONO = "font-family:var(--pg-font-mono,ui-monospace,SFMono-Regular,Menlo,monospace)";
  var MUTED = "color:#8f8d84";
  var QUIET = "color:#b0aea5";
  var RULE = "border-top:1px solid #33312c";

  // Sourced Lucide paths (better-icons).
  var HOME = "m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z";
  var ARROW_LEFT = "m12 19-7-7 7-7M19 12H5";
  var COPY = "M8 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2zM4 16H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v1";
  var EYE = "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z";
  var CLOCK = "M12 6v6l4 2M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20";

  function ic(d, w, color, sw) {
    return "<svg viewBox='0 0 24 24' width='" + w + "' height='" + w +
      "' fill='none' stroke='" + color + "' stroke-width='" + (sw || 2) +
      "' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + d + "'/></svg>";
  }

  list.push(

  /* ---------------- Error pages ---------------- */
  {
    name: "Not Found Page",
    style: "static",
    category: "Error Pages",
    motion: "static",
    note: "A 404 that helps: the numeral is the graphic, the rule beneath it is broken on purpose, and the two exits are the ones people actually want. No apology paragraph",
    tags: ['404','error','not found','page','empty','recovery'],
    box: {
      width: 420, height: 300, borderRadius: 8,
      html:
        "<div style='display:grid;place-items:center;text-align:center;padding:24px'>" +
          "<div style='" + HEAD + ";font-size:72px;line-height:0.9;font-weight:600;letter-spacing:-0.04em;color:#faf9f5'>404</div>" +
          "<svg viewBox='0 0 240 16' width='240' height='16' style='margin:14px 0 10px' aria-hidden='true'>" +
            "<path d='M8 8h224' stroke='#33312c' stroke-width='2' stroke-linecap='round'/>" +
            "<path d='M104 8h32' stroke='#141413' stroke-width='6'/>" +
          "</svg>" +
          "<p style='margin:0 0 18px;" + BODY + ";font-size:14px;" + QUIET + "'>That route is not in this library.</p>" +
          "<div style='display:flex;gap:8px;align-items:center'>" +
            "<a href='#animations' style='display:inline-flex;align-items:center;gap:7px;padding:9px 14px;min-height:34px;border-radius:6px;background:#faf9f5;color:#141413;text-decoration:none;" + HEAD + ";font-size:12.5px;font-weight:600'>" +
              ic(HOME, 13, "#141413") + "Browse the catalogue</a>" +
            "<a href='#components' style='display:inline-flex;align-items:center;gap:7px;padding:9px 12px;min-height:34px;border-radius:6px;border:1px solid #33312c;color:" + QUIET.slice(6) + ";text-decoration:none;" + HEAD + ";font-size:12.5px'>" +
              ic(ARROW_LEFT, 13, "#b0aea5") + "Go back</a>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },
  {
    name: "Maintenance Page",
    style: "static",
    category: "Error Pages",
    motion: "static",
    note: "The 503: a status pill someone can trust, what is actually being worked on, and when it is expected back. The one page worth writing by hand rather than generating",
    tags: ['503','500','maintenance','status','downtime','page'],
    box: {
      width: 420, height: 300, borderRadius: 8,
      html:
        "<div style='padding:24px 26px'>" +
          "<span style='display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;border:1px solid #33312c;" + MONO + ";font-size:10.5px;letter-spacing:0.04em;text-transform:uppercase;" + QUIET + "'>" +
            ic(CLOCK, 11, "#b0aea5") + "503 · maintenance</span>" +
          "<h3 style='margin:16px 0 8px;" + HEAD + ";font-size:22px;line-height:1.2;font-weight:600;color:#faf9f5'>Back in about twenty minutes</h3>" +
          "<p style='margin:0 0 20px;" + BODY + ";font-size:13.5px;line-height:1.6;" + QUIET + "'>We are moving the database to a new host. Nothing is lost — the queue is paused, not dropped.</p>" +
          "<dl style='margin:0;display:grid;grid-template-columns:1fr 1fr 1fr;gap:0;" + RULE + ";padding-top:14px'>" +
            "<div><dt style='margin:0 0 4px;" + MONO + ";font-size:10px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>Started</dt>" +
              "<dd style='margin:0;" + HEAD + ";font-size:13px;color:#faf9f5'>14:02 UTC</dd></div>" +
            "<div><dt style='margin:0 0 4px;" + MONO + ";font-size:10px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>Expected</dt>" +
              "<dd style='margin:0;" + HEAD + ";font-size:13px;color:#faf9f5'>14:25 UTC</dd></div>" +
            "<div><dt style='margin:0 0 4px;" + MONO + ";font-size:10px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>Affects</dt>" +
              "<dd style='margin:0;" + HEAD + ";font-size:13px;color:#faf9f5'>Dashboard, API</dd></div>" +
          "</dl>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Billing ---------------- */
  {
    name: "Invoice Document",
    style: "static",
    category: "Billing",
    motion: "static",
    note: "A document, not a screen: who it is for, the timetable of line items, subtotal and tax, and a paid stamp. Type sized for paper first, because most invoices are printed or sent",
    tags: ['invoice','billing','receipt','document','payment','print','finance'],
    box: {
      width: 440, height: 376, borderRadius: 8,
      html:
        "<div style='padding:18px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:flex-start'>" +
            "<div><div style='" + HEAD + ";font-size:14px;font-weight:600;letter-spacing:0.01em;color:#faf9f5'>TraceLoop</div>" +
              "<div style='margin-top:3px;" + MONO + ";font-size:10.5px;" + MUTED + "'>Invoice 0142 · 12 Nov 2026</div></div>" +
            "<span style='padding:4px 10px;border-radius:99px;background:#262420;border:1px solid #45423a;" + MONO + ";font-size:10px;letter-spacing:0.08em;text-transform:uppercase;color:#e8e6dc'>Paid</span>" +
          "</div>" +
          "<div style='margin:18px 0 14px;padding:12px 14px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
            "<span style='" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + "'>Billed to</span>" +
            "<div style='margin-top:3px;" + HEAD + ";font-size:13px;font-weight:600;color:#faf9f5'>Northwind Studio</div>" +
            "<div style='" + BODY + ";font-size:12px;" + QUIET + "'>18 Kiln Lane, Leeds LS1 4AB</div>" +
          "</div>" +
          "<table style='width:100%;border-collapse:collapse;" + BODY + ";font-size:12.5px'>" +
            "<thead><tr>" +
              "<th style='text-align:left;padding:0 0 6px;border-bottom:1px solid #33312c;" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Item</th>" +
              "<th style='text-align:right;padding:0 0 6px;border-bottom:1px solid #33312c;" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Qty</th>" +
              "<th style='text-align:right;padding:0 0 6px;border-bottom:1px solid #33312c;" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Amount</th>" +
            "</tr></thead>" +
            "<tbody style='color:#e8e6dc'>" +
              "<tr><td style='padding:5px 0'>Motion library licence</td><td style='text-align:right'>1</td><td style='text-align:right'>£480.00</td></tr>" +
              "<tr><td style='padding:5px 0'>Priority support, 12 mo</td><td style='text-align:right'>1</td><td style='text-align:right'>£120.00</td></tr>" +
              "<tr><td style='padding:5px 0'>Onboarding workshop</td><td style='text-align:right'>2</td><td style='text-align:right'>£90.00</td></tr>" +
            "</tbody>" +
          "</table>" +
          "<div style='margin-top:12px;padding-top:10px;border-top:1px solid #33312c;display:grid;gap:4px;justify-items:end'>" +
            "<div style='display:flex;gap:18px;" + BODY + ";font-size:12px;" + QUIET + "'><span>Subtotal</span><b style='color:#e8e6dc;font-weight:500'>£780.00</b></div>" +
            "<div style='display:flex;gap:18px;" + BODY + ";font-size:12px;" + QUIET + "'><span>VAT 20%</span><b style='color:#e8e6dc;font-weight:500'>£156.00</b></div>" +
            "<div style='display:flex;gap:18px;" + HEAD + ";font-size:14px;color:#faf9f5;margin-top:4px'><span>Total</span><b style='font-weight:600'>£936.00</b></div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Changelog ---------------- */
  {
    name: "Changelog Entry",
    style: "static",
    category: "Changelog",
    motion: "static",
    note: "A release note with a spine: version, date, and what changed under fixed headings, so a reader can skim for fixes instead of reading prose",
    tags: ['changelog','release','version','notes','updates','product'],
    box: {
      width: 420, height: 320, borderRadius: 8,
      html:
        "<div style='padding:22px 24px;display:grid;grid-template-columns:16px 1fr;gap:0 14px'>" +
          "<div style='position:relative;display:flex;flex-direction:column;align-items:center'>" +
            "<span style='width:8px;height:8px;border-radius:50%;background:#faf9f5;margin-top:6px'></span>" +
            "<span style='flex:1;width:1px;background:#33312c;margin:6px 0'></span>" +
            "<span style='width:8px;height:8px;border-radius:50%;background:#45423a'></span>" +
          "</div>" +
          "<div>" +
            "<div style='display:flex;align-items:center;gap:10px'>" +
              "<b style='" + HEAD + ";font-size:14px;color:#faf9f5'>v0.9.0</b>" +
              "<span style='" + MONO + ";font-size:10.5px;" + MUTED + "'>12 Nov 2026</span>" +
              "<em style='font-style:normal;padding:2px 7px;border-radius:4px;background:#262420;border:1px solid #45423a;" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;color:#e8e6dc'>minor</em>" +
            "</div>" +
            "<h4 style='margin:14px 0 6px;" + MONO + ";font-size:10px;letter-spacing:0.1em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Achievements</h4>" +
            "<ul style='margin:0 0 14px;padding-left:16px;" + BODY + ";font-size:12.5px;line-height:1.65;color:#e8e6dc'>" +
              "<li>Order history groups by month and keeps its scroll position.</li>" +
              "<li>The command palette ranks recently used commands first.</li>" +
            "</ul>" +
            "<h4 style='margin:0 0 6px;" + MONO + ";font-size:10px;letter-spacing:0.1em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Fixes</h4>" +
            "<ul style='margin:0 0 18px;padding-left:16px;" + BODY + ";font-size:12.5px;line-height:1.65;color:#e8e6dc'>" +
              "<li>Table headers no longer drift by a pixel on resize.</li>" +
              "<li>Toasts stop animating while the tab is hidden.</li>" +
            "</ul>" +
            "<div style='display:flex;align-items:center;gap:10px;padding-top:12px;" + RULE + "'>" +
              "<b style='" + HEAD + ";font-size:13px;" + QUIET + "'>v0.8.4</b>" +
              "<span style='" + MONO + ";font-size:10.5px;" + MUTED + "'>29 Oct 2026</span>" +
              "<em style='font-style:normal;padding:2px 7px;border-radius:4px;border:1px solid #33312c;" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;color:#8f8d84'>patch</em>" +
            "</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Developer ---------------- */
  {
    name: "API Keys Panel",
    style: "static",
    category: "Developer",
    motion: "static",
    note: "Keys are secrets: masked until asked for, each row saying when it was last used, and copy as the only emphasised action. The revealing control is an eye, not a link, because that is what people look for",
    tags: ['api','keys','developer','token','secret','settings','copy'],
    box: {
      width: 468, height: 300, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:flex-start;gap:16px'>" +
            "<div><h4 style='margin:0 0 4px;" + HEAD + ";font-size:14px;font-weight:600;color:#faf9f5'>API keys</h4>" +
              "<p style='margin:0;" + BODY + ";font-size:12px;line-height:1.5;" + QUIET + "'>Read-only keys expire after a year. Nobody sees one twice.</p></div>" +
            "<button type='button' style='padding:8px 12px;min-height:32px;border-radius:6px;border:1px solid #45423a;background:#262420;color:#faf9f5;" + HEAD + ";font-size:12px;font-weight:500;cursor:pointer'>New key</button>" +
          "</div>" +
          "<ul style='list-style:none;margin:14px 0 0;padding:0;display:grid;gap:10px'>" +
            "<li style='display:grid;grid-template-columns:minmax(0,1fr) 132px 62px 64px;align-items:center;gap:10px;padding:11px 13px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<div><b style='" + HEAD + ";font-size:12.5px;color:#faf9f5'>Production</b>" +
                "<div style='" + MONO + ";font-size:10px;letter-spacing:0.02em;" + MUTED + ";margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>read-only · 3 Mar</div></div>" +
              "<code style='" + MONO + ";font-size:11.5px;color:#e8e6dc'>tl_live_••••4f2a</code>" +
              "<span style='" + MONO + ";font-size:10px;white-space:nowrap;" + MUTED + "'>2h ago</span>" +
              "<span style='display:flex;gap:4px'>" +
                "<button type='button' aria-label='Reveal Production key' style='width:28px;height:28px;display:grid;place-items:center;border-radius:6px;border:1px solid #33312c;background:transparent;cursor:pointer'>" + ic(EYE, 14, "#b0aea5") + "</button>" +
                "<button type='button' aria-label='Copy Production key' style='width:28px;height:28px;display:grid;place-items:center;border-radius:6px;border:1px solid #33312c;background:transparent;cursor:pointer'>" + ic(COPY, 14, "#b0aea5") + "</button>" +
              "</span>" +
            "</li>" +
            "<li style='display:grid;grid-template-columns:1fr auto auto auto;align-items:center;gap:10px;padding:12px 14px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<div><b style='" + HEAD + ";font-size:12.5px;color:#faf9f5'>Staging</b>" +
                "<div style='" + MONO + ";font-size:10px;letter-spacing:0.02em;" + MUTED + ";margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>read-write · 8 Sep</div></div>" +
              "<code style='" + MONO + ";font-size:11.5px;color:#e8e6dc'>tl_test_••••91c7</code>" +
              "<span style='" + MONO + ";font-size:10px;white-space:nowrap;" + MUTED + "'>6d ago</span>" +
              "<span style='display:flex;gap:4px'>" +
                "<button type='button' aria-label='Reveal Staging key' style='width:28px;height:28px;display:grid;place-items:center;border-radius:6px;border:1px solid #33312c;background:transparent;cursor:pointer'>" + ic(EYE, 14, "#b0aea5") + "</button>" +
                "<button type='button' aria-label='Copy Staging key' style='width:28px;height:28px;display:grid;place-items:center;border-radius:6px;border:1px solid #33312c;background:transparent;cursor:pointer'>" + ic(COPY, 14, "#b0aea5") + "</button>" +
              "</span>" +
            "</li>" +
          "</ul>" +
        "</div>"
    },
    parts: []
  }
  );
})(typeof window !== "undefined" ? window : this);
