/**
 * annotate-groups.js — stamps every card with its `group` from the taxonomy.
 *
 * The card configs are the metadata layer: the playground, the search, the
 * dropdown and MCP all read the same `animations/*.js` records. Annotating them
 * once means no second list to drift, and `scripts/check-groups.js` proves the
 * result. Blocks (cards with a `category`) are skipped — they are grouped by
 * their own category.
 *
 * Idempotent: a card that already declares `group` is left alone unless --force.
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const groupsSrc = fs.readFileSync(path.join(root, "catalog/groups.js"), "utf8");
const stub = {};
new Function("window", "module", groupsSrc)(stub, { exports: {} });
const { byStyle } = stub.TraceLoopGroups;

const force = process.argv.includes("--force");
const dir = path.join(root, "animations");
let stamped = 0;
let skipped = 0;
let unknown = [];

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".js"))) {
  const full = path.join(dir, file);
  const src = fs.readFileSync(full, "utf8");
  const lines = src.split(/\r?\n/);
  const out = [];
  let cardStart = -1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // a new card object starts at a line with `  {`
    if (/^\s{2}\{\s*$/.test(line)) {
      cardStart = out.length;
    }
    const m = line.match(/^(\s+)style: "([a-z0-9]+)",\s*$/);
    out.push(line);
    if (!m) continue;

    const style = m[2];
    const group = byStyle[style];
    if (!group) { unknown.push(style); continue; }

    // is this card a block? blocks carry `category:` — it may sit before or
    // after the style line, so scan the whole card: from cardStart to the
    // next card's opening brace. (Looking only ahead misread every scene
    // card, whose category precedes its style, and stamped them.)
    let cardEnd = lines.length;
    for (let k = i + 1; k < lines.length; k++) {
      if (/^\s{2}\{\s*$/.test(lines[k])) { cardEnd = k; break; }
    }
    let isBlock = false;
    let has = false;
    for (let k = cardStart; k < cardEnd && k < lines.length; k++) {
      if (/^\s+category:/.test(lines[k])) isBlock = true;
      if (/^\s+group:/.test(lines[k])) has = true;
    }
    if (isBlock) { skipped++; continue; }

    if (has && !force) continue;

    out.push(m[1] + 'group: "' + group + '",');
    stamped++;
  }

  fs.writeFileSync(full, out.join("\n"), "utf8");
}

console.log(`stamped ${stamped} cards, skipped ${skipped} blocks` +
  (unknown.length ? `, unknown styles: ${[...new Set(unknown)].join(", ")}` : ""));
