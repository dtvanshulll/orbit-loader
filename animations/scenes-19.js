/*!
 * TraceLoop — SCENE CONFIGS, part nineteen: batch four of the harvest, second
 * half — property listing, job posting, tracklist release, restaurant menu and
 * a donation appeal.
 *
 * Compositions from the MIT sources in
 * docs/research/TEMPLATE_HARVEST_MASTER_TRACKER.md: havenhomes/property.html,
 * shortlist/job.html, soundstage/release.html, tavola/menu.html and
 * openhands/appeal.html (ColorlibHQ/bootstrap-templates). Markup is ours,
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

  list.push(

  /* ---------------- Listings ---------------- */
  {
    name: "Property Listing",
    style: "static",
    category: "Listings",
    motion: "static",
    note: "The estate-agent contract: photograph, the three specs everyone filters by, tenure and rating as chips, and the viewing rail that closes the deal",
    tags: ['property','real estate','listing','viewing','house','spec','sale'],
    box: {
      width: 460, height: 400, borderRadius: 8,
      html:
        "<div style='padding:20px 22px;display:grid;grid-template-columns:1.5fr 1fr;gap:16px'>" +
          "<div>" +
            "<div style='height:150px;border-radius:8px;background:#262420;border:1px solid #33312c;display:grid;place-items:center;" + HEAD + ";font-size:13px;" + QUIET + "'>Mill House</div>" +
            "<div style='" + HEAD + ";font-size:16px;font-weight:600;" + INK + ";margin:10px 0 2px'>Mill House</div>" +
            "<div style='" + BODY + ";font-size:11px;" + QUIET + ";margin-bottom:8px'>Mill Lane, Hebden Bridge</div>" +
            "<div style='display:flex;gap:10px;flex-wrap:wrap;" + BODY + ";font-size:11px;" + SOFT + "'>" +
              "<span>4 bedrooms</span><span>2 bathrooms</span><span>1,840 sq ft</span>" +
            "</div>" +
            "<div style='display:flex;gap:5px;flex-wrap:wrap;margin-top:8px'>" +
              "<span style='" + CHIP + "'>freehold</span>" +
              "<span style='" + CHIP + "'>epc c</span>" +
              "<span style='" + CHIP + "'>council tax e</span>" +
            "</div>" +
            "<p style='margin:10px 0 0;" + BODY + ";font-size:11.5px;line-height:1.55;" + QUIET + "'>A converted stone mill over three floors, with the original wheel housing kept as a study and the river at the bottom of the garden.</p>" +
          "</div>" +
          "<div style='padding:14px;" + CARD + ";display:flex;flex-direction:column'>" +
            "<div style='" + HEAD + ";font-size:19px;font-weight:600;" + INK + "'>£625,000</div>" +
            "<div style='" + MONO + ";font-size:9.5px;" + MUTED + ";margin-bottom:10px'>Guide price · offers invited</div>" +
            "<div style='display:grid;gap:6px;" + BODY + ";font-size:11px;" + SOFT + ";margin-bottom:12px'>" +
              "<div style='display:flex;justify-content:space-between'><span style='" + QUIET + ";white-space:nowrap'>Viewings</span><span>6 slots</span></div>" +
              "<div style='display:flex;justify-content:space-between'><span style='" + QUIET + "'>Listed</span><span>12 Oct</span></div>" +
              "<div style='display:flex;justify-content:space-between'><span style='" + QUIET + "'>Agent</span><span>Pennine &amp; Co</span></div>" +
            "</div>" +
            "<button type='button' style='margin-top:auto;padding:9px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:12px;font-weight:600;cursor:pointer'>Book a viewing</button>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Jobs ---------------- */
  {
    name: "Job Posting",
    style: "static",
    category: "Jobs",
    motion: "static",
    note: "A posting that respects the reader: the salary in the rail before the scroll, the work described as it actually is, and a process section so nobody wonders what happens after they apply",
    tags: ['job','career','hiring','salary','apply','recruitment','role'],
    box: {
      width: 460, height: 420, borderRadius: 8,
      html:
        "<div style='padding:20px 22px;display:grid;grid-template-columns:1.6fr 1fr;gap:16px'>" +
          "<div>" +
            "<h3 style='margin:0 0 8px;" + HEAD + ";font-size:18px;font-weight:600;" + INK + "'>Senior Frontend Engineer</h3>" +
            "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:4px'>The role</div>" +
            "<p style='margin:0 0 10px;" + BODY + ";font-size:11.5px;line-height:1.55;" + QUIET + "'>You would be the fourth engineer on a team that owns the customer-facing side of a logistics platform used by about 4,000 people a day.</p>" +
            "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:4px'>What you would actually do</div>" +
            "<ul style='margin:0 0 10px;padding-left:14px;" + BODY + ";font-size:11.5px;line-height:1.55;" + QUIET + "'>" +
              "<li style='margin-bottom:3px'>Own features end to end, from the design conversation to the release note.</li>" +
              "<li style='margin-bottom:3px'>Keep the design system honest when the product pulls at it.</li>" +
              "<li>Interview — hiring is half the job at this size.</li>" +
            "</ul>" +
            "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:4px'>Process</div>" +
            "<div style='" + BODY + ";font-size:11.5px;line-height:1.55;" + QUIET + "'>A short call, a paid half-day of real work, then an offer inside a week.</div>" +
          "</div>" +
          "<div>" +
            "<div style='padding:14px;" + CARD + ";margin-bottom:10px'>" +
              "<div style='" + HEAD + ";font-size:16px;font-weight:600;" + INK + "'>£78–96k</div>" +
              "<div style='" + MONO + ";font-size:9px;" + MUTED + ";margin:2px 0 8px;white-space:nowrap'>+ equity · London / remote</div>" +
              "<button type='button' style='width:100%;padding:9px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:12px;font-weight:600;cursor:pointer'>Apply</button>" +
            "</div>" +
            "<div style='display:grid;gap:6px;" + BODY + ";font-size:11px;" + SOFT + "'>" +
              "<div style='display:flex;justify-content:space-between'><span style='" + QUIET + "'>Team</span><span>4 engineers</span></div>" +
              "<div style='display:flex;justify-content:space-between'><span style='" + QUIET + "'>Posted</span><span>3 days ago</span></div>" +
              "<div style='display:flex;justify-content:space-between'><span style='" + QUIET + "'> Applicants</span><span>9 so far</span></div>" +
            "</div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Music ---------------- */
  {
    name: "Tracklist Release",
    style: "static",
    category: "Music",
    motion: "static",
    note: "A record page: sleeve, the story of where it was made, the tracklist with real durations, and the formats on the pre-order rail",
    tags: ['music','album','tracklist','release','vinyl','pre-order','record'],
    box: {
      width: 460, height: 420, borderRadius: 8,
      html:
        "<div style='padding:20px 22px;display:grid;grid-template-columns:150px 1fr;gap:16px'>" +
          "<div>" +
            "<div style='width:150px;height:150px;border-radius:8px;background:#262420;border:1px solid #33312c;display:grid;place-items:center;" + HEAD + ";font-size:11px;" + QUIET + ";text-align:center'>Low Pressure<br>System</div>" +
            "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-top:10px'>Low Pressure System</div>" +
            "<div style='" + BODY + ";font-size:10.5px;" + QUIET + "'>Chapel Recordings · 2026</div>" +
          "</div>" +
          "<div>" +
            "<p style='margin:0 0 10px;" + BODY + ";font-size:11.5px;line-height:1.55;" + QUIET + "'>The chapel had no heating and a slate floor, which is audible on about half the record and was left in deliberately.</p>" +
            "<div style='" + MONO + ";font-size:9px;letter-spacing:0.08em;text-transform:uppercase;" + MUTED + ";margin-bottom:6px'>Tracklist</div>" +
            "<div style='display:grid;gap:4px;" + BODY + ";font-size:11.5px;" + SOFT + "'>" +
              "<div style='display:flex;justify-content:space-between;" + LINE + ";padding-bottom:3px'><span>1 · Sluice</span><span style='" + MONO + ";font-size:9.5px;" + MUTED + "'>4:12</span></div>" +
              "<div style='display:flex;justify-content:space-between;" + LINE + ";padding-bottom:3px'><span>2 · Ferry, Last Light</span><span style='" + MONO + ";font-size:9.5px;" + MUTED + "'>5:38</span></div>" +
              "<div style='display:flex;justify-content:space-between;" + LINE + ";padding-bottom:3px'><span>3 · Standing Water</span><span style='" + MONO + ";font-size:9.5px;" + MUTED + "'>3:51</span></div>" +
              "<div style='display:flex;justify-content:space-between;" + LINE + ";padding-bottom:3px'><span>4 · The Long Field</span><span style='" + MONO + ";font-size:9.5px;" + MUTED + "'>6:04</span></div>" +
              "<div style='display:flex;justify-content:space-between;'><span>5 · Chapel Breathing</span><span style='" + MONO + ";font-size:9.5px;" + MUTED + "'>2:47</span></div>" +
            "</div>" +
            "<div style='display:flex;gap:5px;margin-top:10px'>" +
              "<span style='" + CHIP + "'>lp £24</span>" +
              "<span style='" + CHIP + "'>cd £11</span>" +
              "<span style='" + CHIP + "'>digital £8</span>" +
            "</div>" +
            "<button type='button' style='margin-top:10px;width:100%;padding:9px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:12px;font-weight:600;cursor:pointer'>Pre-order</button>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Menu ---------------- */
  {
    name: "Menu Page",
    style: "static",
    category: "Menu",
    motion: "static",
    note: "Leader dots between dish and price, dietary tags where they matter, and a note under each dish that says why it is on the menu",
    tags: ['menu','restaurant','food','dishes','wine','courses','prices'],
    box: {
      width: 440, height: 400, borderRadius: 8,
      html:
        "<div style='padding:20px 22px'>" +
          "<h3 style='margin:0 0 12px;" + HEAD + ";font-size:17px;font-weight:600;" + INK + "'>Menu &amp; wine list</h3>" +
          "<div style='" + MONO + ";font-size:9.5px;letter-spacing:0.1em;text-transform:uppercase;" + MUTED + ";margin-bottom:6px'>Snacks &amp; starters</div>" +
          "<div style='display:grid;gap:8px;margin-bottom:14px'>" +
            "<div><div style='display:flex;align-items:baseline;gap:6px'>" +
              "<span style='" + BODY + ";font-size:13px;" + INK + "'>Focaccia, new oil <span style='" + CHIP + ";font-size:8px;padding:1px 4px'>vg</span></span>" +
              "<span style='flex:1;border-bottom:1px dotted #45423a;transform:translateY(-3px)'></span>" +
              "<span style='" + MONO + ";font-size:12px;" + SOFT + "'>£5</span></div>" +
            "<div style='" + BODY + ";font-size:10.5px;font-style:italic;" + MUTED + "'>Rosemary, coarse salt. Baked at eleven and again at six.</div></div>" +
            "<div><div style='display:flex;align-items:baseline;gap:6px'>" +
              "<span style='" + BODY + ";font-size:13px;" + INK + "'>Castelvetrano olives <span style='" + CHIP + ";font-size:8px;padding:1px 4px'>vg</span> <span style='" + CHIP + ";font-size:8px;padding:1px 4px'>gf</span></span>" +
              "<span style='flex:1;border-bottom:1px dotted #45423a;transform:translateY(-3px)'></span>" +
              "<span style='" + MONO + ";font-size:12px;" + SOFT + "'>£4</span></div></div>" +
            "<div><div style='display:flex;align-items:baseline;gap:6px'>" +
              "<span style='" + BODY + ";font-size:13px;" + INK + "'>Anchovies on brown bread</span>" +
              "<span style='flex:1;border-bottom:1px dotted #45423a;transform:translateY(-3px)'></span>" +
              "<span style='" + MONO + ";font-size:12px;" + SOFT + "'>£6</span></div>" +
            "<div style='" + BODY + ";font-size:10.5px;font-style:italic;" + MUTED + "'>From Cornwall, buttered, on bread from the bakery two doors down.</div></div>" +
          "</div>" +
          "<div style='" + MONO + ";font-size:9.5px;letter-spacing:0.1em;text-transform:uppercase;" + MUTED + ";margin-bottom:6px'>Mains</div>" +
          "<div style='display:grid;gap:8px'>" +
            "<div><div style='display:flex;align-items:baseline;gap:6px'>" +
              "<span style='" + BODY + ";font-size:13px;" + INK + "'>Braised lamb shoulder</span>" +
              "<span style='flex:1;border-bottom:1px dotted #45423a;transform:translateY(-3px)'></span>" +
              "<span style='" + MONO + ";font-size:12px;" + SOFT + "'>£19</span></div>" +
            "<div style='" + BODY + ";font-size:10.5px;font-style:italic;" + MUTED + "'>Four hours with anchovy and rosemary. Comes off the bone at the table.</div></div>" +
            "<div><div style='display:flex;align-items:baseline;gap:6px'>" +
              "<span style='" + BODY + ";font-size:13px;" + INK + "'>Field mushrooms on toast <span style='" + CHIP + ";font-size:8px;padding:1px 4px'>vg</span></span>" +
              "<span style='flex:1;border-bottom:1px dotted #45423a;transform:translateY(-3px)'></span>" +
              "<span style='" + MONO + ";font-size:12px;" + SOFT + "'>£14</span></div></div>" +
          "</div>" +
        "</div>"
    },
    parts: []
  },

  /* ---------------- Fundraising ---------------- */
  {
    name: "Donation Appeal",
    style: "static",
    category: "Fundraising",
    motion: "static",
    note: "An appeal that leads with the work, shows the money as a progress bar with real numbers beside it, and prices the gift in beds not amounts",
    tags: ['donation','fundraising','charity','appeal','goal','progress','nonprofit'],
    box: {
      width: 460, height: 400, borderRadius: 8,
      html:
        "<div style='padding:20px 22px;display:grid;grid-template-columns:1.5fr 1fr;gap:16px'>" +
          "<div>" +
            "<div style='height:110px;border-radius:8px;background:#262420;border:1px solid #33312c;display:grid;place-items:center;" + HEAD + ";font-size:12px;" + QUIET + ";margin-bottom:10px'>Inside the night shelter</div>" +
            "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:4px'>Why this appeal</div>" +
            "<p style='margin:0 0 10px;" + BODY + ";font-size:11.5px;line-height:1.55;" + QUIET + "'>The shelter opened in 2019 as a six-week pilot with twelve camp beds. It now runs five months a year with eighteen proper beds and a caseworker attached.</p>" +
            "<div style='" + HEAD + ";font-size:13px;font-weight:600;" + INK + ";margin-bottom:4px'>What the money does</div>" +
            "<p style='margin:0;" + BODY + ";font-size:11.5px;line-height:1.55;" + QUIET + "'>£40 keeps one bed warm, staffed and supplied for one night. £280 is a week. Everything above the target rolls into next winter's opening fund.</p>" +
          "</div>" +
          "<div style='padding:14px;" + CARD + ";display:flex;flex-direction:column'>" +
            "<div style='" + HEAD + ";font-size:12px;font-weight:600;" + SOFT + ";margin-bottom:6px'>This winter's target</div>" +
            "<div style='height:6px;border-radius:3px;background:#33312c;margin-bottom:6px'>" +
              "<div style='width:68%;height:6px;border-radius:3px;background:#e8e6dc'></div></div>" +
            "<div style='" + MONO + ";font-size:10px;" + QUIET + ";margin-bottom:10px;line-height:1.5'>£13,600 of £20,000<br>214 gifts so far</div>" +
            "<div style='display:grid;gap:6px;margin-bottom:12px'>" +
              "<span style='padding:8px;border-radius:6px;border:1px solid #33312c;text-align:center;" + HEAD + ";font-size:11.5px;" + SOFT + "'>£40 · one night</span>" +
              "<span style='padding:8px;border-radius:6px;border:1px solid #faf9f5;background:#262420;text-align:center;" + HEAD + ";font-size:11.5px;font-weight:600;" + INK + "'>£280 · one week</span>" +
              "<span style='padding:8px;border-radius:6px;border:1px solid #33312c;text-align:center;" + HEAD + ";font-size:11.5px;" + SOFT + "'>Other amount</span>" +
            "</div>" +
            "<button type='button' style='margin-top:auto;padding:9px;border-radius:6px;border:0;background:#faf9f5;color:#141413;" + HEAD + ";font-size:12px;font-weight:600;cursor:pointer'>Give monthly</button>" +
          "</div>" +
        "</div>"
    },
    parts: []
  }
  );
})(typeof window !== "undefined" ? window : this);
