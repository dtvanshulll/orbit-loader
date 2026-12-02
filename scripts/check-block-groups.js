#!/usr/bin/env node
/**
 * check-block-groups.js — the block-super-group gate.
 *
 * Blocks carry a free-form `category`; catalog/block-groups.js maps every
 * category to exactly one supergroup for navigation (playground rail, MCP).
 * An unmapped category is a block the rail cannot place; a category mapped
 * twice appears under two headers; a mapped name no config uses is a typo
 * that silently shrinks a supergroup. All three fail the build.
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const src = fs.readFileSync(path.join(root, "catalog/block-groups.js"), "utf8");
const stub = {};
new Function("window", "module", src)(stub, { exports: {} });
const { BLOCK_GROUPS, byCategory } = stub.TraceLoopBlockGroups;

// The real configs, evaluated the same way the playground loads them.
const stubCards = { ORBIT_ANIMATIONS: [] };
const animDir = path.join(root, "animations");
for (const f of fs.readdirSync(animDir).filter((n) => n.endsWith(".js"))) {
  const code = fs.readFileSync(path.join(animDir, f), "utf8");
  try {
    new Function("window", code)(stubCards);
  } catch (err) {
    console.error(`BLOCK GROUPS FAILED — ${f} failed to evaluate: ${err.message}`);
    process.exit(1);
  }
}
const counts = new Map();
for (const card of stubCards.ORBIT_ANIMATIONS) {
  if (card.category) counts.set(card.category, (counts.get(card.category) || 0) + 1);
}

const problems = [];
const seen = new Map();
for (const g of BLOCK_GROUPS) {
  if (!g.categories.length) problems.push(`supergroup "${g.id}" has no categories`);
  for (const c of g.categories) {
    if (seen.has(c)) problems.push(`"${c}" is in both "${seen.get(c)}" and "${g.id}"`);
    seen.set(c, g.id);
  }
}
for (const [category, n] of counts) {
  if (!byCategory[category]) {
    problems.push(`category "${category}" (${n} block${n === 1 ? "" : "s"}) is in no supergroup — the rail cannot place it`);
  }
}
for (const category of Object.keys(byCategory)) {
  if (!counts.has(category)) {
    problems.push(`"${category}" is mapped but no config uses it — typo or stale mapping`);
  }
}

if (problems.length) {
  console.error("BLOCK GROUPS FAILED — " + problems.length + " problem(s):");
  problems.forEach((p) => console.error("  - " + p));
  process.exit(1);
}
console.log(
  `BLOCK GROUPS OK — ${counts.size} categories in ${BLOCK_GROUPS.length} supergroups, ` +
  `${counts.size} of ${counts.size} mapped, every block covered ` +
  `(${BLOCK_GROUPS.map((g) => {
    const n = g.categories.reduce((sum, c) => sum + (counts.get(c) || 0), 0);
    return g.id + ":" + n;
  }).join(", ")})`
);
