/*!
 * MentionLoader — an input that opens a suggestion card when you type the
 * trigger character (OPTIMISATIONS study: primereact mention). The list sits
 * below the field (caret-precise positioning needs a mirror div and belongs
 * to a framework); arrow keys navigate, Enter selects and the token is
 * inserted, Escape closes. A real ARIA combobox pattern.
 * Sibling style module, container-based. Needs only mention.css.
 *
 *   var m = MentionLoader.create(el, { people: ["Priya", "Tomas"], onToken: fn });
 */
(function (global) {
  "use strict";

  /**
   * options:
   *   trigger    (default "@")    the character that opens the list
   *   people     (default [])     [{ name, title }] or strings
   *   placeholder(default "Mention with @")
   *   onToken    (default null)   called with the chosen person
   */
  function create(el, options) {
    options = options || {};
    if (typeof el === "string") el = global.document.querySelector(el);
    if (!el) throw new Error("MentionLoader.create: container not found");

    var doc = global.document;
    var trigger = options.trigger || "@";
    var people = (options.people || []).map(function (p) {
      return typeof p === "string" ? { name: p, title: "" } : p;
    });

    el.classList.add("orbit-loader-mention");

    var input = doc.createElement("input");
    input.type = "text";
    input.className = "tlmn-input";
    input.placeholder = options.placeholder || "Mention with " + trigger;
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-autocomplete", "list");
    el.appendChild(input);

    var list = doc.createElement("ul");
    list.className = "tlmn-list";
    list.setAttribute("role", "listbox");
    list.hidden = true;
    el.appendChild(list);

    var open = false;
    var query = "";
    var matches = [];
    var active = -1;

    function closeList() {
      open = false;
      active = -1;
      list.hidden = true;
      list.innerHTML = "";
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }

    function paint() {
      list.innerHTML = "";
      matches.forEach(function (p, i) {
        var li = doc.createElement("li");
        li.id = "tlmn-opt-" + i;
        li.setAttribute("role", "option");
        li.className = "tlmn-item" + (i === active ? " is-active" : "");
        var name = doc.createElement("b");
        name.textContent = p.name;
        li.appendChild(name);
        if (p.title) {
          var t = doc.createElement("span");
          t.textContent = p.title;
          li.appendChild(t);
        }
        li.addEventListener("pointerdown", function (e) { e.preventDefault(); choose(i); });
        list.appendChild(li);
      });
      input.setAttribute("aria-expanded", "true");
      list.hidden = false;
      open = true;
    }

    function scan() {
      var v = input.value;
      var at = v.lastIndexOf(trigger);
      if (at < 0 || at === v.length - 1) { closeList(); return; }
      query = v.slice(at + 1).toLowerCase();
      if (/\s/.test(query)) { closeList(); return; }
      matches = people.filter(function (p) {
        return p.name.toLowerCase().indexOf(query) === 0;
      }).slice(0, 6);
      if (!matches.length) { closeList(); return; }
      active = 0;
      paint();
    }

    function choose(i) {
      var p = matches[i];
      if (!p) return;
      var v = input.value;
      var at = v.lastIndexOf(trigger);
      input.value = v.slice(0, at) + trigger + p.name + " ";
      closeList();
      input.focus();
      if (typeof options.onToken === "function") options.onToken(p);
    }

    input.addEventListener("input", scan);
    input.addEventListener("keydown", function (e) {
      if (!open) return;
      if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % matches.length; paint(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + matches.length) % matches.length; paint(); }
      else if (e.key === "Enter") { e.preventDefault(); choose(active); }
      else if (e.key === "Escape") { e.preventDefault(); closeList(); }
    });
    input.addEventListener("blur", function () { closeList(); });

    return {
      el: el,
      input: input,
      get: function () { return input.value; },
      set: function (v) { input.value = String(v == null ? "" : v); },
      openList: scan,
      closeList: closeList,
      isOpen: function () { return open; },
      isRunning: function () { return false; },
      destroy: function () {
        closeList();
        el.classList.remove("orbit-loader-mention");
        if (input.parentNode) input.parentNode.removeChild(input);
        if (list.parentNode) list.parentNode.removeChild(list);
      }
    };
  }

  var api = { create: create, wrap: create };
  if (global.MentionLoader) {
    global.MentionLoader.create = create;
    global.MentionLoader.wrap = create;
  } else {
    global.MentionLoader = api;
  }
})(typeof window !== "undefined" ? window : this);
