/*!
 * TraceLoop — SCENE CONFIGS, part eighteen: batch four of the harvest, first
 * half — record detail, record form, contract document, event calendar and a
 * contact directory.
 *
 * Compositions from the MIT sources in
 * docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md: acreage/crops-detail.html,
 * acreage/crops-form.html, acreage/grain-contract.html and
 * acreage/farm-diary.html (mmrahmanbappi/100-free-admin-dashboards);
 * cadence/contacts.html (ColorlibHQ/bootstrap-templates). Markup is ours,
 * inline styled, on the palette and the 4px grid. All static.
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
  var FIELD = "padding:9px 10px;border-radius:6px;background:#262420;border:1px solid #33312c;" + BODY + ";font-size:12px;" + SOFT;

  list.push(

  /* ---------------- Detail Page ---------------- */
  {
    name: "Record Detail",
    style: "static",
    category: "Detail Page",
    motion: "static",
    note: "The record page every admin app needs: crumb, title with its status, the facts as a definition list, a tabbed panel for the history, and what else this touches",
    tags: ['detail','record','entity','facts','tabs','admin','crm'],
    box: {
      width: 460, height: 384, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='" + MONO + ";font-size:10px;" + MUTED + ";margin-bottom:6px'>Crops / Winter wheat</div>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:12px'>" +
            "<h3 style='margin:0;" + HEAD + ";font-size:17px;font-weight:600;" + INK + "'>Winter wheat <span style='" + CHIP + ";vertical-align:3px'>harvested</span></h3>" +
            "<button type='button' style='padding:7px 10px;border-radius:6px;border:1px solid #33312c;background:transparent;color:#b0aea5;" + HEAD + ";font-size:11px;cursor:pointer'>Edit</button>" +
          "</div>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px'>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + SOFT + ";margin-bottom:8px'>Key facts</div>" +
              "<div style='display:grid;gap:8px;" + BODY + ";font-size:11.5px;line-height:1.4'>" +
                "<div style='display:flex;justify-content:space-between'><span style='" + QUIET + "'>Hectares</span><span style='" + SOFT + "'>136</span></div>" +
                "<div style='display:flex;justify-content:space-between'><span style='" + QUIET + "'>Expected tonnes</span><span style='" + SOFT + "'>801</span></div>" +
                "<div style='display:flex;justify-content:space-between'><span style='" + QUIET + "'>Price per tonne</span><span style='" + SOFT + "'>$401</span></div>" +
                "<div style='display:flex;justify-content:space-between'><span style='" + QUIET + "'>Drilled</span><span style='" + SOFT + "'>23 Sep</span></div>" +
              "</div>" +
            "</div>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='display:flex;gap:10px;margin-bottom:8px;" + HEAD + ";font-size:11px'>" +
                "<span style='color:#faf9f5;border-bottom:2px solid #faf9f5;padding-bottom:3px'>Trend</span>" +
                "<span style='" + QUIET + "'>History</span>" +
                "<span style='" + QUIET + "'>Notes</span></div>" +
              "<svg viewBox='0 0 180 70' style='width:100%' role='img' aria-label='Yield trend'>" +
                "<polyline points='0,58 30,52 60,54 90,44 120,38 150,28 180,18' fill='none' stroke='#e8e6dc' stroke-width='2'/>" +
              "</svg>" +
              "<div style='" + MONO + ";font-size:9.5px;" + MUTED + ";margin-top:4px'>Yield, last 7 seasons</div>" +
            "</div>" +
          "</div>" +
          "<div style='padding:12px;" + CARD + "'>" +
            "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + SOFT + ";margin-bottom:8px'>Related fields</div>" +
            "<div style='display:flex;gap:6px;flex-wrap:wrap'>" +
              "<span style='" + CHIP + "'>top field</span>" +
              "<span style='" + CHIP + "'>long meadow</span>" +
              "<span style='" + CHIP + "'>river field</span>" +
            "</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Form ---------------- */
  {
    name: "Record Form",
    style: "static",
    category: "Form",
    motion: "static",
    note: "A form page, not a form widget: crumb and reassurance up top, labelled fields grouped in a card, and the save bar where the eye finishes",
    tags: ['form','record','create','new','fields','save','admin'],
    box: {
      width: 440, height: 380, borderRadius: 8,
      html:
        "<div style='padding:20px 22px;display:flex;flex-direction:column;height:100%;box-sizing:border-box'>" +
          "<div style='" + MONO + ";font-size:10px;" + MUTED + ";margin-bottom:6px'>Crops / New</div>" +
          "<h3 style='margin:0 0 2px;" + HEAD + ";font-size:17px;font-weight:600;" + INK + "'>New crop</h3>" +
          "<p style='margin:0 0 14px;" + BODY + ";font-size:11.5px;" + QUIET + "'>Fill in the details below. You can change them later.</p>" +
          "<div style='padding:14px;" + CARD + ";display:grid;gap:10px;flex:1'>" +
            "<div><div style='" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + ";margin-bottom:4px'>Crop</div>" +
            "<div style='" + FIELD + "'>Winter wheat ▾</div></div>" +
            "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px'>" +
              "<div><div style='" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + ";margin-bottom:4px'>Hectares</div>" +
              "<div style='" + FIELD + ";color:#6d6c6a'>0</div></div>" +
              "<div><div style='" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + ";margin-bottom:4px'>Expected tonnes</div>" +
              "<div style='" + FIELD + ";color:#6d6c6a'>0</div></div>" +
            "</div>" +
            "<div><div style='" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + ";margin-bottom:4px'>Field</div>" +
            "<div style='" + FIELD + "'>Top field ▾</div></div>" +
          "</div>" +
          "<div style='display:flex;justify-content:flex-end;gap:8px;margin-top:12px;padding-top:12px;" + RULE + "'>" +
            "<button type='button' style='padding:8px 12px;border-radius:6px;border:1px solid #33312c;background:transparent;color:#b0aea5;" + HEAD + ";font-size:11.5px;cursor:pointer'>Cancel</button>" +
            "<button type='button' style='padding:8px 14px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:11.5px;font-weight:600;cursor:pointer'>Save crop</button>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Legal ---------------- */
  {
    name: "Contract Document",
    style: "static",
    category: "Legal",
    motion: "static",
    note: "A printable contract: who it is between at the top, the agreed terms as numbered clauses, and signature lines at the foot — print and download live in the page head",
    tags: ['contract','document','legal','terms','signature','print','sale'],
    box: {
      width: 460, height: 400, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:12px'>" +
            "<div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Grain contract</div>" +
            "<div style='display:flex;gap:6px'>" +
              "<button type='button' style='padding:7px 10px;border-radius:6px;border:1px solid #33312c;background:transparent;color:#b0aea5;" + HEAD + ";font-size:11px;cursor:pointer'>Print</button>" +
              "<button type='button' style='padding:7px 10px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:11px;font-weight:600;cursor:pointer'>Download</button>" +
            "</div>" +
          "</div>" +
          "<div style='padding:16px;background:#262420;border:1px solid #45423a;border-radius:8px;" + BODY + "'>" +
            "<div style='display:flex;justify-content:space-between;margin-bottom:10px'>" +
              "<div><div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Grain sale contract</div>" +
              "<div style='" + MONO + ";font-size:10px;" + MUTED + "'>S-1047</div></div>" +
              "<div style='text-align:right'><div style='" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>Prepared for</div>" +
              "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>Ivory Logistics</div></div>" +
            "</div>" +
            "<div style='" + MONO + ";font-size:10.5px;line-height:1.6;" + SOFT + ";padding:8px 0;border-top:1px solid #45423a;border-bottom:1px solid #45423a'>" +
              "1. The Seller agrees to sell and the Buyer agrees to buy 120 tonnes of milling barley.<br>" +
              "2. The price is £182 per tonne, payable within 14 days of the weighbridge ticket.<br>" +
              "3. Delivery ex-farm, November, on a date agreed seven days in advance.<br>" +
              "4. Moisture at or below 16%; deductions per the standard schedule." +
            "</div>" +
            "<div style='display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:14px'>" +
              "<div><div style='height:1px;background:#6d6c6a;margin-bottom:4px'></div>" +
              "<div style='" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>Seller · Hillside Farm</div></div>" +
              "<div><div style='height:1px;background:#6d6c6a;margin-bottom:4px'></div>" +
              "<div style='" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + "'>Buyer · Ivory Logistics</div></div>" +
            "</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Calendar ---------------- */
  {
    name: "Event Calendar",
    style: "static",
    category: "Calendar",
    motion: "static",
    note: "A month that carries its events inside the cells — the calendar is the schedule, not a date picker beside one",
    tags: ['calendar','events','month','schedule','diary','planner'],
    box: {
      width: 460, height: 356, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:10px'>" +
            "<div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>September 2026</div>" +
            "<button type='button' style='padding:6px 10px;border-radius:6px;border:1px solid #33312c;background:transparent;color:#b0aea5;" + HEAD + ";font-size:10.5px;cursor:pointer'>Today</button>" +
          "</div>" +
          "<div style='display:grid;grid-template-columns:repeat(7,1fr);gap:3px;" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + ";margin-bottom:4px'>" +
            "<span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span>" +
          "</div>" +
          "<div style='display:grid;grid-template-columns:repeat(7,1fr);gap:3px'>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;color:#45423a'>31</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>1</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>2" +
              "<div style='margin-top:2px;padding:2px 3px;border-radius:3px;background:#45423a;color:#faf9f5;font-size:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>15:00 Market</div></div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>3</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>4" +
              "<div style='margin-top:2px;padding:2px 3px;border-radius:3px;background:#45423a;color:#faf9f5;font-size:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>Soil lab</div></div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px dashed #33312c;padding:3px;" + MONO + ";font-size:9.5px;color:#45423a'>5</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px dashed #33312c;padding:3px;" + MONO + ";font-size:9.5px;color:#45423a'>6</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#262420;border:1px solid #8f8d84;padding:3px;" + MONO + ";font-size:9.5px;font-weight:600;" + INK + "'>7" +
              "<div style='margin-top:2px;padding:2px 3px;border-radius:3px;background:#faf9f5;color:#141413;font-size:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>Vet 09:30</div></div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>8</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>9" +
              "<div style='margin-top:2px;padding:2px 3px;border-radius:3px;background:#45423a;color:#faf9f5;font-size:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>Drill top</div></div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>10</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>11</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px dashed #33312c;padding:3px;" + MONO + ";font-size:9.5px;color:#45423a'>12</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px dashed #33312c;padding:3px;" + MONO + ";font-size:9.5px;color:#45423a'>13</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>14</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>15" +
              "<div style='margin-top:2px;padding:2px 3px;border-radius:3px;background:#45423a;color:#faf9f5;font-size:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>Rain read</div></div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>16</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>17</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px solid #33312c;padding:3px;" + MONO + ";font-size:9.5px;" + QUIET + "'>18</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px dashed #33312c;padding:3px;" + MONO + ";font-size:9.5px;color:#45423a'>19</div>" +
            "<div style='min-height:52px;border-radius:4px;background:#1c1b19;border:1px dashed #33312c;padding:3px;" + MONO + ";font-size:9.5px;color:#45423a'>20</div>" +
          "</div>" +
          "<div style='" + MONO + ";font-size:9.5px;" + MUTED + ";margin-top:8px'>3 events this week · next: Vet 09:30, Mon 7</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Contacts ---------------- */
  {
    name: "Contact Directory",
    style: "static",
    category: "Contacts",
    motion: "static",
    note: "People, not rows: who they are, where they work, who owns the relationship — with a filter that says what it filters",
    tags: ['contacts','crm','people','directory','companies','owners','sales'],
    box: {
      width: 460, height: 340, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:10px'>" +
            "<div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Contacts</div>" +
            "<span style='" + BODY + ";font-size:11px;" + QUIET + "'>4 of 12 people shown</span>" +
          "</div>" +
          "<div style='display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:6px;background:#262420;border:1px solid #33312c;margin-bottom:10px'>" +
            "<svg viewBox='0 0 24 24' width='13' height='13' fill='none' stroke='#8f8d84' stroke-width='2' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M20 20l-4-4'/></svg>" +
            "<span style='" + BODY + ";font-size:11.5px;" + MUTED + "'>Filter contacts…</span>" +
          "</div>" +
          "<table style='width:100%;border-collapse:collapse;" + BODY + ";font-size:11.5px'>" +
            "<thead><tr>" +
              "<th style='text-align:left;padding:0 0 6px;" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Person</th>" +
              "<th style='text-align:left;padding:0 0 6px;" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Company</th>" +
              "<th style='text-align:left;padding:0 0 6px;" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Status</th>" +
            "</tr></thead>" +
            "<tbody style='color:#e8e6dc'>" +
              "<tr><td style='padding:7px 0;" + LINE + "'><div style='display:flex;align-items:center;gap:8px'>" +
                "<span style='width:24px;height:24px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:9px;" + INK + "'>PR</span>" +
                "<span><b style='" + HEAD + ";font-size:11.5px;" + INK + "'>Priya Raman</b><span style='display:block;font-size:10px;" + MUTED + "'>Head of Ops</span></span></div></td>" +
              "<td style='padding:7px 0;" + LINE + ";font-size:11px'>Northwind Logistics</td>" +
              "<td style='padding:7px 0;" + LINE + "'><span style='" + CHIP + "'>customer</span></td></tr>" +
              "<tr><td style='padding:7px 0;" + LINE + "'><div style='display:flex;align-items:center;gap:8px'>" +
                "<span style='width:24px;height:24px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:9px;" + INK + "'>TO</span>" +
                "<span><b style='" + HEAD + ";font-size:11.5px;" + INK + "'>Tomas Okafor</b><span style='display:block;font-size:10px;" + MUTED + "'>Procurement</span></span></div></td>" +
              "<td style='padding:7px 0;" + LINE + ";font-size:11px'>Kite Labs</td>" +
              "<td style='padding:7px 0;" + LINE + "'><span style='" + CHIP + "'>lead</span></td></tr>" +
              "<tr><td style='padding:7px 0;" + LINE + "'><div style='display:flex;align-items:center;gap:8px'>" +
                "<span style='width:24px;height:24px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:9px;" + INK + "'>MV</span>" +
                "<span><b style='" + HEAD + ";font-size:11.5px;" + INK + "'>Mira Voss</b><span style='display:block;font-size:10px;" + MUTED + "'>Studio Manager</span></span></div></td>" +
              "<td style='padding:7px 0;" + LINE + ";font-size:11px'>Sable &amp; Co</td>" +
              "<td style='padding:7px 0;" + LINE + "'><span style='" + CHIP + "'>customer</span></td></tr>" +
              "<tr><td style='padding:7px 0;'><div style='display:flex;align-items:center;gap:8px'>" +
                "<span style='width:24px;height:24px;border-radius:50%;background:#45423a;display:grid;place-items:center;" + MONO + ";font-size:9px;" + INK + "'>JW</span>" +
                "<span><b style='" + HEAD + ";font-size:11.5px;" + INK + "'>Jonas Weber</b><span style='display:block;font-size:10px;" + MUTED + "'>Founder</span></span></div></td>" +
              "<td style='padding:7px 0;font-size:11px'>Vertice</td>" +
              "<td style='padding:7px 0;'><span style='" + CHIP + "'>churned</span></td></tr>" +
            "</tbody>" +
          "</table>" +
        "</div>"
    },
    parts: []
  }
  );
})(typeof window !== "undefined" ? window : this);
