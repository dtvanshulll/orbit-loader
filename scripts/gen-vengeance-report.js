/**
 * gen-vengeance-report.js — the Vengeance UI coverage report.

Reads the Scrapling inventory and writes docs/research/VENGEANCE_INVENTORY.md:
every component, its family, and what TraceLoop does about it. Verdicts are
reasoned by motion pattern, never by name — a block that composes pieces we own
is not a new style.
 */
const fs = require("fs");
const path = require("path");

const inv = JSON.parse(fs.readFileSync(".audit/research/vengeance/inventory.json", "utf8"));

const FAMILIES = [
  ["Buttons", ["liquid-button", "my-animated-button", "candy-button", "pop-button", "generate-button",
    "radial-glow-button", "social-flip-button", "liquid-metal", "creepy-button", "corner-button"]],
  ["Text & Motion", ["animated-number", "stats-counter", "flip-text", "flip-fade-text", "liquid-text",
    "morph-text", "ascii-glitch-ripple", "stagger-text", "gooey-text-reveal"]],
  ["Interactive", ["image-collage", "interactive-book", "share-sheet", "tap-reveal", "model-viewer",
    "image-trail", "perspective-carousel", "cylinder-carousel", "diagonal-carousel",
    "ripple-displacement-slider", "scroll-dissolve-reveal", "pixelated-image-trail",
    "interactive-keyboard", "typing-keyboard", "solar-system", "interactive-particles",
    "music-player", "verse-cards", "circular-gallery", "books-showcase"]],
  ["Layout & Cards", ["agent-bento-grid", "expandable-bento-grid", "staggered-grid", "image-scatter",
    "glow-border-card", "testimonials-card", "highlight-grid", "research-bento-grid",
    "team-reveal-grid", "pricing-section", "pricing-tiers", "why-us-bento"]],
  ["Tooltip & Marquee", ["cursor-card", "elastic-stack", "logo-slider", "stacked-logos",
    "masked-avatars", "image-reveal-list", "faq-accordion", "shared-tooltip-avatars",
    "magnetic-spotlight-marquee"]],
  ["Loaders", ["kinetic-text-loader"]],
  ["Navbar & Docs", ["glass-dock", "spotlight-navbar", "notch-navbar", "mega-menu-navbar",
    "gooey-search", "animated-footer", "awwwards-nav", "search-modal"]],
  ["Collections", ["line-hover-link", "folder-preview", "animated-tooltip"]],
  ["Backgrounds", ["wave-grid-background", "aurora-hero", "fluid-morph-bg", "twisting-ribbon",
    "animated-rays", "perspective-grid", "light-lines", "liquid-ocean"]],
];

// slug -> [verdict, our answer]
const VERDICT = {
  "liquid-button": ["BUILT", "`liquidhover` — this pass"],
  "my-animated-button": ["covered", "`shimmer` (a band of light crossing a surface)"],
  "candy-button": ["covered", "`lift` + `glowfollow`"],
  "pop-button": ["partial", "`lift` gives the travel; a 3D press spring would need `liquidhover`'s pointer maths"],
  "generate-button": ["covered", "`button` + `progress` (pending, then done)"],
  "radial-glow-button": ["BUILT", "`glowfollow` — this pass"],
  "social-flip-button": ["covered", "`flip`"],
  "liquid-metal": ["skip", "shader (fragment ink) — we refuse WebGL"],
  "creepy-button": ["skip", "needs character art, not a motion primitive"],
  "corner-button": ["backlog", "`cornerbrackets` — dots and lines drawing at the four corners"],
  "animated-number": ["covered", "`countup`"],
  "stats-counter": ["covered", "`countup` (with `reveal` for the scroll trigger)"],
  "flip-text": ["backlog", "`charflip` — per-character 3D flip (ours slides whole words)"],
  "flip-fade-text": ["covered", "`textrotate` / `quotefade`"],
  "liquid-text": ["skip", "shader displacement"],
  "morph-text": ["backlog", "`wordmorph` — blur crossfade between words"],
  "ascii-glitch-ripple": ["covered", "`shuffle`"],
  "stagger-text": ["backlog", "`letterstagger` — per-letter stagger inside one line"],
  "gooey-text-reveal": ["partial", "`textmask` covers the wipe; the gooey blur edge does not"],
  "image-collage": ["block", "composition: `reveal` + `carousel`"],
  "interactive-book": ["skip", "3D page physics — three.js territory"],
  "share-sheet": ["covered", "`sharebar` + `modal`"],
  "tap-reveal": ["backlog", "`pixeldissolve` — a cell grid dissolving from the tap point"],
  "model-viewer": ["skip", "3D scene"],
  "image-trail": ["BUILT", "`cursortrail` — this pass"],
  "perspective-carousel": ["backlog", "`coverflow` — 3D perspective carousel"],
  "cylinder-carousel": ["backlog", "`coverflow` with `shape: 'cylinder'`"],
  "diagonal-carousel": ["backlog", "`coverflow` with `diagonal: true`"],
  "ripple-displacement-slider": ["skip", "WebGL ripple displacement"],
  "scroll-dissolve-reveal": ["skip", "R3F shader dissolve"],
  "pixelated-image-trail": ["BUILT", "`cursortrail` (tile trail)"],
  "interactive-keyboard": ["covered", "`kbd`"],
  "typing-keyboard": ["skip", "isometric 3D scene"],
  "solar-system": ["skip", "3D scene"],
  "interactive-particles": ["skip", "canvas particles"],
  "music-player": ["block", "composition: `ticker` + `slider` + `progress`"],
  "verse-cards": ["backlog", "`deckfan` — a deck fanning out of its trigger"],
  "circular-gallery": ["partial", "`carousel` handles drag and snap; the 3D ring needs `coverflow`'s geometry"],
  "books-showcase": ["skip", "3D scene"],
  "agent-bento-grid": ["block", "grid block from `lift` + `cellglide`"],
  "expandable-bento-grid": ["block", "`elasticstack` panels in a grid"],
  "staggered-grid": ["block", "`reveal` with a stagger"],
  "image-scatter": ["backlog", "`scattersettle` — scroll-scattered photos settling into a grid"],
  "glow-border-card": ["partial", "`modal` traces a border once; a continuously travelling border is a new option"],
  "testimonials-card": ["covered", "`quotefade`"],
  "highlight-grid": ["BUILT", "`cellglide` — this pass"],
  "research-bento-grid": ["block", "composition"],
  "team-reveal-grid": ["covered", "`reveal` + `avatar`"],
  "pricing-section": ["block", "`segment` (billing switch) + `countup` (rolling prices) + `lift`"],
  "pricing-tiers": ["block", "static layout with `lift`"],
  "why-us-bento": ["block", "composition"],
  "cursor-card": ["backlog", "`cursorcard` — a preview that follows the cursor over a link"],
  "elastic-stack": ["BUILT", "`elasticstack` — this pass"],
  "logo-slider": ["covered", "`marquee`"],
  "stacked-logos": ["covered", "static overlap; `avatar` stack does the same for people"],
  "masked-avatars": ["covered", "`avatar` group"],
  "image-reveal-list": ["backlog", "`hoverpreview` — rows that reveal an image on hover"],
  "faq-accordion": ["covered", "`accordion`"],
  "shared-tooltip-avatars": ["backlog", "`sharedtooltip` — one tooltip sliding between avatars"],
  "magnetic-spotlight-marquee": ["partial", "`marquee` + `glowfollow` composed"],
  "kinetic-text-loader": ["backlog", "`kinetictext` — typography as the loader"],
  "glass-dock": ["covered", "`dock`"],
  "spotlight-navbar": ["BUILT", "`glowfollow` — this pass"],
  "notch-navbar": ["skip", "static shape, no motion"],
  "mega-menu-navbar": ["block", "`menubar` + `drawer` + `reveal`"],
  "gooey-search": ["backlog", "`gooeymorph` — a blob that morphs into a search field"],
  "animated-footer": ["block", "`reveal` + `cursortrail` + parallax"],
  "awwwards-nav": ["block", "`tabbar` expanding into `drawer`"],
  "search-modal": ["covered", "`command`"],
  "line-hover-link": ["covered", "`linkunderline`"],
  "folder-preview": ["backlog", "`cursorcard` (folder open on hover)"],
  "animated-tooltip": ["covered", "`tooltip` / `toggletip`"],
  "wave-grid-background": ["backlog", "`wavegrid` — CSS grid lines with a travelling wave"],
  "aurora-hero": ["backlog", "`aurora` — drifting blurred gradients"],
  "fluid-morph-bg": ["skip", "shader"],
  "twisting-ribbon": ["skip", "shader"],
  "animated-rays": ["backlog", "`rays` — rotating conic gradient"],
  "perspective-grid": ["backlog", "`gridplane` — a horizon grid in CSS 3D"],
  "light-lines": ["backlog", "`lightlines` — travelling vertical lines"],
  "liquid-ocean": ["skip", "shader"],
};

const bySlug = {};
inv.forEach((r) => { bySlug[r.slug] = r; });

let rows = [];
let counts = { BUILT: 0, covered: 0, partial: 0, block: 0, backlog: 0, skip: 0 };

FAMILIES.forEach(([family, slugs]) => {
  const body = slugs.map((slug) => {
    const rec = bySlug[slug] || {};
    const [verdict, note] = VERDICT[slug] || ["?", "—"];
    counts[verdict] = (counts[verdict] || 0) + 1;
    return "| " + (rec.name || slug) + " | `" + slug + "` | " + note + " | " + verdict + " |";
  }).join("\n");
  rows.push("\n### " + family + " (" + slugs.length + ")\n\n" +
    "| Component | Slug | TraceLoop answer | Verdict |\n|---|---|---|---|\n" + body + "\n");
});

const head = `# Vengeance UI — coverage inventory

Generated from the Scrapling scrape of \`vengenceui.com\` (catalogue + all 80
component pages, \`.audit/research/vengeance/\`). **Inventory only** — names,
families and one-line descriptions; no source code was copied, and every
TraceLoop implementation stays original ES5 IIFE.\n
80 components in 9 catalogue families. Verdicts are reasoned by **motion
pattern**, not by name: a block that composes pieces we already own is not a new
style, and a shader is refused by identity.\n
| Verdict | Count | Meaning |\n|---|---|---|\n` +
`| BUILT | ${counts.BUILT} | implemented in this pass |\n` +
`| covered | ${counts.covered} | an existing style already does it |\n` +
`| partial | ${counts.partial} | an existing style covers most of the behaviour |\n` +
`| block | ${counts.block} | a composition of styles we own, not a new primitive |\n` +
`| backlog | ${counts.backlog} | a genuine gap, feasible with CSS/WAAPI |\n` +
`| skip | ${counts.skip} | WebGL, 3D scenes or character art — out of scope |\n` +
`\n## The backlog, in build order\n
1. \`charflip\`, \`wordmorph\`, \`letterstagger\` — three text patterns, all small.
2. \`pixeldissolve\`, \`cursortrail\` variants — grid and trail reveals.
3. \`coverflow\` (three carousel geometries behind one geometry) — the biggest win.
4. \`cursorcard\`, \`hoverpreview\`, \`sharedtooltip\` — pointer-anchored previews.
5. \`deckfan\`, \`kinetictext\`, \`gooeymorph\`, \`cornerbrackets\`, \`scattersettle\`.
6. Backgrounds: \`aurora\`, \`rays\`, \`lightlines\`, \`wavegrid\`, \`gridplane\` — a new
   category for us (scene styles), all CSS-only.
`;

fs.writeFileSync("docs/research/VENGEANCE_INVENTORY.md", head + rows.join(""), "utf8");
console.log("wrote docs/research/VENGEANCE_INVENTORY.md — built " + counts.BUILT +
  ", covered " + counts.covered + ", partial " + counts.partial + ", block " + counts.block +
  ", backlog " + counts.backlog + ", skip " + counts.skip);
