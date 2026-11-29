/**
 * fix-group-cards.js — blocks are grouped by `category`, not by `group`.
 *
 * A block is a composition, so the taxonomy must not claim it: it belongs to
 * its own category ("Dashboard", "Pricing", …) and the dropdown reads that
 * instead. This pass removes any `group:` line from a card that also declares
 * `category:`, and reports blocks so the count is visible.
 */
const fs = require("fs");
const path = require("path");

const dir = path.resolve(__dirname, "..", "animations");
let removed = 0;
let blocks = 0;

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".js"))) {
  const full = path.join(dir, file);
  const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);

  // Card objects start at a line with exactly two spaces then "{", and end at
  // the matching "  }," — tracked by depth so nested boxes are not confused
  // with card boundaries.
  const spans = [];
  let start = -1;
  let depth = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (start < 0 && /^\s{2}\{\s*$/.test(line)) {
      start = i;
      depth = 0;
    }
    if (start >= 0) {
      depth += (line.match(/\{/g) || []).length;
      depth -= (line.match(/\}/g) || []).length;
      if (depth === 0 && /^\s{2}\},?\s*$/.test(line)) {
        spans.push([start, i]);
        start = -1;
      }
    }
  }

  const drop = new Set();
  for (const [a, b] of spans) {
    const body = lines.slice(a, b + 1);
    const isBlock = body.some((l) => /^\s+category:/.test(l));
    if (!isBlock) continue;
    blocks++;
    body.forEach((l, k) => {
      if (/^\s+group:/.test(l)) drop.add(a + k);
    });
  }

  if (!drop.size) continue;
  const out = lines.filter((_, i) => !drop.has(i));
  removed += drop.size;
  fs.writeFileSync(full, out.join("\n"), "utf8");
}

console.log(`removed ${removed} group: lines from ${blocks} block cards`);
