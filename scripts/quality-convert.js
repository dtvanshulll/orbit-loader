/*
 * quality-convert — Phase A–C of the quality recovery: turn blocks whose
 * motion was purely decorative (an orbit crawling along a table row, a
 * pulse ringing a calendar cell) into static, professionally styled UI.
 *
 * For each target: drop the animated parts, set style/motion to "static",
 * and rewrite the note so the card describes what it actually is.
 *
 * Motion that genuinely reports work (a recording indicator) or is the
 * one flourish a hero is allowed to carry is listed under KEEP and is left
 * alone with an explicit classification.
 */
const fs = require("fs");
const path = require("path");

const CONVERT = {
  "Price Strike": "A struck original price beside a sale price and a quiet discount badge — no motion; the typography does the selling.",
  "Feature List": "A feature grid with check marks, tight labels and a consistent grid — static, because a feature list is read, not watched.",
  "Footer Rule": "A footer with link columns and a hairline rule above the legal row — the rule is a border, not an animation.",
  "Plan Compare": "Two plan columns compared row by row, with the recommended tier marked by weight and a border — no orbiting dots.",
  "Team Presence": "A team roster with role, status dot and last-seen — the status is a static dot, so it stays readable in a screenshot.",
  "Video Testimonial": "A testimonial with a static thumbnail and play control, plus the quote and attribution beside it.",
  "Review Highlight": "A review with stars, quote and reviewer — the stars carry the emphasis, so nothing has to move.",
  "Sidebar Active": "An application sidebar with one active row marked by an accent bar and a tinted background.",
  "Kanban Board": "A kanban board with three columns, card counts and tickets — density and alignment carry it.",
  "Month Calendar": "A month grid with the selected day filled and today marked by a ring — static, like every real calendar.",
  "Gallery Focus": "A photo gallery grid with one frame selected by border and caption weight.",
  "Bento Live": "A bento grid where the stat tile is emphasised by size and a live label, not by a pulsing ring.",
  "Product Sale": "A product card with image, price, old price and a discount badge.",
  "About Story": "An about section with a heading, two columns of copy and a stat row.",
  "Vertical Stepper": "A vertical stepper with completed, current and upcoming steps marked by fill and label weight.",
  "Dots Stepper": "A step indicator where the current step is a filled dot and the rest are hairlines.",
  "Inbox Unread": "An inbox list with unread rows marked by weight and a dot, and a readable sender/subject/time hierarchy.",
  "Notification Toggles": "A settings panel with labelled toggles and descriptive secondary text.",
  "Integrations Grid": "An integrations grid of provider tiles with connection status shown as a label, not a spinning ring.",
  "Activity Timeline": "An activity feed with timestamps, actors and actions in a single readable spine.",
  "Empty State": "An empty state with an icon, a short explanation and one primary action.",
  "Sidebar Icons": "A collapsed icon rail with tooltips on hover and one active item marked by background.",
  "Breadcrumb Trail": "A breadcrumb trail with the current page in full contrast and separators between levels.",
  "Pagination": "A pager with numbered pages, arrows and the active page filled — the state is the indicator.",
  "Sidebar Badges": "A navigation rail with per-section count badges aligned on the right edge.",
  "Sortable Table": "A data table with a sorted column marked by an arrow in its header and zebra-free row lines.",
  "Empty Search": "An empty search result with the query echoed back and a clear action.",
  "Testimonial Quote": "A pull quote with attribution and an avatar — the type scale does the work.",
  "Onboarding Checklist": "An onboarding checklist with done/current/todo rows and a progress count.",
  "Rating Stars": "A rating row of filled and empty stars with the numeric score beside it."
};

const KEEP = {
  "Rec Indicator": "functional",
  "Burst Confirm": "showcase",
  "Handwritten Annotation": "showcase",
  "Hero Flourish": "showcase",
  "Pricing Popular": "micro"
};

function findCardBlock(src, name) {
  const nameIdx = src.indexOf(`name: ${JSON.stringify(name)}`);
  if (nameIdx < 0) return null;
  const start = src.lastIndexOf("{", nameIdx);
  // the object ends at the matching close brace
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return { start, end: i + 1, nameIdx };
    }
  }
  return null;
}

function stripParts(blockSrc) {
  const idx = blockSrc.indexOf("parts:");
  if (idx < 0) return blockSrc;
  const open = blockSrc.indexOf("[", idx);
  let depth = 0;
  for (let i = open; i < blockSrc.length; i++) {
    if (blockSrc[i] === "[") depth++;
    else if (blockSrc[i] === "]") {
      depth--;
      if (depth === 0) {
        return blockSrc.slice(0, idx) + "parts: []" + blockSrc.slice(i + 1);
      }
    }
  }
  return blockSrc;
}

const dir = path.join(__dirname, "..", "animations");
let converted = 0, kept = 0, missing = [];

for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".js"))) {
  const full = path.join(dir, file);
  let src = fs.readFileSync(full, "utf8");
  let touched = false;

  for (const [name, note] of Object.entries(CONVERT)) {
    const block = findCardBlock(src, name);
    if (!block) continue;
    let text = src.slice(block.start, block.end);
    text = stripParts(text);
    text = text.replace(/\n    style: "[^"]*",/, '\n    style: "static",');
    text = text.replace(/\n    motion: "[^"]*",/, '\n    motion: "static",');
    text = text.replace(/\n    note: "(?:[^"\\]|\\.)*",/,
      '\n    note: ' + JSON.stringify(note) + ",");
    src = src.slice(0, block.start) + text + src.slice(block.end);
    converted++;
    touched = true;
  }

  for (const [name, motion] of Object.entries(KEEP)) {
    const block = findCardBlock(src, name);
    if (!block) continue;
    let text = src.slice(block.start, block.end);
    text = text.replace(/\n    motion: "[^"]*",/, `\n    motion: "${motion}",`);
    src = src.slice(0, block.start) + text + src.slice(block.end);
    kept++;
    touched = true;
  }

  if (touched) fs.writeFileSync(full, src);
}

for (const name of [...Object.keys(CONVERT), ...Object.keys(KEEP)]) {
  let found = false;
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".js"))) {
    if (fs.readFileSync(path.join(dir, file), "utf8").includes(`name: ${JSON.stringify(name)}`)) { found = true; break; }
  }
  if (!found) missing.push(name);
}
console.log(`converted ${converted} to static, classified ${kept} as justified`);
if (missing.length) console.log("NOT FOUND:", missing.join(", "));
