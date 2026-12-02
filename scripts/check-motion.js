/*!
 * check-motion — the motion-hygiene gate (npm test).
 *
 * The re-audit found the drift this gate keeps out: 13 different easing
 * curves hardcoded across 78 style files against a doc that promised three
 * tokens; a token documented but never defined (--tl-ease-sweep would
 * silently drop any declaration that used it); magic-wait timeouts guessing
 * when an animation finished; and durations scattered through the gap
 * between the doc's bands. What it enforces:
 *
 *   1. easings  — only the six canonical curves may appear in src/styles;
 *                 src/css uses var(--tl-ease-*) and never a raw bezier
 *                 (base.css is the one place definitions live)
 *   2. tokens   — every var(--tl-ease-*) used must be defined in base.css
 *   3. durations— within DESIGN.md's tiers (fast 120-250, micro 260-380,
 *                 medium 400-700, slow 2000-6000) or the documented
 *                 exception list
 *   4. loops    — an infinite animate() must have a .cancel() in its file
 *   5. waits    — no magic-wait setTimeouts guessing animation completion
 *                 (the documented demo/tick timers are whitelisted)
 */
"use strict";
var fs = require("fs"), path = require("path");

var CANON = [
  "cubic-bezier(0.2, 0, 0.2, 1)",
  "cubic-bezier(0.65, 0, 0.35, 1)",
  "cubic-bezier(0.45, 0, 0.55, 1)",
  "cubic-bezier(0.22, 1, 0.36, 1)",
  "cubic-bezier(0.34, 1.56, 0.64, 1)",
  "cubic-bezier(0.4, 0, 1, 1)"
];
// file -> allowed magic-wait timers (ms), each a documented class:
// demo-restart beats, the countdown's own tick, reduced-motion sequencing
// beats (no animation runs, the timer just sequences the next step),
// press-release feedback, the terminal's command watchdog, and the
// data scroller's loadMore watchdog (same class: a consumer callback
// that may never resolve must not hold the UI hostage).
var WAIT_ALLOW = {
  "button-loader.js": [1600],
  "countdown-loader.js": [200],
  "progress-loader.js": [200, 700],
  "attachment-loader.js": [130],
  "chip-loader.js": [140],
  "dropdown-loader.js": [120],
  "iconbutton-loader.js": [120],
  "toaststack-loader.js": [160],
  "terminal-loader.js": [8000],
  "datascroller-loader.js": [8000]
};
// file -> allowed out-of-band durations (ms), each a documented class:
// drag/press micro-response snaps, control-scale loop periods (a small
// control's shimmer, caret or pending loop is shorter than a page
// loader's), and the blur-up image's deliberate slow reveal.
var DUR_ALLOW = {
  "coverflow.css": [80],
  "kbd.css": [90],
  "datascroller.css": [900],
  "terminal.css": [900],
  "input.css": [1100],
  "blurup.css": [1600]
};
var DUR_ALLOW_JS = {
  "coverflow-loader.js": [80],
  "button-loader.js": [900],
  "typewriter-loader.js": [1000]
};
var AMBIENT = { "aurora.css": 1, "rays.css": 1, "wavegrid.css": 1, "beams.css": 1, "gridplane.css": 1, "lightlines.css": 1, "particlefield.css": 1, "starfield.css": 1 };

function inBand(ms) {
  return (ms >= 120 && ms <= 250) || (ms >= 260 && ms <= 380) ||
    (ms >= 400 && ms <= 700) || (ms >= 2000 && ms <= 6000);
}

var fails = [];
var stylesDir = "src/styles", cssDir = "src/css";

var baseCss = fs.readFileSync(path.join(cssDir, "base.css"), "utf8");
var definedTokens = new Set();
for (var m of baseCss.matchAll(/--tl-ease-[a-z]+\s*:/g)) definedTokens.add(m[0].trim().replace(/\s*:$/, ""));

for (var f of fs.readdirSync(stylesDir)) {
  var s = fs.readFileSync(path.join(stylesDir, f), "utf8");
  for (var b of s.matchAll(/cubic-bezier\(([\d.,\s]+)\)/g)) {
    var full = "cubic-bezier(" + b[1].trim() + ")";
    if (CANON.indexOf(full) < 0) fails.push(f + ": non-canonical easing " + full);
  }
  for (var d of s.matchAll(/duration:\s*(\d+)/g)) {
    var ms = +d[1];
    if (inBand(ms)) continue;
    var allow = DUR_ALLOW_JS[f] || [];
    if (allow.indexOf(ms) >= 0) continue;
    fails.push(f + ": JS duration " + ms + "ms outside every tier (and not on the exception list)");
  }
  if ((s.match(/iterations:\s*Infinity/g) || []).length && !/\.cancel\(\)/.test(s)) {
    fails.push(f + ": infinite animate() with no .cancel() in the file");
  }
  var allowW = WAIT_ALLOW[f] || [];
  for (var w of s.matchAll(/setTimeout\([^,]*,\s*(\d{3,})\s*\)/gs)) {
    var wms = +w[1];
    if (allowW.indexOf(wms) >= 0) continue;
    fails.push(f + ": magic-wait setTimeout " + wms + "ms — chain to the animation's finish instead");
  }
}

var SHADOW_ALLOW = { "kbd.css": 1 }; // the keycap's hard bottom edge is structure
for (var f2 of fs.readdirSync(cssDir)) {
  var s2 = fs.readFileSync(path.join(cssDir, f2), "utf8");
  if (f2 === "base.css") continue;
  for (var sh of s2.matchAll(/box-shadow:[^;]*rgba\(0,\s*0,\s*0[^;]*;/g)) {
    if (!SHADOW_ALLOW[f2]) fails.push(f2 + ": raw elevation shadow — use var(--tl-shadow-soft|pop|modal)");
  }
  for (var b2 of s2.matchAll(/cubic-bezier\(/g)) {
    fails.push(f2 + ": raw cubic-bezier in CSS — use var(--tl-ease-*)");
  }
  for (var t of s2.matchAll(/var\((--tl-ease-[a-z]+)/g)) {
    if (!definedTokens.has(t[1])) fails.push(f2 + ": uses " + t[1] + " which base.css never defines");
  }
  var ambient = AMBIENT[f2] ? true : false;
  var noDelay = s2.replace(/(?:transition|animation)-delay:[^;]*;/g, "");
  for (var d2 of noDelay.matchAll(/(?:transition|animation)[^;]*?([\d.]+)(ms|s)\b[^;]*;/g)) {
    var v = Math.round(parseFloat(d2[1]) * (d2[2] === "s" ? 1000 : 1));
    if (v === 0 || inBand(v)) continue;
    var allow2 = DUR_ALLOW[f2] || [];
    if (allow2.indexOf(v) >= 0) continue;
    if (ambient && v >= 6000) continue; // documented ambient-loop exception
    fails.push(f2 + ": CSS duration " + v + "ms outside every tier (and not on the exception list)");
  }
}

if (fails.length) {
  console.log("MOTION FAIL — " + fails.length + " problem(s):");
  fails.forEach(function (x) { console.log("  - " + x); });
  process.exit(1);
}
console.log("MOTION OK — six canonical easings, durations in tier, no magic waits, tokens all defined, elevation tokenised");
