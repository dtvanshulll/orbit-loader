/*
 * classify-motion — one-off migration that stamps a `motion:` classification
 * onto every animation config, derived from the item's style, its parts and
 * the section it lands in. After this runs, scripts/audit-catalog.js can
 * enforce that every item declares what its motion is *for*.
 *
 * Mapping (see docs/design/MOTION_AND_COMPONENT_QUALITY_RULES.md):
 *   showcase   — motion is the product: loops, orbits, pulses, effects
 *   functional — motion reports real work: loaders, progress, drag, steps
 *   state      — motion explains a state change: dialog, dropdown, toast...
 *   micro      — short feedback only: button, switch, input, checkbox...
 *   static     — no animation; the item is finished UI
 */
const fs = require("fs");
const path = require("path");

const SHOWCASE = new Set([
  "orbit", "dot", "pulse", "chase", "ripple", "typing", "handshake",
  "shuffle", "countup", "zoom", "highlight", "skeleton", "marquee", "pathwipe"
]);
const FUNCTIONAL = new Set(["progress", "stepper", "timeline", "slider", "skeleton"]);
const STATE = new Set([
  "modal", "drawer", "dropdown", "toast", "banner", "swap", "route",
  "accordion", "tab", "page", "tooltip", "command", "flip", "like", "otp"
]);
const MICRO = new Set([
  "button", "switch", "checkbox", "radio", "input", "search", "shake",
  "shimmer", "rating", "tilt", "avatar", "pagination", "typewriter"
]);

function classify(cfg) {
  if (cfg.motion) return cfg.motion;
  const styles = [cfg.style];
  for (const p of cfg.parts || []) styles.push(p.style);
  // a block is judged by its primary style, not by every part it composes
  const primary = cfg.style;
  if (FUNCTIONAL.has(primary)) return "functional";
  if (STATE.has(primary)) return "state";
  if (MICRO.has(primary)) return "micro";
  if (SHOWCASE.has(primary)) return "showcase";
  for (const s of styles) {
    if (FUNCTIONAL.has(s)) return "functional";
    if (STATE.has(s)) return "state";
    if (MICRO.has(s)) return "micro";
    if (SHOWCASE.has(s)) return "showcase";
  }
  return "static";
}

const dir = path.join(__dirname, "..", "animations");
let changed = 0;
let total = 0;

for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".js"))) {
  const full = path.join(dir, file);
  let src = fs.readFileSync(full, "utf8");
  const stub = { ORBIT_ANIMATIONS: [] };
  try {
    new Function("window", src)(stub);
  } catch (e) {
    console.error("skip (does not evaluate):", file, e.message);
    continue;
  }
  for (const cfg of stub.ORBIT_ANIMATIONS) {
    total++;
    if (cfg.motion) continue;
    const motion = classify(cfg);
    // Stamp it right after the style/note pair so the file still reads top-down.
    const nameLine = `name: ${JSON.stringify(cfg.name)}`;
    const idx = src.indexOf(nameLine);
    if (idx < 0) continue;
    const styleIdx = src.indexOf("\n    style:", idx);
    if (styleIdx < 0) continue;
    const lineEnd = src.indexOf("\n", styleIdx + 1);
    const insert = `\n    motion: "${motion}",`;
    src = src.slice(0, lineEnd) + insert + src.slice(lineEnd);
    changed++;
  }
  fs.writeFileSync(full, src);
}

console.log(`classified ${changed} of ${total} configs`);
