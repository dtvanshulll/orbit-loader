/*!
 * audit-catalog — cross-checks every registration surface against the
 * actual catalog so drift fails loudly instead of rotting quietly.
 *
 * Checks:
 *   1. every animation config's style has a loader file with a doc
 *      banner, and its host class is styled by some css file that the
 *      build includes (own file or a grouped file like transitions.css)
 *   2. the style is imported + exported in src/traceloop.js and listed
 *      in the playground GLOBALS with the same global name
 *   3. README's API table lists every style file; docs/STYLES.md or
 *      docs/STYLES-UI.md documents every global name
 *   4. no duplicate card names across all animation files
 *   5. every scene card's category is registered in pg-sections
 *   6. tags are arrays of non-empty strings
 *
 * Rules are derived from the real registration surfaces (GLOBALS is
 * parsed, not guessed), so grouped CSS and irregular camel-casing
 * don't produce false alarms.
 *
 * Exits 0 with AUDIT OK, or 1 naming every violation.
 */
"use strict";
const fs = require("fs");
const path = require("path");

const problems = [];
function fail(msg) { problems.push(msg); }
function read(p) { return fs.readFileSync(p, "utf8"); }
function exists(p) { return fs.existsSync(p); }

/* ---- load the animation configs the same way the smoke test does ---- */
const animDir = "animations";
const animFiles = fs.readdirSync(animDir).filter(f => f.endsWith(".js"));
const cards = [];
for (const f of animFiles) {
  const src = read(path.join(animDir, f));
  const windowStub = { ORBIT_ANIMATIONS: [] };
  try {
    new Function("window", src)(windowStub);
  } catch (e) {
    fail(`${f}: does not evaluate as an IIFE (${e.message})`);
    continue;
  }
  for (const cfg of windowStub.ORBIT_ANIMATIONS || []) {
    cards.push({ ...cfg, _file: f });
  }
}

/* ---- style -> global name, parsed from the playground GLOBALS ---- */
const globalsSrc = read("playground/js/pg-data.js");
const gBlock = globalsSrc.match(/var GLOBALS = \{([^}]*)\}/);
if (!gBlock) { fail("pg-data.js: GLOBALS table not found"); process.exit(1); }
const globalOf = {};
for (const m of gBlock[1].matchAll(/(\w+):\s*"(\w+)"/g)) globalOf[m[1]] = m[2];

/* ---- css coverage: which classes does the built css include? ---- */
const buildCssSrc = read("scripts/build-css.js");
const orderMatch = buildCssSrc.match(/const order = \[([^\]]+)\]/);
const cssFiles = orderMatch
  ? orderMatch[1].split(",").map(x => x.trim().replace(/"/g, "")).filter(Boolean)
  : [];
const builtCss = cssFiles.map(f => exists(`src/css/${f}.css`) ? read(`src/css/${f}.css`) : "").join("\n");

/* A style's css is "covered" when the built css styles its host class
   OR any class the loader itself injects — grouped files like
   transitions.css legitimately carry several styles, and path-based
   loaders share base.css classes. */
function cssCovers(style, loaderSrc) {
  if (builtCss.includes(`orbit-loader-${style}`)) return true;
  const classes = new Set();
  for (const m of loaderSrc.matchAll(/classList\.add\("([\w- ]+)"\)/g)) {
    m[1].split(/\s+/).forEach(c => classes.add(c));
  }
  for (const m of loaderSrc.matchAll(/className\s*=\s*"([\w- ]+)"/g)) {
    m[1].split(/\s+/).forEach(c => classes.add(c));
  }
  for (const c of classes) {
    if (c !== "orbit-loader-wrap" && builtCss.includes("." + c)) return true;
  }
  return classes.size === 0; // pure-WAAPI loader with no injected chrome
}

const entrySrc = read("src/traceloop.js");
const readmeSrc = read("README.md");
const stylesDocs = read("docs/STYLES.md") + read("docs/STYLES-UI.md");

// A block with no animated parts is *finished UI*: it has no style of its
// own, so "static" is a classification, not a loader (see
// docs/design/MOTION_AND_COMPONENT_QUALITY_RULES.md, classes A–E).
const STATIC_BLOCK = (c) => c.category && c.motion === "static" && (!c.parts || !c.parts.length);

const styles = [...new Set(cards.filter(c => !STATIC_BLOCK(c)).map(c => c.style).filter(Boolean))];

/* ---- motion policy: every item declares what its motion is for ---- */
const MOTION = { static: 1, micro: 1, state: 1, functional: 1, showcase: 1 };
for (const c of cards) {
  if (!c.motion) { fail(`${c.name}: no motion: classification (static|micro|state|functional|showcase)`); continue; }
  if (!MOTION[c.motion]) fail(`${c.name}: motion "${c.motion}" is not a valid class`);
}
/* the looping-circular budget, measured over Components + Blocks only */
const LOOP_STYLES = new Set(["orbit", "dot", "pulse", "chase", "ripple"]);
const catalog = cards.filter(c => !(c._file || "").includes("looping"));
const surfaces = cards.filter(c => c.category || [
  "search","modal","accordion","drawer","dropdown","input","stepper","tooltip","timeline",
  "command","checkbox","radio","slider","switch","highlight","compare","like","flip","avatar",
  "pagination","shimmer","otp","rating","tilt","typewriter","zoom","speeddial","banner"
].includes(c.style));
const loopers = surfaces.filter(c => LOOP_STYLES.has(c.style));
const budget = Math.ceil(surfaces.length * 0.10);
if (loopers.length > budget) {
  fail(`looping-circular budget: ${loopers.length} of ${surfaces.length} Components+Blocks lead with ` +
       `orbit/dot/pulse/chase/ripple (max ${budget}) — ${loopers.map(c => c.name).join(", ")}`);
}
/* no two items in one category share the same looping motif */
const byCategory = new Map();
for (const c of loopers) {
  const key = String(c.category || c.style).toLowerCase() + "::" + c.style;
  if (byCategory.has(key)) {
    fail(`looping motif repeated in one category: "${c.name}" and "${byCategory.get(key)}" both lead with ${c.style}`);
  }
  byCategory.set(key, c.name);
}
for (const style of styles) {
  const loaderFile = `src/styles/${style}-loader.js`;
  if (!exists(loaderFile)) { fail(`${style}: no ${loaderFile}`); continue; }
  const loaderSrc = read(loaderFile);
  if (!loaderSrc.includes("/**")) {
    fail(`${style}: loader file has no doc-comment banner (MCP parser + docs depend on it)`);
  }
  const hostClass = `orbit-loader-${style}`;
  if (!cssCovers(style, loaderSrc)) {
    fail(`${style}: no css file in the build styles .${hostClass} (or any class the loader injects)`);
  }
  if (!globalOf[style]) {
    fail(`${style}: missing from playground GLOBALS (pg-data.js)`);
  } else {
    const g = globalOf[style];
    if (!entrySrc.includes(`styles/${style}-loader.js`)) fail(`${style}: not imported in src/traceloop.js`);
    if (!entrySrc.includes(`export const ${g} `) && !entrySrc.includes(`export const ${g}=`)) {
      fail(`${style}: ${g} not exported from src/traceloop.js`);
    }
    if (!readmeSrc.includes(loaderFile)) fail(`${style}: missing from README API table`);
    if (!stylesDocs.includes(g)) fail(`${style}: no ${g} section in docs/STYLES.md or STYLES-UI.md`);
  }
}

/* ---- playground section lists reference real styles ---- */
const sectionsSrc = read("playground/js/pg-sections.js");
for (const m of sectionsSrc.matchAll(/styles:\s*\[([^\]]+)\]/g)) {
  for (const s of m[1].split(",").map(x => x.trim().replace(/"/g, "")).filter(Boolean)) {
    if (!styles.includes(s)) fail(`pg-sections lists style "${s}" which no config uses`);
  }
}

/* ---- duplicate card names ---- */
const byName = new Map();
for (const c of cards) {
  const key = (c.name || "").toLowerCase();
  if (!key) { fail(`${c._file}: a config has no name`); continue; }
  if (byName.has(key)) fail(`duplicate card name "${c.name}" in ${c._file} and ${byName.get(key)._file}`);
  byName.set(key, c);
}

/* ---- scene categories registered (SCENE_SECTIONS is a flat array) ---- */
const sceneBlock = sectionsSrc.match(/var SCENE_SECTIONS = \[([\s\S]*?)\];/);
const sceneSectionNames = sceneBlock
  ? sceneBlock[1].split(",").map(x => x.trim().replace(/"/g, "")).filter(Boolean)
  : [];
if (!sceneSectionNames.length) fail("pg-sections.js: SCENE_SECTIONS not found");
for (const c of cards) {
  if (c.category && !sceneSectionNames.some(l => l.toLowerCase() === String(c.category).toLowerCase())) {
    fail(`${c.name}: category "${c.category}" not found among section labels`);
  }
}

/* ---- tags shape ---- */
for (const c of cards) {
  if (c.tags && (!Array.isArray(c.tags) || c.tags.some(t => typeof t !== "string" || !t.trim()))) {
    fail(`${c.name}: tags must be an array of non-empty strings`);
  }
}

if (problems.length) {
  console.error("AUDIT FAIL — " + problems.length + " problem(s):");
  for (const p of problems) console.error("  - " + p);
  process.exit(1);
}
console.log("AUDIT OK — " + cards.length + " cards, " + styles.length +
  " styles; loader/css/globals/entry/README/docs all in sync");
