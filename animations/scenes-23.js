/*!
 * TraceLoop — SCENE CONFIGS, part twenty-three: batch six of the harvest,
 * second half — an FAQ section, a transparency split-bar breakdown and a
 * services band.
 *
 * Compositions from the MIT sources in
 * docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md: stonebridge/index.html
 * (faq + split bars) and keystone/index.html (services band)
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
  var CARD = "border-radius:8px;background:#1c1b19;border:1px solid #33312c";

  list.push(

  /* ---------------- Landing ---------------- */
  {
    name: "FAQ Section",
    style: "static",
    category: "Landing",
    motion: "static",
    note: "The landing FAQ: question on the left as the row, answer underneath, and answers written by someone who has actually answered the phone",
    tags: ['faq','questions','answers','landing','accordion','support'],
    box: {
      width: 460, height: 344, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='" + HEAD + ";font-size:16px;font-weight:600;" + INK + ";margin-bottom:10px'>Before you visit</div>" +
          "<div style='display:grid;gap:0'>" +
            "<div style='padding:10px 0;" + LINE + "'>" +
              "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:4px'>" +
                "<span style='" + HEAD + ";font-size:12.5px;font-weight:600;" + INK + "'>How early should I arrive?</span>" +
                "<span style='" + QUIET + ";font-size:12px'>−</span></div>" +
              "<p style='margin:0;" + BODY + ";font-size:11.5px;line-height:1.5;" + QUIET + "'>Five or ten minutes early is plenty. There is someone on the door from 10.15am who will find you a seat and answer anything.</p></div>" +
            "<div style='padding:10px 0;" + LINE + "'>" +
              "<div style='display:flex;justify-content:space-between;align-items:center;margin-bottom:4px'>" +
                "<span style='" + HEAD + ";font-size:12.5px;font-weight:600;" + INK + "'>What do people wear?</span>" +
                "<span style='" + QUIET + ";font-size:12px'>−</span></div>" +
              "<p style='margin:0;" + BODY + ";font-size:11.5px;line-height:1.5;" + QUIET + "'>Whatever you own. You will see suits, walking gear and pyjama bottoms on the same row, and nobody is counting.</p></div>" +
            "<div style='padding:10px 0;" + LINE + "'>" +
              "<div style='display:flex;justify-content:space-between;align-items:center'>" +
                "<span style='" + HEAD + ";font-size:12.5px;font-weight:600;" + INK + "'>Where do I park?</span>" +
                "<span style='" + QUIET + ";font-size:12px'>+</span></div></div>" +
            "<div style='padding:10px 0'>" +
              "<div style='display:flex;justify-content:space-between;align-items:center'>" +
                "<span style='" + HEAD + ";font-size:12.5px;font-weight:600;" + INK + "'>Can I bring the children?</span>" +
                "<span style='" + QUIET + ";font-size:12px'>+</span></div></div>" +
          "</div>" +
          "<div style='margin-top:12px;padding-top:10px;" + RULE + ";" + BODY + ";font-size:11px;" + MUTED + "'>Something else? The office answers the phone on weekday mornings.</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Landing ---------------- */
  {
    name: "Split Breakdown",
    style: "static",
    category: "Landing",
    motion: "static",
    note: "Where the money goes, as full-width bars that share one scale — the transparency section charities and agencies copy because it works",
    tags: ['breakdown','split','bars','transparency','budget','allocation','share'],
    box: {
      width: 440, height: 300, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<h3 style='margin:0 0 4px;" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Where every pound went last year</h3>" +
          "<p style='margin:0 0 14px;" + BODY + ";font-size:11.5px;" + QUIET + "'>Audited accounts, page 14. The bars share one scale.</p>" +
          "<div style='display:grid;gap:12px'>" +
            "<div><div style='display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px'>" +
              "<span style='" + HEAD + ";font-size:12px;" + SOFT + "'>Staff &amp; ministry</span>" +
              "<b style='" + MONO + ";font-size:11.5px;" + INK + "'>41%</b></div>" +
            "<div style='height:8px;border-radius:4px;background:#33312c'><div style='width:41%;height:8px;border-radius:4px;background:#e8e6dc'></div></div></div>" +
            "<div><div style='display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px'>" +
              "<span style='" + HEAD + ";font-size:12px;" + SOFT + "'>Pantry &amp; Wednesday Table</span>" +
              "<b style='" + MONO + ";font-size:11.5px;" + INK + "'>24%</b></div>" +
            "<div style='height:8px;border-radius:4px;background:#33312c'><div style='width:24%;height:8px;border-radius:4px;background:#b0aea5'></div></div></div>" +
            "<div><div style='display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px'>" +
              "<span style='" + HEAD + ";font-size:12px;" + SOFT + "'>Building &amp; heating</span>" +
              "<b style='" + MONO + ";font-size:11.5px;" + INK + "'>18%</b></div>" +
            "<div style='height:8px;border-radius:4px;background:#33312c'><div style='width:18%;height:8px;border-radius:4px;background:#8f8d84'></div></div></div>" +
            "<div><div style='display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px'>" +
              "<span style='" + HEAD + ";font-size:12px;" + SOFT + "'>Given away</span>" +
              "<b style='" + MONO + ";font-size:11.5px;" + INK + "'>12%</b></div>" +
            "<div style='height:8px;border-radius:4px;background:#33312c'><div style='width:12%;height:8px;border-radius:4px;background:#6d6c6a'></div></div></div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Services ---------------- */
  {
    name: "Services Band",
    style: "static",
    category: "Services",
    motion: "static",
    note: "Four disciplines with the honest length of each — the band head admits nobody needs all four at once, and every card leads with a duration",
    tags: ['services','consulting','offer','disciplines','engagement','capabilities'],
    box: {
      width: 460, height: 364, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='display:flex;justify-content:space-between;align-items:flex-end;gap:12px;margin-bottom:12px'>" +
            "<div><div style='" + MONO + ";font-size:9.5px;letter-spacing:0.1em;text-transform:uppercase;" + MUTED + ";margin-bottom:4px'>— Services</div>" +
            "<h3 style='margin:0;" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Four disciplines, and the honest length of each</h3></div>" +
          "</div>" +
          "<p style='margin:0 0 12px;" + BODY + ";font-size:11.5px;line-height:1.5;" + QUIET + "'>Most engagements draw on two of these. Nobody has ever needed all four at once, whatever the proposal said.</p>" +
          "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px'>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + ";margin-bottom:3px'>Strategy &amp; transformation</div>" +
              "<div style='" + MONO + ";font-size:9px;" + MUTED + ";margin-bottom:5px'>6–12 weeks</div>" +
              "<p style='margin:0;" + BODY + ";font-size:10.5px;line-height:1.45;" + QUIET + "'>We start by testing whether the thing you have decided to do is the right thing.</p></div>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + ";margin-bottom:3px'>Service design</div>" +
              "<div style='" + MONO + ";font-size:9px;" + MUTED + ";margin-bottom:5px'>8–16 weeks</div>" +
              "<p style='margin:0;" + BODY + ";font-size:10.5px;line-height:1.45;" + QUIET + "'>The service redrawn around the people who fail at it today, not the org chart.</p></div>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + ";margin-bottom:3px'>Delivery leadership</div>" +
              "<div style='" + MONO + ";font-size:9px;" + MUTED + ";margin-bottom:5px'>3–9 months</div>" +
              "<p style='margin:0;" + BODY + ";font-size:10.5px;line-height:1.45;" + QUIET + "'>We join the team, run the rhythm, and plan our own exit from month one.</p></div>" +
            "<div style='padding:12px;" + CARD + "'>" +
              "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + ";margin-bottom:3px'>Research</div>" +
              "<div style='" + MONO + ";font-size:9px;" + MUTED + ";margin-bottom:5px'>2–6 weeks</div>" +
              "<p style='margin:0;" + BODY + ";font-size:10.5px;line-height:1.45;" + QUIET + "'>Fieldwork that ends in a decision, not a deck nobody opens again.</p></div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  }
  );
})(typeof window !== "undefined" ? window : this);
