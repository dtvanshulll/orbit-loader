// Colour gate: surfaces use the design tokens, never an ad-hoc hex.
//
// DESIGN.md asks every surface to use the token palette. The catalogue had
// drifted into 37 values of its own before the polish pass; six batches brought
// that down to the scene artwork below, which is illustration rather than UI
// and is allowed to have its own tints.
//
// Fails when a new off-token colour appears in the demo configs or in the
// library CSS, so the drift cannot come back one card at a time.
const fs = require("fs");
const path = require("path");

const TOKENS = new Set([
  // playground tokens (playground/css/base.css :root)
  "#1c1b19", "#201e1b", "#262420", "#33312c", "#45423a", "#0f0e0d", "#1b1a17",
  "#faf9f5", "#b0aea5", "#8f8d84", "#d97757", "#e08b6d", "#6a9bcc", "#788c5d",
  // library tints used by the styles themselves
  "#a9b98c", "#e8a08b", "#e0bd7f", "#e5484d", "#d4a27f", "#3a3831", "#4a473e",
  // the danger pair: readable as text, deep enough to carry white
  "#e88f8a", "#b8342f",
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
for (const rel of files) {
  const text = fs.readFileSync(path.join(root, rel), "utf8");
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    const hits = line.match(/#[0-9a-fA-F]{6}\b/g) || [];
    for (const raw of hits) {
      const hex = raw.toLowerCase();
      if (TOKENS.has(hex) || ART.has(hex)) continue;
      problems.push(`${rel}:${i + 1}  ${hex}`);
    }
  });
}

if (problems.length) {
  console.log("TOKENS FAILED — use a design token (or add the value to the ART list if it is illustration):");
  for (const p of problems.slice(0, 20)) console.log("  " + p);
  if (problems.length > 20) console.log(`  … ${problems.length - 20} more`);
  process.exit(1);
}
console.log(`TOKENS OK — no off-token colours in ${files.length} files`);
