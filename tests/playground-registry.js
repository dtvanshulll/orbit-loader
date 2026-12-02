/*
 * tests/playground-registry.js — regression gate for the playground's
 * primary-category rules, run against the REAL animation configs.
 *
 * Background: scene configs (Login, Banner, Checkout…) carry both a
 * `category` (their primary identity) and a `style` (the loader that
 * powers the demo). The playground used to filter and count on
 * cfg.style alone, so a Login built on the input loader appeared under
 * the Input style category — one card surfacing in two categories.
 * The fix is the single source of truth in playground/js/pg-data.js:
 * primaryKeyOf / matchPrimary. This file loads that module plus every
 * animations/*.js config under node and asserts the rules hold.
 *
 * No dependencies. Run: node tests/playground-registry.js
 * Exit 0 with REGISTRY OK, or 1 naming every violation.
 */
"use strict";
var fs = require("fs");
var path = require("path");

var root = path.join(__dirname, "..");

/* Minimal DOM stub: pg-data.js looks up #cards at load time. */
global.document = { getElementById: function () { return null; } };
global.window = global;

/* Load the real config files, read from the directory so a new config file
   never needs this test edited. */
var ANIM_FILES = fs.readdirSync(path.join(root, "animations"))
  .filter(function (f) { return f.slice(-3) === ".js"; })
  .sort();
ANIM_FILES.forEach(function (f) {
  /* The config files are plain IIFEs over `global` — eval keeps them
     honest without a module system the library doesn't use. */
  // eslint-disable-next-line no-eval
  eval(fs.readFileSync(path.join(root, "animations", f), "utf8"));
});

/* Load the playground's own category logic. */
// eslint-disable-next-line no-eval
eval(fs.readFileSync(path.join(root, "playground", "js", "pg-data.js"), "utf8"));

var list = global.ORBIT_ANIMATIONS || [];
var failures = [];
function check(ok, message) {
  if (!ok) failures.push(message);
}

/* The section registry, mirrored from pg-sections.js (kept in sync by
   the count test below — if the two drift, the test says so). */
/* The style registry, mirrored from pg-sections.js SECTIONS. Four
   styles (swap, countup, shake, shuffle) exist in the library and are
   demoed only inside categorized scenes — they have no style section
   of their own, which is legal; what is NOT legal is an uncategorized
   config using one, because pg-main would have no grid for it and
   silently dump the card into the Components section. */
var src = fs.readFileSync(path.join(root, "playground", "js", "pg-sections.js"), "utf8");
var sceneNames = src.match(/SCENE_SECTIONS = \[([\s\S]*?)\]/)[1]
  .match(/"[^"]+"/g).map(function (s) { return s.slice(1, -1); });
/* Sections come from the taxonomy now (catalog/groups.js): one section per
   functional group. Reading it here keeps the test pointed at the single
   source instead of a copy that used to live in pg-sections.js. */
var sectionsSrc = fs.readFileSync(path.join(root, "catalog", "groups.js"), "utf8");
var styleSections = [];
sectionsSrc.match(/styles: \[([^\]]*)\]/g).forEach(function (m) {
  m.match(/"[^"]+"/g).forEach(function (s) {
    styleSections.push(s.slice(1, -1));
  });
});
/* Every style the library can produce, from pg-data.js GLOBALS
   (unquoted keys: `orbit: "OrbitLoader", ...`). */
var dataSrc = fs.readFileSync(path.join(root, "playground", "js", "pg-data.js"), "utf8");
var knownStyles = [];
dataSrc.match(/var GLOBALS = \{([\s\S]*?)\};/)[1].replace(/(\w+):\s*"[^"]+"/g, function (m, key) {
  knownStyles.push(key);
  return m;
});

/* 1 — every config resolves to exactly one primary key. */
list.forEach(function (cfg, i) {
  var key = global.PG.primaryKeyOf(cfg);
  var label = cfg.name || ("config #" + i);
  check(typeof key === "string" && key.indexOf(":") > 0,
    label + " — primaryKeyOf returned " + JSON.stringify(key));
  if (cfg.category) {
    check(key === "cat:" + cfg.category.toLowerCase(),
      label + " — categorized config must key to its category, got " + key);
  } else {
    check(key === "style:" + cfg.style,
      label + " — uncategorized config must key to its style, got " + key);
  }
});

/* 2 — the leakage regression: a categorized config must NEVER match a
   style filter, no matter which loader powers its demo. This is the
   exact bug that put Login Field under Input and Checkout Pay under
   Input/Button. */
list.forEach(function (cfg, i) {
  if (!cfg.category) return;
  styleSections.forEach(function (style) {
    check(!global.PG.matchPrimary("style:" + style, cfg),
      (cfg.name || "config #" + i) + " (category " + cfg.category +
      ", style " + cfg.style + ") matches style filter \u201C" + style +
      "\u201D — scene cards must not leak into style categories");
  });
});

/* 3 — a categorized config matches its own category and nothing else. */
list.forEach(function (cfg, i) {
  if (!cfg.category) return;
  var own = "cat:" + cfg.category.toLowerCase();
  check(global.PG.matchPrimary(own, cfg),
    (cfg.name || "config #" + i) + " does not match its own category " + own);
  var others = sceneNames.filter(function (c) {
    return c.toLowerCase() !== cfg.category.toLowerCase();
  });
  others.forEach(function (c) {
    check(!global.PG.matchPrimary("cat:" + c.toLowerCase(), cfg),
      (cfg.name || "config #" + i) + " matches foreign category \u201C" + c + "\u201D");
  });
});

/* 4 — "all" matches everything; nothing disappears from the library. */
list.forEach(function (cfg, i) {
  check(global.PG.matchPrimary("all", cfg),
    (cfg.name || "config #" + i) + " does not match the \u201Call\u201D filter");
});

/* 5 — category counts: each scene category's membership equals the
   number of configs carrying it, and every scene section is live. */
var byCategory = {};
list.forEach(function (cfg) {
  if (!cfg.category) return;
  var k = cfg.category.toLowerCase();
  byCategory[k] = (byCategory[k] || 0) + 1;
});
sceneNames.forEach(function (name) {
  check(byCategory[name.toLowerCase()] > 0,
    "scene section \u201C" + name + "\u201D has no configs — registry drift");
});
Object.keys(byCategory).forEach(function (k) {
  check(sceneNames.some(function (n) { return n.toLowerCase() === k; }),
    "config category \u201C" + k + "\u201D has no sidebar section — it would land in the wrong grid");
});

/* 6 — style sections keep their pure demos: every uncategorized config
   matches exactly its own style and no other. */
list.forEach(function (cfg, i) {
  if (cfg.category) return;
  styleSections.forEach(function (style) {
    var should = cfg.style === style;
    check(global.PG.matchPrimary("style:" + style, cfg) === should,
      (cfg.name || "config #" + i) + " (style " + cfg.style + ") style-filter match for \u201C" +
      style + "\u201D should be " + should);
  });
});

/* 7 — every style a config uses exists in the loader registry (a typo'd
   style name would silently drop the card from every section), and
   every UNCATEGORIZED config's style has a section to land in — the
   placement invariant that keeps stray demos out of the Components
   grid. */
list.forEach(function (cfg, i) {
  // A static block has no loader by design (motion class A) — "static" is a
  // classification, not a style, so it is exempt from the registry check.
  if (cfg.category && cfg.motion === "static" && (!cfg.parts || !cfg.parts.length)) return;
  check(knownStyles.indexOf(cfg.style) >= 0,
    (cfg.name || "config #" + i) + " uses unknown style \u201C" + cfg.style + "\u201D");
  if (!cfg.category) {
    check(styleSections.indexOf(cfg.style) >= 0,
      (cfg.name || "config #" + i) + " is uncategorized with style \u201C" + cfg.style +
      "\u201D, which has no section — it would be misfiled into Components");
  }
});

/* Search tags: configs may carry a tags array - the discoverability
   aliases the playground search reads. Assert shape (array of short
   lowercase strings) and that the consolidated families answer to
   their natural-language aliases. */
list.forEach(function (cfg, i) {
  if (cfg.tags == null) return;
  check(Array.isArray(cfg.tags) && cfg.tags.length &&
    cfg.tags.every(function (t) {
      return typeof t === "string" && t.length > 1 && t.length < 30 &&
        t === t.toLowerCase();
    }),
    (cfg.name || "config #" + i) + " has malformed tags");
});
function hasTag(name, term) {
  var cfg = list.filter(function (c) { return c.name === name; })[0];
  return !!cfg && (cfg.tags || []).indexOf(term) >= 0;
}
[["Login Form","sign in"],["Signup Fields","register"],["Forgot Password","password"],["OTP Code","otp"],["Release Banner","announcement"],["Cookie Consent","dismissible"],["Notification Stack","toast"],["Drawer Panel","bottom"],["Save Hint","tooltip"],["Command Palette","palette"]].forEach(function (pair) {
  check(hasTag(pair[0], pair[1]),
    pair[0] + " is missing the search alias \"" + pair[1] + "\"");
});

/* Every style the playground's GLOBALS table names must also be loaded by
   playground/index.html. A style can pass every other gate — loader file, css,
   entry, docs — and still mount nothing, because the playground renders it with
   `window[GLOBALS[style]].create(...)` and that global was never loaded. It
   happened: three harvested styles shipped, registered and documented, and the
   catalogue threw "Cannot read properties of undefined" for each of them. */
var pgData = fs.readFileSync(path.join(root, "playground", "js", "pg-data.js"), "utf8");
var globalBlock = pgData.match(/var GLOBALS = \{([^}]*)\}/);
var pageHtml = fs.readFileSync(path.join(root, "playground", "index.html"), "utf8");
/* The page loads src/styles through playground/styles.bundle.js (generated
   by scripts/build-playground-bundle.js -- 185 individual script tags was
   the single biggest cost of opening the playground), whose manifest lists
   every concatenated file with a `// @source <file>` line. The check reads
   that manifest: a style registered in GLOBALS but not regenerated into
   the bundle fails here instead of rendering as undefined. */
var bundleJs = fs.readFileSync(path.join(root, "playground", "styles.bundle.js"), "utf8");
if (globalBlock) {
  for (const m of globalBlock[1].matchAll(/(\w+):\s*"(\w+)"/g)) {
    const style = m[1];
    if (style === "static") continue;
    check(bundleJs.indexOf("@source src/styles/" + style + "-loader.js") >= 0,
      "playground/styles.bundle.js never loads src/styles/" + style + "-loader.js, so \"" +
      style + "\" would render as undefined");
  }
}

/* The page must load every config file the directory holds. The file list
   used to be hand-kept in two places (here and the MCP server) and a new
   scenes-*.js had to be added to both or the catalogue silently shrank —
   which is exactly what happened the day scenes-15 was written. */
/* The configs load through playground/configs.bundle.js (same generator),
   whose manifest lists every concatenated file -- the check reads that, so
   a new scenes-*.js written but not regenerated fails here instead of
   silently shrinking the catalogue. */
var bundleCfg = fs.readFileSync(path.join(root, "playground", "configs.bundle.js"), "utf8");
var onDisk = fs.readdirSync(path.join(root, "animations")).filter(function (f) { return f.slice(-3) === ".js"; });
onDisk.forEach(function (f) {
  check(bundleCfg.indexOf("@source animations/" + f) >= 0,
    "playground/configs.bundle.js never loads animations/" + f);
});

/* The page must also link every stylesheet the build concatenates. The
   wire-up used to add script tags but not link tags, so eighteen styles
   (pulse, route, pathwipe, the WebGL set and all ten backlog components)
   rendered unstyled on the playground — DOM-constructing components
   collapsed to tap-target-failing sizes while WAAPI styles hid the gap
   behind inline styles. Same rule as the script tags: derive the list
   from the build order, never from a second hand-kept list. */
var buildCss = fs.readFileSync(path.join(root, "scripts", "build-css.js"), "utf8");
var cssOrder = [];
for (const m of buildCss.matchAll(/"([a-z0-9-]+)"/g)) {
  if (cssOrder.indexOf(m[1]) < 0) cssOrder.push(m[1]);
}
/* The styles load through playground/styles.bundle.css (same generator,
   same order as dist/traceloop.css); the check reads its manifest. */
var bundleCss = fs.readFileSync(path.join(root, "playground", "styles.bundle.css"), "utf8");
for (const part of cssOrder) {
  if (part === "fs" || part === "utf8" || part === "dist" || part === "page-variants") continue;
  check(bundleCss.indexOf("@source src/css/" + part + ".css") >= 0,
    "playground/styles.bundle.css never loads src/css/" + part + ".css, so " + part +
    "\" renders unstyled on the playground");
}

if (failures.length) {
  console.error("REGISTRY FAIL — " + failures.length + " violation(s):");
  failures.forEach(function (f) { console.error("  - " + f); });
  process.exit(1);
}
console.log("REGISTRY OK — " + list.length + " configs, " +
  Object.keys(byCategory).length + " categories, " +
  styleSections.length + " styles; primary-category rules hold.");
