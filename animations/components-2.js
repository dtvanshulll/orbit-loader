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
    group: "data",
    motion: "state",
    note: "A console that runs your handler and prints the transcript",
    tags: ['terminal','console','cli','command','repl'],
    box: {
      width: 380, height: 212, borderRadius: 8, background: "#141413",
      styleCss: "padding:0;overflow:hidden;display:flex"
    },
    options: { prompt: "$", greeting: "TraceLoop console — type help" }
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
  }
  );
})(typeof window !== "undefined" ? window : this);
