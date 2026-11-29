#!/usr/bin/env node
/*
 * check-bundle — the bundle-size gate (OPTIMISATIONS.md #12).
 *
 * Rebuilds dist/ and compares each artefact against the recorded baseline in
 * metadata/bundle-baseline.json. Fails when an artefact grows more than the
 * allowed percentage, so the 142-style surface cannot silently bloat: a new
 * style must either fit the budget or the baseline must be raised consciously,
 * in the same commit, with a reason in the message.
 *
 * First run (no baseline) records one and passes — after that the numbers
 * are a contract.
 */
"use strict";
var fs = require("fs");
var path = require("path");
var cp = require("child_process");

var root = path.join(__dirname, "..");
var baselinePath = path.join(root, "metadata", "bundle-baseline.json");
var GROWTH_ALLOWANCE = 1.05; // 5% headroom — a style or two, not a drift

var files = ["dist/traceloop.esm.js", "dist/traceloop.umd.js", "dist/react.js", "dist/traceloop.css"];

function fail(msg) {
  console.error("BUNDLE FAILED — " + msg);
  process.exit(1);
}

// Rebuild so the numbers describe the source as it is now, not as it was
// the last time someone remembered to run npm run build.
cp.execSync("npm run build", { cwd: root, stdio: "ignore" });

var sizes = {};
files.forEach(function (f) {
  var p = path.join(root, f);
  if (!fs.existsSync(p)) fail(f + " missing — the build did not produce it");
  sizes[f] = fs.statSync(p).size;
});

var baseline = null;
try { baseline = JSON.parse(fs.readFileSync(baselinePath, "utf8")); } catch (e) { baseline = null; }

if (!baseline) {
  fs.writeFileSync(baselinePath, JSON.stringify(sizes, null, 2) + "\n");
  console.log("BUNDLE OK — baseline recorded: " +
    files.map(function (f) { return f.split("/")[1] + " " + (sizes[f] / 1024).toFixed(0) + "K"; }).join(", "));
  return;
}

var problems = [];
files.forEach(function (f) {
  var base = baseline[f];
  if (!base) return; // new artefact: recorded on the next baseline refresh
  if (sizes[f] > base * GROWTH_ALLOWANCE) {
    problems.push(f + " grew to " + (sizes[f] / 1024).toFixed(0) + "K (baseline " +
      (base / 1024).toFixed(0) + "K, allowance 5%)");
  }
});

if (problems.length) fail(problems.join("; "));
console.log("BUNDLE OK — " +
  files.map(function (f) { return f.split("/")[1] + " " + (sizes[f] / 1024).toFixed(0) + "K"; }).join(", "));
