/*!
 * pg-main — init: build everything, wire it, boot. Part of the old playground.js, split under the 400-line ceiling;
 * see pg-data.js for the module map.
 */
(function (global) {
  "use strict";
  var PG = global.PG = global.PG || {};
  var render = PG.render;
  var buildSnippet = PG.buildSnippet;
  var buildConfigBlock = PG.buildConfigBlock;
  var buildCard = PG.buildCard;
  var makeFilter = PG.makeFilter;
  var wireSearch = PG.wireSearch;
  var wireNavDrawer = PG.wireNavDrawer;
  var wireSectionSpy = PG.wireSectionSpy;
  var startMark = PG.startMark;
  var startHero = PG.startHero;
  var wireReveal = PG.wireReveal;
  var SECTIONS = PG.SECTIONS;
  var SCENE_SECTIONS = PG.SCENE_SECTIONS;
  var buildSection = PG.buildSection;
  var cardsEl = PG.cardsEl;
  function init() {
    var list = window.ORBIT_ANIMATIONS || [];
    var cards = [];
    var sections = [];
    var grids = {};
    /* Destination tags: a section belongs wherever its taxonomy group
       belongs — loaders and transitions are the Animations tab, every other
       style group is Components, and each scene category is a Block. CSS
       shows one destination at a time.
       (This used to be a positional array ["animations","animations",
       "components"] written when there were three sections. Once sections
       became the eleven taxonomy groups, that array silently sent Text and
       Buttons to Animations and everything else to Components.) */
    var ANIMATION_GROUPS = { loaders: 1, transitions: 1 };
    for (var s = 0; s < SECTIONS.length; s++) {
      var sec = buildSection(SECTIONS[s], s);
      sec.el.setAttribute("data-dest",
        ANIMATION_GROUPS[SECTIONS[s].group] ? "animations" : "components");
      sections.push(sec);
      cardsEl.appendChild(sec.el);
      for (var t = 0; t < sec.styles.length; t++) grids[sec.styles[t]] = sec.grid;
    }
    // The components-library sections come after the style groups; each
    // category gets a grid keyed "cat:<category>".
    var firstSceneGrid = null;
    for (var v = 0; v < SCENE_SECTIONS.length; v++) {
      var ssec = buildSection({ label: SCENE_SECTIONS[v], styles: [] }, SECTIONS.length + v);
      ssec.el.setAttribute("data-dest", "blocks");
      sections.push(ssec);
      cardsEl.appendChild(ssec.el);
      grids["cat:" + SCENE_SECTIONS[v].toLowerCase()] = ssec.grid;
      if (!firstSceneGrid) firstSceneGrid = ssec.grid;
    }
    /* Ordinals count within a destination, not across the whole page: with
       sections split over three tabs, "01 03 04" on the Components page read
       as missing sections rather than as the library's order. */
    var ordinals = {};
    for (var o = 0; o < sections.length; o++) {
      var destKey = sections[o].el.getAttribute("data-dest");
      ordinals[destKey] = (ordinals[destKey] || 0) + 1;
      var numEl = sections[o].el.querySelector(".pg-section-num");
      if (numEl) numEl.textContent = (ordinals[destKey] < 10 ? "0" : "") + ordinals[destKey];
    }

    var addGrid = grids.search || cardsEl; // leftover configs land in Components
    for (var i = 0; i < list.length; i++) {
      var card = buildCard(list[i], i);
      // Append BEFORE rendering: textBoxForElement measures real layout,
      // and a detached card measures 0x0.
      var key = list[i].category ? "cat:" + list[i].category.toLowerCase() : list[i].style;
      (grids[key] || (list[i].category ? firstSceneGrid : addGrid)).appendChild(card.el);
      try { render(card); } catch (e) { window.__initErr = e.message + " | cfg=" + list[i].name; }
      // Remember the resolved viewBox so the copied snippet has it.
      if (card.resolved && card.resolved.viewBox) card.cfg._viewBox = card.resolved.viewBox;
      cards.push(card);
    }
    // Counts reflect real cards (variants included), not style names.
    for (var c = 0; c < sections.length; c++) {
      sections[c].countEl.textContent = sections[c].grid.querySelectorAll(".pg-card").length;
    }
    // The hero and About numbers come from the loaded configs, not
    // prose — they can't drift from reality the way a hardcoded "19
    // styles / 113 demos" did.
    var styleNames = {};
    for (var n = 0; n < list.length; n++) {
      // "static" is a block's marker, not a style: counting it made the hero
      // claim one more style than the library ships.
      if (list[n].style && list[n].style !== "static") styleNames[list[n].style] = 1;
    }
    var counted = document.querySelectorAll("[data-count]");
    for (var d = 0; d < counted.length; d++) {
      counted[d].textContent = counted[d].getAttribute("data-count") === "styles"
        ? Object.keys(styleNames).length
        : list.length;
    }
    var filter = makeFilter(cards, sections);
    startMark();
    startHero();
    wireReveal();
    // Animations exist only near the viewport; the observer owns
    // render/destroy from here on (see pg-render.js).
    PG.wireLazyRender(cards);
    wireNavDrawer(cards, filter);
    // After the nav exists — the spy paints into its items.
    wireSectionSpy(sections, cards);
    wireSearch(cards, filter);
    // Destinations last: they read the built sections and own the
    // header tabs, the sliding indicator, the scoped search and the
    // homepage routing.
    PG.initDestinations();
    fillDestinationCounts(list);
    // The catalog is complete and the destination from the hash (or the
    // default) is applied — the one moment a saved scroll offset can be
    // restored without clamping to a half-built page.
    if (PG.restoreWhereYouWere) PG.restoreWhereYouWere();
    // The Docs destination renders itself from the repository's own
    // markdown and works on the home page too (the MCP band's copy
    // button lives there), so it boots with the rest of the shell.
    if (PG.docsInit) PG.docsInit();

    // Small debug hook for console testing of the generators.
    window.__playgroundDebug = {
      cards: cards,
      buildSnippet: buildSnippet,
      buildConfigBlock: buildConfigBlock
    };
  }

  /** The homepage overview cards carry per-destination counts — filled
      from the loaded configs so they can't drift from reality. */
  function fillDestinationCounts(list) {
    var counts = { animations: 0, components: 0, blocks: 0 };
    for (var i = 0; i < list.length; i++) {
      counts[PG.destOfCard(list[i])]++;
    }
    var nodes = document.querySelectorAll("[data-dest-count]");
    for (var n = 0; n < nodes.length; n++) {
      var key = nodes[n].getAttribute("data-dest-count");
      nodes[n].textContent = counts[key] != null ? String(counts[key]) : "";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }


})(typeof window !== "undefined" ? window : this);
