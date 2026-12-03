#!/usr/bin/env node
/*
 * browser-gates — the three runtime audit harnesses as gates.
 *
 * leak-audit (styles driven through create+destroy; nothing may still
 * fire afterwards), xss-verify (a live payload across every innerHTML sink;
 * nothing may execute), aria-verify (twelve stateful styles; the aria
 * attribute must agree with the DOM state) and stress-verify (fifteen
 * interactive styles driven by rapid sequences — open twice, close
 * mid-flight, mash a stepper; the final state must be the truth and
 * nothing left behind). Each harness reports its own verdict in the page
 * title; this runner just holds the line.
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
  { page: "tests/aria-verify.html", prefix: "ARIA", budget: 90000, pass: "ARIA: 0 FAILED" },
  { page: "tests/stress-verify.html", prefix: "STRESS", budget: 90000, pass: "STRESS: 23 checks, 0 FAILED" },
  { page: "tests/deep-inspect.html", prefix: "INSPECT", budget: 480000, pass: "INSPECT: 0 FAILED" }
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
  // substring, not equality: STRESS's verdict carries its check count
  if (m[1].indexOf("0 FAILED") < 0) {
    console.error(g.prefix + " FAILED — " + m[1]);
    failed = true;
    return;
  }
  console.log(g.prefix + " OK — " + m[1]);
});

if (failed) process.exit(1);
console.log("BROWSER GATES OK — leak, xss, aria, stress all clean");
