/**
 * component-audit.js — measures the library instead of describing it.
 *
 * The registered audit protocol (docs/rules/CODEBASE-AUDIT.md) asks for a
 * verified inventory: every component's file, exports, options, accessibility,
 * documentation and test coverage, checked against the actual source rather
 * than the README. This script produces the raw facts; the report is written
 * from its output, so no claim in it is a memory.
 *
 * Read-only. Usage: node scripts/component-audit.js > .audit/component-audit.json
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const exists = (p) => fs.existsSync(path.join(root, p));
const list = (dir, ext) =>
  exists(dir) ? fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith(ext)) : [];

// ---- the taxonomy is the inventory's spine: it is the authored list of styles
const groupsSrc = read("catalog/groups.js");
const stub = {};
new Function("window", "module", groupsSrc)(stub, { exports: {} });
const GROUPS = stub.TraceLoopGroups.GROUPS;

// ---- cards: parsed one object at a time. Pairing name[i] with style[i] by
// index across a whole file silently mislabels every card whose object lists
// its keys in another order.
// A card starts at a two-space-indented brace; splitting on it keeps
// each object whole, so name/style/motion always come from the same card.
const BLOCK = new RegExp("\n  \{\n");
const cardFiles = list("animations", ".js");
const cards = [];
for (const file of cardFiles) {
  const src = read(path.join("animations", file));
  // a card object starts at a two-space-indented brace, one per card
  const blocks = src.split(BLOCK).slice(1);
  for (const block of blocks) {
    const name = (block.match(/name:\s*"([^"]+)"/) || [])[1];
    if (!name) continue;
    cards.push({
      file,
      name,
      style: (block.match(/style:\s*"([^"]+)"/) || [])[1] || "",
      motion: (block.match(/motion:\s*"([^"]+)"/) || [])[1] || "",
      category: (block.match(/category:\s*"([^"]+)"/) || [])[1] || ""
    });
  }
}

// ---- per-style facts
const docs = {
  styles: read("docs/STYLES.md"),
  ui: read("docs/STYLES-UI.md"),
  motion: read("docs/STYLES-MOTION.md")
};
const dts = read("src/index.d.ts");
const react = read("react/index.js");
const entry = read("src/traceloop.js");
const cssFiles = list("src/css", ".css");
const cssAll = cssFiles.map((f) => read(path.join("src/css", f))).join("\n");
// the stylesheet can collapse a loop the loader animates in JS
const cssReduced = cssFiles.filter((f) => /prefers-reduced-motion/.test(read(path.join("src/css", f))));

const styles = [];
for (const group of GROUPS) {
  for (const name of group.styles) {
    const file = "src/styles/" + name + "-loader.js";
    const has = exists(file);
    const src = has ? read(file) : "";
    const globalMatch = src.match(/global\.([A-Za-z]+)\s*=\s*\{/);
    const cardCount = cards.filter((c) => c.style === name).length;
    const motions = [...new Set(cards.filter((c) => c.style === name).map((c) => c.motion))];
    const hasTest = exists("tests/" + name + "-test.html") ||
      (exists("tests/" + name.replace(/^orbit$/, "orbit") + "-test.html"));
    styles.push({
      name,
      group: group.id,
      groupLabel: group.label,
      file: has ? file : null,
      lines: has ? src.split(/\r\n|\r|\n/).length - (src.endsWith("\n") ? 1 : 0) : 0,
      global: globalMatch ? globalMatch[1] : null,
      docHeader: /^\/\*!/m.test(src) || /^\/\*\*/m.test(src),
      create: /\bcreate\s*[:=(]/.test(src),
      wrap: /\bwrap\s*[:=(]/.test(src),
      options: (src.match(/\(default/gi) || []).length,
      // honoured either in the loader (one check at creation) or in the
      // stylesheet (the CSS collapses the loop)
      reducedMotion: /prefers-reduced-motion/.test(src),
      cssReducedMotion: cssReduced.length > 0,
      destroy: /\bdestroy\s*[:=(]/.test(src),
      isRunning: /\bisRunning\b/.test(src),
      css: cssAll.indexOf(".orbit-loader-" + name) >= 0 || cssAll.indexOf("." + name + "-") >= 0 ||
        // contracted per-style prefixes (tlsb-, tlfp-, tlds-, tcc2-…) don't
        // derive from the style name; take the first class the loader itself
        // assigns and look for that (audit L2)
        (function () {
          var m = src.match(/className\s*=\s*["']([a-z][a-z0-9-]+)["']/);
          return !!(m && cssAll.indexOf("." + m[1]) >= 0);
        })(),
      cards: cardCount,
      motions,
      docs: {
        styles: docs.styles.toLowerCase().indexOf(name.toLowerCase()) >= 0,
        ui: docs.ui.toLowerCase().indexOf(name.toLowerCase()) >= 0,
        motion: docs.motion.toLowerCase().indexOf(name.toLowerCase()) >= 0
      },
      types: dts.toLowerCase().indexOf(name.toLowerCase()) >= 0,
      react: react.toLowerCase().indexOf(name.toLowerCase()) >= 0,
      entry: entry.indexOf(name) >= 0,
      test: hasTest
    });
  }
}

// ---- blocks
const blocks = new Set();
for (const file of cardFiles) {
  const src = read(path.join("animations", file));
  const m = src.match(/category:\s*"([^"]+)"/g) || [];
  m.forEach((c) => blocks.add(c.replace(/^category:\s*"/, "").replace(/"$/, "")));
}

const motionCounts = {};
for (const c of cards) motionCounts[c.motion || "(none)"] = (motionCounts[c.motion || "(none)"] || 0) + 1;

const report = {
  cards: cards.length,
  styles: styles.length,
  groups: GROUPS.length,
  groupSizes: GROUPS.map((g) => ({ id: g.id, label: g.label, size: g.styles.length })),
  blocks: blocks.size,
  motionCounts,
  cssFiles: list("src/css", ".css").length,
  testFiles: list("tests", ".html").length,
  styles
};

process.stdout.write(JSON.stringify(report, null, 2));
