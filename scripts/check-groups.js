#!/usr/bin/env node
/**
 * check-groups.js — the taxonomy gate.
 *
 * Every style the playground knows must sit in exactly one group in
 * catalog/groups.js, and every group must be non-trivial. A missing group is a
 * component that search, the dropdown and MCP cannot find; a duplicate is a
 * component that appears twice. Both fail the build.
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const src = fs.readFileSync(path.join(root, "catalog/groups.js"), "utf8");
const stub = {};
new Function("window", "module", src)(stub, { exports: {} });
const { GROUPS, byStyle } = stub.TraceLoopGroups;

const data = fs.readFileSync(path.join(root, "playground/js/pg-data.js"), "utf8");
const globals = data.match(/var GLOBALS = \{([\s\S]*?)\};/)[1];
const styles = [...globals.matchAll(/(\w+):/g)].map((m) => m[1]);

const problems = [];
const seen = new Map();
for (const g of GROUPS) {
  if (g.styles.length < 3) {
    problems.push(`group "${g.id}" has only ${g.styles.length} styles — fold it into a neighbour`);
  }
  for (const s of g.styles) {
    if (seen.has(s)) problems.push(`"${s}" is in both "${seen.get(s)}" and "${g.id}"`);
    seen.set(s, g.id);
  }
}
for (const s of styles) {
  if (!byStyle[s]) problems.push(`"${s}" is in no group — the dropdown and MCP cannot find it`);
}
for (const s of Object.keys(byStyle)) {
  if (!styles.includes(s)) problems.push(`"${s}" is grouped but does not exist as a style`);
}

// Cards carry the group too, so search, filters and MCP can filter without
// re-deriving it. The stamp must equal the taxonomy or the two disagree.
const animDir = path.join(root, "animations");
const stubCards = { ORBIT_ANIMATIONS: [] };
for (const f of fs.readdirSync(animDir).filter((n) => n.endsWith(".js"))) {
  const code = fs.readFileSync(path.join(animDir, f), "utf8");
  try {
    new Function("window", code)(stubCards);
  } catch (err) {
    problems.push(`${f} failed to evaluate: ${err.message}`);
  }
}
let unstamped = 0;
for (const card of stubCards.ORBIT_ANIMATIONS) {
  if (card.category) {
    if (card.group) problems.push(`block "${card.name}" carries a group; blocks are grouped by category`);
    continue;
  }
  if (!card.group) { unstamped++; problems.push(`card "${card.name}" has no group — run scripts/annotate-groups.js`); continue; }
  if (byStyle[card.style] !== card.group) {
    const where = byStyle[card.style];
    problems.push(
      where
        ? `card "${card.name}" says group "${card.group}" but "${card.style}" is in "${where}"`
        : `card "${card.name}" is stamped "${card.group}" but "${card.style}" is in no group`
    );
  }
}
if (!unstamped) console.log("cards: every style card is stamped with its taxonomy group");

if (problems.length) {
  console.error("GROUPS FAILED — " + problems.length + " problem(s):");
  problems.forEach((p) => console.error("  - " + p));
  process.exit(1);
}
console.log(
  `GROUPS OK — ${styles.length} styles in ${GROUPS.length} groups ` +
  `(${GROUPS.map((g) => g.id + ":" + g.styles.length).join(", ")})`
);
