/*!
 * TraceLoop — LOOPING ANIMATION CONFIGS (playground data).
 *
 * Looping configs on plain circle/underline paths. Shape-generator
 * demos (letters, words, boxes, polygons) live in looping-shapes.js.
 *
 * Part of the old animations.js, split one playground section per file
 * under the 400-line ceiling; looping itself is two files split by where
 * the path comes from. Each file pushes onto the shared
 * window.ORBIT_ANIMATIONS list in load order.
 */
(function (global) {
  "use strict";
  var list = global.ORBIT_ANIMATIONS = global.ORBIT_ANIMATIONS || [];
  list.push(
  {
    name: "Orbit Ring",
    style: "orbit",
    group: "loaders",
    motion: "showcase",
    note: "A circle with an inset gap, so the segment never touches the edge",
    tags: ['ring','circle','spinner','orbit'],
    box: { width: 72, height: 72 },
    options: {
      d: { shape: "circle", args: [72] },
      viewBox: "0 0 72 72",
      durationMs: 1600,
      offset: 6,
      strokeWidth: 3.5,
      color: "#faf9f5",
      guideOpacity: 0.35
    }
  },

  {
    name: "Underline Sweep",
    style: "orbit",
    group: "loaders",
    motion: "showcase",
    note: "A progress line sweeping back and forth under content",
    box: { width: 120, height: 16 },
    options: {
      d: { shape: "underline", args: [120, 3] },
      viewBox: "0 0 120 12",
      durationMs: 1600,
      segmentFraction: 0.4,
      direction: "reverse",
      strokeWidth: 3,
      color: "#868583",
      guideOpacity: 0.3
    }
  },

  {
    name: "Gold Dot",
    style: "dot",
    group: "loaders",
    motion: "showcase",
    note: "A single gold bead orbiting a faint circle",
    box: { width: 72, height: 72 },
    options: {
      d: { shape: "circle", args: [72] },
      viewBox: "0 0 72 72",
      durationMs: 1600,
      color: "#868583",
      dotRadius: 4,
      guideOpacity: 0.35
    }
  },

  {
    name: "Typing Dots",
    style: "typing",
    group: "loaders",
    motion: "showcase",
    note: "The chat indicator: dots take turns rising and falling",
    tags: ['typing','chat','dots','message','indicator'],
    box: { width: 112, height: 44 },
    options: {
      dots: 3,
      durationMs: 1000,
      staggerMs: 180,
      color: "#faf9f5"
    }
  },

  {
    name: "Ripple",
    style: "ripple",
    group: "loaders",
    motion: "showcase",
    note: "Rings are born at the center, grow outward and fade — tune the ring count, tempo and start scale from calm to busy",
    box: { width: 72, height: 72 },
    options: {
      rings: 3,
      durationMs: 1800,
      strokeWidth: 4,
      color: "#faf9f5"
    }
  },

  {
    name: "Radar Tick",
    style: "orbit",
    group: "loaders",
    motion: "showcase",
    note: "One short bold dash sprinting the circle \u2014 radar sweep energy",
    box: { width: 72, height: 72 },
    options: {
      d: { shape: "circle", args: [72] },
      viewBox: "0 0 72 72",
      durationMs: 1000,
      segmentFraction: 0.08,
      strokeWidth: 5,
      color: "#faf9f5",
      guideOpacity: 0.3
    }
  },

  {
    name: "Solar System",
    style: "dot",
    group: "loaders",
    motion: "showcase",
    note: "Three dots in formation on one orbit \u2014 the dots option at work",
    box: { width: 84, height: 84 },
    options: {
      d: { shape: "circle", args: [84] },
      viewBox: "0 0 84 84",
      durationMs: 2600,
      dots: 3,
      dotRadius: 3,
      color: "#989795",
      guideOpacity: 0.35
    }
  },

  {
    name: "Bee Line",
    style: "dot",
    group: "loaders",
    motion: "showcase",
    note: "Four gold dots shuttling back and forth along a line",
    box: { width: 160, height: 16 },
    options: {
      d: { shape: "underline", args: [160, 4] },
      viewBox: "0 0 160 12",
      durationMs: 2000,
      direction: "reverse",
      dots: 4,
      dotRadius: 3.5,
      color: "#868583",
      guideOpacity: 0.3
    }
  },

  {
    name: "Metronome",
    style: "orbit",
    group: "loaders",
    motion: "showcase",
    note: "The crawler doesn't glide \u2014 it ticks between twelve positions",
    box: { width: 72, height: 72 },
    options: {
      d: { shape: "circle", args: [72] },
      viewBox: "0 0 72 72",
      durationMs: 2400,
      steps: 12,
      strokeWidth: 3.5,
      color: "#faf9f5",
      guideOpacity: 0.3
    }
  },

  {
    name: "Moth",
    style: "dot",
    group: "loaders",
    motion: "showcase",
    note: "The dot flutters toward and away from the path, along its normal",
    box: { width: 84, height: 84 },
    options: {
      d: { shape: "circle", args: [84] },
      viewBox: "0 0 84 84",
      durationMs: 2400,
      wobble: 6,
      wobbleCycles: 3,
      dotRadius: 3,
      color: "#989795",
      guideOpacity: 0.35
    }
  },

  {
    name: "Relay",
    style: "dot",
    group: "loaders",
    motion: "showcase",
    note: "Six dots on the track, one baton \u2014 the light passes dot to dot",
    box: { width: 84, height: 84 },
    options: {
      d: { shape: "circle", args: [84] },
      viewBox: "0 0 84 84",
      durationMs: 2400,
      dots: 6,
      relay: true,
      dotRadius: 3.5,
      color: "#faf9f5",
      guideOpacity: 0.35
    }
  },
  {
    name: "Pulse Halo",
    style: "pulse",
    group: "loaders",
    motion: "showcase",
    note: "A ring that breathes in place \u2014 swell and soften on the spot, with a steady center dot to anchor the eye",
    tags: ['pulse','ring','breathing','halo','avatar'],
    box: { width: 84, height: 84 },
    options: { rings: 2, durationMs: 2000, color: "#faf9f5" }
  },
  {
    name: "Pulse Badge",
    style: "pulse",
    group: "loaders",
    motion: "showcase",
    note: "The same breath at badge scale \u2014 rings only, no dot, for status dots and idle markers",
    tags: ['pulse','badge','halo','ring','notification'],
    box: { width: 48, height: 48 },
    options: { rings: 2, durationMs: 1800, strokeWidth: 6, dot: false, maxOpacity: 0.55, color: "#868583" }
  },
  {
    name: "Chase Triple",
    style: "chase",
    group: "loaders",
    motion: "showcase",
    note: "Three short dashes in formation around a circle \u2014 the multi-runner take on the chasing segment",
    tags: ['chase','dashes','segments','orbit'],
    box: { width: 84, height: 84 },
    options: {
      d: { shape: "circle", args: [84] },
      viewBox: "0 0 84 84",
      segments: 3, segmentFraction: 0.14,
      durationMs: 1600, color: "#989795", guideOpacity: 0.3
    }
  },
  {
    name: "Chase Word",
    style: "chase",
    group: "loaders",
    motion: "showcase",
    note: "A four-dash formation sweeping a drawn word \u2014 extra runners keep long paths always in motion",
    tags: ['chase','text','word','dashes'],
    box: { width: 240, height: 76 },
    options: {
      d: { shape: "text", args: ["LOOP", 40, 6] },
      segments: 4, segmentFraction: 0.05,
      durationMs: 2600, strokeWidth: 2.5,
      color: "#faf9f5", guideOpacity: 0.3
    }
  },
  {
    name: "Skeleton Shimmer",
    style: "skeleton",
    group: "loaders",
    motion: "functional",
    note: "Gray placeholder blocks stand in for loading content while a highlight band sweeps each one, staggered — the classic content-is-coming state",
    tags: ['skeleton','shimmer','placeholder','loading','content','facebook'],
    box: { width: 260, height: 120, padding: 16 },
    options: {
      rows: 3,
      avatar: true,
      durationMs: 1400,
      staggerMs: 180
    }
  },
  {
    name: "Logo Ticker",
    style: "marquee",
    group: "loaders",
    motion: "showcase",
    note: "Content scrolls past endlessly \u2014 the track carries two copies and travels exactly half its width per loop, so the wrap is invisible. Hover pauses it; the edges fade so the loop reads as endless",
    tags: ['marquee','ticker','scroll','logos','announcement','feed'],
    box: {
      width: 320, height: 64, borderRadius: 8, color: '#b0aea5',
      display: "flex", alignItems: "center", padding: "0 4px",
      html:
        "<span class='tmq-item' style='font:600 13px/1 Poppins,Arial,sans-serif;letter-spacing:0.02em;color:#8f8d84;white-space:nowrap'>Acme</span>" +
        "<span class='tmq-item' style='font:600 13px/1 Poppins,Arial,sans-serif;letter-spacing:0.02em;color:#8f8d84;white-space:nowrap'>Vertice</span>" +
        "<span class='tmq-item' style='font:600 13px/1 Poppins,Arial,sans-serif;letter-spacing:0.02em;color:#8f8d84;white-space:nowrap'>Northwind</span>" +
        "<span class='tmq-item' style='font:600 13px/1 Poppins,Arial,sans-serif;letter-spacing:0.02em;color:#8f8d84;white-space:nowrap'>Sable &amp; Co</span>" +
        "<span class='tmq-item' style='font:600 13px/1 Poppins,Arial,sans-serif;letter-spacing:0.02em;color:#8f8d84;white-space:nowrap'>Kite Labs</span>",
      styleCss: "overflow:hidden"
    },
    options: {
      speed: 70,
      gap: 34,
      pauseOnHover: true
    }
  },
  {
    name: "Velocity Row",
    style: "scrollvelocity",
    group: "loaders",
    motion: "functional",
    note: "A row that answers the page: it drifts at its own pace and picks up speed in the direction you scroll, then eases back. Coupled to the reader, not to a timer — scroll up and it reverses",
    tags: ['velocity','scroll','marquee','coupled','row','feed','interactive'],
    box: {
      width: 340, height: 72, borderRadius: 8, color: '#b0aea5',
      display: "flex", alignItems: "center", padding: "0 6px",
      html:
        "<span class='tsv-item'>Northwind</span>" +
        "<span class='tsv-item'>Sable &amp; Co</span>" +
        "<span class='tsv-item'>Kite Labs</span>" +
        "<span class='tsv-item'>Acme</span>",
      styleCss: ".tsv-item{font:600 13px/1 Poppins,Arial,sans-serif;letter-spacing:0.02em;color:#8f8d84;white-space:nowrap}"
    },
    options: {
      speed: 42,
      reactivity: 1.8,
      gap: 36
    }
  },
  {
    name: "Gyroscope",
    style: "gyro",
    group: "loaders",
    motion: "functional",
    note: "Concentric rings tumbling about their own axes with dots riding each one — the far side of every ring sinks into the page, so it reads as a machine in depth, not a drawn spinner",
    tags: ['gyroscope','rings','3d','webgl','spin','loader','depth'],
    box: {
      width: 132, height: 132, borderRadius: 8, background: "#141413",
      border: "1px solid #33312c"
    },
    options: { rings: 3, speed: 1, dots: true, zoom: 1 }
  }
  );
})(typeof window !== "undefined" ? window : this);
