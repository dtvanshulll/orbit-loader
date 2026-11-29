/**
 * gen-palette.js — src/palette.js is generated from src/css/base.css.
 *
 * The palette has to exist twice for a reason that cannot be designed away: CSS
 * needs `var(--tl-raised)` and JavaScript needs `"#262420"` (a canvas gradient
 * cannot parse a custom property). What must not happen is the two drifting.
 * So base.css stays the authored source and this script writes the JavaScript
 * mirror; `scripts/check-palette.js` fails the build if the mirror is stale.
 *
 * Generated — never edit src/palette.js by hand.
 */
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const css = fs.readFileSync(path.join(root, "src/css/base.css"), "utf8");
const block = css.slice(css.indexOf(":root {"), css.indexOf("}") + 1);

// role -> value, following one level of var() aliasing so `--tl-accent:
// var(--tl-paper)` reaches the literal its consumer needs.
const raw = {};
for (const m of block.matchAll(/(--tl-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
  raw[m[1]] = m[2].trim();
}
const resolve = (value, depth) => {
  const alias = value.match(/^var\((--tl-[a-z0-9-]+)\)$/);
  if (alias && raw[alias[1]] && (depth || 0) < 5) return resolve(raw[alias[1]], (depth || 0) + 1);
  return value;
};

const camel = (role) => role.replace(/^--tl-/, "").replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

const colours = {};
for (const [role, value] of Object.entries(raw)) {
  const resolved = resolve(value, 0);
  if (!/^#[0-9a-fA-F]{6}$/.test(resolved)) continue;  // rgba tints, fonts, easings and radii stay CSS-only
  colours[camel(role)] = resolved.toLowerCase();
}

const body = Object.entries(colours)
  .map(([k, v]) => `    ${k}: "${v}",`)
  .join("\n")
  .replace(/,$/, "");

const out = `/*!
 * TraceLoop palette — GENERATED from src/css/base.css by
 * scripts/gen-palette.js. Do not edit: change the token there and run
 * \`npm run build:palette\`.
 *
 * JavaScript cannot read a CSS custom property when it needs a colour as a
 * value — a canvas gradient, an SVG gradient stop, a WAAPI keyframe. This is
 * the same palette in that shape, and scripts/check-palette.js keeps the two
 * copies identical.
 */
(function (global) {
  "use strict";

  var PALETTE = {
${body}
  };

  /**
   * Reading a role by name, with a fallback for the case where a consumer
   * loads a style file without this one. Prefer the property: it fails loudly
   * at review time, where a typo in a string does not.
   */
  function role(name, fallback) {
    return Object.prototype.hasOwnProperty.call(PALETTE, name) ? PALETTE[name] : fallback;
  }

  PALETTE.role = role;
  if (global) global.TraceLoopPalette = PALETTE;
})(typeof window !== "undefined" ? window : this);
`;

fs.writeFileSync(path.join(root, "src/palette.js"), out);
console.log("src/palette.js written (" + Object.keys(colours).length + " colours)");
