/*!
 * TraceLoop — COMPONENT CONFIGS, part two: the ten BACKLOG styles from the
 * component-library study — floating panel, editable, knob, mention, split
 * button, pick list, cascade, lightbox, data scroller, terminal.
 *
 * Same contract as components.js; every style here is container-based.
 */
(function (global) {
  "use strict";
  var list = global.ORBIT_ANIMATIONS = global.ORBIT_ANIMATIONS || [];
  var DISPLAY = "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);";
  
  /* One masonry tile for the Masonry card: a titled block with a set height. */
  function masonryWall() {
    function mb(title, h, tint) {
      return "<div style='height:" + h + "px;background:#262420;border:1px solid #33312c;border-radius:6px;padding:8px 9px;box-sizing:border-box'>" +
        "<span style='font:500 10px/1.2 Poppins,Arial,sans-serif;letter-spacing:0.03em;color:" + tint + "'>" + title + "</span></div>";
    }
    return "<div class='tms-demo' style='width:196px;height:120px'>" +
      mb("Sprint 24 retro", 52, "#faf9f5") + mb("Design tokens", 34, "#b0aea5") +
      mb("Hiring", 44, "#b0aea5") + mb("Roadmap Q3", 30, "#8f8d84") + "</div>";
  }

  list.push(

  {
    name: "Floating Panel",
    style: "floatingpanel",
    group: "overlays",
    motion: "functional",
    note: "A panel that owns its position: drag the bar, arrow-key it, raise on press",
    tags: ['floating','panel','window','drag','palette','toolbar'],
    box: {
      width: 320, height: 240, borderRadius: 8, background: "#1c1b19",
      border: "1px solid #33312c", styleCss: "position:relative;overflow:hidden"
    },
    options: { title: "Notes", x: 28, y: 34, width: 240, html: "<p>Drag the title bar, or focus it and use the arrow keys. The panel stays inside its anchor.</p>" }
  },

  {
    name: "Editable Text",
    style: "editable",
    group: "forms",
    motion: "state",
    note: "Text at rest, a real field when active; Enter commits, Escape cancels",
    tags: ['editable','inplace','text','rename','inline'],
    box: {
      width: 320, height: 120, borderRadius: 8, background: "#1c1b19",
      border: "1px solid #33312c", styleCss: "padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:8px;justify-content:center"
    },
    options: { value: "Project Atlas", placeholder: "Click to edit" }
  },

  {
    name: "Knob",
    style: "knob",
    group: "controls",
    motion: "state",
    note: "A dial for values that read as amounts: drag vertically or arrow-key",
    tags: ['knob','dial','radial','slider','value','gain'],
    box: {
      width: 320, height: 152, borderRadius: 8, background: "#1c1b19",
      border: "1px solid #33312c", styleCss: "display:flex;align-items:center;justify-content:center;gap:20px"
    },
    options: { value: 62, size: 92, label: "Gain", step: 2 }
  },

  {
    name: "Mention Input",
    style: "mention",
    group: "forms",
    motion: "state",
    note: "Type the trigger and a suggestion card opens; arrows navigate, Enter inserts",
    tags: ['mention','autocomplete','combobox','people','trigger'],
    box: {
      width: 320, height: 172, borderRadius: 8, background: "#1c1b19",
      border: "1px solid #33312c", styleCss: "padding:14px;box-sizing:border-box"
    },
    options: { trigger: "@", placeholder: "Mention with @", people: [
      { name: "Priya", title: "Head of Ops" },
      { name: "Tomas", title: "Procurement" },
      { name: "Mira", title: "Studio Manager" },
      { name: "Jonas", title: "Founder" }
    ] }
  },

  {
    name: "Split Button",
    style: "splitbutton",
    group: "buttons",
    motion: "state",
    note: "The main action fires directly; the caret opens the related actions",
    tags: ['split button','menu','actions','export','dropdown'],
    box: {
      width: 320, height: 172, borderRadius: 8, background: "#1c1b19",
      border: "1px solid #33312c", styleCss: "padding:20px;box-sizing:border-box;display:flex;align-items:flex-start;justify-content:center"
    },
    options: { label: "Export", items: [
      { label: "Export as PDF", value: "pdf" },
      { label: "Export as CSV", value: "csv" },
      { label: "Copy link", value: "link" }
    ] }
  },

  {
    name: "Pick List",
    style: "picklist",
    group: "data",
    motion: "functional",
    note: "Two panels and a move-between; the connector draws once per transfer",
    tags: ['pick list','transfer','dual list','assign','move'],
    box: {
      width: 380, height: 212, borderRadius: 8, background: "#141413",
      styleCss: "position:relative;padding:6px;box-sizing:border-box"
    },
    options: {
      labels: ["Available", "Chosen"],
      source: ["Heatmaps", "Funnels", "Cohorts", "Streams"],
      target: ["Revenue"]
    }
  },

  {
    name: "Cascade Select",
    style: "cascade",
    group: "forms",
    motion: "state",
    note: "Each choice draws the next column; the path reads in the value line",
    tags: ['cascade','cascader','dependent','region','category'],
    box: {
      width: 400, height: 192, borderRadius: 8, background: "#141413",
      styleCss: "padding:12px;box-sizing:border-box"
    },
    options: { placeholder: "Choose a region…", tree: [
      { label: "North", children: [
        { label: "Leeds", children: [{ label: "Head office" }, { label: "Depot" }] },
        { label: "York", children: [{ label: "Studio" }] }
      ] },
      { label: "South", children: [
        { label: "Bristol", children: [{ label: "Depot" }, { label: "Lab" }] }
      ] }
    ] }
  },

  {
    name: "Lightbox",
    style: "lightbox",
    group: "media",
    motion: "functional",
    note: "The viewer opens from the thumbnail's rect and closes back into it",
    tags: ['lightbox','gallery','viewer','zoom','fullscreen'],
    box: {
      width: 320, height: 192, borderRadius: 8, background: "#1c1b19",
      border: "1px solid #33312c", styleCss: "padding:16px;box-sizing:border-box;display:flex;align-items:center;justify-content:center"
    },
    options: { items: [
      { src: "data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='120' height='90'><rect width='120' height='90' fill='%23262420'/><text x='60' y='50' text-anchor='middle' fill='%23b0aea5' font-family='monospace' font-size='10'>kettle</text></svg>"), alt: "Ridge copper kettle" },
      { src: "data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='120' height='90'><rect width='120' height='90' fill='%23262420'/><text x='60' y='50' text-anchor='middle' fill='%23b0aea5' font-family='monospace' font-size='10'>handle</text></svg>"), alt: "Handle detail" },
      { src: "data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='120' height='90'><rect width='120' height='90' fill='%23262420'/><text x='60' y='50' text-anchor='middle' fill='%23b0aea5' font-family='monospace' font-size='10'>in use</text></svg>"), alt: "On the hob" }
    ] }
  },

  {
    name: "Data Scroller",
    style: "datascroller",
    group: "data",
    motion: "functional",
    note: "The list grows as you approach the bottom; the tail is skeleton rows",
    tags: ['infinite','scroll','lazy','feed','pagination'],
    box: {
      width: 320, height: 232, borderRadius: 8, background: "#141413",
      styleCss: "padding:10px;box-sizing:border-box;overflow-y:auto"
    },
    options: {
      pageSize: 3,
      rows: [
        { label: "Night buses, counted properly", meta: "12 Nov" },
        { label: "The last ticket office", meta: "14 Oct" },
        { label: "Who pays for the park", meta: "02 Oct" }
      ],
      loadMore: function (done) {
        var pages = [
          [
            { label: "Lampposts of the round trip", meta: "28 Sep" },
            { label: "Ferry timetables, annotated", meta: "19 Sep" },
            { label: "A field guide to kerbs", meta: "04 Sep" }
          ],
          [
            { label: "Bridges, ranked by echo", meta: "21 Aug" },
            { label: "The underpass choir", meta: "09 Aug" },
            { label: "Pavement geology", meta: "30 Jul" }
          ]
        ];
        var page = pages.shift();
        setTimeout(function () { done(page || []); }, 420);
      }
    }
  },

  {
    name: "Terminal",
    style: "terminal",
    group: "overlays",
    motion: "state",
    note: "A console that runs your handler and prints the transcript",
    tags: ['terminal','console','cli','command','repl'],
    box: {
      width: 380, height: 212, borderRadius: 8, background: "#141413",
      styleCss: "padding:0;overflow:hidden;display:flex"
    },
    options: {
      prompt: "$", greeting: "TraceLoop console — type help",
      // The headline feature is "you own the handler" — without one the
      // card echoes commands and prints nothing, demoing nothing.
      onCommand: function (cmd, done) {
        var c = String(cmd || "").trim().toLowerCase();
        if (c === "help") done(["help — this list", "clear — wipe the transcript", "echo <text> — print it back"]);
        else if (c === "clear") { this.clear(); done(null); }
        else if (c.indexOf("echo ") === 0) done(cmd.slice(5));
        else if (c) done("command not found: " + cmd + " — try help");
        else done(null);
      }
    }
  },

  {
    name: "Date Picker",
    style: "datepicker",
    group: "forms",
    motion: "state",
    note: "A real ARIA calendar grid — arrows move focus, Enter selects, the month slides",
    tags: ['date','calendar','picker','form','month','booking'],
    box: {
      width: 320, height: 288, borderRadius: 8, background: "#1c1b19",
      border: "1px solid #33312c",
      styleCss: "padding:16px;box-sizing:border-box;display:flex;align-items:flex-start;justify-content:center"
    },
    options: { value: "2026-12-08", weekStartsOn: 1 }
  },

  {
    name: "Text Area",
    style: "textarea",
    group: "forms",
    motion: "state",
    note: "Grows with its content between a floor and ceiling; the counter is live",
    tags: ['textarea','input','form','autosize','message','feedback'],
    box: {
      width: 320, height: 172, borderRadius: 8, background: "#1c1b19",
      border: "1px solid #33312c",
      styleCss: "padding:16px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center"
    },
    options: {
      label: "Release notes",
      value: "Ships the shaded hero faces and the orbit split.\nFixes the split button's dead main action.",
      minRows: 2, maxRows: 5, maxLength: 160
    }
  },

  {
    name: "Data Table",
    style: "table",
    group: "data",
    motion: "state",
    note: "A real table: sortable headers carry aria-sort, rows FLIP to their new order",
    tags: ['table','grid','sort','data','columns','rows'],
    box: {
      width: 320, height: 248, borderRadius: 8, background: "#1c1b19",
      border: "1px solid #33312c",
      styleCss: "padding:14px;box-sizing:border-box;display:flex;align-items:flex-start;justify-content:center;overflow:hidden"
    },
    options: {
      caption: "Deploys this week",
      columns: [
        { key: "service", label: "Service" },
        { key: "env", label: "Env" },
        { key: "deploys", label: "Deploys", align: "right" }
      ],
      rows: [
        { service: "checkout", env: "prod", deploys: 14 },
        { service: "search", env: "prod", deploys: 9 },
        { service: "billing", env: "stage", deploys: 21 },
        { service: "auth", env: "prod", deploys: 6 },
        { service: "media", env: "stage", deploys: 17 }
      ]
    }
  },

  {
    name: "Time Picker",
    style: "timepicker",
    group: "forms",
    motion: "state",
    note: "Hour and minute steppers, real spinbuttons, minutes wrap in fives",
    tags: ['time','picker','stepper','hour','minute','schedule'],
    box: {
      width: 320, height: 148, borderRadius: 8, background: "#1c1b19",
      border: "1px solid #33312c",
      styleCss: "padding:16px;box-sizing:border-box;display:flex;align-items:center;justify-content:center"
    },
    options: { value: "09:45", minuteStep: 5, label: "Start time" }
  },

  {
    name: "Rich Text Editor",
    style: "richtext",
    group: "forms",
    motion: "state",
    note: "A contenteditable field with a real toolbar: bold, italic, underline, lists, link, clear — a live word count, and shortcuts that behave",
    tags: ['editor','richtext','wysiwyg','toolbar','contenteditable','writing'],
    box: {
      width: 380, height: 240, borderRadius: 8, background: "#1c1b19",
      border: "1px solid #33312c",
      styleCss: "padding:14px;box-sizing:border-box;display:flex;align-items:center;justify-content:center"
    },
    options: {
      label: "Brief", maxWords: 120, minRows: 4, maxRows: 8,
      html: "<p>Ship the <b>cache-key fix</b> first, then the <i>locale</i> work.</p><ul><li>Key by locale</li><li>Bust on deploy</li></ul>"
    }
  },

  {
    name: "Press",
    style: "press",
    group: "buttons",
    motion: "state",
    note: "The control dips to 0.96 under the pointer and settles back on the spring — a pressed control that does not answer the hand feels broken",
    tags: ['press','feedback','touch','button','scale','micro'],
    box: {
      width: 132, height: 72, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<button class='tpr-demo' style='font:600 13px/1 Poppins,Arial,sans-serif;letter-spacing:0.02em;color:#faf9f5;background:#33312c;border:1px solid #45423a;border-radius:6px;padding:10px 18px;cursor:pointer'>Save</button>"
    },
    options: { scale: 0.96, pressMs: 150, settleMs: 220, bind: true }
  },

  {
    name: "Icon Swap",
    style: "iconswap",
    group: "buttons",
    motion: "state",
    note: "One icon shrinks and blurs away while the next grows from the same small blur — the play/pause flip, copy/copied, the eye that opens and closes",
    tags: ['icon','swap','crossfade','toggle','play','pause','micro'],
    box: {
      width: 132, height: 72, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<button class='tis-demo' style='width:40px;height:40px;border-radius:99px;background:#33312c;border:1px solid #45423a;color:#faf9f5;cursor:pointer;display:flex;align-items:center;justify-content:center'><svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polygon points='6 3 20 12 6 21 6 3'/></svg></button>"
    },
    options: { durationMs: 300, blurPx: 4,
      alt: "<svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><line x1='7' y1='5' x2='7' y2='19'/><line x1='17' y1='5' x2='17' y2='19'/></svg>" }
  },

  {
    name: "Pop",
    style: "pop",
    group: "feedback",
    motion: "state",
    note: "The element surges past rest and settles with a single overshoot — the saved, added, sent moment, a nod in visual form",
    tags: ['pop','success','confirm','overshoot','spring','badge','micro'],
    box: {
      width: 132, height: 72, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='tpo-demo' style='font:600 12px/1 Poppins,Arial,sans-serif;letter-spacing:0.04em;color:#faf9f5;background:#33312c;border:1px solid #45423a;border-radius:99px;padding:8px 14px'>Saved</span>"
    },
    options: { scale: 1.12, durationMs: 450, restMs: 1400 }
  },

  {
    name: "Wiggle",
    style: "wiggle",
    group: "feedback",
    motion: "state",
    note: "The element rocks side to side on its base and settles, rotation only — where the shake says no, the wiggle says over here",
    tags: ['wiggle','wobble','attention','notification','rock','micro'],
    box: {
      width: 132, height: 72, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='twi-demo' style='display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:99px;background:#33312c;border:1px solid #45423a;color:#faf9f5'><svg width='17' height='17' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9'/><path d='M13.73 21a2 2 0 0 1-3.46 0'/></svg></span>"
    },
    options: { variant: "default", durationMs: 520, restMs: 1400 }
  },

  {
    name: "Flash",
    style: "flash",
    group: "feedback",
    motion: "state",
    note: "A single pulse of brightness across the element and gone — the just-saved, row-copied moment where a pop is too much and a fade too little",
    tags: ['flash','pulse','brightness','saved','confirmation','micro'],
    box: {
      width: 132, height: 72, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='tfl-demo' style='font:600 12px/1 Poppins,Arial,sans-serif;letter-spacing:0.04em;color:#faf9f5;background:#33312c;border:1px solid #45423a;border-radius:6px;padding:9px 14px'>Row copied</span>"
    },
    options: { intensity: 1.35, durationMs: 450, restMs: 1400 }
  },

  {
    name: "Shake",
    style: "shake",
    group: "feedback",
    motion: "state",
    note: "A damped horizontal judder that settles — the invalid field, the rejected card: the element physically resisting and giving up",
    tags: ['shake', 'error', 'invalid', 'attention', 'reject', 'no', 'micro'],
    box: {
      width: 200, height: 84, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<div class='tsh-demo' style='width:168px;padding:9px 12px;background:#262420;border:1px solid #45423a;border-radius:6px'>" +
        "<div style='font:500 10.5px/1 Poppins,Arial,sans-serif;letter-spacing:0.04em;color:#8f8d84;margin-bottom:6px'>WORKSPACE NAME</div>" +
        "<div style='font:400 12px/1 Lora,Georgia,serif;color:#faf9f5'>orbit-copy-2</div></div>"
    },
    options: { variant: "default", durationMs: 600, restMs: 1600 }
  },

  {
    name: "Count Up",
    style: "countup",
    group: "feedback",
    motion: "state",
    note: "A number that counts itself up to its value — the stat that reads as something that just happened instead of data that was always there",
    tags: ['countup', 'number', 'stat', 'dashboard', 'total', 'counter'],
    box: {
      width: 180, height: 84, borderRadius: 8,
      styleCss: "display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:0 16px",
      html: "<span style='font:500 10.5px/1 Poppins,Arial,sans-serif;letter-spacing:0.04em;color:#8f8d84'>DEPLOYS THIS WEEK</span>" +
        "<span class='tcu-demo' style='font:600 22px/1.2 Poppins,Arial,sans-serif;color:#faf9f5;font-variant-numeric:tabular-nums'>0</span>"
    },
    options: { value: 12847, durationMs: 2200, restMs: 2400 }
  },

  {
    name: "Success Check",
    style: "successcheck",
    group: "feedback",
    motion: "state",
    note: "The ring draws, the check lands inside it, the label fades in — the form is gone and something has to say it went well",
    tags: ['success', 'check', 'confirm', 'sent', 'saved', 'submit', 'done'],
    box: {
      width: 200, height: 84, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center"
    },
    options: { label: "Payment sent", size: 40, durationMs: 700, restMs: 1800 }
  },

  {
    name: "Confetti",
    style: "confetti",
    group: "feedback",
    motion: "state",
    note: "A fountain of pieces erupts from the centre, arcs under gravity and tumbles away — the milestone moment, festive within the paper palette",
    tags: ['confetti', 'celebrate', 'milestone', 'purchase', 'burst', 'party', 'success'],
    box: {
      width: 220, height: 108, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center;position:relative;overflow:visible",
      html: "<span style='font:600 12px/1 Poppins,Arial,sans-serif;letter-spacing:0.04em;color:#faf9f5;background:#33312c;border:1px solid #45423a;border-radius:99px;padding:9px 16px'>Goal reached</span>"
    },
    options: { pieces: 26, durationMs: 1500, restMs: 1800, autoStart: true }
  },

  {
    name: "Zoom",
    style: "zoom",
    group: "media",
    motion: "state",
    note: "The thumbnail flies up to a full-stage preview and settles back into place — inspect the detail without losing where you were",
    tags: ['zoom', 'preview', 'lightbox', 'image', 'expand', 'inspect'],
    box: {
      width: 160, height: 108, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<div class='tzm-demo' style='width:120px;height:76px;border-radius:6px;background:#1c1b19;border:1px solid #33312c;display:flex;align-items:center;justify-content:center;color:#8f8d84'>" +
        "<svg width='22' height='22' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='3' width='18' height='18' rx='2'/><circle cx='8.5' cy='8.5' r='1.5'/><path d='M21 15l-5-5L5 21'/></svg></div>"
    },
    options: { maxWidth: 0.85, maxHeight: 0.85, durationMs: 380, restMs: 1600 }
  },

  {
    name: "Waveform",
    style: "waveform",
    group: "media",
    motion: "functional",
    note: "Bars behind the playhead are lit, bars ahead are dim, and the shape breathes only while playing — it carries the audio's shape, not just a percentage",
    tags: ['waveform', 'audio', 'playback', 'player', 'podcast', 'progress'],
    box: {
      width: 240, height: 84, borderRadius: 8,
      styleCss: "display:flex;flex-direction:column;justify-content:center;gap:8px;padding:0 16px",
      html: "<div style='display:flex;align-items:center;gap:9px'>" +
        "<span style='display:inline-flex;width:28px;height:28px;align-items:center;justify-content:center;border-radius:50%;background:#788c5d;color:#0f0e0d'><svg width='11' height='11' viewBox='0 0 24 24' fill='currentColor'><path d='M8 5v14l11-7z'/></svg></span>" +
        "<div><div style='font:400 11.5px/1.3 Lora,Georgia,serif;color:#faf9f5'>Episode 12 — Shipping the gate</div>" +
        "<div style='font:400 10px/1.3 Lora,Georgia,serif;color:#8f8d84'>24:16 remaining</div></div></div>" +
        "<div class='twv-demo' style='height:30px'></div>"
    },
    mount: ".twv-demo",
    options: { bars: 44, sweepMs: 6000, restMs: 1200 }
  },

  {
    name: "Video Seek Bar",
    style: "videoscrubber",
    group: "media",
    motion: "functional",
    note: "Hovering raises a thumbnail bubble that slides along the track — you see the frame you are about to land on before you commit",
    tags: ['scrubber', 'seek', 'video', 'preview', 'thumbnail', 'player', 'timeline'],
    box: {
      width: 240, height: 84, borderRadius: 8,
      styleCss: "display:flex;flex-direction:column;justify-content:center;gap:9px;padding:0 16px",
      html: "<div style='display:flex;align-items:center;gap:9px'>" +
        "<span style='display:inline-flex;width:28px;height:28px;align-items:center;justify-content:center;border-radius:50%;background:#33312c;border:1px solid #45423a;color:#faf9f5'><svg width='11' height='11' viewBox='0 0 24 24' fill='currentColor'><path d='M8 5v14l11-7z'/></svg></span>" +
        "<div><div style='font:400 11.5px/1.3 Lora,Georgia,serif;color:#faf9f5'>Release review recording</div>" +
        "<div style='font:400 10px/1.3 Lora,Georgia,serif;color:#8f8d84'>1:36 total</div></div></div>" +
        "<div class='tvs-demo'></div>"
    },
    mount: ".tvs-demo",
    options: { total: 96, value: 0.35, bubbleMs: 140 }
  },

  {
    name: "Masonry",
    style: "masonry",
    group: "media",
    motion: "functional",
    note: "A wall packed shortest-column-first - add a card or resize and every item glides to its new place instead of the wall blinking into a new shape",
    tags: ['masonry', 'grid', 'layout', 'reflow', 'wall', 'gallery', 'columns'],
    box: {
      width: 240, height: 148, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center;overflow:hidden",
      html: masonryWall()
    },
    mount: ".tms-demo",
    options: { columnWidth: 92, gap: 6, durationMs: 420 }
  },

  {
    name: "Strength Meter",
    style: "passwordstrength",
    group: "forms",
    motion: "state",
    note: "Segments fill as the password earns them and a phrase says what the color alone would leave unsaid - discrete zones, because you cannot be 63 percent strong",
    tags: ['password', 'strength', 'segments', 'sign up', 'security', 'meter'],
    box: {
      width: 220, height: 96, borderRadius: 8,
      styleCss: "display:flex;flex-direction:column;justify-content:center;gap:9px;padding:0 16px",
      html: "<div style='padding:8px 11px;background:#1c1b19;border:1px solid #33312c;border-radius:6px'>" +
        "<span style='font:400 11.5px/1 Lora,Georgia,serif;color:#8f8d84'>••••••••••</span></div>" +
        "<div class='tps-demo'></div>"
    },
    mount: ".tps-demo",
    options: { segments: 5, durationMs: 360, restMs: 2200 }
  },

  {
    name: "Range Slider",
    style: "rangeslider",
    group: "controls",
    motion: "functional",
    note: "Two thumbs and the band between them — the thumbs push against each other, the band is the selection; a price bracket, not a value pick",
    tags: ['range', 'slider', 'dual', 'thumbs', 'bracket', 'price', 'filter'],
    box: {
      width: 220, height: 84, borderRadius: 8,
      styleCss: "display:flex;flex-direction:column;justify-content:center;gap:10px;padding:0 16px",
      html: "<div style='display:flex;justify-content:space-between'>" +
        "<span style='font:500 11px/1 Poppins,Arial,sans-serif;color:#faf9f5'>$12</span>" +
        "<span style='font:400 10px/1 Lora,Georgia,serif;color:#8f8d84'>price per seat</span>" +
        "<span style='font:500 11px/1 Poppins,Arial,sans-serif;color:#faf9f5'>$48</span></div>" +
        "<div class='trs-demo'></div>"
    },
    mount: ".trs-demo",
    options: { min: 0, max: 100, start: [12, 48], sweepMs: 5200, restMs: 1000 }
  },

  {
    name: "Color Picker",
    style: "colorpicker",
    group: "forms",
    motion: "state",
    note: "A trigger swatch opens a panel with a saturation-value pad, a hue strip and a live hex readout - choosing from a space, not from a menu",
    tags: ['color', 'picker', 'hex', 'hue', 'swatch', 'design', 'theme'],
    box: {
      width: 200, height: 84, borderRadius: 8,
      styleCss: "display:flex;align-items:flex-start;justify-content:flex-start;padding:12px 14px;position:relative;overflow:visible",
      html: "<div style='font:400 10.5px/1.4 Lora,Georgia,serif;color:#8f8d84'>Accent color<br><span style='font:500 11.5px/1.6 Poppins,Arial,sans-serif;color:#faf9f5' id='tcp-readout'>#788C5D</span></div>"
    },
    options: { value: "#788c5d", swatches: ["#faf9f5", "#e8e6dc", "#788c5d", "#d97757", "#6a9bcc"], autoStart: true }
  },

  {
    name: "Signature Pad",
    style: "signaturepad",
    group: "forms",
    motion: "functional",
    note: "Draw to sign — strokes smooth through quadratic midpoints, coalesced pointer events keep fast tails, Clear is one press away",
    tags: ['signature', 'sign', 'draw', 'canvas', 'ink', 'consent', 'agreement'],
    box: {
      width: 240, height: 116, borderRadius: 8,
      styleCss: "display:flex;flex-direction:column;justify-content:center;padding:0 16px",
      html: "<div style='font:400 10.5px/1.3 Lora,Georgia,serif;color:#8f8d84;margin-bottom:7px'>Signed by</div>" +
        "<div class='tsp-demo'></div>"
    },
    mount: ".tsp-demo",
    options: { height: 64, lineWidth: 2 }
  }
  );
})(typeof window !== "undefined" ? window : this);
