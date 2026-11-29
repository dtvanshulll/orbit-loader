#!/usr/bin/env node
/*
 * react-gate — the React adapter must actually mount.
 *
 * Bundles tests/react-test.jsx with esbuild (react resolved from
 * node_modules), loads it in headless Chrome, and asserts the adapter's
 * components left real DOM behind: canvases, svgs, and the styled text the
 * demo renders. A bundle that compiles but mounts nothing fails here —
 * the failure mode an import-check would miss.
 */
"use strict";
var fs = require("fs");
var path = require("path");
var cp = require("child_process");

var root = path.join(__dirname, "..");
var outDir = path.join(root, ".audit");
var bundle = path.join(outDir, "react-bundle.js");
var page = path.join(outDir, "react-mount.html");

function fail(msg) {
  console.error("REACT FAILED — " + msg);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

// 1. bundle the demo
try {
  cp.execSync(
    'npx esbuild tests/react-test.jsx --bundle --format=iife ' +
    '--define:process.env.NODE_ENV=\\"production\\" ' +
    '--outfile=' + JSON.stringify(bundle),
    { cwd: root, stdio: "pipe" }
  );
} catch (e) {
  fail("esbuild could not bundle the React demo: " + String(e.stderr || e.message).slice(0, 300));
}

// 2. the mount-check page: same bundle, plus assertions on what mounted
fs.writeFileSync(page,
  '<!doctype html><html><head><meta charset="utf-8"><title>react</title></head>' +
  '<body style="margin:0;background:#141413"><div id="root"></div>' +
  '<script src="/.audit/react-bundle.js"></script>' +
  '<script>' +
  'setTimeout(function(){' +
  'var r=document.getElementById("root");' +
  'var out=[];' +
  'out.push("children:"+r.children.length);' +
  'out.push("svg:"+r.querySelectorAll("svg").length);' +
  'out.push("canvas:"+r.querySelectorAll("canvas").length);' +
  'out.push("text:"+/(Alpha|Beta)/.test(r.textContent));' +
  'document.title="REACT "+out.join(" ");' +
  '},800);' +
  '</script></body></html>');

// 3. run it
var chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
var cmd = JSON.stringify(chrome) +
  ' --headless=new --disable-gpu --no-sandbox --virtual-time-budget=15000' +
  ' --dump-dom http://127.0.0.1:8123/.audit/react-mount.html';
var dom;
try {
  dom = cp.execSync(cmd, { encoding: "utf8", timeout: 120000 });
} catch (e) {
  fail("headless Chrome did not run: " + String(e.message).slice(0, 200));
}
var m = dom.match(/<title>REACT ([^<]*)<\/title>/);
if (!m) fail("the mount check never reported (is `npm run dev` serving on 8123?)");
var counts = {};
m[1].split(" ").forEach(function (kv) {
  var p = kv.split(":");
  counts[p[0]] = p[1] === "true" ? 1 : (p[1] === "false" ? 0 : Number(p[1]));
});
if (!counts.children) fail("root mounted no children");
if (!counts.svg) fail("no svg mounted — path-based adapters did not render");
if (!counts.canvas) fail("no canvas mounted — canvas adapters did not render");
if (!counts.text) fail("demo text missing");
console.log("REACT OK — " + counts.children + " children, " +
  counts.svg + " svg, " + counts.canvas + " canvas, text present");
