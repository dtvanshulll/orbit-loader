// Grid gate: every demo box is a multiple of 4 in both directions.
//
// A card that is 2px taller than its neighbour reads as a mistake and nobody
// can see which card it is. 99 dimensions were off-grid before the polish
// pass; this keeps them on it.
const fs = require("fs");
const path = require("path");

const root = process.cwd();
const dir = path.join(root, "animations");
const stub = { ORBIT_ANIMATIONS: [] };

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".js"))) {
  const code = fs.readFileSync(path.join(dir, file), "utf8");
  try {
    new Function("window", code)(stub);
  } catch (err) {
    console.log(`GRID FAILED — ${file} did not evaluate: ${err.message}`);
    process.exit(1);
  }
}

const problems = [];
for (const card of stub.ORBIT_ANIMATIONS) {
  const box = card.box || {};
  for (const dim of ["width", "height"]) {
    const value = box[dim];
    if (typeof value !== "number") continue;
    if (value % 4 !== 0) problems.push(`${card.name}: ${dim} ${value}`);
  }
}

if (problems.length) {
  console.log("GRID FAILED — demo boxes must be multiples of 4:");
  for (const p of problems.slice(0, 20)) console.log("  " + p);
  if (problems.length > 20) console.log(`  … ${problems.length - 20} more`);
  process.exit(1);
}
console.log(`GRID OK — ${stub.ORBIT_ANIMATIONS.length} demo boxes on the 4px grid`);
