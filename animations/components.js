/*!
 * TraceLoop — COMPONENTS ANIMATION CONFIGS (playground data).
 *
 * Whole-component animations: search, modal, accordion, drawer, dropdown, input.
 *
 * Part of the old animations.js, split one playground section per file:
 * add an animation by adding a block to the matching file. Each file
 * pushes onto the shared window.ORBIT_ANIMATIONS list in load order.
 */
(function (global) {
  "use strict";
  var list = global.ORBIT_ANIMATIONS = global.ORBIT_ANIMATIONS || [];
  var DISPLAY = "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);";
  /* One file row for the Hover Actions card: name, size, plain surface. */
  function filerow(name, size) {
    return "<div style='display:flex;align-items:center;gap:9px;background:#262420;border:1px solid #33312c;border-radius:6px;padding:8px 10px'>" +
      "<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#8f8d84' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z'/><polyline points='14 2 14 8 20 8'/></svg>" +
      "<span style='font:400 11.5px/1 Lora,Georgia,serif;color:#b0aea5'>" + name + "</span>" +
      "<span style='margin-left:auto;font:400 10px/1 Lora,Georgia,serif;color:#8f8d84'>" + size + "</span></div>";
  }
  /* One dock tile: a Lucide stroke glyph on a rounded plate. Stroke geometry,
     never an emoji or a CSS-drawn shape. */
  function dockTile(d, color) {
    return "<span style='width:40px;height:40px;border-radius:8px;background:#1c1b19;border:1px solid #33312c;" +
      "display:flex;align-items:center;justify-content:center;color:" + color + "'>" +
      "<svg viewBox='0 0 24 24' width='19' height='19' aria-hidden='true' fill='none' stroke='" + color +
      "' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='" + d + "'/></svg></span>";
  }
  var BODY = "font-family:var(--pg-font-body,Lora,Georgia,serif);";
  var CARD = "background:#1c1b19;border:1px solid #33312c;border-radius:8px;";
  list.push(
  {
    name: "Search Bar",
    style: "search",
    group: "forms",
    motion: "micro",
    note: "The field widens while its underline draws out from the left: open and close in one motion",
    tags: ['search','find','query','expand','magnifier','field'],
    box: { width: 260, height: 56, background: "#262420", borderRadius: 8, color: "#faf9f5" },
    options: {
      collapsedWidth: 44,
      expandedWidth: 260,
      durationMs: 450,
      restMs: 1400,
      color: "#989795"
    }
  },

  {
    name: "Modal Arrival",
    style: "modal",
    group: "overlays",
    motion: "state",
    note: "The backdrop fades, the panel rises, and its border draws itself on arrival",
    tags: ['modal','dialog','popup','overlay','backdrop'],
    // The card shows a real dialog in its resting state: a titled panel
    // with body copy and its two actions. A modal preview with nothing
    // in it reads as broken until you press the strip button.
    box: {
      width: 260, height: 168, background: "#262420", borderRadius: 8, padding: "18px 16px",
      color: "#faf9f5",
      html: "<div style='font:600 13px/1.3 Poppins,Arial,sans-serif;color:#faf9f5'>Delete this workspace?</div>" +
        "<div style='margin-top:6px;font:400 12px/1.55 Lora,Georgia,serif;color:#b0aea5'>Every board and file inside it goes too. This cannot be undone.</div>" +
        "<div style='display:flex;gap:8px;margin-top:14px'>" +
        "<span class='tl-modal-cancel' style='padding:6px 12px;border:1px solid #45423a;border-radius:6px;font:500 11.5px/1 Poppins,Arial,sans-serif;color:#b0aea5'>Cancel</span>" +
        "<span class='tl-modal-confirm' style='padding:6px 12px;border-radius:6px;background:#faf9f5;font:500 11.5px/1 Poppins,Arial,sans-serif;color:#0f0e0d'>Delete</span>" +
        "</div>"
    },
    options: {
      radius: 12,
      durationMs: 480,
      restMs: 1600,
      color: "#faf9f5",
      backdropPosition: "absolute"
    }
  },

  {
    name: "Accordion Reveal",
    style: "accordion",
    group: "cards",
    motion: "state",
    note: "The header stays put while the body grows and the left edge draws downward, so the eye follows the reveal",
    tags: ['accordion','expand','collapse','faq','section'],
    box: {
      width: 240, borderRadius: 8,
      color: "#868583",
      html: "<div style=\"height:48px;display:flex;align-items:center;justify-content:space-between;padding:0 14px\"><span style=\"font-size:13px;font-weight:500;color:#faf9f5\">Session details</span></div>" +
            "<div style=\"padding:2px 14px 14px;font-size:12px;line-height:1.55;color:#b0aea5\">Started 2:14 pm \u00b7 3 edits<br>Autosaved just now</div>"
    },
    options: { durationMs: 420, restMs: 1500, closedHeight: 48, color: "#868583" }
  },

  {
    name: "Checkout Steps",
    style: "stepper",
    group: "controls",
    motion: "functional",
    note: "The connector crawls from the step you left to the step you reach; each completed step fills and its check draws itself. Moving backward retracts the connectors — the flow visibly unwinds instead of snapping",
    tags: ['stepper','steps','checkout','progress','wizard'],
    box: { width: 280, height: 80, borderRadius: 8, color: "#989795", padding: "12px 10px 6px" },
    options: {
      items: ["Account", "Profile", "Team", "Done"],
      durationMs: 480,
      restMs: 1600,
      strokeWidth: 2,
      color: "#989795"
    }
  },

  {
    name: "Save Hint",
    style: "tooltip",
    group: "overlays",
    motion: "state",
    note: "Hover or focus the field's anchor and the bubble scales out of the anchor's edge, its caret popping a beat later; it retracts faster than it appeared. Tune the side to move it around the anchor",
    tags: ['tooltip','hint','hover','popover','anchor'],
    box: { width: 168, height: 44, background: "#262420", borderRadius: 8, color: "#989795", html: "<div style=\"height:100%;display:flex;align-items:center;justify-content:center;font-size:13px;color:#faf9f5\">Save changes</div>" },
    options: {
      label: "Saved to your drafts",
      side: "top",
      durationMs: 200,
      restMs: 1500,
      color: "#989795"
    }
  },

  {
    name: "Order Tracker",
    style: "timeline",
    group: "data",
    motion: "functional",
    note: "The spine draws down from node to node; each dot pops as the line reaches it and its entry settles in behind. Reset retracts the spine back up the list — the feed visibly unwinds instead of snapping empty",
    tags: ['timeline','tracker','status','shipping','feed'],
    box: { width: 220, height: 192, borderRadius: 8, color: "#868583", padding: "18px 16px" },
    options: {
      items: ["Order placed", "Shipped", "Out for delivery", "Delivered"],
      revealed: 2,
      durationMs: 420,
      restMs: 1400,
      color: "#868583"
    }
  },

  {
    name: "Command Palette",
    style: "command",
    group: "overlays",
    motion: "state",
    note: "Click the trigger and the panel rises while its border traces, rows stagger in, and the highlight's accent bar snaps down the list as the arrows walk it — type to filter the rows live",
    tags: ['command','palette','shortcuts','actions','cmd'],
    box: { width: 300, height: 300, borderRadius: 8, color: "#faf9f5", position: "relative" },
    options: {
      items: [
        { label: "Add file", hint: "⌘N" },
        { label: "New note", hint: "⌘J" },
        { label: "Search docs", hint: "⌘F" },
        { label: "Toggle theme", hint: "⌘T" }
      ],
      durationMs: 360,
      restMs: 1400,
      color: "#faf9f5",
      backdropPosition: "absolute"
    }
  },

  {
    name: "Settings Toggle",
    style: "switch",
    group: "controls",
    motion: "micro",
    note: "The thumb slides the track while it shifts to the accent and a check draws inside the thumb; turning off fades the check instead of un-drawing it. Turn the check off for dense settings rows",
    tags: ['switch','toggle','on off','settings','preference'],
    box: { width: 120, height: 56, borderRadius: 8, color: "#868583", display: "flex", alignItems: "center", justifyContent: "center" },
    options: {
      check: true,
      durationMs: 240,
      restMs: 1500,
      color: "#868583"
    }
  },

  {
    name: "Task Checkbox",
    style: "checkbox",
    group: "controls",
    motion: "micro",
    note: "The check draws itself inside the box while the border shifts to the accent; unticking fades the check instead of un-drawing it. Pair it with the switch on settings pages — same check stroke, same accent",
    tags: ['checkbox','check','tick','task','todo','form','agree'],
    box: { width: 120, height: 56, borderRadius: 8, color: "#868583", display: "flex", alignItems: "center", justifyContent: "center" },
    options: {
      check: true,
      durationMs: 260,
      restMs: 1500,
      color: "#868583"
    }
  },

  {
    name: "Plan Radio",
    style: "radio",
    group: "controls",
    motion: "micro",
    note: "Choosing an option draws that radio's ring the first time and scales its dot in with a slight overshoot; the previous dot fades. Arrows walk the group — real radio semantics, not just looks",
    tags: ['radio','choice','option','plan','pricing','form','select one'],
    box: { width: 200, height: 152, borderRadius: 8, color: "#868583", display: "flex", alignItems: "center", justifyContent: "center" },
    options: {
      items: ["Basic", "Pro", "Team"],
      value: 0,
      durationMs: 240,
      restMs: 1500,
      color: "#868583"
    }
  },

  {
    name: "Volume Slider",
    style: "slider",
    group: "controls",
    motion: "functional",
    note: "The filled track crawls to the thumb's new position on every change while the thumb glides beside it. Click, drag or use the arrow keys — a real slider, not a decoration",
    tags: ['slider','range','volume','price','form','input','drag'],
    box: { width: 220, height: 64, borderRadius: 8, color: "#868583", display: "flex", alignItems: "center", justifyContent: "center" },
    options: {
      value: 40,
      min: 0,
      max: 100,
      step: 1,
      durationMs: 280,
      restMs: 1500,
      color: "#868583"
    }
  },

  {
    name: "Marker Sweep",
    style: "highlight",
    group: "text",
    motion: "showcase",
    note: "A translucent band draws across the text like a highlighter pen, then retracts the way it came — tune the color to the cooler tint search matches use",
    tags: ['highlight','marker','selection','text','sweep'],
    box: { width: 208, height: 52, borderRadius: 8, color: "#faf9f5", display: "flex", alignItems: "center", justifyContent: "center", html: "<span style=\"font-size:14px;color:#faf9f5\">the quick brown fox</span>" },
    options: {
      color: "rgba(250, 249, 245, 0.28)",
      durationMs: 500,
      restMs: 1500
    }
  },

  {
    name: "Photo Compare",
    style: "compare",
    group: "media",
    motion: "static",
    note: "Two layers share one frame and the divider decides how much of each you see — it draws itself in and sweeps to its start, then you drag it or use the arrow keys",
    tags: ['compare','before after','slider','divider','image','drag','diff'],
    box: {
      width: 300, height: 168, borderRadius: 8, color: '#faf9f5', overflow: 'hidden', position: 'relative',
      html:
        "<div style='background:#1c1b19;display:flex;align-items:center;justify-content:center'>" +
        "<span style='font:600 13px/1 Poppins,Arial,sans-serif;color:#8f8d84'>Original</span></div>" +
        "<div style='background:#868583;display:flex;align-items:center;justify-content:center'>" +
        "<span style='font:600 13px/1 Poppins,Arial,sans-serif;color:#0f0e0d'>Duotone</span></div>",
      styleCss: "position:relative"
    },
    options: {
      start: 52,
      label: 'Compare the original with the duotone treatment',
      durationMs: 520,
      color: '#faf9f5'
    }
  },

  {
    name: "Update Banner",
    style: "banner",
    group: "feedback",
    motion: "state",
    note: "The banner slides in from its edge while the accent edge draws down and the dismiss X draws itself — tune the tone for info, success, warning or error",
    tags: ['banner','notification','update','alert','dismissible'],
    box: { width: 280, height: 120, position: "relative", color: "#989795", overflow: "hidden" },
    options: {
      title: "New version available",
      message: "Reload to pick up the update.",
      tone: "info",
      side: "top",
      durationMs: 420,
      restMs: 1500
    }
  },

  {
    name: "Drawer Panel",
    style: "drawer",
    group: "overlays",
    motion: "state",
    note: "The panel slides over the page while its leading edge draws and the backdrop dims the content — tune the side for the mirrored reveal or the bottom sheet with its grab handle",
    tags: ['drawer','sidebar','panel','slide','menu','left','right','bottom'],
    box: {
      width: 320, height: 208, position: "relative",
      html: "<div class='tl-drawer-page' style='position:absolute;inset:0;background:#1c1b19;border-radius:8px;overflow:hidden'>" +
            "<div style='padding:14px 16px;display:flex;flex-direction:column;gap:9px'>" +
            "<span style='" + DISPLAY + "font-size:12px;font-weight:600;color:#faf9f5'>Invoice #2041</span>" +
            "<div style='display:flex;flex-direction:column;gap:7px;margin-top:2px'>" +
            "<div style='height:7px;width: 80%;border-radius:4px;background:#262420'></div>" +
            "<div style='height:7px;width:64%;border-radius:4px;background:#262420'></div>" +
            "<div style='height:7px;width: 72%;border-radius:4px;background:#262420'></div>" +
            "<div style='height:7px;width:52%;border-radius:4px;background:#262420'></div></div>" +
            "<span style='" + DISPLAY + "margin-top:8px;font-size:10px;color:#8f8d84'>Draft saved \u00b7 just now</span></div>" +
            "<div class='tl-drawer-panel' style='position:absolute;top:0;bottom:0;left:0;width:110px;background:#262420;border-radius:0 8px 8px 0'></div></div>",
      styleCss: CARD
    },
    parts: [
      { style: "drawer", el: ".tl-drawer-panel",
        options: {
          side: "left",
          durationMs: 420,
          restMs: 1600,
          color: "#989795",
          backdropPosition: "absolute"
        } }
    ]
  },

  {
    name: "Dropdown Menu",
    style: "dropdown",
    group: "overlays",
    motion: "state",
    note: "The menu drops while its border draws, items stagger in, and a check draws on the chosen row",
    tags: ['dropdown','menu','select','options','picker'],
    box: { width: 208, height: 208, padding: "16px", color: "#989795" },
    options: {
      items: ["1080p \u00b7 Full HD", "720p \u00b7 HD", "480p \u00b7 SD", "Auto"],
      trigger: "Quality",
      durationMs: 250, restMs: 1400, color: "#989795", placement: "bottom"
    }
  },

  {
    name: "Input Focus",
    style: "input",
    group: "forms",
    motion: "micro",
    note: "The underline draws as the label floats up, the value types itself in, then success hands the line to mint and draws a check",
    tags: ['input','field','form','text','email','validation'],
    // The border and background are functional here, not decoration:
    // the border is the field outline the underline draws over, and the
    // floated label's notch must match the field's background.
    box: { width: 240, height: 56, background: "#262420", border: "1px solid #33312c", borderRadius: 8, padding: "14px 12px 12px", color: "#989795" },
    options: { label: "Email", value: "hi@traceloop.dev", durationMs: 360, restMs: 1500, color: "#989795" }
  },

  {
    name: "Flip Card",
    style: "flip",
    group: "cards",
    motion: "state",
    note: "The card arrives edge-on and swings to face you around its own vertical axis — real 3D depth, with a small overshoot so it lands instead of stopping dead",
    tags: ['flip','3d','entrance','card','reveal','rotate','stat'],
    box: {
      width: 200, height: 120, borderRadius: 8, color: '#faf9f5',
      background: '#262420', border: '1px solid #33312c', display: 'flex',
      flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', padding: '0 16px', gap: 6,
      html: "<span style='font:600 22px/1 Poppins,Arial,sans-serif;color:#b4b3b1'>4,281</span>" +
        "<span style='font:400 11px/1.3 Poppins,Arial,sans-serif;color:#b0aea5'>Installs this week</span>"
    },
    options: { axis: 'y', direction: 'left', angle: 78, durationMs: 620 }
  },

  {
    name: "Like Button",
    style: "like",
    group: "buttons",
    motion: "state",
    note: "The outline draws itself in, the heart fills with a small overshoot and throws a ring of particles while the count bumps — un-liking settles back quietly",
    tags: ['like','heart','favorite','reaction','burst','feedback','button','count'],
    box: { width: 140, height: 64, borderRadius: 8, color: "#faf9f5", display: "flex", alignItems: "center", justifyContent: "center" },
    options: {
      count: 128,
      size: 26,
      particles: 8,
      durationMs: 420,
      color: "#faf9f5",
      label: "Like this post"
    }
  },

  {
    name: "Avatar Presence",
    style: "avatar",
    group: "media",
    motion: "micro",
    note: "The presence ring draws itself once around the disc — online, busy, away — and the status dot pops in at the foot",
    tags: ['avatar','presence','status','online','profile','user','initials'],
    box: { width: 200, height: 96, borderRadius: 8, color: "#b4b3b1", display: "flex", alignItems: "center", justifyContent: "center", gap: 18 },
    options: { initials: "AS", presence: "online", size: 52, color: "#b4b3b1", durationMs: 520 }
  },

  {
    name: "Avatar Group",
    style: "avatar",
    group: "media",
    motion: "micro",
    note: "A stack that overlaps at rest and fans out when you reach for it, with a +N disc for the people it is not showing",
    tags: ['avatar','group','stack','team','people','faces','overflow'],
    box: { width: 240, height: 96, borderRadius: 8, color: "#989795", display: "flex", alignItems: "center", justifyContent: "center" },
    options: { initials: ["AS", "MK", "JD", "LP"], spill: 4, size: 42, overlap: 0.34, color: "#989795" }
  },

  {
    name: "Pager",
    style: "pagination",
    group: "nav",
    motion: "micro",
    note: "The numbers hold still while one indicator crawls underneath to the page you chose — paging reads as a single gesture, not a repaint",
    tags: ['pagination','pager','pages','next','previous','list'],
    box: { width: 300, height: 80, borderRadius: 8, color: "#989795", display: "flex", alignItems: "center", justifyContent: "center" },
    options: { pages: 8, current: 2, color: "#989795", durationMs: 320 }
  },

  {
    name: "Shine Badge",
    style: "shimmer",
    group: "loaders",
    motion: "micro",
    note: "A band of light crosses the badge and is gone: the surface never moves, so it reads as premium instead of demanding",
    tags: ['shimmer','shine','badge','premium','highlight','attention'],
    box: {
      width: 200, height: 88, borderRadius: 8, color: "#faf9f5",
      html: "<span style='padding:9px 18px;border-radius:999px;background:#33241d;border:1px solid #7a4128;" +
        "font:600 12px/1 var(--pg-font-head)'>POPULAR</span>",
      styleCss: "display:flex;align-items:center;justify-content:center"
    },
    options: { durationMs: 1400, gapMs: 1200, width: 32, intensity: 0.6, color: "#faf9f5", autoStart: true }
  },

  {
    name: "Star Rating",
    style: "rating",
    group: "controls",
    motion: "micro",
    note: "Stars fill in sequence with a small overshoot; half steps clip the same glyph, so the row never changes shape as the value moves",
    tags: ['rating','stars','review','score','feedback','half'],
    box: {
      width: 260, height: 92, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;gap:12px"
    },
    options: { value: 3, max: 5, half: true, size: 26, color: "#faf9f5", label: "Rate this product" }
  },

  {
    name: "Slide Shelf",
    style: "carousel",
    group: "media",
    motion: "state",
    note: "Drag the shelf or use the arrows: the release velocity picks the slide, so a flick advances and a slow half-drag settles back",
    tags: ['carousel','slider','gallery','drag','swipe','snap','slides'],
    box: {
      width: 328, height: 152, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 14px"
    },
    options: {
      slides: [
        "<div style='padding:16px 18px;border-radius:8px;background:#1c1b19;border:1px solid #33312c;height:94px;box-sizing:border-box'><div style='font:600 12px/1.4 Poppins,Arial,sans-serif;color:#faf9f5'>Ship it</div><div style='font:400 10.5px/1.5 Lora,Georgia,serif;color:#8f8d84;margin-top:4px'>Release notes for 0.1.0</div></div>",
        "<div style='padding:16px 18px;border-radius:8px;background:#1c1b19;border:1px solid #33312c;height:94px;box-sizing:border-box'><div style='font:600 12px/1.4 Poppins,Arial,sans-serif;color:#faf9f5'>Trace it</div><div style='font:400 10.5px/1.5 Lora,Georgia,serif;color:#8f8d84;margin-top:4px'>Follow the path, not the box</div></div>",
        "<div style='padding:16px 18px;border-radius:8px;background:#1c1b19;border:1px solid #33312c;height:94px;box-sizing:border-box'><div style='font:600 12px/1.4 Poppins,Arial,sans-serif;color:#faf9f5'>Zero deps</div><div style='font:400 10.5px/1.5 Lora,Georgia,serif;color:#8f8d84;margin-top:4px'>ES5 IIFEs, one file per style</div></div>"
      ],
      gap: 12, loop: false, drag: true, label: "Release highlights"
    }
  },

  {
    name: "Section Reveal",
    style: "reveal",
    group: "transitions",
    motion: "showcase",
    note: "Rows enter once, when the section is first seen, staggered down the list — after that the entrance never plays again, however far you scroll",
    tags: ['reveal','in-view','scroll','entrance','stagger','intersection'],
    box: {
      width: 300, height: 168, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;flex-direction:column;gap:10px;padding:16px 18px",
      html: "<div style='" + CARD + "padding:10px 12px;" + DISPLAY + "font-size:11.5px;color:#faf9f5'>Deploys</div>" +
            "<div style='" + CARD + "padding:10px 12px;" + DISPLAY + "font-size:11.5px;color:#faf9f5'>Tests</div>" +
            "<div style='" + CARD + "padding:10px 12px;" + DISPLAY + "font-size:11.5px;color:#faf9f5'>Docs</div>"
    },
    options: { from: "bottom", distance: 16, durationMs: 420, staggerMs: 90, threshold: 0.18, autoStart: true }
  },

  {
    name: "Magnetic Button",
    style: "magnetic",
    group: "buttons",
    motion: "micro",
    note: "The button leans toward the pointer, harder the further you move, then springs back — a pull that is capped so it never leaves its own slot",
    tags: ['magnetic','pointer','hover','button','spring','lean'],
    box: {
      width: 260, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='tm-btn' style='display:inline-flex;align-items:center;gap:7px;padding:10px 18px;border-radius:8px;" +
            "background:#faf9f5;" + DISPLAY + "font-size:12px;font-weight:600;color:#0f0e0d'>Get started</span>"
    },
    mount: ".tm-btn",
    options: { strength: 0.4, max: 12, scale: 1.04, spring: 260 }
  },

  {
    name: "Dock Rail",
    style: "dock",
    group: "cards",
    motion: "micro",
    note: "Items grow as the pointer approaches and settle as it passes — the one you are heading for is already bigger before you reach it",
    tags: ['dock','magnify','pointer','rail','icons','macos'],
    box: {
      width: 300, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:flex-end;justify-content:center;padding:18px",
      html: dockTile("M3 12h18 M12 3v18", "#faf9f5") +
            dockTile("M4 5h16v14H4z M4 10h16", "#989795") +
            dockTile("M12 3l9 7-9 11-9-11z", "#868583") +
            dockTile("M5 19l7-14 7 14z", "#b0aea5") +
            dockTile("M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0", "#8f8d84")
    },
    options: { magnify: 1.75, range: 110, falloff: 1.6, axis: "x", centerScale: 0.92 }
  },

  {
    name: "Connected Nodes",
    style: "beams",
    group: "scenes",
    motion: "showcase",
    note: "A light travels the measured path between two elements — the path is built from their live positions, so it survives a resize or a reflow",
    tags: ['beams','connect','path','nodes','light','flow','diagram'],
    box: {
      width: 320, height: 168, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:space-between;padding:18px 20px",
      html: "<span class='tb-a' style='padding:9px 12px;border-radius:8px;background:#1c1b19;border:1px solid #33312c;" +
            DISPLAY + "font-size:11px;color:#faf9f5'>API</span>" +
            "<span class='tb-b' style='padding:9px 12px;border-radius:8px;background:#1c1b19;border:1px solid #33312c;" +
            DISPLAY + "font-size:11px;color:#faf9f5'>Queue</span>"
    },
    options: { pairs: [{ from: ".tb-a", to: ".tb-b" }], curvature: 0.36, durationMs: 1700, delayMs: 500, width: 1.5, guide: true }
  },

  {
    name: "Reading Progress",
    style: "scrollprogress",
    group: "nav",
    motion: "functional",
    note: "The bar is the scroll position itself, not a timer — it eases toward where you actually are, and stops dead the moment the page does",
    tags: ['scroll','progress','reading','position','tracking'],
    box: {
      width: 300, height: 168, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;flex-direction:column;gap:0;padding:0;overflow:hidden",
      html: "<div class='tb-bar-slot' style='padding:12px 14px 0'></div>" +
            "<div class='tb-scroller' style='flex:1;overflow:auto;padding:10px 14px;" + BODY + "font-size:11px;line-height:1.7;color:#b0aea5'>" +
            "The bar above follows this panel's own scroll position.<br><br>" +
            "Scroll inside this panel and the fill tracks it exactly — no timer, no invented percentage.<br><br>" +
            "A progress bar that lies about where you are is worse than none at all.<br><br>" +
            "Keep scrolling to the end and the fill reaches full width.<br><br>" +
            "That is the whole component: measure, then paint.<br><br>" +
            "Nothing runs while the panel is still.<br><br>" +
            "End of the panel.</div>"
    },
    mount: ".tb-bar-slot",
    options: { target: ".tb-scroller", smooth: true, ease: 0.22, orientation: "x", thickness: 3 }
  },

  {
    name: "Rotating Word",
    style: "textrotate",
    group: "text",
    motion: "showcase",
    note: "One word swaps for another with a vertical slide, in a slot measured from the widest word so the sentence around it never moves",
    tags: ['text','rotate','swap','word','headline','loop'],
    box: {
      width: 300, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span style='" + DISPLAY + "font-size:15px;font-weight:600;color:#faf9f5'>TraceLoop for </span>" +
            "<span class='tb-word' style='margin-left:6px'></span>"
    },
    mount: ".tb-word",
    options: { words: ["docs", "tests", "demos", "design"], intervalMs: 2400, durationMs: 420, autoStart: true }
  },

  {
    name: "Right-click Menu",
    style: "contextmenu",
    group: "overlays",
    motion: "state",
    note: "The menu opens at the pointer, clamped inside its own box, and walks with the arrow keys — the other input mode a dropdown cannot cover",
    tags: ['context','menu','right-click','actions','pointer','keyboard'],
    box: {
      width: 300, height: 168, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:14px",
      html: "<span class='tcm-target' style='display:flex;flex-direction:column;align-items:center;justify-content:center;width:150px;height:92px;" +
            "border:1px dashed #45423a;border-radius:8px;" + DISPLAY + "font-size:11px;color:#8f8d84'>right-click here</span>"
    },
    mount: ".tcm-target",
    options: { items: ["Copy", "Paste", { label: "Delete", danger: true }], label: "Actions", durationMs: 140 }
  },

  {
    name: "Split Panes",
    style: "split",
    group: "cards",
    motion: "functional",
    note: "Two panes and a divider you can drag — the divider is a real control with arrow keys and Home/End, not a decorative line",
    tags: ['split','resizable','panes','divider','drag','layout'],
    box: {
      width: 320, height: 168, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:10px;box-sizing:border-box",
      html: "<div style='height:100%;display:flex;flex-direction:column;gap:6px;padding:10px;box-sizing:border-box;background:#1c1b19;border-radius:6px;" + DISPLAY + "font-size:10.5px;color:#b0aea5'>" +
            "<span>files</span><span style='color:#8f8d84'>styles/</span><span style='color:#8f8d84'>shapes/</span></div>" +
            "<div style='height:100%;display:flex;flex-direction:column;gap:6px;padding:10px;box-sizing:border-box;background:#1c1b19;border-radius:6px;" + BODY + "font-size:10.5px;line-height:1.6;color:#b0aea5'>" +
            "<span style='color:#faf9f5'>split-loader.js</span><span>Drag the divider to trade space; the ratio is the only state.</span></div>"
    },
    options: { defaultSize: 38, min: 18, max: 82, direction: "horizontal", divider: 8 }
  },

  {
    name: "Chat Message",
    style: "chat",
    group: "cards",
    motion: "state",
    note: "One message as a real row — avatar, bubble and meta — entering once with a short rise from the side it belongs to",
    tags: ['chat','message','bubble','avatar','conversation','row'],
    box: {
      width: 320, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;flex-direction:column;justify-content:center;gap:10px;padding:14px 16px",
      html: "<div class='tch-in' style='color:#989795'></div><div class='tch-out'></div>"
    },
    parts: [
      { style: "chat", el: ".tch-in",
        options: { text: "Does it work without a bundler?", author: "Mara Lindqvist", side: "in", presence: "online", time: "9:41", autoStart: true } },
      { style: "chat", el: ".tch-out",
        options: { text: "Every style is a plain script tag.", author: "You", side: "out", time: "9:42", color: "#faf9f5" } }
    ]
  },

  {
    name: "Chat Thread",
    style: "thread",
    group: "cards",
    motion: "functional",
    note: "The transcript follows new messages only while you are at the bottom — scroll up to read and it stops, offering a jump back",
    tags: ['thread','chat','transcript','scroll','sticky','messages'],
    box: {
      width: 320, height: 192, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:10px;box-sizing:border-box",
      html: "<div class='tth-scroll' style='height:100%;display:flex;flex-direction:column;gap:8px;padding:8px;box-sizing:border-box;overflow-y:auto;" + BODY + "font-size:11px;line-height:1.6;color:#b0aea5'>" +
            "<div style='background:#1c1b19;border:1px solid #33312c;border-radius:8px;padding:7px 10px'>Is the trail configurable?</div>" +
            "<div style='background:#1c1b19;border:1px solid #33312c;border-radius:8px;padding:7px 10px'>Yes — color, width and duration.</div>" +
            "<div style='background:#1c1b19;border:1px solid #33312c;border-radius:8px;padding:7px 10px'>And the direction?</div>" +
            "<div style='background:#1c1b19;border:1px solid #33312c;border-radius:8px;padding:7px 10px'>Forward or reverse, per loader.</div>" +
            "<div style='background:#1c1b19;border:1px solid #33312c;border-radius:8px;padding:7px 10px'>Does it need a bundler?</div>" +
            "<div style='background:#1c1b19;border:1px solid #33312c;border-radius:8px;padding:7px 10px'>No — plain script tags.</div>" +
            "</div>"
    },
    mount: ".tth-scroll",
    options: { threshold: 40, smooth: true }
  },

  {
    name: "Segmented Control",
    style: "segment",
    group: "controls",
    motion: "micro",
    note: "One indicator travels to whichever option you pick — the selection reads as a single choice, not as three separate buttons",
    tags: ['segment','segmented','toggle-group','tabs','switch','choice','control'],
    box: {
      width: 300, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center"
    },
    options: { items: ["Day", "Week", "Month"], value: 1, multiple: false, size: "md", durationMs: 260, label: "Range" }
  },

  {
    name: "Filter Search",
    style: "combobox",
    group: "forms",
    motion: "state",
    note: "Type to filter a listbox, arrow to move, Enter to pick — the highlighted option is announced through aria-activedescendant, so focus never leaves the input",
    tags: ['combobox','autocomplete','filter','listbox','search','keyboard'],
    box: {
      width: 300, height: 168, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:flex-start;padding:14px",
      html: ""
    },
    options: {
      options: ["OrbitLoader", "DotLoader", "ChaseLoader", "HandshakeLoader", "PulseLoader", "RippleLoader", "TypingLoader"],
      label: "Choose a loader", placeholder: "Loader name…", maxItems: 5
    }
  },

  {
    name: "Key Caps",
    style: "kbd",
    group: "forms",
    motion: "micro",
    note: "A shortcut rendered as real key caps that drop onto their own edge while the keys are held — the caps sit still the rest of the time, because a shortcut that loops is decoration",
    tags: ['kbd','key','shortcut','command','hint','keystroke','hotkey'],
    box: {
      width: 300, height: 92, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px",
      html: "<span style='font:400 11.5px/1.4 Lora,Georgia,serif;color:#b0aea5'>Quick search</span>"
    },
    // listen:false on purpose — a global Cmd+K listener in a demo page would
    // swallow the browser's own shortcut. The strip presses the caps instead,
    // and the harness covers the real-keystroke path.
    options: { keys: "Cmd+K", size: "md", listen: false, color: "#faf9f5", durationMs: 160 }
  },

  {
    name: "Tilt Card",
    style: "tilt",
    group: "cards",
    motion: "micro",
    note: "The card leans toward the pointer inside its own plane and springs flat again — the angle follows how far from the centre you are, clamped so it leans rather than tumbles",
    tags: ['tilt','3d','pointer','hover','card','lean','glare'],
    box: {
      width: 220, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", position: "relative", overflow: "hidden",
      styleCss: "display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:6px;padding:0 18px",
      html: "<span style='font:600 13px/1.3 Poppins,Arial,sans-serif;color:#faf9f5'>Hover me</span>" +
            "<span style='font:400 11.5px/1.5 Lora,Georgia,serif;color:#b0aea5'>The card follows your pointer.</span>"
    },
    options: { max: 9, scale: 1.02, glare: true, spring: 240 }
  },

  {
    name: "OTP Verify",
    style: "otp",
    group: "forms",
    motion: "state",
    note: "Four digit boxes, a Verify button: a ring draws around each box while it checks, then a tick lands in every one — or they glow red and shake, and the red clears as soon as you type again",
    tags: ['otp','code','verify','2fa','one-time','pin','digits','auth','form'],
    box: {
      width: 280, height: 160, borderRadius: 8, color: "#868583",
      styleCss: "display:flex;align-items:center;justify-content:center"
    },
    options: {
      length: 4,
      code: "4816",
      label: "Verification code",
      hint: "Sent to hi@traceloop.dev",
      button: "Verify",
      color: "#868583",
      durationMs: 900
    }
  },

  {
    name: "Typewriter Line",
    style: "typewriter",
    group: "text",
    motion: "micro",
    note: "Characters arrive left to right, each fading up as it lands, while the caret blinks at the end of the line — the text being written, not resolved from noise",
    tags: ['typewriter','typing','text','terminal','prompt','cursor','caret'],
    box: { width: 260, height: 64, borderRadius: 8, color: "#868583", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 16px" },
    options: {
      text: "Deploying to production…",
      typeMs: 55,
      caret: true,
      restMs: 1400,
      color: "#868583"
    }
  },
  {
    name: "Status Dot",
    style: "statusdot",
    group: "feedback",
    motion: "state",
    note: "One dot, four states: online, busy, away, offline. It never pulses — the colour and the word carry the meaning, so a roster of twenty stays readable",
    tags: ['status','presence','dot','online','busy','away','indicator'],
    box: {
      width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;gap:14px",
      html: "<span class='tl-sd' data-state='online' style='display:inline-flex;align-items:center;gap:7px;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;color:#b0aea5'>Online</span>" +
            "<span class='tl-sd' data-state='busy' style='display:inline-flex;align-items:center;gap:7px;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;color:#b0aea5'>Busy</span>" +
            "<span class='tl-sd' data-state='away' style='display:inline-flex;align-items:center;gap:7px;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;color:#b0aea5'>Away</span>"
    },
    mount: ".tl-sd",
    options: { state: "online", ring: true }
  },

  {
    name: "Inline Alert",
    style: "alert",
    group: "feedback",
    motion: "micro",
    note: "The accent edge draws top to bottom once, then the message just sits there — an alert is information, not an event",
    tags: ['alert','callout','notice','warning','inline','message'],
    box: { width: 268, height: 112, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", padding: "18px 18px" },
    options: { tone: "warning", title: "Card expires in 3 days", text: "Update your payment method to keep publishing.", durationMs: 460 },
  },

  {
    name: "Card Lift",
    style: "lift",
    group: "cards",
    motion: "micro",
    note: "Hover or focus and the card rises four pixels into a deeper shadow — the smallest possible 'this is a thing you can open'",
    tags: ['lift','hover','card','shadow','raise','hover-state'],
    box: {
      width: 232, height: 140, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", padding: "18px 20px",
      html: "<div style='font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:12.5px;font-weight:600'>Q3 report</div>" +
            "<div style='margin-top:5px;font-family:var(--pg-font-body,Lora,Georgia,serif);font-size:11.5px;line-height:1.55;color:#b0aea5'>Twelve pages, updated an hour ago.</div>"
    },
    options: { rise: 4, spring: 220 }
  },

  {
    name: "Link Underline",
    style: "linkunderline",
    group: "text",
    motion: "micro",
    note: "The underline draws in from the left on hover and on keyboard focus alike — one class, so a keyboard user never loses the affordance",
    tags: ['link','underline','hover','focus','text','affordance'],
    box: {
      width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<a class='tl-lu' href='#' onclick='return false' style='font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:13px;color:#faf9f5;cursor:pointer'>Read the changelog</a>"
    },
    mount: ".tl-lu",
    options: { durationMs: 240, thickness: 1.5, from: "left" }
  },

  {
    name: "Audio Bars",
    style: "ticker",
    group: "feedback",
    motion: "functional",
    note: "Five bars out of step, reporting a stream that is actually playing — distinct from the typing dots (a wave) and the marquee (content travelling)",
    tags: ['audio','equalizer','bars','playing','stream','ticker'],
    box: { width: 200, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { bars: 5, durationMs: 900, staggerMs: 90 }
  },

  {
    name: "Trend Spark",
    style: "sparkline",
    group: "feedback",
    motion: "showcase",
    note: "A twelve-point line that draws itself left to right once, under a faint fill — the shape is the information, the draw only confirms it is fresh",
    tags: ['sparkline','chart','trend','graph','mini','data'],
    box: { width: 220, height: 108, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#868583", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { values: [4, 6, 5, 9, 7, 11, 10, 14, 12, 16, 15, 19], width: 152, height: 44, durationMs: 780, area: true }
  },

  {
    name: "Level Meter",
    style: "meter",
    group: "feedback",
    motion: "state",
    note: "A quantity, not a goal: the bar fills once to where the value sits and turns warm past 70 and red past 90",
    tags: ['meter','level','gauge','bar','capacity','usage'],
    box: { width: 248, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", padding: "22px 20px" },
    options: { value: 68, thickness: 7, durationMs: 620, label: "Storage used" },
  },

  {
    name: "Progress Dial",
    style: "progressring",
    group: "feedback",
    motion: "state",
    note: "The arc closes as the value rises, with the number inside — a tile-sized determinate progress where a line would be too wide",
    tags: ['progress','ring','circular','determinate','arc','percent'],
    box: { width: 200, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#989795", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { value: 72, size: 62, thickness: 5, durationMs: 720, label: "Upload progress", showValue: true }
  },

  {
    name: "Count Badge",
    style: "notificationbadge",
    group: "feedback",
    motion: "micro",
    note: "The count bumps once when it changes and then rests — a badge that breathes forever is a demand, a badge that bumps is news",
    tags: ['badge','count','notification','unread','bump','dot'],
    box: {
      width: 232, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#b0aea5", styleCss: "display:flex;align-items:center;justify-content:center;gap:26px",
      html: "<span class='tl-nb' style='display:inline-flex;width:34px;height:34px;border-radius:8px;background:#1c1b19;border:1px solid #33312c;align-items:center;justify-content:center;color:#b0aea5'>" +
            "<svg viewBox='0 0 24 24' width='17' height='17' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M4 4h16v12H5.2L3 18.5V4z'/></svg></span>"
    },
    mount: ".tl-nb",
    options: { count: 3, max: 99, durationMs: 260 }
  },

  {
    name: "Countdown",
    style: "countdown",
    group: "feedback",
    motion: "functional",
    note: "Reads the clock instead of decrementing a variable, so a tab throttled in the background still shows the right time; the last ten seconds turn warm",
    tags: ['countdown','timer','clock','expiry','seconds','resend'],
    box: {
      width: 240, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;gap:8px",
      html: "<span style='font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11px;color:#8f8d84'>Resend in</span>"
    },
    options: { seconds: 12, format: "mm:ss", warnAt: 10 },
  },

  {
    name: "Rotating Quote",
    style: "quotefade",
    group: "text",
    motion: "showcase",
    note: "One testimonial leaves as the next arrives, and the slot already holds the tallest quote's height — so a longer quote never shoves the page below it",
    tags: ['quote','testimonial','rotate','fade','carousel','social-proof'],
    box: { width: 268, height: 140, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", padding: "18px 20px" },
    options: {
      quotes: [
        { text: "We replaced three loading spinners with this in an afternoon.", author: "Priya N., Frontend lead" },
        { text: "The only motion library our design review stopped arguing about.", author: "Marco T., Design systems" },
        { text: "Zero dependencies and it still does the hard part well.", author: "Dana K., Platform" }
      ],
      intervalMs: 4200,
      durationMs: 520
    },
  },
  {
    name: "Tag Chip",
    style: "chip",
    group: "controls",
    motion: "state",
    note: "A pill you can dismiss: the remove button is a real keyboard target, and the chip fades out before it leaves the DOM",
    tags: ['chip','tag','pill','dismiss','remove','filter','token'],
    box: {
      width: 264, height: 108, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;padding:14px",
      html: "<span class='tl-chip' style='display:inline-flex'></span>"
    },
    options: { label: "Design", tone: "accent", removable: true, avatar: "D" },
    mount: ".tl-chip"
  },

  {
    name: "Toggletip",
    style: "toggletip",
    group: "overlays",
    motion: "state",
    note: "A bubble you press to open — not hover. Hover tooltips are unreachable by touch and keyboard, so anything with content in it has to be a toggletip",
    tags: ['toggletip','tooltip','disclosure','bubble','info','accessible'],
    box: {
      width: 240, height: 112, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#8f8d84", styleCss: "display:flex;align-items:center;justify-content:center;gap:8px",
      html: "<span style='font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;color:#b0aea5'>Visibility</span>" +
            "<span class='tl-tip' style='display:inline-flex'></span>"
    },
    options: { content: "Only members of this workspace can see the board.", placement: "top", label: "About visibility" },
    mount: ".tl-tip"
  },

  {
    name: "Simple Theme Switch",
    style: "themeswitch",
    group: "controls",
    motion: "state",
    note: "Light, dark or system in one control, with the indicator measured from the chosen button — it reports the mode and lets the app apply it",
    tags: ['theme','dark','light','system','appearance','switch','toggle'],
    box: { width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { value: "dark", durationMs: 260 }
  },

  {
    name: "Copy Button",
    style: "copybutton",
    group: "buttons",
    motion: "state",
    note: "The label folds to a tick for a moment and comes back — a copy button that says nothing is a button people press three times",
    tags: ['copy','clipboard','button','confirm','code','snippet'],
    box: { width: 240, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { text: "npm i traceloop", label: "Copy install", copiedLabel: "Copied", holdMs: 1400 }
  },

  {
    name: "Bookmark Toggle",
    style: "bookmark",
    group: "buttons",
    motion: "state",
    note: "Pressing fills the outline and pops once; pressing again empties it quietly. The saved state lives in aria-pressed, not in the fill alone",
    tags: ['bookmark','save','toggle','favourite','aria-pressed'],
    box: { width: 200, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { saved: false, label: "Save this article", durationMs: 150 }
  },

  {
    name: "Icon Button",
    style: "iconbutton",
    group: "buttons",
    motion: "micro",
    note: "The press answers with a ring that expands from the icon and fades — the button itself never moves under the pointer",
    tags: ['icon','button','press','ring','toolbar','action'],
    box: {
      width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;gap:8px",
      html: "<span class='tl-ib' style='display:inline-flex'></span>"
    },
    options: { label: "Settings", tone: "neutral", size: 32 },
    mount: ".tl-ib"
  },

  {
    name: "Quantity Stepper",
    style: "stepperinput",
    group: "forms",
    motion: "state",
    note: "Minus, field and plus: the buttons clamp to the range, the field takes typing, and the value is announced politely rather than silently changed",
    tags: ['stepper','quantity','input','number','plus','minus','clamp'],
    box: { width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { value: 2, min: 1, max: 9, step: 1, label: "Tickets" }
  },

  {
    name: "Tag Field",
    style: "taginput",
    group: "forms",
    motion: "state",
    note: "Type and press Enter to add a token, Backspace on an empty field to drop the last one — the input half of a chip list",
    tags: ['tag','token','input','chips','enter','keywords'],
    box: { width: 264, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 14px" },
    options: { tags: ["motion", "css"], placeholder: "Add a tag…", label: "Tags" }
  },

  {
    name: "Vote Pair",
    style: "voting",
    group: "buttons",
    motion: "micro",
    note: "Two arrows and a score: a vote bumps the number once in the direction you moved, and pressing the same arrow again takes it back",
    tags: ['vote','upvote','score','like','arrows','counter'],
    box: {
      width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;gap:10px",
      html: "<span style='font-family:var(--pg-font-body,Lora,Georgia,serif);font-size:11px;color:#8f8d84'>Is this useful?</span>"
    },
    options: { value: 24 }
  },

  {
    name: "Subscribe Form",
    style: "subscribe",
    group: "forms",
    motion: "state",
    note: "Submit and the field is replaced by a drawn tick and a line of confirmation — a form that clears itself silently reads as a failure",
    tags: ['subscribe','newsletter','email','form','success','signup'],
    box: { width: 268, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 14px" },
    options: { buttonLabel: "Join", successText: "You're on the list.", placeholder: "you@example.com" }
  },

  {
    name: "Action FAB",
    style: "fab",
    group: "buttons",
    motion: "state",
    note: "A floating button that opens into its actions — closed actions leave the tab order, which is what makes an expanding FAB usable on a keyboard",
    tags: ['fab','floating','actions','expand','menu','speed','plus'],
    box: { width: 240, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:flex-end;justify-content:flex-end;padding:14px" },
    options: {
      label: "Create",
      actions: [
        { label: "Note", icon: "M12 5v14M5 12h14" },
        { label: "Task", icon: "M4 7h16M4 12h16M4 17h10" }
      ]
    }
  },

  {
    name: "Character Count",
    style: "charcounter",
    group: "forms",
    motion: "state",
    note: "A live count that turns warm past eighty percent and red when it is over — the limit is what it counts, so it counts characters",
    tags: ['counter','characters','limit','textarea','form','validation'],
    box: {
      width: 264, height: 120, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", padding: "12px 14px",
      html: "<textarea class='tl-ta' aria-label='Message' style='width:100%;height:52px;resize:none;border:1px solid #33312c;" +
            "border-radius:6px;background:#1c1b19;color:#faf9f5;padding:6px 8px;font-family:var(--pg-font-body,Lora,Georgia,serif);" +
            "font-size:11.5px;box-sizing:border-box'>Ships Tuesday, all being well.</textarea>" +
            "<div class='tl-cc'></div>"
    },
    options: { target: ".tl-ta", max: 160, warnAt: 0.8 },
    mount: ".tl-cc"
  },
  {
    name: "Tab Bar",
    style: "tabbar",
    group: "nav",
    motion: "state",
    note: "The mobile bottom bar: icons over labels, one ink bar that travels to the destination you chose — a tablist for the reader, buttons for the thumb",
    tags: ['tabbar','bottom','navigation','mobile','tabs','destinations'],
    box: { width: 280, height: 120, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:flex-end" },
    options: {
      value: 0,
      items: [
        { label: "Home", icon: "M3 10l9-7 9 7v10h-6v-6H9v6H3z" },
        { label: "Search", icon: "M11 4a7 7 0 105.2 11.7L21 21" },
        { label: "Library", icon: "M4 5h4v14H4zM11 5h3v14h-3zM17 6l3 12" }
      ]
    }
  },

  {
    name: "App Menubar",
    style: "menubar",
    group: "nav",
    motion: "state",
    note: "File, Edit, View: arrows walk the bar, Down opens, Escape closes, and each menu hangs under its own measured button",
    tags: ['menubar','menu','desktop','app','file','edit','keyboard'],
    box: { width: 280, height: 120, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "align-items:flex-start;padding:10px" },
    options: {
      menus: [
        { label: "File", items: [{ label: "New board", shortcut: "⌘N" }, { label: "Open…", shortcut: "⌘O" }] },
        { label: "Edit", items: [{ label: "Undo", shortcut: "⌘Z" }, { label: "Duplicate" }] },
        { label: "View", items: [{ label: "Zoom in" }, { label: "Full screen" }] }
      ]
    }
  },

  {
    name: "Action List",
    style: "actionlist",
    group: "data",
    motion: "state",
    note: "Selectable rows with a mark on the left — click to select, Cmd-click or Space for several, and the selection is announced, not just tinted",
    tags: ['actionlist','list','select','rows','multiple','primer'],
    box: { width: 280, height: 148, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:10px" },
    options: {
      multiple: true,
      selected: [0],
      items: [
        { label: "Q3 report.pdf", meta: "2.4 MB" },
        { label: "Brand kit.zip", meta: "18 MB" },
        { label: "Notes.md", meta: "4 KB" }
      ]
    }
  },

  {
    name: "Bulk Action Bar",
    style: "actionbar",
    group: "data",
    motion: "micro",
    note: "Hidden while nothing is selected, it rises with the count when something is — the other half of a selectable list",
    tags: ['actionbar','bulk','selection','toolbar','floating'],
    box: { width: 280, height: 128, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:12px" },
    options: { items: [{ label: "Archive" }, { label: "Delete", tone: "danger" }], countLabel: "{n} selected" },
    mount: ".pg-stage > div"
  },

  {
    name: "Back To Top",
    style: "scrolltop",
    group: "nav",
    motion: "micro",
    note: "It does not exist until you have scrolled past the threshold — a passive listener, one rAF, and a clean unlisten on destroy",
    tags: ['scroll','top','button','progress','navigation'],
    box: { width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { after: 40, smooth: true }
  },

  {
    name: "Tour Step",
    style: "coachmark",
    group: "overlays",
    motion: "state",
    note: "A measured hole of light over one element with a bubble beside it: Next, Back, Done, arrow keys and Escape all work",
    tags: ['coachmark','tour','onboarding','spotlight','guide','overlay'],
    box: {
      width: 280, height: 152, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", padding: "14px",
      html: "<div style='font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:12px;margin-bottom:8px'>Boards</div>" +
            "<div class='tl-cm-target' style='height:30px;border:1px dashed #45423a;border-radius:6px;display:flex;align-items:center;padding:0 8px;" +
            "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px;color:#8f8d84'>This is the board switcher</div>"
    },
    options: {
      steps: [{ target: ".tl-cm-target", title: "Switch boards", text: "Every project lives on one board." }],
      padding: 5
    }
  },

  {
    name: "Breadcrumb Path",
    style: "breadcrumb",
    group: "nav",
    motion: "micro",
    note: "The path to where you are: separators are drawn rather than typed, and the last step carries aria-current instead of only a colour",
    tags: ['breadcrumb','trail','path','navigation','hierarchy'],
    box: { width: 280, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 14px" },
    options: { items: ["Home", "Boards", "Q3 planning"], durationMs: 320 }
  },

  {
    name: "Sort Header",
    style: "sortheader",
    group: "data",
    motion: "state",
    note: "Press it and an arrow draws itself in the direction chosen — none, ascending, descending — while aria-sort says which",
    tags: ['sort','table','header','column','arrow','order'],
    box: {
      width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;gap:34px;padding:0 16px",
      html: "<span class='tl-sh' style='display:inline-flex'></span>"
    },
    options: { direction: "asc", label: "Updated" },
    mount: ".tl-sh"
  },

  {
    name: "Reorder List",
    style: "sortable",
    group: "data",
    motion: "state",
    note: "Drag a row to reorder it, or focus it and press Alt+Arrow — both paths write the same order and the row announces its new position",
    tags: ['sortable','drag','reorder','list','keyboard','order'],
    box: { width: 260, height: 148, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:10px" },
    options: { items: ["Collect feedback", "Draft the outline", "Record the walkthrough"] }
  },

  {
    name: "Swipe Row",
    style: "swipe",
    group: "cards",
    motion: "state",
    note: "Drag to reveal the action; past the threshold it commits. The action is a real button underneath, so the gesture only shortens the route",
    tags: ['swipe','dismiss','delete','row','gesture','mobile'],
    box: { width: 268, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:12px" },
    options: { actionLabel: "Archive", threshold: 0.45, direction: "left" },
    mount: ".pg-stage > div"
  },

  {
    name: "Tree View",
    style: "treeview",
    group: "data",
    motion: "state",
    note: "A disclosure tree built from data: Right opens, Left closes, arrows walk the visible rows, and aria-expanded carries the state",
    tags: ['tree','treeview','nested','folders','disclosure','hierarchy'],
    box: { width: 260, height: 152, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:10px 12px" },
    options: {
      nodes: [
        { label: "src", children: [{ label: "styles", children: [{ label: "orbit.js" }] }, { label: "css", children: [{ label: "base.css" }] }] },
        { label: "docs", children: [{ label: "ARCHITECTURE.md" }] },
        { label: "package.json" }
      ]
    }
  },

  {
    name: "Toast Stack",
    style: "toaststack",
    group: "feedback",
    motion: "state",
    note: "Several toasts at once: newest last, the oldest leaves first past the cap, and each carries its own timer bar",
    tags: ['toast','stack','notification','queue','snackbar','timers'],
    box: { width: 268, height: 148, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:12px;align-items:flex-start;justify-content:flex-start" },
    options: { max: 3, durationMs: 2600 }
  },
  {
    name: "File Drop",
    style: "dropzone",
    group: "forms",
    motion: "state",
    note: "Drag over it and the dashed edge lights; drop and it hands you the files. It is a role=button with a keyboard route, not a bare div",
    tags: ['dropzone','upload','file','drag','drop','picker'],
    box: { width: 260, height: 128, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:12px;display:flex;align-items:stretch" },
    options: { hint: "Drop files here or click to browse", multiple: true }
  },

  {
    name: "Attachment Chip",
    style: "attachment",
    group: "forms",
    motion: "state",
    note: "Name, size and a progress track while it uploads — the moment after a file is chosen is the moment a user needs to see it going somewhere",
    tags: ['attachment','file','upload','progress','chip','remove'],
    box: { width: 260, height: 112, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:14px" },
    options: { name: "brand-brief.pdf", size: "1.2 MB", progress: 62 }
  },

  {
    name: "Anchored Popover",
    style: "popover",
    group: "overlays",
    motion: "state",
    note: "A panel with an arrow that takes focus when it opens and gives it back on Escape — for a form or a menu, not for a glance",
    tags: ['popover','panel','anchor','form','dialog','disclosure'],
    box: {
      width: 260, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='tl-pv' style='display:inline-flex;padding:5px 10px;border:1px solid #33312c;border-radius:6px;" +
            "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Filters</span>"
    },
    options: {
      content: "<p style='margin:0 0 6px;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Show only</p>" +
               "<p style='margin:0;font-family:var(--pg-font-body,Lora,Georgia,serif);font-size:10.5px;color:#b0aea5'>Open boards assigned to you.</p>",
      label: "Filter options", placement: "bottom"
    },
    mount: ".tl-pv"
  },

  {
    name: "Payment Card",
    style: "creditcard",
    group: "forms",
    motion: "state",
    note: "The card turns over when the security code has focus and back when it does not — a visual aid on top of a normal form, not a replacement",
    tags: ['creditcard','payment','card','flip','cvv','checkout'],
    box: { width: 248, height: 160, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;padding:10px" },
    options: { number: "4242 4242 4242 4242", name: "A. OKAFOR", expiry: "04/29", brand: "VISA", durationMs: 520 }
  },

  {
    name: "Consent Bar",
    style: "cookiebar",
    group: "feedback",
    motion: "state",
    note: "It rises once and reports the decision — and Decline is exactly as big as Accept, because a bar that makes no harder than yes is not a choice",
    tags: ['cookie','consent','bar','gdpr','accept','decline'],
    box: { width: 280, height: 120, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:flex-end;padding:12px" },
    options: { acceptLabel: "Accept", declineLabel: "Decline" }
  },

  {
    name: "Share Fan",
    style: "sharebar",
    group: "buttons",
    motion: "micro",
    note: "One button that fans its destinations out beside it — the targets are out of the tab order while closed and real links while open",
    tags: ['share','social','fan','links','toolbar'],
    box: { width: 260, height: 100, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: {
      label: "Share",
      targets: [
        { label: "Copy link", icon: "M10 13a5 5 0 007 0l2-2a5 5 0 00-7-7l-1 1" },
        { label: "Email", icon: "M3 6h18v12H3zM3 7l9 6 9-6" }
      ]
    }
  },

  {
    name: "Blur-Up Image",
    style: "blurup",
    group: "cards",
    motion: "state",
    note: "The box is reserved first, then the real image fades through blur — nothing on the page moves when it arrives",
    tags: ['image','blur','placeholder','load','lazy','fade'],
    box: { width: 260, height: 152, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:10px" },
    options: { width: 240, height: 120, alt: "Cover", durationMs: 700 }
  },

  {
    name: "Press Ripple",
    style: "ripplebutton",
    group: "buttons",
    motion: "micro",
    note: "The wave leaves the exact point you pressed — on a real button, so click, focus ring and keyboard all still work",
    tags: ['ripple','press','button','material','touch','feedback'],
    box: {
      width: 220, height: 100, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='tl-rb' role='button' tabindex='0' style='padding:8px 16px;border-radius:8px;background:#faf9f5;color:#0f0e0d;" +
            "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11px;font-weight:600;cursor:pointer'>Publish</span>"
    },
    options: { color: "rgba(20,20,19,.28)", durationMs: 520 },
    mount: ".tl-rb"
  },

  {
    name: "Masked Heading",
    style: "textmask",
    group: "text",
    motion: "showcase",
    note: "The words are already there; a mask travels across them once and uncovers what was written",
    tags: ['mask','reveal','text','heading','wipe','clip'],
    box: { width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 16px",
      content: "Motion, uncovered" },
    options: { durationMs: 620, direction: "left" }
  },

  {
    name: "Masked Input",
    style: "maskinput",
    group: "forms",
    motion: "state",
    note: "It formats as you type and puts the caret back where it belongs — the part naive masks get wrong. The raw digits are what get submitted",
    tags: ['mask','input','phone','format','caret','form'],
    box: { width: 248, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 14px" },
    options: { pattern: "(###) ###-####", label: "Phone number" }
  },

  {
    name: "Colour Swatches",
    style: "swatch",
    group: "controls",
    motion: "state",
    note: "A row of chips with one ring drawn around the choice — radiogroup semantics, arrows to move, names for a screen reader",
    tags: ['swatch','colour','picker','chips','radiogroup','theme'],
    box: { width: 240, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: {
      value: 0, size: 22,
      colors: [{ value: "#939290", name: "Terracotta" }, { value: "#989795", name: "Sky" },
               { value: "#868583", name: "Moss" }, { value: "#c3c2c0", name: "Amber" }]
    }
  },

  {
    name: "Step Pills",
    style: "progresspills",
    group: "feedback",
    motion: "state",
    note: "Three of five done, as segments rather than a bar — it shows where you are in a sequence and how much is left",
    tags: ['progress','steps','wizard','segments','sequence'],
    box: { width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;padding:0 18px" },
    options: { steps: 5, done: 3, durationMs: 320 }
  },

  {
    name: "Scroll Edges",
    style: "scrollshadow",
    group: "nav",
    motion: "micro",
    note: "The two soft edges that say a list continues both ways — and are absent when it does not, so they never lie",
    tags: ['scroll','shadow','edge','fade','overflow','list'],
    box: {
      width: 248, height: 128, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:0;overflow:hidden",
      html: "<div class='tl-sd-box' style='height:100%;overflow:auto;padding:8px 12px;" +
            "font-family:var(--pg-font-body,Lora,Georgia,serif);font-size:11px;line-height:1.9;color:#b0aea5'>" +
            "Row one<br>Row two<br>Row three<br>Row four<br>Row five<br>Row six<br>Row seven<br>Row eight</div>"
    },
    options: { size: 14 },
    // the shadows belong to the frame, not the scroller, or they scroll away
    mount: ".pg-stage > div",
    target: ".tl-sd-box"
  },

  {
    name: "Compacting Header",
    style: "stickyheader",
    group: "nav",
    motion: "micro",
    note: "The header shortens and gains a shadow once you scroll — one passive listener, one rAF, and it crosses the threshold once per direction",
    tags: ['header','sticky','compact','scroll','shadow','appbar'],
    box: {
      width: 260, height: 128, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:0;overflow:hidden",
      html: "<div class='tl-sh-box' style='height:100%;overflow:auto'>" +
            "<div class='tl-shd' style='padding:11px 12px;background:#201e1b;border-bottom:1px solid #33312c;" +
            "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:13px;font-weight:600'>Inbox</div>" +
            "<div style='padding:10px 12px;font-family:var(--pg-font-body,Lora,Georgia,serif);font-size:11px;line-height:1.9;color:#b0aea5'>" +
            "Message one<br>Message two<br>Message three<br>Message four<br>Message five<br>Message six<br>Message seven</div></div>"
    },
    options: { after: 30 },
    mount: ".tl-shd"
  },

  {
    name: "Nothing Yet",
    style: "emptystate",
    group: "cards",
    motion: "micro",
    note: "A drawn outline of the thing that will be here, one line about it, and one action — the screen before there is anything to show",
    tags: ['empty','state','nothing','placeholder','onboarding','action'],
    box: { width: 260, height: 152, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { title: "No boards yet", text: "Boards keep related work together.", action: "Create a board", durationMs: 700 }
  },
  {
    name: "Liquid Button",
    style: "liquidhover",
    group: "buttons",
    motion: "micro",
    note: "An ink body inside the button leans toward the pointer and springs back on leave — the control tracking the cursor before it is pressed",
    tags: ['liquid','hover','pointer','button','ink','blob','spring'],
    box: {
      width: 240, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='tl-lh' style='display:inline-flex;align-items:center;justify-content:center;padding:9px 18px;border-radius:8px;" +
            "background:#faf9f5;color:#0f0e0d;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;" +
            "font-weight:600;cursor:pointer'>Get started</span>"
    },
    options: { strength: 0.34, size: 1.5, spring: 320, follow: 120 },
    mount: ".tl-lh"
  },

  {
    name: "Glow Follow",
    style: "glowfollow",
    group: "cards",
    motion: "micro",
    note: "A radial light that lives under the pointer and fades when it leaves — two custom properties and one gradient, so nothing runs per frame",
    tags: ['glow','spotlight','pointer','light','card','radial'],
    box: {
      width: 248, height: 120, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;padding:0",
      html: "<span style='position:relative;z-index:1;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);" +
            "font-size:11.5px;color:#b0aea5'>Move the pointer across</span>"
    },
    options: { color: "rgba(147, 146, 144, .22)", size: 170, fade: 220 }
  },

  {
    name: "Cursor Trail",
    style: "cursortrail",
    group: "media",
    motion: "functional",
    note: "A short trail of tiles that lags behind the pointer and dims from head to tail — one rAF per frame of movement, transforms only",
    tags: ['trail','cursor','pointer','tiles','follow','decoration'],
    box: {
      width: 248, height: 128, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#b0aea5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span style='font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11px'>Drag around this box</span>"
    },
    options: { count: 8, spread: 26, size: 10, followMs: 260 }
  },

  {
    name: "Elastic Panels",
    style: "elasticstack",
    group: "cards",
    motion: "state",
    note: "The panel under the pointer grows and its neighbours yield, so the row keeps its width while the focus moves — arrows walk it too",
    tags: ['elastic','panels','expand','row','flex','hover','stack'],
    box: { width: 272, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:10px" },
    options: {
      grow: 2.4,
      value: 0,
      items: [
        { title: "Design", text: "Tokens and motion." },
        { title: "Build", text: "Zero dependencies." },
        { title: "Ship", text: "One import." }
      ]
    }
  },

  {
    name: "Cell Glide",
    style: "cellglide",
    group: "cards",
    motion: "state",
    note: "One highlight glides behind whichever grid cell you point at — measured from the cell's own box, because a grid needs both axes",
    tags: ['grid','highlight','glide','cells','hover','indicator'],
    box: { width: 248, height: 136, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:8px" },
    options: {
      columns: 3,
      value: 0,
      cells: [{ title: "Orbit" }, { title: "Dot" }, { title: "Pulse" },
              { title: "Chase" }, { title: "Ripple" }, { title: "Typing" }]
    }
  },
  {
    name: "List Flip",
    style: "flipmove",
    group: "data",
    motion: "functional",
    note: "Insert, remove or reorder and every survivor travels from where it was to where it is — the FLIP technique, measured twice and animated once",
    tags: ['flip','list','insert','remove','reorder','layout','transition'],
    box: {
      width: 248, height: 140, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:10px;display:flex;flex-direction:column;gap:5px",
      html: "<span class='tl-fm-row' style='padding:6px 9px;border-radius:6px;background:#262420;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Draft the outline</span>" +
            "<span class='tl-fm-row' style='padding:6px 9px;border-radius:6px;background:#262420;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Collect feedback</span>" +
            "<span class='tl-fm-row' style='padding:6px 9px;border-radius:6px;background:#262420;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Ship it</span>"
    },
    options: { durationMs: 280, enterMs: 200, staggerMs: 0 }
  },
  {
    name: "Character Flip",
    style: "charflip",
    group: "text",
    motion: "showcase",
    note: "Each letter turns on its own axis in sequence, like a split-flap board — text arriving in space rather than sliding into it",
    tags: ['flip', 'text', 'character', '3d', 'stagger', 'sign'],
    box: { width: 260, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { text: "TRACELOOP", durationMs: 420, staggerMs: 45, intervalMs: 3200, axis: "x" }
  },

  {
    name: "Word Morph",
    style: "wordmorph",
    group: "text",
    motion: "showcase",
    note: "One word blurs out while the next blurs in, in the same slot — the third way to change a word, after sliding and scrambling",
    tags: ['morph', 'blur', 'word', 'rotate', 'text', 'cycle'],
    box: { width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:17px;font-weight:600" },
    options: { words: ["CREATE", "DESIGN", "DEVELOP"], intervalMs: 2100, durationMs: 520, blur: 8 }
  },

  {
    name: "Letter Stagger",
    style: "letterstagger",
    group: "text",
    motion: "micro",
    note: "The line assembles letter by letter, each glyph rising with a small overshoot — staggering inside a line, not between elements",
    tags: ['stagger', 'letters', 'text', 'reveal', 'headline', 'entrance'],
    box: { width: 260, height: 100, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:14px;font-weight:600" },
    options: { text: "Made of parts", staggerMs: 28, durationMs: 460, rise: 12 }
  },

  {
    name: "Cover Flow",
    style: "coverflow",
    group: "media",
    motion: "state",
    note: "The centre card faces you and its neighbours turn away into the depth — perspective, cylinder or diagonal, all dragged and keyed",
    tags: ['carousel', '3d', 'coverflow', 'cylinder', 'perspective', 'diagonal', 'carousel'],
    box: { width: 268, height: 140, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5" },
    options: {
      shape: "perspective",
      value: 2,
      gap: 44,
      depth: 110,
      maxTurn: 46,
      items: [{ label: "One" }, { label: "Two" }, { label: "Three" }, { label: "Four" }, { label: "Five" }]
    }
  },

  {
    name: "Kinetic Text",
    style: "kinetictext",
    group: "loaders",
    motion: "functional",
    note: "A loader made of type: the letters bob out of step with a slight skew, so the wait reads as a rhythm instead of a spinner",
    tags: ['loader', 'text', 'kinetic', 'typography', 'loop', 'bob'],
    box: { width: 220, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:15px;font-weight:600;letter-spacing:.02em" },
    options: { text: "Loading", durationMs: 900, staggerMs: 90, lift: 6, skew: 8 }
  },

  {
    name: "Pixel Dissolve",
    style: "pixeldissolve",
    group: "media",
    motion: "state",
    note: "Content behind a field of cells that dissolve in rings from the exact point you press — a reveal with a cause, not a timer",
    tags: ['reveal', 'pixels', 'dissolve', 'tap', 'grid', 'rings'],
    box: { width: 248, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;position:relative",
      html: "<span style='position:relative;z-index:0;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;color:#b0aea5'>Tap to reveal</span>" },
    options: { cols: 10, rows: 6, cellMs: 520, ringMs: 60 }
  },

  {
    name: "Cursor Card",
    style: "cursorcard",
    group: "overlays",
    motion: "state",
    note: "A link that raises a preview card which follows the cursor — the preview is anchored to the pointer, not the sentence, so it never covers what you are reading",
    tags: ['cursor', 'preview', 'card', 'link', 'hover', 'follow'],
    box: { width: 248, height: 116, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<span class='tl-cc2' style='color:#faf9f5;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:12px;cursor:pointer'>Read the case study</span>" },
    options: { html: "<b style='display:block;margin-bottom:3px;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Case study</b><span style='color:#b0aea5'>How the catalogue was rebuilt in one pass.</span>",
      offset: 14, delay: 120 },
    mount: ".tl-cc2"
  },

  {
    name: "Hover Preview",
    style: "hoverpreview",
    group: "media",
    motion: "state",
    note: "Pointing at a row reveals that row's image in a panel beside the list — one measured panel that swaps, not ten that appear",
    tags: ['hover', 'preview', 'list', 'image', 'panel', 'index'],
    box: { width: 260, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "padding:8px" },
    options: {
      side: "right",
      value: 0,
      items: [
        { label: "Motion tokens", image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 56'%3E%3Cpath d='M6 44 C24 10 40 50 74 12' fill='none' stroke='%23faf9f5' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E" },
        { label: "Reduced motion", image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 56'%3E%3Ccircle cx='40' cy='28' r='16' fill='none' stroke='%23e8e6dc' stroke-width='3'/%3E%3C/svg%3E" },
        { label: "Pointer physics", image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 56'%3E%3Cpath d='M8 48 L40 8 L72 48 Z' fill='none' stroke='%23b0aea5' stroke-width='3' stroke-linejoin='round'/%3E%3C/svg%3E" }
      ]
    }
  },

  {
    name: "Shared Tooltip",
    style: "sharedtooltip",
    group: "overlays",
    motion: "state",
    note: "One tooltip that slides between the avatars as you move across them, measured to whoever is under the pointer",
    tags: ['tooltip', 'avatars', 'shared', 'stack', 'slide', 'people'],
    box: { width: 240, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: {
      size: 26,
      items: [{ label: "Priya N.", initials: "PN" }, { label: "Marco T.", initials: "MT" },
              { label: "Dana K.", initials: "DK" }, { label: "Sam O.", initials: "SO" }]
    }
  },

  {
    name: "Deck Fan",
    style: "deckfan",
    group: "cards",
    motion: "state",
    note: "A trigger that fans a deck of cards out above it and takes them back on the next press — cards, not buttons",
    tags: ['deck', 'fan', 'cards', 'trigger', 'spread', 'stack'],
    box: { width: 220, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:flex-end;justify-content:center;padding-bottom:12px" },
    options: { spread: 14, durationMs: 320, label: "Open deck",
      cards: [{ label: "A" }, { label: "B" }, { label: "C" }, { label: "D" }] }
  },

  {
    name: "Aurora",
    style: "aurora",
    group: "scenes",
    motion: "showcase",
    note: "Two soft fields of colour drifting behind the content — a scene, not a component: CSS only, no canvas and no per-frame JavaScript",
    tags: ['background', 'aurora', 'gradient', 'scene', 'drift', 'hero'],
    box: { width: 260, height: 128, borderRadius: 8, background: "#1c1b19", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "position:relative;display:flex;align-items:center;justify-content:center",
      html: "<span style='position:relative;z-index:2;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;color:#b0aea5'>Aurora behind a hero</span>" },
    options: { colors: ["#939290", "#989795"], durationMs: 18000, blur: 40, opacity: 0.55 }
  },

  {
    name: "Rays",
    style: "rays",
    group: "scenes",
    motion: "showcase",
    note: "Light rays fanning from a horizon: one repeating conic gradient, slowly turning — the cheapest scene there is",
    tags: ['background', 'rays', 'light', 'scene', 'conic', 'rotate'],
    box: { width: 260, height: 128, borderRadius: 8, background: "#1c1b19", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "position:relative;display:flex;align-items:center;justify-content:center",
      html: "<span style='position:relative;z-index:2;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;color:#b0aea5'>Rays from the top</span>" },
    options: { count: 14, durationMs: 24000, hue: 18, origin: "top", opacity: 0.4 }
  },

  {
    name: "Light Lines",
    style: "lightlines",
    group: "scenes",
    motion: "showcase",
    note: "Hairlines falling past at uneven speeds and heights, so the field never looks periodic — light, not a pattern",
    tags: ['background', 'lines', 'light', 'scene', 'fall', 'hairline'],
    box: { width: 260, height: 128, borderRadius: 8, background: "#1c1b19", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "position:relative;display:flex;align-items:center;justify-content:center",
      html: "<span style='position:relative;z-index:2;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;color:#b0aea5'>Lines in the dark</span>" },
    options: { count: 7, durationMs: 7000, opacity: 0.45 }
  },

  {
    name: "Wave Grid",
    style: "wavegrid",
    group: "scenes",
    motion: "showcase",
    note: "A hairline grid with a wave travelling through it — one repeating background and one moving element",
    tags: ['background', 'grid', 'wave', 'scene', 'travel', 'mesh'],
    box: { width: 260, height: 128, borderRadius: 8, background: "#1c1b19", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "position:relative;display:flex;align-items:center;justify-content:center",
      html: "<span style='position:relative;z-index:2;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;color:#b0aea5'>A wave crosses the grid</span>" },
    options: { size: 26, durationMs: 6000 }
  },

  {
    name: "Grid Plane",
    style: "gridplane",
    group: "scenes",
    motion: "showcase",
    note: "The perspective floor: a grid on a plane that recedes to a horizon and creeps toward the viewer — a hero with a ground",
    tags: ['background', 'grid', 'plane', 'perspective', 'floor', 'scene', 'horizon'],
    box: { width: 260, height: 128, borderRadius: 8, background: "#1c1b19", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "position:relative;display:flex;align-items:center;justify-content:center",
      html: "<span style='position:relative;z-index:2;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:11.5px;color:#b0aea5'>A floor that recedes</span>" },
    options: { size: 34, durationMs: 3600, tilt: 62, fade: 55 }
  },

  {
    name: "Gooey Search",
    style: "gooeymorph",
    group: "forms",
    motion: "state",
    note: "A round search button that unwinds into a field and folds back on Escape — the shape changes, not just the width",
    tags: ['search', 'morph', 'gooey', 'button', 'expand', 'shape'],
    box: { width: 248, height: 100, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { placeholder: "Search the catalog…", width: 192, durationMs: 460 }
  },

  {
    name: "Corner Brackets",
    style: "cornerbrackets",
    group: "cards",
    motion: "micro",
    note: "Four corner brackets growing from their dots when the pointer arrives — the cheapest way to say 'this panel is the target'",
    tags: ['corner', 'brackets', 'hover', 'target', 'frame', 'focus'],
    box: { width: 232, height: 116, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;padding:0", boxSizing: "border-box" },
    options: { length: 14, thickness: 1.5, dots: true }
  },

  {
    name: "Scatter Settle",
    style: "scattersettle",
    group: "transitions",
    motion: "state",
    note: "Photos arrive scattered and rotated, then settle into a grid as the section comes into view — the scattered state is the initial state, so nothing jumps",
    tags: ['scatter', 'gallery', 'settle', 'entrance', 'grid', 'photos'],
    box: { width: 260, height: 136, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:8px",
      html: "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#33312c'></span>" +
            "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#45423a'></span>" +
            "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#33312c'></span>" +
            "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#45423a'></span>" +
            "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#33312c'></span>" +
            "<span class='tl-sct' style='display:block;height:34px;border-radius:6px;background:#45423a'></span>" },
    options: { rot: 8, offset: 24, durationMs: 620, staggerMs: 70, threshold: 0.2 }
  },

  {
    name: "Stacking Cards",
    style: "stackcards",
    group: "transitions",
    motion: "functional",
    note: "Cards pin as you scroll, the ones behind shrink and dim, and the next slides over them — a deck being dealt",
    tags: ['stack', 'cards', 'scroll', 'sticky', 'deck', 'section'],
    box: { width: 260, height: 136, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "padding:8px;overflow:auto",
      html: "<div class='tl-sc-box' style='height:100%;overflow:auto'>" +
            "<div class='tl-sc-card' style='height:44px;border-radius:6px;background:#262420;margin-bottom:8px;display:flex;align-items:center;padding:0 10px;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>One</div>" +
            "<div class='tl-sc-card' style='height:44px;border-radius:6px;background:#33312c;margin-bottom:8px;display:flex;align-items:center;padding:0 10px;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Two</div>" +
            "<div class='tl-sc-card' style='height:44px;border-radius:6px;background:#33312c;margin-bottom:8px;display:flex;align-items:center;padding:0 10px;font-family:var(--pg-font-head,Poppins,Arial,sans-serif);font-size:10.5px'>Three</div>" +
            "<div style='height:120px'></div></div>" },
    options: { sticky: 0, scaleStep: 0.05, fadeStep: 0.15 }
  },
  {
    name: "Illuminated Sentence",
    style: "textilluminate",
    group: "text",
    motion: "functional",
    note: "One sentence that lights up word by word as it crosses the viewport — the reader's own scrolling drives the ramp, so the line arrives with them instead of on a timer. Reduced motion shows it lit",
    tags: ['text','scroll','illuminate','reveal','reading','paragraph','coupled'],
    box: {
      width: 340, height: 132, padding: 20, borderRadius: 8,
      background: "#1c1b19", color: "#faf9f5",
      html:
        "<p class='tti-line'>Motion should explain what changed, " +
        "where it came from and where it is going.</p>",
      styleCss: ".tti-line{margin:0;font:400 17px/1.55 Lora,Georgia,serif;letter-spacing:0.005em}"
    },
    options: {
      dim: 0.16,
      spread: 0.34
    }
  },
  {
    name: "Interactive Solid",
    style: "solid3d",
    group: "scenes",
    motion: "showcase",
    note: "A real mesh in WebGL: icosahedron, sphere, torus or box, lit by a key light and a studio sky, in matte, metal, glass or wire. Drag it to turn it — it carries momentum — and it tips as the page scrolls",
    tags: ['3d','webgl','object','mesh','metal','glass','wireframe','rotate','drag','solid'],
    box: {
      width: 320, height: 260, borderRadius: 8,
      background: "#141413",
      styleCss: "position:relative;overflow:hidden"
    },
    options: {
      shape: "icosahedron",
      material: "metal",
      detail: 2,
      speed: 0.2,
      light: 1,
      zoom: 1.05
    }
  },

  {
    name: "Shuffle",
    style: "shuffle",
    group: "data",
    motion: "state",
    note: "A list that reorders itself with a FLIP glide — items travel to their new spots instead of jumping, so the reorder reads as a decision",
    tags: ['shuffle', 'reorder', 'flip', 'list', 'queue', 'leaderboard', 'priority'],
    box: {
      width: 220, height: 140, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<div class='tsf-demo' style='width:186px;display:flex;flex-direction:column;gap:5px'>" +
        "<div style='display:flex;align-items:center;gap:8px;background:#262420;border:1px solid #33312c;border-radius:6px;padding:7px 10px'>" +
        "<span style='width:5px;height:5px;border-radius:50%;background:#45423a;flex:none'></span>" +
        "<span style='font:400 11.5px/1 Lora,Georgia,serif;color:#faf9f5'>Fix login race</span></div>" +
        "<div style='display:flex;align-items:center;gap:8px;background:#262420;border:1px solid #33312c;border-radius:6px;padding:7px 10px'>" +
        "<span style='width:5px;height:5px;border-radius:50%;background:#45423a;flex:none'></span>" +
        "<span style='font:400 11.5px/1 Lora,Georgia,serif;color:#b0aea5'>Ship v0.2.0</span></div>" +
        "<div style='display:flex;align-items:center;gap:8px;background:#262420;border:1px solid #33312c;border-radius:6px;padding:7px 10px'>" +
        "<span style='width:5px;height:5px;border-radius:50%;background:#45423a;flex:none'></span>" +
        "<span style='font:400 11.5px/1 Lora,Georgia,serif;color:#b0aea5'>Audit tokens</span></div>" +
        "<div style='display:flex;align-items:center;gap:8px;background:#262420;border:1px solid #33312c;border-radius:6px;padding:7px 10px'>" +
        "<span style='width:5px;height:5px;border-radius:50%;background:#45423a;flex:none'></span>" +
        "<span style='font:400 11.5px/1 Lora,Georgia,serif;color:#8f8d84'>Write changelog</span></div></div>"
    },
    options: { intervalMs: 2600, durationMs: 480, moveFrom: "last" }
  },

  {
    name: "Hover Actions",
    style: "hoveractions",
    group: "data",
    motion: "micro",
    note: "A row reveals its own controls at the trailing edge on hover or focus — the actions were always there; a clean layout just was not showing them",
    tags: ['hover', 'actions', 'row', 'edit', 'delete', 'table', 'reveal'],
    box: {
      width: 240, height: 128, borderRadius: 8,
      styleCss: "display:flex;flex-direction:column;justify-content:center;gap:5px;padding:0 14px",
      html: "<div class='tha-demo' style='display:flex;flex-direction:column;gap:5px'>" +
        filerow("Quarterly report.pdf", "2.1 MB") +
        filerow("Brand refresh.key", "18.4 MB") +
        filerow("Contract draft.docx", "96 KB") + "</div>"
    },
    options: {
      durationMs: 140,
      actions: [
        { label: "Download", icon: "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/><polyline points='7 10 12 15 17 10'/><line x1='12' y1='15' x2='12' y2='3'/></svg>" },
        { label: "Rename", icon: "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z'/></svg>" },
        { label: "Delete", icon: "<svg viewBox='0 0 24 24' width='14' height='14' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='3 6 5 6 21 6'/><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'/></svg>" }
      ]
    }
  },

  {
    name: "Drag Handle",
    style: "draghandle",
    group: "buttons",
    motion: "functional",
    note: "A six-dot grip that marks the element as draggable — pointer drags, arrow keys nudge, release settles with a spring; the affordance, not the reorder",
    tags: ['drag', 'handle', 'grip', 'move', 'reorder', 'affordance', 'dragging'],
    box: {
      width: 220, height: 108, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center;position:relative;overflow:visible",
      html: "<div class='tdh-demo' style='position:relative;width:170px;padding:11px 13px;background:#262420;border:1px solid #33312c;border-radius:8px'>" +
        "<div style='font:500 10.5px/1 Poppins,Arial,sans-serif;letter-spacing:0.04em;color:#8f8d84;margin-bottom:5px'>PHASE 2 — IN PROGRESS</div>" +
        "<div style='font:400 12px/1.4 Lora,Georgia,serif;color:#faf9f5'>Ship the block-groups gate</div>" +
        "<div style='display:flex;gap:5px;margin-top:8px'>" +
        "<span style='width:18px;height:18px;border-radius:50%;background:#788c5d;display:inline-flex;align-items:center;justify-content:center'><svg width='9' height='9' viewBox='0 0 24 24' fill='none' stroke='#0f0e0d' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'><path d='M20 6L9 17l-5-5'/></svg></span>" +
        "<span style='width:18px;height:18px;border-radius:50%;background:#33312c;display:inline-flex;align-items:center;justify-content:center;color:#8f8d84;font:600 9px/1 Poppins,Arial,sans-serif'>2</span>" +
        "<span style='width:18px;height:18px;border-radius:50%;background:#33312c;display:inline-flex;align-items:center;justify-content:center;color:#8f8d84;font:600 9px/1 Poppins,Arial,sans-serif'>3</span></div></div>"
    },
    options: { axis: "both", durationMs: 260 }
  },

  {
    name: "Speed Dial",
    style: "speeddial",
    group: "overlays",
    motion: "state",
    note: "A trigger that fans its actions out along one direction with staggered scale-in — each emerges from the button's edge a beat after the last, and the close reverses the stagger",
    tags: ['speeddial', 'fab', 'actions', 'fan', 'stagger', 'trigger', 'menu'],
    box: {
      width: 220, height: 140, borderRadius: 8,
      styleCss: "display:flex;align-items:flex-end;justify-content:center;padding-bottom:12px"
    },
    options: { actions: ["Edit", "Duplicate", "Delete"], trigger: "+", direction: "up", durationMs: 300, restMs: 1600 }
  },

  {
    name: "Swap",
    style: "swap",
    group: "transitions",
    motion: "state",
    note: "Two panels trading places — the leaving one accelerates out and fades, the arriving one decelerates in; the log-in / sign-up flip",
    tags: ['swap', 'panels', 'flip', 'sign in', 'sign up', 'wizard', 'transition'],
    box: {
      width: 220, height: 140, borderRadius: 8,
      styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<div class='tsw-demo' style='position:relative;width:184px;height:100px'>" +
        "<div style='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;background:#262420;border:1px solid #33312c;border-radius:8px'>" +
        "<span style='font:600 12px/1 Poppins,Arial,sans-serif;color:#faf9f5'>Welcome back</span>" +
        "<span style='font:400 10.5px/1 Lora,Georgia,serif;color:#8f8d84'>Sign in to continue</span></div>" +
        "<div style='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;background:#262420;border:1px solid #33312c;border-radius:8px'>" +
        "<span style='font:600 12px/1 Poppins,Arial,sans-serif;color:#faf9f5'>Create account</span>" +
        "<span style='font:400 10.5px/1 Lora,Georgia,serif;color:#8f8d84'>Start your first project</span></div></div>"
    },
    options: { axis: "x", exitMs: 170, durationMs: 300, restMs: 2600 }
  },

  {
    name: "Read More",
    style: "readmore",
    group: "text",
    motion: "state",
    note: "A text block clamped to three lines with a fade on the cut edge — expanding releases the clamp, because the page is making room for content the reader asked for",
    tags: ['readmore', 'truncate', 'clamp', 'expand', 'disclosure', 'text'],
    box: {
      width: 240, height: 244, borderRadius: 8,
      styleCss: "display:flex;flex-direction:column;justify-content:flex-start;padding:14px 16px",
      html: "<div class='trm-demo' style='font:400 12px/1.55 Lora,Georgia,serif;color:#b0aea5'>The tunnel is the same lattice whichever way the page scrolls. Forward: once a cube is safely behind the camera, push it out to the far end. Backward: pulling an over-far cube back by the same tunnel length keeps the lattice honest with what you scrolled past. Nothing is copied — the pattern is studied, the implementation is ours.</div>"
    },
    options: { lines: 3, durationMs: 320 }
  }
);
})(typeof window !== "undefined" ? window : this);
