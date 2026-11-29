/*!
 * TraceLoop — SCENE CONFIGS, part twenty-four: batch seven of the harvest —
 * a delivery-choice step and a privacy data-export request.
 *
 * Compositions from the MIT sources in
 * docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md:
 * delivery-method.component.html and data-export.component.html
 * (juice-shop/juice-shop). Markup is ours, inline styled, on the palette and
 * the 4px grid. All static.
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
  var RADIO_ON = "width:14px;height:14px;border-radius:50%;background:#faf9f5;border:4px solid #faf9f5;box-sizing:border-box;box-shadow:0 0 0 1px #45423a";
  var RADIO_OFF = "width:14px;height:14px;border-radius:50%;border:1px solid #45423a;box-sizing:border-box";

  list.push(

  /* ---------------- Checkout ---------------- */
  {
    name: "Delivery Choice",
    style: "static",
    category: "Checkout",
    motion: "static",
    note: "The step between address and payment: where it goes, restated in full, then the speeds as priced radio rows — the chosen one reads as chosen without colour",
    tags: ['checkout','delivery','shipping','speed','radio','address','ecommerce'],
    box: {
      width: 440, height: 360, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<div style='" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + ";margin-bottom:4px'>Delivery address</div>" +
          "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:1px'>Priya Raman</div>" +
          "<div style='" + BODY + ";font-size:11.5px;" + QUIET + "'>14 Mill Lane, Hebden Bridge, HX7 6EZ · 07700 900118</div>" +
          "<div style='margin:12px 0;" + RULE + "'></div>" +
          "<div style='" + MONO + ";font-size:9.5px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + ";margin-bottom:8px'>Choose a delivery speed</div>" +
          "<div style='display:grid;gap:6px'>" +
            "<div style='display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;background:#262420;border:1px solid #faf9f5'>" +
              "<span style='" + RADIO_ON + "'></span>" +
              "<div style='flex:1'><div style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>Standard</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + QUIET + "'>3–5 working days</div></div>" +
              "<span style='" + MONO + ";font-size:11.5px;" + INK + "'>£3.90</span></div>" +
            "<div style='display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;background:#1c1b19;border:1px solid #33312c'>" +
              "<span style='" + RADIO_OFF + "'></span>" +
              "<div style='flex:1'><div style='" + HEAD + ";font-size:12px;" + SOFT + "'>Express</div>" +
              "<div style='" + BODY + ";font-size:10.5px;" + QUIET + "'>Next working day, ordered before 3pm</div></div>" +
              "<span style='" + MONO + ";font-size:11.5px;" + SOFT + "'>£8.50</span></div>" +
            "<div style='display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;background:#1c1b19;border:1px dashed #33312c'>" +
              "<span style='" + RADIO_OFF + ";opacity:0.4'></span>" +
              "<div style='flex:1'><div style='" + HEAD + ";font-size:12px;" + MUTED + "'>Collection</div>" +
              "<div style='" + BODY + ";font-size:10.5px;color:#45423a'>Not available for this postcode</div></div>" +
              "<span style='" + MONO + ";font-size:11.5px;" + MUTED + "'>—</span></div>" +
          "</div>" +
          "<div style='display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;" + RULE + "'>" +
            "<span style='" + BODY + ";font-size:11.5px;" + QUIET + "'>Subtotal £46.00 · delivery £3.90</span>" +
            "<button type='button' style='padding:8px 14px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:11.5px;font-weight:600;cursor:pointer'>Continue</button>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Privacy ---------------- */
  {
    name: "Data Export Request",
    style: "static",
    category: "Privacy",
    motion: "static",
    note: "The GDPR page done honestly: the formats that really exist, the ones still disabled shown as disabled, and thecaptcha where the law requires it",
    tags: ['privacy','gdpr','data export','download','account','request','compliance'],
    box: {
      width: 440, height: 356, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<h3 style='margin:0 0 4px;" + HEAD + ";font-size:15px;font-weight:600;" + INK + "'>Request your data</h3>" +
          "<p style='margin:0 0 12px;" + BODY + ";font-size:11.5px;line-height:1.5;" + QUIET + "'>We will send everything we hold about your account to your verified email. Requests are processed within 30 days, usually much sooner.</p>" +
          "<div style='padding:14px;" + CARD + "'>" +
            "<div style='" + MONO + ";font-size:9.5px;letter-spacing:0.06em;text-transform:uppercase;" + MUTED + ";margin-bottom:8px'>Format</div>" +
            "<div style='display:grid;gap:8px'>" +
              "<div style='display:flex;align-items:center;gap:9px'>" +
                "<span style='" + RADIO_ON + "'></span>" +
                "<span style='" + HEAD + ";font-size:12px;font-weight:600;" + INK + "'>JSON</span>" +
                "<span style='" + CHIP + "'>machine-readable</span></div>" +
              "<div style='display:flex;align-items:center;gap:9px'>" +
                "<span style='" + RADIO_OFF + ";opacity:0.4'></span>" +
                "<span style='" + HEAD + ";font-size:12px;" + MUTED + "'>PDF</span>" +
                "<span style='" + MONO + ";font-size:9.5px;color:#45423a'>coming soon</span></div>" +
              "<div style='display:flex;align-items:center;gap:9px'>" +
                "<span style='" + RADIO_OFF + ";opacity:0.4'></span>" +
                "<span style='" + HEAD + ";font-size:12px;" + MUTED + "'>Excel</span>" +
                "<span style='" + MONO + ";font-size:9.5px;color:#45423a'>coming soon</span></div>" +
            "</div>" +
            "<div style='margin:12px 0 10px;" + RULE + "'></div>" +
            "<div style='" + BODY + ";font-size:11px;line-height:1.5;" + QUIET + "'>For your protection we verify the request with a short challenge before sending anything.</div>" +
            "<div style='display:flex;align-items:center;gap:8px;margin-top:8px'>" +
              "<span style='padding:6px 10px;border-radius:6px;background:#262420;border:1px solid #45423a;" + MONO + ";font-size:12px;letter-spacing:0.2em;color:#faf9f5;text-decoration:line-through'>7H4K9</span>" +
              "<span style='flex:1;padding:8px 10px;border-radius:6px;background:#262420;border:1px solid #33312c;" + BODY + ";font-size:11px;color:#6d6c6a'>Type the code above</span>" +
            "</div>" +
          "</div>" +
          "<button type='button' style='margin-top:12px;width:100%;padding:9px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:12px;font-weight:600;cursor:pointer'>Request export</button>" +
        "</div>"
    },
    parts: []
  }
  );
})(typeof window !== "undefined" ? window : this);
