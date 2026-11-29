// Colour gate: one palette, one file.
//
// `src/css/base.css` is the only stylesheet allowed to write a colour down.
// Every other file reads `var(--tl-role)`, and every demo config stays inside
// the palette (or the ART list, which marks scene illustration).
//
// This is what makes the library re-themeable: change a value in base.css and
// every component follows, because no component kept a copy. A hex anywhere
// else means a component still holds its own colour, and the gate says so.
const fs = require("fs");
const path = require("path");

const TOKENS = new Set([
  // playground tokens (playground/css/base.css :root)
  "#1c1b19", "#201e1b", "#262420", "#33312c", "#45423a", "#0f0e0d", "#1b1a17",
  "#faf9f5", "#b0aea5", "#8f8d84", "#d97757", "#e08b6d", "#6a9bcc", "#788c5d",
  // library tints used by the styles themselves
  // the monochrome status ramp: warm greys that keep the semantics (and keep
  // the contrast they had) without carrying a hue
  "#989795", "#868583", "#82817f", "#939290", "#b4b3b1", "#adacaa", "#c3c2c0",
  "#a8a7a5", "#b2b1af", "#656462", "#6d6c6a", "#e2e1df", "#f5f4f2",
  "#3a3831", "#4a473e", "#e8a08b", "#e0bd7f", "#a9b98c", "#d4a27f",
  "#e0826a", "#8ab87a",
  // DESIGN.md's brand set: the page dark and the light grey the loaders stroke
  // with. They are documented roles, not drift — #141413 is the page, #e8e6dc
  // is "lighter than secondary" text and stroke.
  "#141413", "#e8e6dc",
  // neutrals the styles paint at full opacity
  "#000000", "#ffffff"
]);

// Scene artwork: illustration colours — an espresso tint, a night sky, tea
// greens and plums in a gallery, a gold medal, warm interior light. These
// belong to the picture rather than to a surface, so they stay. Every one is
// inside a scenes-*.js config; a colour that appears in src/css is a surface
// and has to be a token.
const ART = new Set([
  "#6a5a4a", "#33241d", "#7a4128", "#1c2b3a", "#141f2b", "#2c3a4d",
  "#3a2c2c", "#3a3a35", "#57544a", "#35443a", "#4a5f4a", "#3a3543",
  "#4f485f", "#43353a", "#5f484f", "#43413a", "#5c5950", "#26331f",
  "#2b2320", "#a8543a", "#ffd9c8", "#fff2e8"
]);

const root = process.cwd();
const files = [
  ...fs.readdirSync(path.join(root, "animations")).filter((f) => f.endsWith(".js")).map((f) => path.join("animations", f)),
  ...fs.readdirSync(path.join(root, "src", "css")).filter((f) => f.endsWith(".css")).map((f) => path.join("src", "css", f))
];

const problems = [];
const PALETTE_FILE = path.join("src", "css", "base.css");
for (const rel of files) {
  const text = fs.readFileSync(path.join(root, rel), "utf8");
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    const hits = line.match(/#[0-9a-fA-F]{6}\b/g) || [];
    for (const raw of hits) {
      const hex = raw.toLowerCase();
      if (rel === PALETTE_FILE) continue;               // the palette itself
      if (rel.startsWith("animations" + path.sep)) {    // demo configs
        if (TOKENS.has(hex) || ART.has(hex)) continue;
        problems.push(`${rel}:${i + 1}  ${hex}  (not in the palette)`);
        continue;
      }
      problems.push(`${rel}:${i + 1}  ${hex}  (a stylesheet must read var(--tl-…))`);
    }
  });
}

if (problems.length) {
  console.log("TOKENS FAILED — colours live in src/css/base.css; every other stylesheet reads a role:");
  for (const p of problems.slice(0, 20)) console.log("  " + p);
  if (problems.length > 20) console.log(`  … ${problems.length - 20} more`);
  process.exit(1);
}
// A stylesheet may only read roles the palette actually defines. Before the
// centralisation, nine `var(--role, #hex)` fallbacks were carrying undefined
// roles — the fallback worked, so nobody noticed the role did not exist and no
// consumer could re-theme it.
const palette = fs.readFileSync(path.join(root, PALETTE_FILE), "utf8");
const defined = new Set((palette.match(/(--tl-[a-z0-9-]+)\s*:/g) || []).map((d) => d.replace(/\s*:$/, "")));
const undefinedRoles = [];
for (const rel of files.filter((f) => f.endsWith(".css") && f !== PALETTE_FILE)) {
  const text = fs.readFileSync(path.join(root, rel), "utf8");
  text.split(/\r?\n/).forEach((line, i) => {
    for (const m of line.matchAll(/var\((--tl-[a-z0-9-]+)/g)) {
      if (!defined.has(m[1])) undefinedRoles.push(`${rel}:${i + 1}  var(${m[1]})`);
    }
  });
}
if (undefinedRoles.length) {
  console.log("TOKENS FAILED — these roles are read but never defined in base.css:");
  for (const u of undefinedRoles.slice(0, 20)) console.log("  " + u);
  process.exit(1);
}

console.log(`TOKENS OK — palette centralised in src/css/base.css: ${defined.size} roles, no component holds a colour (${files.length} files scanned)`);
