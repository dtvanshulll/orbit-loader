/*!
 * TraceLoop — SCENE CONFIGS, part seventeen: batch three of the harvest,
 * second half — a ranked media table, the retention triangle, a product page,
 * a programme overview and a case study.
 *
 * Compositions from the MIT sources in
 * docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md: airwave/top-episodes.html
 * and acreage pages from mmrahmanbappi/100-free-admin-dashboards;
 * northstar/cohorts.html, commerce/product.html, northgate/programme.html and
 * northmark/case.html from ColorlibHQ/bootstrap-templates. Markup is ours,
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
  var CHIP = "padding:2px 7px;border-radius:4px;background:#262420;border:1px solid #45423a;" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;color:#e8e6dc";
  var CARD = "border-radius:8px;background:#1c1b19;border:1px solid #33312c";

  var PLAY = "M8 5.5v13l11-6.5z";
  var CHECK = "m4 12 5 5L20 6";

  function ic(d, w, color, sw) {
    return "<svg viewBox='0 0 24 24' width='" + w + "' height='" + w +
      "' fill='none' stroke='" + color + "' stroke-width='" + (sw || 2) +
      "' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + d + "'/></svg>";
  }
  function heat(v, label) {
    var bg = "#45423a", fg = "#e8e6dc";
    if (v >= 0.75) { bg = "#e8e6dc"; fg = "#141413"; }
    else if (v >= 0.4) { bg = "#6d6c6a"; fg = "#faf9f5"; }
    return "<span style='display:block;padding:6px 0;text-align:center;border-radius:4px;background:" + bg +
      ";" + MONO + ";font-size:9.5px;color:" + fg + "'>" + label + "</span>";
  }

  list.push(

  /* ---------------- Media ---------------- */
  {
    name: "Top Content",
    style: "static",
    category: "Media",
    motion: "static",
    note: "The all-time table beside this week's card: the long view and the short view on one page, ranked by the only number that matters here",
    tags: ['episodes','media','podcast','ranking','downloads','top','content'],
    box: {
      width: 460, height: 324, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Top episodes</div>" +
          "<div style='" + BODY + ";font-size:11.5px;" + QUIET + ";margin:2px 0 12px'>The most downloaded episodes of all time.</div>" +
          "<div style='display:grid;grid-template-columns:1.6fr 1fr;gap:10px'>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<table style='width:100%;border-collapse:collapse;" + BODY + ";font-size:11.5px'>" +
                "<thead><tr>" +
                  "<th style='text-align:left;padding:0 0 6px;" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;font-weight:500;" + MUTED + "'>#</th>" +
                  "<th style='text-align:left;padding:0 0 6px;" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;font-weight:500;" + MUTED + "'>Name</th>" +
                  "<th style='text-align:right;padding:0 0 6px;" + MONO + ";font-size:9px;letter-spacing:0.06em;text-transform:uppercase;font-weight:500;" + MUTED + "'>D/L</th>" +
                "</tr></thead>" +
                "<tbody style='color:#e8e6dc'>" +
                  "<tr><td style='padding:5px 0;" + LINE + ";" + MONO + ";font-size:10px'>1</td><td style='padding:5px 0;" + LINE + "'>Why we eat together</td><td style='text-align:right;padding:5px 0;" + LINE + ";" + MONO + ";font-size:10px'>77,262</td></tr>" +
                  "<tr><td style='padding:5px 0;" + LINE + ";" + MONO + ";font-size:10px'>2</td><td style='padding:5px 0;" + LINE + "'>The last bakery in town</td><td style='text-align:right;padding:5px 0;" + LINE + ";" + MONO + ";font-size:10px'>65,625</td></tr>" +
                  "<tr><td style='padding:5px 0;" + LINE + ";" + MONO + ";font-size:10px'>3</td><td style='padding:5px 0;" + LINE + "'>Cooking with grandma</td><td style='text-align:right;padding:5px 0;" + LINE + ";" + MONO + ";font-size:10px'>62,812</td></tr>" +
                  "<tr><td style='padding:5px 0;" + LINE + ";" + MONO + ";font-size:10px'>4</td><td style='padding:5px 0;" + LINE + "'>Street food stories</td><td style='text-align:right;padding:5px 0;" + LINE + ";" + MONO + ";font-size:10px'>61,662</td></tr>" +
                  "<tr><td style='padding:5px 0;" + MONO + ";font-size:10px'>5</td><td style='padding:5px 0'>A chef's first job</td><td style='text-align:right;padding:5px 0;" + MONO + ";font-size:10px'>60,900</td></tr>" +
                "</tbody>" +
              "</table>" +
            "</div>" +
            "<div style='padding:12px;" + CARD + ";display:flex;flex-direction:column'>" +
              "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + SOFT + ";margin-bottom:8px'>Top 5 this week</div>" +
              "<div style='display:grid;gap:7px'>" +
                "<div style='display:flex;align-items:center;gap:7px'><span style='width:22px;height:22px;border-radius:4px;background:#45423a;display:grid;place-items:center'>" + ic(PLAY, 10, "#faf9f5", 2) + "</span>" +
                "<span style='flex:1;" + BODY + ";font-size:11px;" + SOFT + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>Soup season</span><span style='" + MONO + ";font-size:9.5px;" + MUTED + "'>4.2k</span></div>" +
                "<div style='display:flex;align-items:center;gap:7px'><span style='width:22px;height:22px;border-radius:4px;background:#45423a;display:grid;place-items:center'>" + ic(PLAY, 10, "#faf9f5", 2) + "</span>" +
                "<span style='flex:1;" + BODY + ";font-size:11px;" + SOFT + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>The weigh-in</span><span style='" + MONO + ";font-size:9.5px;" + MUTED + "'>3.8k</span></div>" +
                "<div style='display:flex;align-items:center;gap:7px'><span style='width:22px;height:22px;border-radius:4px;background:#45423a;display:grid;place-items:center'>" + ic(PLAY, 10, "#faf9f5", 2) + "</span>" +
                "<span style='flex:1;" + BODY + ";font-size:11px;" + SOFT + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis'>Market day</span><span style='" + MONO + ";font-size:9.5px;" + MUTED + "'>3.1k</span></div>" +
              "</div>" +
              "<div style='margin-top:auto;padding-top:8px;" + RULE + ";" + MONO + ";font-size:9.5px;" + MUTED + "'>Updated hourly</div>" +
            "</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Data Table ---------------- */
  {
    name: "Cohort Retention",
    style: "static",
    category: "Data Table",
    motion: "static",
    note: "The retention triangle: cohorts down the side, months across, greyscale depth for the share still paying — and the ragged edge where a cohort is too young to have a figure is left ragged on purpose",
    tags: ['cohorts','retention','heatmap','triangle','churn','subscription','analytics'],
    box: {
      width: 460, height: 340, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:4px'>" +
            "<div style='" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Cohorts</div>" +
            "<div style='display:flex;gap:4px'>" +
              "<span style='padding:5px 9px;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:10.5px;" + QUIET + "'>7d</span>" +
              "<span style='padding:5px 9px;border-radius:6px;border:1px solid #45423a;background:#262420;" + HEAD + ";font-size:10.5px;font-weight:600;" + INK + "'>30d</span>" +
              "<span style='padding:5px 9px;border-radius:6px;border:1px solid #33312c;" + HEAD + ";font-size:10.5px;" + QUIET + "'>90d</span>" +
            "</div>" +
          "</div>" +
          "<div style='" + BODY + ";font-size:11.5px;" + QUIET + ";margin-bottom:12px'>Retention by signup month — read down the columns, not across the rows.</div>" +
          "<table style='width:100%;border-collapse:separate;border-spacing:2px;" + MONO + ";font-size:10px'>" +
            "<thead><tr>" +
              "<th style='text-align:left;padding:0 0 4px;font-weight:500;" + MUTED + "'>Cohort</th>" +
              ["M0","M1","M2","M3","M4","M5","M6"].map(function(m){return "<th style='padding:0 0 4px;font-weight:500;" + MUTED + "'>"+m+"</th>";}).join("") +
            "</tr></thead>" +
            "<tbody>" +
              "<tr><td style='padding:2px 6px 2px 0;" + SOFT + "'>Feb<div style='font-size:8.5px;" + MUTED + "'>412</div></td>" +
                heat(1,"100%")+heat(0.82,"82%")+heat(0.74,"74%")+heat(0.69,"69%")+heat(0.66,"66%")+heat(0.64,"64%")+heat(0.62,"62%")+"</tr>" +
              "<tr><td style='padding:2px 6px 2px 0;" + SOFT + "'>Mar<div style='font-size:8.5px;" + MUTED + "'>448</div></td>" +
                heat(1,"100%")+heat(0.85,"85%")+heat(0.76,"76%")+heat(0.71,"71%")+heat(0.68,"68%")+heat(0.66,"66%")+"<td style='text-align:center;color:#6d6c6a'>—</td></tr>" +
              "<tr><td style='padding:2px 6px 2px 0;" + SOFT + "'>Apr<div style='font-size:8.5px;" + MUTED + "'>391</div></td>" +
                heat(1,"100%")+heat(0.79,"79%")+heat(0.71,"71%")+heat(0.66,"66%")+heat(0.63,"63%")+"<td style='text-align:center;color:#6d6c6a'>—</td><td style='text-align:center;color:#6d6c6a'>—</td></tr>" +
              "<tr><td style='padding:2px 6px 2px 0;" + SOFT + "'>May<div style='font-size:8.5px;" + MUTED + "'>502</div></td>" +
                heat(1,"100%")+heat(0.88,"88%")+heat(0.80,"80%")+heat(0.74,"74%")+"<td style='text-align:center;color:#6d6c6a'>—</td><td style='text-align:center;color:#6d6c6a'>—</td><td style='text-align:center;color:#6d6c6a'>—</td></tr>" +
              "<tr><td style='padding:2px 6px 2px 0;" + SOFT + "'>Jun<div style='font-size:8.5px;" + MUTED + "'>467</div></td>" +
                heat(1,"100%")+heat(0.84,"84%")+heat(0.77,"77%")+"<td style='text-align:center;color:#6d6c6a'>—</td><td style='text-align:center;color:#6d6c6a'>—</td><td style='text-align:center;color:#6d6c6a'>—</td><td style='text-align:center;color:#6d6c6a'>—</td></tr>" +
            "</tbody>" +
          "</table>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Product ---------------- */
  {
    name: "Product Detail",
    style: "static",
    category: "Product",
    motion: "static",
    note: "Gallery, buy box, then the details as disclosure rows: the page answers can-I-buy-it in the first column and should-I in the second",
    tags: ['product','detail','pdp','gallery','buy','ecommerce','shop'],
    box: {
      width: 460, height: 400, borderRadius: 8,
      html:
        "<div style='padding:20px 22px;display:grid;grid-template-columns:1fr 1fr;gap:16px'>" +
          "<div>" +
            "<div style='height:150px;border-radius:8px;background:#262420;border:1px solid #33312c;display:grid;place-items:center;" + HEAD + ";font-size:13px;" + QUIET + "'>Ridge copper kettle</div>" +
            "<div style='display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px'>" +
              "<span style='height:44px;border-radius:6px;border:2px solid #faf9f5;background:#262420;display:grid;place-items:center;" + MONO + ";font-size:9px;" + INK + "'>Front</span>" +
              "<span style='height:44px;border-radius:6px;border:1px solid #33312c;background:#262420;display:grid;place-items:center;" + MONO + ";font-size:9px;" + QUIET + "'>Handle</span>" +
              "<span style='height:44px;border-radius:6px;border:1px solid #33312c;background:#262420;display:grid;place-items:center;" + MONO + ";font-size:9px;" + QUIET + "'>In use</span>" +
            "</div>" +
            "<div style='margin-top:12px'>" +
              "<div style='" + HEAD + ";font-size:11.5px;font-weight:600;" + SOFT + ";margin-bottom:6px'>Goes well with</div>" +
              "<div style='display:flex;gap:6px'>" +
                "<span style='flex:1;padding:8px 6px;border-radius:6px;border:1px solid #33312c;text-align:center;" + BODY + ";font-size:10px;" + QUIET + "'>Bowls<br><b style='" + MONO + ";font-size:9px;" + MUTED + "'>$38</b></span>" +
                "<span style='flex:1;padding:8px 6px;border-radius:6px;border:1px solid #33312c;text-align:center;" + BODY + ";font-size:10px;" + QUIET + "'>Carafe<br><b style='" + MONO + ";font-size:9px;" + MUTED + "'>$54</b></span>" +
                "<span style='flex:1;padding:8px 6px;border-radius:6px;border:1px solid #33312c;text-align:center;" + BODY + ";font-size:10px;" + QUIET + "'>Board<br><b style='" + MONO + ";font-size:9px;" + MUTED + "'>$132</b></span>" +
              "</div>" +
            "</div>" +
          "</div>" +
          "<div>" +
            "<h3 style='margin:0 0 4px;" + HEAD + ";font-size:16px;font-weight:600;" + INK + "'>Ridge copper kettle</h3>" +
            "<div style='" + HEAD + ";font-size:19px;font-weight:600;" + INK + ";margin-bottom:8px'>$148</div>" +
            "<div style='display:flex;align-items:center;gap:6px;margin-bottom:10px'>" +
              ic(CHECK, 13, "#b0aea5") +
              "<span style='" + BODY + ";font-size:11.5px;" + QUIET + "'>In stock — ships tomorrow</span>" +
            "</div>" +
            "<button type='button' style='width:100%;padding:10px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:12.5px;font-weight:600;cursor:pointer;margin-bottom:12px'>Add to cart · $148</button>" +
            "<div style='display:grid;gap:0'>" +
              "<div style='padding:8px 0;border-bottom:1px solid #33312c;display:flex;justify-content:space-between;align-items:center'>" +
                "<span style='" + HEAD + ";font-size:11.5px;" + SOFT + "'>What's in the box</span><span style='" + QUIET + ";font-size:11px'>+</span></div>" +
              "<div style='padding:8px 0;border-bottom:1px solid #33312c;display:flex;justify-content:space-between;align-items:center'>" +
                "<span style='" + HEAD + ";font-size:11.5px;" + SOFT + "'>Care and cleaning</span><span style='" + QUIET + ";font-size:11px'>+</span></div>" +
              "<div style='padding:8px 0;display:flex;justify-content:space-between;align-items:center'>" +
                "<span style='" + HEAD + ";font-size:11.5px;" + SOFT + "'>Returns</span><span style='" + QUIET + ";font-size:11px'>+</span></div>" +
            "</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Programme ---------------- */
  {
    name: "Programme Overview",
    style: "static",
    category: "Programme",
    motion: "static",
    note: "A course page that leads with the pitch, pins the facts as a definition list, and lists the subject offer — the structure schools and studios share",
    tags: ['programme','course','education','facts','curriculum','overview','school'],
    box: {
      width: 460, height: 328, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<span style='" + CHIP + "'>ages 16–18</span>" +
          "<h3 style='margin:8px 0 6px;" + HEAD + ";font-size:19px;font-weight:600;" + INK + "'>Sixth Form</h3>" +
          "<p style='margin:0 0 14px;" + BODY + ";font-size:12.5px;line-height:1.55;" + SOFT + "'>A-levels and the IB Diploma taught side by side, with a dedicated team for university, apprenticeship and conservatoire applications.</p>" +
          "<div style='display:grid;grid-template-columns:repeat(3,1fr);gap:0;padding:10px 0;border-top:1px solid #33312c;border-bottom:1px solid #33312c;margin-bottom:14px'>" +
            "<div><div style='" + MONO + ";font-size:9px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + "'>Class size</div>" +
            "<div style='" + HEAD + ";font-size:14px;font-weight:600;" + INK + ";margin-top:2px'>12</div></div>" +
            "<div style='border-left:1px solid #33312c;border-right:1px solid #33312c;padding-left:12px'><div style='" + MONO + ";font-size:9px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + "'>Per year</div>" +
            "<div style='" + HEAD + ";font-size:14px;font-weight:600;" + INK + ";margin-top:2px'>90</div></div>" +
            "<div style='padding-left:12px'><div style='" + MONO + ";font-size:9px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + "'>Subjects</div>" +
            "<div style='" + HEAD + ";font-size:14px;font-weight:600;" + INK + ";margin-top:2px'>24</div></div>" +
          "</div>" +
          "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + SOFT + ";margin-bottom:8px'>Subject offer</div>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px'>" +
            ["Mathematics","Physics","Chemistry","History","Art &amp; Design","Spanish"].map(function(s){
              return "<span style='padding:7px 8px;border-radius:6px;border:1px solid #33312c;" + BODY + ";font-size:11px;" + QUIET + "'>"+s+"</span>"; }).join("") +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Case Study ---------------- */
  {
    name: "Case Study",
    style: "static",
    category: "Case Study",
    motion: "static",
    note: "Problem, work, then the results as three figures — and the closing line that says which number to believe",
    tags: ['case study','agency','portfolio','results','rebrand','client work'],
    box: {
      width: 460, height: 420, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='height:120px;border-radius:8px;background:#262420;border:1px solid #33312c;display:grid;place-items:center;" + HEAD + ";font-size:12px;" + QUIET + ";margin-bottom:14px'>Fieldstone brand system</div>" +
          "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:5px'>The problem</div>" +
          "<p style='margin:0 0 10px;" + BODY + ";font-size:12px;line-height:1.55;" + QUIET + "'>Two thirds of revenue now came from a subscription platform their surveyors had built for themselves. Nothing about the brand said so.</p>" +
          "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:5px'>What we did</div>" +
          "<p style='margin:0 0 12px;" + BODY + ";font-size:12px;line-height:1.55;" + QUIET + "'>Repositioned around the platform, with surveying as the proof rather than the pitch.</p>" +
          "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:8px'>Results</div>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px'>" +
            "<div style='padding:10px;" + CARD + "'><div style='" + HEAD + ";font-size:17px;font-weight:600;" + INK + "'>2.4×</div><div style='" + BODY + ";font-size:10px;line-height:1.4;" + QUIET + "'>Qualified inbound, first six months</div></div>" +
            "<div style='padding:10px;" + CARD + "'><div style='" + HEAD + ";font-size:17px;font-weight:600;" + INK + "'>−38%</div><div style='" + BODY + ";font-size:10px;line-height:1.4;" + QUIET + "'>Average sales cycle</div></div>" +
            "<div style='padding:10px;" + CARD + "'><div style='" + HEAD + ";font-size:17px;font-weight:600;" + INK + "'>61%</div><div style='" + BODY + ";font-size:10px;line-height:1.4;" + QUIET + "'>Of new revenue now platform</div></div>" +
          "</div>" +
          "<p style='margin:0;" + BODY + ";font-size:12px;line-height:1.55;font-style:italic;" + SOFT + "'>The number we care about is the third one: it was 44% when we started, and nothing about the underlying business changed — only how it was described.</p>" +
        "</div>"
    },
    parts: []
  }
  );
})(typeof window !== "undefined" ? window : this);
