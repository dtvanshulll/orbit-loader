#!/usr/bin/env node
/*
 * browser-gates — the three runtime audit harnesses as gates.
 *
 * leak-audit (155 styles driven through create+destroy; nothing may still
 * fire afterwards), xss-verify (a live payload across every innerHTML sink;
 * nothing may execute) and aria-verify (twelve stateful styles; the aria
 * attribute must agree with the DOM state). Each harness reports its own
 * verdict in the page title; this runner just holds the line.
 *
 * Needs the dev server on 127.0.0.1:8123 (same as react-gate).
 */
"use strict";
var path = require("path");
var cp = require("child_process");

var chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

var gates = [
  { page: "tests/leak-audit.html", prefix: "LEAK", budget: 300000, pass: "LEAK: 0 FAILED" },
  { page: "tests/xss-verify.html", prefix: "XSS", budget: 30000, pass: "XSS: 0 FAILED" },
  { page: "tests/aria-verify.html", prefix: "ARIA", budget: 90000, pass: "ARIA: 0 FAILED" }
];

var failed = false;
gates.forEach(function (g) {
  var cmd = JSON.stringify(chrome) +
    " --headless=new --disable-gpu --no-sandbox --virtual-time-budget=" + g.budget +
    " --dump-dom http://127.0.0.1:8123/" + g.page;
  var dom;
  try {
    dom = cp.execSync(cmd, { encoding: "utf8", timeout: 300000 });
  } catch (e) {
    console.error(g.prefix + " FAILED — headless Chrome did not run: " + String(e.message).slice(0, 160));
    failed = true;
    return;
  }
  var m = dom.match(new RegExp("<title>" + g.prefix + ": ([^<]*)<\\/title>"));
  if (!m) {
    console.error(g.prefix + " FAILED — the harness never reported (is the dev server serving on 8123?)");
    failed = true;
    return;
  }
  if (m[1] !== "0 FAILED") {
    console.error(g.prefix + " FAILED — " + m[1]);
    failed = true;
    return;
  }
  console.log(g.prefix + " OK — " + m[1]);
});

if (failed) process.exit(1);
console.log("BROWSER GATES OK — leak, xss, aria all clean");
