# cards-wave1.py — appends the wave-1 cards, their types and the arrival list.
import io

def read(p): return io.open(p, encoding="utf-8").read()
def write(p, s): io.open(p, "w", encoding="utf-8", newline="\n").write(s)

D = "font-family:var(--pg-font-head,Poppins,Arial,sans-serif);"
B = "font-family:var(--pg-font-body,Lora,Georgia,serif);"

CARDS = r'''
  {
    name: "Status Dot",
    style: "statusdot",
    motion: "state",
    note: "One dot, four states: online, busy, away, offline. It never pulses — the colour and the word carry the meaning, so a roster of twenty stays readable",
    tags: ['status','presence','dot','online','busy','away','indicator'],
    box: {
      width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;gap:14px",
      html: "<span class='tl-sd' data-state='online' style='display:inline-flex;align-items:center;gap:7px;" + D + "font-size:11.5px;color:#b0aea5'>Online</span>" +
            "<span class='tl-sd' data-state='busy' style='display:inline-flex;align-items:center;gap:7px;" + D + "font-size:11.5px;color:#b0aea5'>Busy</span>" +
            "<span class='tl-sd' data-state='away' style='display:inline-flex;align-items:center;gap:7px;" + D + "font-size:11.5px;color:#b0aea5'>Away</span>"
    },
    mount: ".tl-sd",
    options: { state: "online", ring: true }
  },

  {
    name: "Inline Alert",
    style: "alert",
    motion: "micro",
    note: "The accent edge draws top to bottom once, then the message just sits there — an alert is information, not an event",
    tags: ['alert','callout','notice','warning','inline','message'],
    box: { width: 268, height: 112, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", padding: "18px 18px" },
    options: { tone: "warning", title: "Card expires in 3 days", text: "Update your payment method to keep publishing.", durationMs: 460 },
    mount: ".orbit-loader-alert"
  },

  {
    name: "Card Lift",
    style: "lift",
    motion: "micro",
    note: "Hover or focus and the card rises four pixels into a deeper shadow — the smallest possible 'this is a thing you can open'",
    tags: ['lift','hover','card','shadow','raise','hover-state'],
    box: {
      width: 230, height: 140, borderRadius: 10, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", padding: "18px 20px",
      html: "<div style='" + D + "font-size:12.5px;font-weight:600'>Q3 report</div>" +
            "<div style='margin-top:5px;" + B + "font-size:11.5px;line-height:1.55;color:#b0aea5'>Twelve pages, updated an hour ago.</div>"
    },
    mount: ".orbit-loader-lift, .pg-stage > div",
    options: { rise: 4, scale: 1.012, spring: 220 }
  },

  {
    name: "Link Underline",
    style: "linkunderline",
    motion: "micro",
    note: "The underline draws in from the left on hover and on keyboard focus alike — one class, so a keyboard user never loses the affordance",
    tags: ['link','underline','hover','focus','text','affordance'],
    box: {
      width: 260, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center",
      html: "<a class='tl-lu' href='#' onclick='return false' style='" + D + "font-size:13px;color:#d97757;cursor:pointer'>Read the changelog</a>"
    },
    mount: ".tl-lu",
    options: { durationMs: 240, thickness: 1.5, from: "left" }
  },

  {
    name: "Audio Bars",
    style: "ticker",
    motion: "functional",
    note: "Five bars out of step, reporting a stream that is actually playing — distinct from the typing dots (a wave) and the marquee (content travelling)",
    tags: ['audio','equalizer','bars','playing','stream','ticker'],
    box: { width: 200, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#d97757", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { bars: 5, durationMs: 900, staggerMs: 90 }
  },

  {
    name: "Trend Spark",
    style: "sparkline",
    motion: "showcase",
    note: "A twelve-point line that draws itself left to right once, under a faint fill — the shape is the information, the draw only confirms it is fresh",
    tags: ['sparkline','chart','trend','graph','mini','data'],
    box: { width: 220, height: 108, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#788c5d", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { values: [4, 6, 5, 9, 7, 11, 10, 14, 12, 16, 15, 19], width: 150, height: 44, durationMs: 780, area: true }
  },

  {
    name: "Level Meter",
    style: "meter",
    motion: "state",
    note: "A quantity, not a goal: the bar fills once to where the value sits and turns warm past 70 and red past 90",
    tags: ['meter','level','gauge','bar','capacity','usage'],
    box: { width: 250, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#faf9f5", padding: "22px 20px" },
    options: { value: 68, thickness: 7, durationMs: 620, label: "Storage used" },
    mount: ".orbit-loader-meter"
  },

  {
    name: "Progress Ring",
    style: "progressring",
    motion: "state",
    note: "The arc closes as the value rises, with the number inside — a tile-sized determinate progress where a line would be too wide",
    tags: ['progress','ring','circular','determinate','arc','percent'],
    box: { width: 200, height: 132, borderRadius: 8, background: "#262420", border: "1px solid #33312c", color: "#6a9bcc", styleCss: "display:flex;align-items:center;justify-content:center" },
    options: { value: 72, size: 62, thickness: 5, durationMs: 720, label: "Upload progress", showValue: true }
  },

  {
    name: "Count Badge",
    style: "notificationbadge",
    motion: "micro",
    note: "The count bumps once when it changes and then rests — a badge that breathes forever is a demand, a badge that bumps is news",
    tags: ['badge','count','notification','unread','bump','dot'],
    box: {
      width: 230, height: 104, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#b0aea5", styleCss: "display:flex;align-items:center;justify-content:center;gap:26px",
      html: "<span class='tl-nb' style='display:inline-flex;width:34px;height:34px;border-radius:9px;background:#1c1b19;border:1px solid #33312c;align-items:center;justify-content:center;color:#b0aea5'>" +
            "<svg viewBox='0 0 24 24' width='17' height='17' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M4 4h16v12H5.2L3 18.5V4z'/></svg></span>"
    },
    mount: ".tl-nb",
    options: { count: 3, max: 99, durationMs: 260 }
  },

  {
    name: "Countdown",
    style: "countdown",
    motion: "functional",
    note: "Reads the clock instead of decrementing a variable, so a tab throttled in the background still shows the right time; the last ten seconds turn warm",
    tags: ['countdown','timer','clock','expiry','seconds','resend'],
    box: {
      width: 240, height: 96, borderRadius: 8, background: "#262420", border: "1px solid #33312c",
      color: "#faf9f5", styleCss: "display:flex;align-items:center;justify-content:center;gap:8px",
      html: "<span style='" + D + "font-size:11px;color:#8f8d84'>Resend in</span>"
    },
    options: { seconds: 12, format: "mm:ss", warnAt: 10 },
    mount: ".orbit-loader-countdown"
  },

  {
    name: "Rotating Quote",
    style: "quotefade",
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
    mount: ".orbit-loader-quotefade"
  },
'''

p = "animations/components.js"
s = read(p)
# append before the final ");" of list.push(
idx = s.rstrip().rfind(");")
assert idx > 0
s = s[:idx] + CARDS.lstrip("\n") + ");\n" + s[idx + 2:].lstrip("\n")
write(p, s)

# types
DTS = r'''
export const StatusDotLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    dot: HTMLElement; state(): string; set(state: "online" | "busy" | "away" | "offline"): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    dot: HTMLElement; state(): string; set(state: "online" | "busy" | "away" | "offline"): void;
  };
};
export const AlertLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    play(): void; setText(next: string): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    play(): void; setText(next: string): void;
  };
};
export const LiftLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    lift(): void; settle(): void; isLifted(): boolean;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    lift(): void; settle(): void; isLifted(): boolean;
  };
};
export const LinkUnderlineLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { isActive(): boolean };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & { isActive(): boolean };
};
export const TickerLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    bars: HTMLElement[]; start(): void; stop(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    bars: HTMLElement[]; start(): void; stop(): void;
  };
};
export const SparklineLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    svg: SVGSVGElement; play(): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    svg: SVGSVGElement; play(): void;
  };
};
export const MeterLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    fill: HTMLElement; value(): number; set(next: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    fill: HTMLElement; value(): number; set(next: number): void;
  };
};
export const ProgressRingLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    arc: SVGCircleElement; value(): number; set(next: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    arc: SVGCircleElement; value(): number; set(next: number): void;
  };
};
export const NotificationBadgeLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    badge: HTMLElement; value(): number; set(next: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    badge: HTMLElement; value(): number; set(next: number): void;
  };
};
export const CountdownLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    start(): void; stop(): void; remaining(): number; set(seconds: number): void;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    start(): void; stop(): void; remaining(): number; set(seconds: number): void;
  };
};
export const QuoteFadeLoader: {
  create(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    next(): void; start(): void; stop(): void; index(): number;
  };
  wrap(el: HTMLElement | string, options?: LoaderOptions): LoaderController & {
    next(): void; start(): void; stop(): void; index(): number;
  };
};
'''
p = "src/index.d.ts"
s = read(p)
write(p, s.rstrip("\n") + "\n" + DTS.lstrip("\n"))

# arrival list: live sources keep playing on a gated card
p = "playground/js/pg-interact.js"
s = read(p)
s = s.replace("var ARRIVAL = { flip: 1, typewriter: 1, countup: 1, avatar: 1, reveal: 1, textrotate: 1, beams: 1 };",
              "var ARRIVAL = { flip: 1, typewriter: 1, countup: 1, avatar: 1, reveal: 1, textrotate: 1, beams: 1,\n"
              "    ticker: 1, countdown: 1, quotefade: 1, progressring: 1 };", 1)
write(p, s)
print("cards + types + arrival done")
