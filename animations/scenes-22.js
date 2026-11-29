/*!
 * TraceLoop — SCENE CONFIGS, part twenty-two: batch six of the harvest, first
 * half — landing-page sections: a logo strip, a process stepper, a company
 * stat band and a split hero with trust pills.
 *
 * Compositions from the MIT sources in
 * docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md: atelier/index.html,
 * bedrock/index.html and fixwell/index.html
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
  var CHIP = "padding:2px 7px;border-radius:4px;background:#262420;border:1px solid #45423a;" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;color:#e8e6dc;white-space:nowrap";
  var CARD = "border-radius:8px;background:#1c1b19;border:1px solid #33312c";
  var TICK = "m3.2 8.2 3.2 3.2 6.6-6.6";

  function tick(color) {
    return "<svg viewBox='0 0 16 16' width='12' height='12' fill='none' stroke='" + color +
      "' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='" + TICK + "'/></svg>";
  }

  list.push(

  /* ---------------- Social Proof ---------------- */
  {
    name: "Logo Strip",
    style: "static",
    category: "Social Proof",
    motion: "static",
    note: "Who already trusts you, as quiet marks in a row — no carousel, no auto-scroll, just names that do not move",
    tags: ['logos','social proof','customers','trusted by','brands','landing'],
    box: {
      width: 460, height: 168, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='text-align:center;" + MONO + ";font-size:9.5px;letter-spacing:0.1em;text-transform:uppercase;" + MUTED + ";margin-bottom:14px'>Trusted by teams at</div>" +
          "<div style='display:grid;grid-template-columns:repeat(4,1fr);gap:8px'>" +
            "<div style='display:flex;align-items:center;gap:6px;justify-content:center;padding:10px 0;border:1px solid #33312c;border-radius:6px;" + HEAD + ";font-size:11.5px;font-weight:600;" + SOFT + "'>" +
              "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='#e8e6dc' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M2 17 8 7l4 6 4-6 6 10'/></svg>Northwind</div>" +
            "<div style='display:flex;align-items:center;gap:6px;justify-content:center;padding:10px 0;border:1px solid #33312c;border-radius:6px;" + HEAD + ";font-size:11.5px;font-weight:600;" + SOFT + "'>" +
              "<svg viewBox='0 0 24 24' width='14' height='14' fill='#e8e6dc'><path d='M12 2 3 20h6l3-6 3 6h6z' opacity='.55'/><path d='M12 2 8 20h8z'/></svg>Kestrel</div>" +
            "<div style='display:flex;align-items:center;gap:6px;justify-content:center;padding:10px 0;border:1px solid #33312c;border-radius:6px;" + HEAD + ";font-size:11.5px;font-weight:600;" + SOFT + "'>" +
              "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='#e8e6dc' stroke-width='2'><circle cx='12' cy='12' r='5'/><path d='M12 1v3M12 20v3M1 12h3M20 12h3'/></svg>Meridian</div>" +
            "<div style='display:flex;align-items:center;gap:6px;justify-content:center;padding:10px 0;border:1px solid #33312c;border-radius:6px;" + HEAD + ";font-size:11.5px;font-weight:600;" + SOFT + "'>" +
              "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='#e8e6dc' stroke-width='2' stroke-linecap='round'><path d='M4 4h16v16H4z'/><path d='M4 10h16M10 4v16'/></svg>Ledgerline</div>" +
            "<div style='display:flex;align-items:center;gap:6px;justify-content:center;padding:10px 0;border:1px solid #33312c;border-radius:6px;" + HEAD + ";font-size:11.5px;font-weight:600;" + SOFT + "'>" +
              "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='#e8e6dc' stroke-width='2' stroke-linecap='round'><path d='M12 3l9 18H3z'/></svg>Ironworks</div>" +
            "<div style='display:flex;align-items:center;gap:6px;justify-content:center;padding:10px 0;border:1px solid #33312c;border-radius:6px;" + HEAD + ";font-size:11.5px;font-weight:600;" + SOFT + "'>" +
              "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='#e8e6dc' stroke-width='2'><circle cx='8' cy='12' r='6'/><circle cx='16' cy='12' r='6'/></svg>Haven</div>" +
            "<div style='display:flex;align-items:center;gap:6px;justify-content:center;padding:10px 0;border:1px solid #33312c;border-radius:6px;" + HEAD + ";font-size:11.5px;font-weight:600;" + SOFT + "'>" +
              "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='#e8e6dc' stroke-width='2' stroke-linecap='round'><path d='M3 12h18M12 3v18'/></svg>Cartway</div>" +
            "<div style='display:flex;align-items:center;gap:6px;justify-content:center;padding:10px 0;border:1px dashed #33312c;border-radius:6px;" + HEAD + ";font-size:11.5px;" + MUTED + "'>+ 40 more</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Landing ---------------- */
  {
    name: "Process Stepper",
    style: "static",
    category: "Landing",
    motion: "static",
    note: "How the work runs, as five named steps with the first three already lit — and three columns of plain talk underneath instead of icons",
    tags: ['process','steps','how it works','landing','timeline','method'],
    box: {
      width: 460, height: 360, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='" + MONO + ";font-size:9.5px;letter-spacing:0.1em;text-transform:uppercase;" + MUTED + ";margin-bottom:10px'>How it runs</div>" +
          "<ol style='list-style:none;margin:0 0 14px;padding:0;display:flex;gap:4px'>" +
            ["Enquiry &amp; visit","Buildability review","Tender submitted","Mobilisation","Handover"].map(function(s,i){
              var on=i<3;
              return "<li style='flex:1;min-width:0'>" +
                "<div style='height:4px;border-radius:2px;background:"+(on?"#e8e6dc":"#2b2a26")+"'></div>" +
                "<div style='" + HEAD + ";font-size:10px;line-height:1.3;margin-top:6px;"+(on?"color:#faf9f5":"color:#6d6c6a")+"'>"+s+"</div></li>";
            }).join("") +
          "</ol>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px'>" +
            "<div><div style='" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + ";margin-bottom:4px'>Buildability comes before price</div>" +
            "<p style='margin:0;" + BODY + ";font-size:10.5px;line-height:1.5;" + QUIET + "'>We mark up the drawings and come back with what we would change. A third of our tenders include an alternative.</p></div>" +
            "<div><div style='" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + ";margin-bottom:4px'>One team, start to finish</div>" +
            "<p style='margin:0;" + BODY + ";font-size:10.5px;line-height:1.5;" + QUIET + "'>The estimator who priced it attends the pre-start. The agent who ran the groundworks signs off validation.</p></div>" +
            "<div><div style='" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + ";margin-bottom:4px'>No surprises on cost</div>" +
            "<p style='margin:0;" + BODY + ";font-size:10.5px;line-height:1.5;" + QUIET + "'>Variations are priced before they are agreed, and the running total is visible from week one.</p></div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Landing ---------------- */
  {
    name: "Company Stats",
    style: "static",
    category: "Landing",
    motion: "static",
    note: "The credibility band: four figures that only make sense together — years, turnover, people, and the one that earns trust, years on the same jobs",
    tags: ['stats','figures','company','about','credibility','band','landing'],
    box: {
      width: 460, height: 180, borderRadius: 8,
      html:
        "<div style='padding:20px 22px;display:grid;grid-template-columns:repeat(4,1fr);gap:0;height:100%;box-sizing:border-box;align-content:center'>" +
            "<div style='text-align:center'><div style='" + HEAD + ";font-size:24px;font-weight:600;" + INK + "'>38</div><div style='" + MONO + ";font-size:8.5px;letter-spacing:0.1em;text-transform:uppercase;" + MUTED + ";margin-top:3px'>Years trading</div></div>" +
            "<div style='text-align:center;border-left:1px solid #33312c;border-right:1px solid #33312c'><div style='" + HEAD + ";font-size:24px;font-weight:600;" + INK + "'>£42m</div><div style='" + MONO + ";font-size:8.5px;letter-spacing:0.1em;text-transform:uppercase;" + MUTED + ";margin-top:3px'>Turnover 2026</div></div>" +
            "<div style='text-align:center;border-right:1px solid #33312c'><div style='" + HEAD + ";font-size:24px;font-weight:600;" + INK + "'>210</div><div style='" + MONO + ";font-size:8.5px;letter-spacing:0.1em;text-transform:uppercase;" + MUTED + ";margin-top:3px'>People</div></div>" +
            "<div style='text-align:center'><div style='" + HEAD + ";font-size:24px;font-weight:600;" + INK + "'>92%</div><div style='" + MONO + ";font-size:8.5px;letter-spacing:0.1em;text-transform:uppercase;" + MUTED + ";margin-top:3px'>Repeat clients</div></div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Landing ---------------- */
  {
    name: "Split Hero",
    style: "static",
    category: "Landing",
    motion: "static",
    note: "A hero that leads with the reader's own to-do list, backs itself with trust pills, and asks for the postcode before the pitch",
    tags: ['hero','landing','headline','lede','trust','cta','local'],
    box: {
      width: 460, height: 264, borderRadius: 8,
      html:
        "<div style='padding:24px 22px'>" +
          "<h3 style='margin:0 0 8px;" + HEAD + ";font-size:21px;line-height:1.25;font-weight:600;letter-spacing:-0.01em;" + INK + "'>The odd jobs you've been putting off</h3>" +
          "<p style='margin:0 0 12px;" + BODY + ";font-size:12.5px;line-height:1.55;" + QUIET + "'>Plumbing, joinery, electrics and the shelf that has been leaning against the wall since March. Fixed-price quotes before we start, and we tidy up after ourselves.</p>" +
          "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px'>" +
            ["Fully insured","Fixed-price quotes","5-year guarantee"].map(function(t){
              return "<span style='display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:99px;background:#262420;border:1px solid #45423a;" + HEAD + ";font-size:10.5px;" + SOFT + "'>" + tick("#e8e6dc") + t + "</span>";
            }).join("") +
          "</div>" +
          "<div style='display:flex;gap:6px'>" +
            "<span style='flex:1;padding:9px 12px;border-radius:6px;background:#262420;border:1px solid #33312c;" + BODY + ";font-size:12px;color:#6d6c6a'>Your postcode…</span>" +
            "<button type='button' style='padding:9px 16px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:12px;font-weight:600;cursor:pointer'>Get a quote</button>" +
          "</div>" +
        "</div>"
    },
    parts: []
  }
  );
})(typeof window !== "undefined" ? window : this);
