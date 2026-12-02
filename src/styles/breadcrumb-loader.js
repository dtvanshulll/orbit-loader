/*!
 * BreadcrumbLoader — the path to where you are, with the last step marked and
 * each separator drawing in once on arrival so the trail reads in order. The
 * current page is aria-current="page", never just a colour.
 * Sibling style module, container-based. Needs only breadcrumb.css.
 *
 *   var b = BreadcrumbLoader.create(el, { items: ["Home", "Boards", "Q3"] });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   items      (default [])   labels, last one is the current page
   *   durationMs (default 320)
   *   autoStart  (default true)
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("BreadcrumbLoader.create: container not found");

    var doc = global.document;
    var items = (options.items || []).slice();
    var durationMs = Math.max(1, options.durationMs != null ? options.durationMs : 320);
    var reducedMotion = !!(global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    el.classList.add("orbit-loader-breadcrumb");
    el.setAttribute("aria-label", options.label || "Breadcrumb");
    el.innerHTML = "";

    var list = doc.createElement("ol");
    list.className = "tbc-list";
    el.appendChild(list);

    items.forEach(function (label, i) {
      var li = doc.createElement("li");
      li.className = "tbc-item";
      var last = i === items.length - 1;
      var node;
      if (last) {
        node = doc.createElement("span");
        node.setAttribute("aria-current", "page");
      } else {
        node = doc.createElement("a");
        node.href = "#";
        node.addEventListener("click", function (ev) { ev.preventDefault(); });
      }
      node.className = "tbc-link";
      node.textContent = String(label);
      li.appendChild(node);
      list.appendChild(li);
    });

    var anims = [];

    /** Separators draw left to right, one after another: the trail is read
        in order, so it is drawn in order. */
    function play() {
      if (reducedMotion) return;
      var lis = el.querySelectorAll(".tbc-item");
      for (var i = 0; i < lis.length; i++) {
        var a = lis[i].animate(
          [{ opacity: 0, transform: "translateX(-4px)" }, { opacity: 1, transform: "none" }],
          { duration: durationMs, delay: i * 60, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" });
        anims.push(a);
      }
    }

    if (options.autoStart !== false) play();

    return {
      el: el,
      items: function () { return items.slice(); },
      set: function (next) {
        items = (next || []).slice();
        // Stale Animation objects tied to the removed <li>s would linger
        // in anims (isRunning/destroy iterate them for nothing).
        for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
        anims = [];
        rebuild();
        // A replaced trail animates in the same way the first one did —
        // set() used to rebuild silently, so updates appeared with no
        // entrance while the initial render had one.
        play();
      },
      play: play,
      isRunning: function () {
        for (var i = 0; i < anims.length; i++) if (anims[i].playState === "running") return true;
        return false;
      },
      destroy: function () {
        for (var i = anims.length - 1; i >= 0; i--) anims[i].cancel();
        anims = [];
        while (el.firstChild) el.removeChild(el.firstChild);
        el.classList.remove("orbit-loader-breadcrumb");
        el.removeAttribute("aria-label");
      }
    };

    function rebuild() {
      while (el.firstChild) el.removeChild(el.firstChild);
      el.appendChild(list = doc.createElement("ol"));
      list.className = "tbc-list";
      items.forEach(function (label, i) {
        var li = doc.createElement("li");
        li.className = "tbc-item";
        var last = i === items.length - 1;
        var node = doc.createElement(last ? "span" : "a");
        if (!last) { node.href = "#"; node.addEventListener("click", function (ev) { ev.preventDefault(); }); }
        else node.setAttribute("aria-current", "page");
        node.className = "tbc-link";
        node.textContent = String(label);
        li.appendChild(node);
        list.appendChild(li);
      });
    }
  }

  if (global.BreadcrumbLoader) {
    global.BreadcrumbLoader.create = create;
    global.BreadcrumbLoader.wrap = create;
  } else {
    global.BreadcrumbLoader = { create: create, wrap: create };
  }
})(typeof window !== "undefined" ? window : this);
