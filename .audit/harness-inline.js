
window.addEventListener("error", function (e) {
  var stack = (e.error && e.error.stack) ? e.error.stack.split("\n").slice(0, 4).join(" | ") : "";
  document.getElementById("log").textContent = "RUNTIME ERROR: " + e.message + " @" + e.lineno + " :: " + stack;
  document.title = "CAROUSEL TESTS: ERROR";
});
(function () {
  var pass = 0, fail = 0, out = [];
  function check(cond, msg) { if (cond) pass++; else { fail++; out.push("FAIL " + msg); } }
  var C = window.CarouselLoader;
  var SLIDES = [
    "<div class='card'>One</div>",
    "<div class='card'>Two</div>",
    "<div class='card'>Three</div>"
  ];

  /* 1 — mounting: slides, controls, and the initial index */
  var h1 = document.getElementById("host1");
  var c1 = C.create(h1, { slides: SLIDES, gap: 12 });
  var slideEls = h1.querySelectorAll(".tc-slide");
  check(slideEls.length === 3, "three slides mounted (got " + slideEls.length + ")");
  check(h1.querySelectorAll(".tc-dot").length === 3, "one dot per slide");
  check(h1.querySelectorAll(".tc-arrow").length === 2, "two arrows");
  check(c1.index() === 0, "starts on the first slide");
  check(h1.getAttribute("aria-roledescription") === "carousel", "carousel roledescription");
  check(h1.querySelector(".tc-viewport").tabIndex === 0, "viewport is focusable");

  /* 2 — the off-screen slides are hidden from assistive tech */
  check(slideEls[0].getAttribute("aria-hidden") === "false", "current slide is announced");
  check(slideEls[1].getAttribute("aria-hidden") === "true", "next slide is hidden");

  /* 3 — arrows move by one and stop at the ends when not looping */
  c1.next();
  check(c1.index() === 1, "next() advances one slide");
  c1.next();
  c1.next();
  check(c1.index() === 2, "next() clamps at the last slide without loop");
  var nextBtn = h1.querySelectorAll(".tc-arrow")[1];
  check(nextBtn.disabled === true, "next is disabled at the end");
  c1.prev();
  check(c1.index() === 1, "prev() steps back");

  /* 4 — dots jump, and aria-current marks exactly one */
  h1.querySelectorAll(".tc-dot")[2].click();
  check(c1.index() === 2, "a dot jumps to its slide");
  check(h1.querySelectorAll('.tc-dot[aria-current="true"]').length === 1, "exactly one current dot");

  /* 5 — the track transform is the single motion */
  var track = h1.querySelector(".tc-track");
  check(/translate3d\(-?\d/.test(track.style.transform), "track carries a translate3d transform");

  /* 6 — keyboard: arrows, Home and End */
  var viewport = h1.querySelector(".tc-viewport");
  function key(k) {
    viewport.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  }
  key("Home");
  check(c1.index() === 0, "Home goes to the first slide");
  key("End");
  check(c1.index() === 2, "End goes to the last slide");
  key("ArrowLeft");
  check(c1.index() === 1, "ArrowLeft steps back");

  /* 7 — a drag follows the pointer and snaps on release */
  function pointer(type, x) {
    var e = new PointerEvent(type, { clientX: x, bubbles: true, cancelable: true, pointerId: 1, button: 0 });
    viewport.dispatchEvent(e);
  }
  var before = c1.index();
  pointer("pointerdown", 300);
  pointer("pointermove", 260);
  pointer("pointermove", 200);
  var dragging = h1.querySelector(".tc-viewport").classList.contains("is-dragging");
  pointer("pointerup", 200);
  check(dragging, "the viewport reports is-dragging mid-drag");
  check(!h1.querySelector(".tc-viewport").classList.contains("is-dragging"), "the class clears on release");

  /* 8 — loop wraps instead of clamping, and disables nothing */
  var h2 = document.getElementById("host2");
  var c2 = C.create(h2, { slides: SLIDES, loop: true, arrows: true, dots: false });
  c2.prev();
  check(c2.index() === 2, "loop wraps backwards from the first slide (got " + c2.index() + ")");
  c2.next();
  check(c2.index() === 0, "loop wraps forwards from the last slide");
  check(h2.querySelectorAll(".tc-dot").length === 0, "dots:false renders none");
  check([].every.call(h2.querySelectorAll(".tc-arrow"), function (b) { return b.disabled === false; }),
    "loop keeps both arrows enabled");

  /* 9 — a container with authored children is adopted instead of replaced */
  var h3 = document.getElementById("host3");
  h3.innerHTML = "<div class='card'>A</div><div class='card'>B</div>";
  var c3 = C.create(h3, { gap: 8 });
  check(h3.querySelectorAll(".tc-slide").length === 2, "existing children become slides");
  c3.next();
  check(c3.index() === 1, "adopted slides navigate");

  /* 10 — isRunning() is truthful: false at rest, and after destroy nothing is left */
  check(c1.isRunning() === false, "at rest the carousel is not running");
  c1.destroy();
  check(h1.querySelectorAll(".tc-slide").length === 0, "destroy() removes the slides");
  check(!h1.classList.contains("orbit-loader-carousel"), "destroy() removes the host class");
  check(h1.getAttribute("aria-roledescription") === null, "destroy() removes the aria role");
  c2.destroy();
  c3.destroy();

  /* 11 — wrap() is the same call (container-based style) */
  check(C.wrap === C.create, "wrap() and create() are the same function");

  setTimeout(function () {
    var title = fail ? "CAROUSEL TESTS: " + fail + " FAILED" : "CAROUSEL TESTS: " + pass + "/" + pass + " PASS";
    document.title = title;
    document.getElementById("log").innerHTML =
      "<span class='" + (fail ? "bad" : "ok") + "'>" + title + "</span>\n" + out.join("\n");
  }, 400);
})();
