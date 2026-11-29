# gen-harnesses.py — writes the seven new component harnesses from one template.
# Kept as a script because the bodies are long and repeat the same shell;
# the generated tests/*.html files are the real artifacts.
import io

TPL = r"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Cache-Control" content="no-store, no-cache, must-revalidate">
<meta http-equiv="Pragma" content="no-cache">
<meta http-equiv="Expires" content="0">
<title>__TITLE__: RUNNING</title>
<link rel="stylesheet" href="../src/css/base.css">
<link rel="stylesheet" href="../src/css/__CSS__.css?v=20261210">
<style>
  body { font: 400 13px/1.5 system-ui, sans-serif; background: #141413; color: #faf9f5; margin: 0; padding: 24px; }
  h1 { font-size: 15px; margin: 0 0 16px; }
  #log { font: 12px/1.6 ui-monospace, monospace; white-space: pre-wrap; }
  .ok { color: #788c5d; } .bad { color: #d97757; }
  .host { width: 320px; margin-bottom: 14px; padding: 12px; background: #262420; border: 1px solid #33312c; border-radius: 8px; }
  .row { display: block; padding: 8px 10px; margin-bottom: 6px; background: #1c1b19; border: 1px solid #33312c; border-radius: 6px; }
</style>
</head>
<body>
<h1>__TITLE__</h1>
<div id="host1" class="host"></div>
<div id="host2" class="host"></div>
<div id="log"></div>
<script src="../src/styles/__CSS__-loader.js?v=20261210"></script>
<script>
window.addEventListener("error", function (e) {
  document.getElementById("log").textContent = "RUNTIME ERROR: " + e.message + " @" + e.lineno;
  document.title = "__TITLE__: ERROR";
});
(function () {
  var pass = 0, fail = 0, out = [];
  function check(c, m) { if (c) pass++; else { fail++; out.push("FAIL " + m); } }
  function finish() {
    var t = fail ? "__TITLE__: " + fail + " FAILED" : "__TITLE__: " + pass + "/" + pass + " PASS";
    document.title = t;
    document.getElementById("log").innerHTML =
      "<span class='" + (fail ? "bad" : "ok") + "'>" + t + "</span>\n" + out.join("\n");
  }
__BODY__
})();
</script>
</body>
</html>
"""

BODIES = {}

BODIES["reveal"] = r"""  var R = window.RevealLoader;
  var h1 = document.getElementById("host1");
  h1.innerHTML = "<div class='row'>One</div><div class='row'>Two</div><div class='row'>Three</div>";
  var r1 = R.create(h1, { autoStart: false, staggerMs: 0, durationMs: 120 });
  check(h1.querySelectorAll(".orbit-loader-reveal > *").length === 3, "three items adopted from the children");
  check(h1.querySelectorAll(".is-revealed").length === 0, "nothing is revealed before it plays");
  check(r1.isRunning() === false, "idle before reveal");

  r1.reveal();
  check(h1.querySelectorAll(".is-revealed").length === 3, "reveal() marks every item");
  check(r1.isRunning() === true, "isRunning() is true while the stagger plays");

  r1.reset();
  check(h1.querySelectorAll(".is-revealed").length === 0, "reset() clears the state");
  check(r1.isRunning() === false, "reset() leaves nothing running");

  r1.reveal();
  var first = h1.children[0];
  check(getComputedStyle(first).opacity === "1", "a revealed item is opaque (got " + getComputedStyle(first).opacity + ")");

  var h2 = document.getElementById("host2");
  var only = [document.createElement("div"), document.createElement("div")];
  only.forEach(function (n) { n.className = "row"; h2.appendChild(n); });
  var r2 = R.create(h2, { items: only, autoStart: false });
  check(r2.items.length === 2, "the items option limits the set");

  check(R.wrap === R.create, "wrap() and create() are the same function");

  setTimeout(function () {
    check(r1.isRunning() === false, "the stagger has finished by itself");
    r1.destroy();
    r2.destroy();
    check(h1.querySelectorAll(".is-revealed").length === 0, "destroy() clears the revealed state");
    check(!h1.classList.contains("orbit-loader-reveal"), "destroy() removes the host class");
    finish();
  }, 500);"""

BODIES["magnetic"] = r"""  var M = window.MagneticLoader;
  var h1 = document.getElementById("host1");
  h1.innerHTML = "<button class='row' id='btn'>Get started</button>";
  var btn = h1.querySelector("#btn");
  var m1 = M.create(btn, { strength: 0.4, max: 12, spring: 80 });
  check(btn.classList.contains("orbit-loader-magnetic"), "the host class is set");

  m1.pull(400, -400);
  var t = btn.style.transform;
  check(/translate3d/.test(t), "pull() writes a translate3d transform (got " + t + ")");
  check(m1.isPulled() === true, "isPulled() reports the state");

  var nums = t.match(/-?[\d.]+/g).map(Number);
  check(Math.abs(nums[0]) <= 12.001 && Math.abs(nums[1]) <= 12.001,
    "the pull is capped at max=12 (got " + nums[0] + "," + nums[1] + ")");

  var h2 = document.getElementById("host2");
  h2.innerHTML = "<span class='row' id='chip'>chip</span>";
  var chip = h2.querySelector("#chip");
  var m2 = M.create(chip, { axis: "x", max: 9, spring: 60 });
  m2.pull(5, 30);
  var n2 = chip.style.transform.match(/-?[\d.]+/g).map(Number);
  check(n2[1] === 0, "axis:'x' keeps the vertical offset at 0 (got " + n2[1] + ")");

  m1.release();
  check(m1.isPulled() === false, "release() clears the state");
  check(m1.isRunning() === true, "the spring back reports as running");

  setTimeout(function () {
    check(m1.isRunning() === false, "the spring finishes");
    check(btn.style.transform === "", "release() hands the transform back to CSS");
    check(M.wrap === M.create, "wrap() and create() are the same function");
    m1.destroy();
    m2.destroy();
    check(!btn.classList.contains("orbit-loader-magnetic"), "destroy() removes the host class");
    finish();
  }, 300);"""

BODIES["dock"] = r"""  var D = window.DockLoader;
  var h1 = document.getElementById("host1");
  h1.innerHTML = "<span class='row' style='width:40px;height:40px'></span>" +
                 "<span class='row' style='width:40px;height:40px'></span>" +
                 "<span class='row' style='width:40px;height:40px'></span>";
  var d1 = D.create(h1, { magnify: 1.8, range: 90, centerScale: 0.9 });
  check(h1.classList.contains("orbit-loader-dock"), "the host class is set");
  var items = h1.querySelectorAll(".tdock-item");
  check(items.length === 3, "every child becomes an item (got " + items.length + ")");
  check(/scale\(0\.9\)/.test(items[0].style.transform), "items rest at centerScale");

  var mid = items[1].getBoundingClientRect();
  h1.dispatchEvent(new PointerEvent("pointerenter", { bubbles: true, clientX: mid.left + mid.width / 2, clientY: mid.top + mid.height / 2 }));
  h1.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: mid.left + mid.width / 2, clientY: mid.top + mid.height / 2 }));
  var midScale = Number(items[1].style.transform.match(/scale\(([\d.]+)\)/)[1]);
  check(midScale > 1.5, "the item under the pointer is magnified (got " + midScale + ")");
  var farScale = Number(items[0].style.transform.match(/scale\(([\d.]+)\)/)[1]);
  check(farScale <= midScale, "a neighbour is never bigger than the item under the pointer");

  h1.dispatchEvent(new PointerEvent("pointerleave", { bubbles: true }));
  check(/scale\(0\.9\)/.test(items[1].style.transform), "pointerleave() settles the row");

  var h2 = document.getElementById("host2");
  h2.innerHTML = "<span class='row' style='width:40px;height:40px'></span><span class='row' style='width:40px;height:40px'></span>";
  var d2 = D.create(h2, { axis: "y", magnify: 1.6, range: 80 });
  check(h2.querySelectorAll(".tdock-item").length === 2, "a vertical dock mounts its items");
  check(D.wrap === D.create, "wrap() and create() are the same function");

  d1.destroy();
  d2.destroy();
  check(h1.querySelectorAll(".tdock-item").length === 0, "destroy() clears the item classes");
  check(h1.children[0].style.transform === "", "destroy() restores the inline transform");
  finish();"""

BODIES["beams"] = r"""  var B = window.BeamsLoader;
  var h1 = document.getElementById("host1");
  h1.style.position = "relative";
  h1.style.height = "120px";
  h1.innerHTML = "<span class='a' style='position:absolute;left:0;top:20px;width:40px;height:24px;background:#33312c'></span>" +
                 "<span class='b' style='position:absolute;right:0;bottom:20px;width:40px;height:24px;background:#33312c'></span>";
  var b1 = B.create(h1, { pairs: [{ from: ".a", to: ".b" }], durationMs: 400, delayMs: 100, autoStart: false });
  var paths = h1.querySelectorAll(".tbeam-layer path");
  check(paths.length === 2, "a guide plus a light are drawn (got " + paths.length + ")");
  var d = paths[0].getAttribute("d");
  check(/^M[\d.]+,[\d.]+ Q[\d.]+,[\d.]+ [\d.]+,[\d.]+$/.test(d), "the path is a measured quadratic (got " + d + ")");
  check(h1.querySelector(".tbeam-layer").getAttribute("aria-hidden") === "true", "the layer is hidden from assistive tech");
  check(Math.abs(Number(h1.querySelector(".tbeam-layer").getAttribute("width")) - h1.clientWidth) <= 1,
    "the layer matches the container width");

  b1.start();
  check(b1.isRunning() === true, "start() begins the cycle");
  b1.stop();
  check(b1.isRunning() === false, "stop() ends it");

  var h2 = document.getElementById("host2");
  h2.style.position = "relative";
  h2.innerHTML = "<span class='a' style='width:20px;height:20px;display:block'></span><span class='b' style='width:20px;height:20px;display:block'></span>";
  var b2 = B.create(h2, { from: ".a", to: ".b", autoStart: false });
  check(h2.querySelectorAll(".tbeam-layer path").length === 2, "from/to shorthand builds one pair");

  var naked = document.createElement("div");
  var b3 = B.create(naked, { pairs: [{ from: ".nope", to: ".also-nope" }], autoStart: false });
  check(b3.beams.length === 0, "an unresolvable pair draws nothing");

  check(B.wrap === B.create, "wrap() and create() are the same function");
  b1.destroy();
  b2.destroy();
  b3.destroy();
  check(h1.querySelector(".tbeam-layer") === null, "destroy() removes the layer");
  check(!h1.classList.contains("orbit-loader-beams"), "destroy() removes the host class");
  finish();"""

BODIES["scrollprogress"] = r"""  var S = window.ScrollProgressLoader;
  var h1 = document.getElementById("host1");
  h1.innerHTML = "<div id='sc' style='height:60px;overflow:auto'>" +
    "<div style='height:200px'>tall content</div><div style='height:200px'>more</div></div>";
  var sc = h1.querySelector("#sc");
  var bar = document.createElement("div");
  h1.insertBefore(bar, sc);
  var s1 = S.create(bar, { target: "#sc", smooth: false });
  check(bar.classList.contains("orbit-loader-scrollprogress"), "the host class is set");
  check(bar.querySelector(".tsp-fill") !== null, "a fill is injected");
  check(bar.getAttribute("role") === "progressbar", "the bar is a progressbar");
  check(s1.value() === 0, "it starts at the top");

  sc.scrollTop = sc.scrollHeight;
  s1.update();
  check(Math.abs(s1.value() - 1) < 0.02, "a fully scrolled panel reads 1 (got " + s1.value().toFixed(3) + ")");
  check(/scaleX\(0\.9|scaleX\(1/.test(s1.fill.style.transform), "the fill is scaled to match");
  check(bar.getAttribute("aria-valuenow") === "100", "aria-valuenow follows (got " + bar.getAttribute("aria-valuenow") + ")");

  sc.scrollTop = 0;
  s1.update();
  check(s1.value() === 0, "back at the top it reads 0");

  var bar2 = document.createElement("div");
  h1.appendChild(bar2);
  var s2 = S.create(bar2, { target: "#sc", smooth: true, ease: 0.5 });
  sc.scrollTop = sc.scrollHeight;
  s2.update();
  check(s2.value() < 1, "smooth mode starts behind the target (got " + s2.value().toFixed(2) + ")");
  check(s2.isRunning() === true, "smooth mode reports that it is running");

  var bar3 = document.createElement("div");
  h1.appendChild(bar3);
  var s3 = S.create(bar3, { target: "#sc", orientation: "y", smooth: false });
  check(bar3.classList.contains("tsp-vertical"), "orientation:'y' switches the axis");
  sc.scrollTop = sc.scrollHeight;
  s3.update();
  check(/scaleY\(/.test(s3.fill.style.transform), "the vertical fill scales on Y");

  var lone = document.createElement("div");
  h1.appendChild(lone);
  var s4 = S.create(lone, { smooth: false });
  check(s4.value() >= 0 && s4.value() <= 1, "a window target reports a value in range");

  check(S.wrap === S.create, "wrap() and create() are the same function");
  s1.destroy();
  s2.destroy();
  s3.destroy();
  s4.destroy();
  check(bar.querySelector(".tsp-fill") === null, "destroy() removes the fill");
  check(bar.getAttribute("role") === null, "destroy() removes the role");
  finish();"""

BODIES["textrotate"] = r"""  var T = window.TextRotateLoader;
  var h1 = document.getElementById("host1");
  h1.innerHTML = "<span>for </span><span id='slot'></span>";
  var slot = h1.querySelector("#slot");
  var t1 = T.create(slot, { words: ["docs", "tests", "demos"], intervalMs: 400, durationMs: 120 });
  check(slot.classList.contains("orbit-loader-textrotate"), "the host class is set");
  check(slot.querySelector(".ttr-slot") !== null, "a slot is injected");
  check(slot.querySelector(".ttr-word").textContent === "docs", "it starts on the first word");
  check(t1.index() === 0, "index() reports the first word");
  check(parseInt(slot.querySelector(".ttr-slot").style.minWidth, 10) > 0,
    "the slot reserves the widest word's width");

  t1.next();
  check(t1.index() === 1, "next() advances the index");
  check(t1.isRunning() === true, "a swap in flight is running");

  setTimeout(function () {
    check(t1.isRunning() === false, "the swap finishes");
    check(slot.querySelector(".ttr-slot").textContent.trim() === "tests",
      "the arriving word is the only one left (got " + slot.querySelector(".ttr-slot").textContent.trim() + ")");

    t1.next();
    t1.next();
    check(t1.index() === 0, "the words wrap around");

    var h2 = document.getElementById("host2");
    var only = document.createElement("span");
    h2.appendChild(only);
    var t2 = T.create(only, { words: ["solo"], autoStart: false });
    t2.next();
    check(t2.index() === 0, "a single word never advances");

    check(T.wrap === T.create, "wrap() and create() are the same function");
    t1.destroy();
    t2.destroy();
    check(slot.children.length === 0, "destroy() empties the host");
    check(!slot.classList.contains("orbit-loader-textrotate"), "destroy() removes the host class");
    finish();
  }, 400);"""

BODIES["segment"] = r"""  var S = window.SegmentLoader;
  var h1 = document.getElementById("host1");
  var s1 = S.create(h1, { items: ["Day", "Week", "Month"], value: 0, label: "Range" });
  var btns = h1.querySelectorAll(".tsg-btn");
  check(btns.length === 3, "one button per item (got " + btns.length + ")");
  check(h1.getAttribute("role") === "radiogroup", "single select is a radiogroup");
  check(h1.getAttribute("aria-label") === "Range", "the group is named");
  check(btns[0].getAttribute("aria-checked") === "true", "the first item starts checked");
  check(h1.querySelectorAll('.tsg-btn[aria-checked="true"]').length === 1, "exactly one is checked");
  var ind = h1.querySelector(".tsg-ind");
  check(ind !== null, "an indicator is injected");
  check(parseFloat(ind.style.width) > 0, "the indicator is measured, not zero (got " + ind.style.width + ")");

  s1.select(2);
  check(s1.value() === 2, "select() moves the value");
  check(btns[2].getAttribute("aria-checked") === "true", "the new option is checked");
  check(h1.querySelectorAll('.tsg-btn[aria-checked="true"]').length === 1, "still exactly one checked");
  check(s1.isRunning() === true, "the travel reports as running");
  check(s1.label() === "Month", "label() names the selection");

  btns[0].click();
  check(s1.value() === 0, "clicking a segment selects it");

  btns[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
  check(s1.value() === 1, "ArrowRight moves the selection");
  btns[1].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true }));
  check(s1.value() === 2, "End jumps to the last option");

  var h2 = document.getElementById("host2");
  var s2 = S.create(h2, { items: ["Bold", "Italic", "Underline"], multiple: true, value: [0, 2] });
  check(h2.getAttribute("role") === "group", "multiple select is a group, not a radiogroup");
  check(h2.getAttribute("aria-multiselectable") === "true", "it declares multiselectability");
  check(h2.querySelector(".tsg-ind") === null, "no travelling indicator for several answers");
  check(h2.querySelectorAll('.tsg-btn[aria-pressed="true"]').length === 2, "two initial presses");
  s2.toggle(1);
  check(h2.querySelectorAll('.tsg-btn[aria-pressed="true"]').length === 3, "toggle() adds a press");
  s2.toggle(1);
  check(h2.querySelectorAll('.tsg-btn[aria-pressed="true"]').length === 2, "toggle() removes it again");

  check(S.wrap === S.create, "wrap() and create() are the same function");

  setTimeout(function () {
    check(s1.isRunning() === false, "the travel finishes");
    s1.destroy();
    s2.destroy();
    check(h1.children.length === 0, "destroy() empties the track");
    check(!h1.classList.contains("orbit-loader-segment"), "destroy() removes the host class");
    check(h1.getAttribute("role") === null, "destroy() removes the role");
    finish();
  }, 400);"""

BODIES["combobox"] = r"""  var C = window.ComboboxLoader;
  var h1 = document.getElementById("host1");
  var c1 = C.create(h1, { options: ["OrbitLoader", "DotLoader", "ChaseLoader"], label: "Loader" });
  var input = h1.querySelector(".tcb-input");
  var list = h1.querySelector(".tcb-list");
  check(input.getAttribute("role") === "combobox", "the input is the combobox");
  check(input.getAttribute("aria-expanded") === "false", "it starts closed");
  check(list.getAttribute("role") === "listbox", "the popup is a listbox");
  check(input.getAttribute("aria-label") === "Loader", "the label names the input");

  input.focus();
  input.value = "dot";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  var opts = h1.querySelectorAll(".tcb-option");
  check(opts.length === 1, "typing filters the list (got " + opts.length + ")");
  check(opts[0].textContent === "DotLoader", "the match is the right option");
  check(input.getAttribute("aria-expanded") === "true", "typing opens the listbox");
  check(input.getAttribute("aria-activedescendant") === opts[0].id, "the highlight is announced on the input");

  input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  check(c1.value() === "DotLoader", "Enter chooses the highlighted option (got " + c1.value() + ")");
  check(input.value === "DotLoader", "the input shows the chosen label");
  check(input.getAttribute("aria-expanded") === "false", "choosing closes the list");

  input.value = "";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  check(h1.querySelectorAll(".tcb-option").length === 3, "an empty query shows every option");
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  var active1 = input.getAttribute("aria-activedescendant");
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
  var activeEnd = input.getAttribute("aria-activedescendant");
  check(active1 !== activeEnd, "End moves the highlight to the last option");
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  check(input.getAttribute("aria-expanded") === "false", "Escape closes without choosing");

  input.value = "zzz";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  check(h1.querySelectorAll(".tcb-option").length === 0, "no match renders no options");
  check(h1.querySelector(".tcb-empty") !== null, "an empty state is shown");

  c1.setValue("ChaseLoader");
  check(input.value === "ChaseLoader", "setValue() fills the input");
  check(c1.value() === "ChaseLoader", "setValue() updates the value");

  c1.setOptions(["OnlyOne"]);
  input.value = "";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  check(h1.querySelectorAll(".tcb-option").length === 1, "setOptions() replaces the list");

  check(C.wrap === C.create, "wrap() and create() are the same function");
  c1.destroy();
  check(h1.children.length === 0, "destroy() empties the host");
  check(!h1.classList.contains("orbit-loader-combobox"), "destroy() removes the host class");
  finish();"""

TITLES = {
    "reveal": "REVEAL TESTS",
    "magnetic": "MAGNETIC TESTS",
    "dock": "DOCK TESTS",
    "beams": "BEAMS TESTS",
    "scrollprogress": "SCROLLPROGRESS TESTS",
    "textrotate": "TEXTROTATE TESTS",
    "combobox": "COMBOBOX TESTS",
    "segment": "SEGMENT TESTS",
}

for key, body in BODIES.items():
    html = TPL.replace("__TITLE__", TITLES[key]).replace("__CSS__", key).replace("__BODY__", body)
    io.open("tests/%s-test.html" % key, "w", encoding="utf-8").write(html)
    print("wrote tests/%s-test.html" % key)
