// Palette gate — src/palette.js is generated from src/css/base.css, so the
// JavaScript mirror can never quietly disagree with the stylesheet.
//
// Fails when the mirror is stale (run `npm run build:palette`) or when a
// generated file has been hand-edited.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const file = path.join(root, "src/palette.js");
const before = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";

execFileSync(process.execPath, [path.join(root, "scripts/gen-palette.js")], { stdio: "ignore" });
const after = fs.readFileSync(file, "utf8");

if (before !== after) {
  fs.writeFileSync(file, before);
  console.log("PALETTE FAILED — src/palette.js is stale. Run: npm run build:palette");
  process.exit(1);
}

const count = (after.match(/^    [a-zA-Z]+: "#/gm) || []).length;
const stub = {};
new Function("window", "module", after)(stub, { exports: {} });
const P = stub.TraceLoopPalette;
const required = ["accent", "accentInk", "accentMark", "warn", "blue", "green", "danger", "text", "raised", "border", "stage", "ink"];
const missing = required.filter((r) => !P || !P[r]);
if (missing.length) {
  console.log("PALETTE FAILED — roles missing from the mirror: " + missing.join(", "));
  process.exit(1);
}
if (P.accent !== P.paper || P.accentInk !== P.ink) {
  console.log("PALETTE FAILED — the accent ramp must resolve through paper and ink");
  process.exit(1);
}
console.log(`PALETTE OK — src/palette.js mirrors base.css (${count} colours, accent ${P.accent}, ink ${P.accentInk})`);
