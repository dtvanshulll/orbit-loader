// Radius gate: two scales, no drift.
//
// Depth is expressed with one corner: 8px for a surface/panel, 6px for a
// control, 4px for a chip, and pills as 99/999. The catalogue had drifted to
// 2/3/5/7/9/10/12 as well, which reads as sloppiness when cards sit side by
// side. `Logo Box` keeps 24 because that box is an app-icon tile, not a surface.
const fs = require("fs");
const path = require("path");

const INLINE_OK = new Set([0, 2, 3, 4, 6, 8, 99, 999]);
const BOX_OK = new Set([0, 8]);
const BOX_EXCEPTIONS = new Set(["Logo Box"]);

const root = process.cwd();
const dir = path.join(root, "animations");
const stub = { ORBIT_ANIMATIONS: [] };
const problems = [];

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".js"))) {
  const code = fs.readFileSync(path.join(dir, file), "utf8");
  try {
    new Function("window", code)(stub);
  } catch (err) {
    console.log(`RADIUS FAILED — ${file} did not evaluate: ${err.message}`);
    process.exit(1);
  }
  const lines = code.split("\n");
  lines.forEach((line, i) => {
    const hits = line.match(/border-radius:\s*(\d+)px/g) || [];
    for (const hit of hits) {
      const value = parseInt(hit.replace(/[^\d]/g, ""), 10);
      if (!INLINE_OK.has(value)) problems.push(`${file}:${i + 1}  inline border-radius ${value}px`);
    }
  });
}

for (const card of stub.ORBIT_ANIMATIONS) {
  const box = card.box || {};
  if (typeof box.borderRadius !== "number") continue;
  if (BOX_OK.has(box.borderRadius)) continue;
  if (BOX_EXCEPTIONS.has(card.name)) continue;
  problems.push(`${card.name}: box borderRadius ${box.borderRadius}`);
}

if (problems.length) {
  console.log("RADIUS FAILED — use 8 for a surface, 6 for a control, 4 for a chip:");
  for (const p of problems.slice(0, 20)) console.log("  " + p);
  if (problems.length > 20) console.log(`  … ${problems.length - 20} more`);
  process.exit(1);
}
console.log(`RADIUS OK — ${stub.ORBIT_ANIMATIONS.length} cards on two radii scales`);
