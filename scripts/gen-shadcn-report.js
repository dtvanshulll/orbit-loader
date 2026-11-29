/*
 * gen-shadcn-report — turns the shadcn/ui page inventory into a coverage
 * report against TraceLoop's own catalog.
 *
 * Input:  .audit/research/shadcn/*.json (scripts/research_shadcn.py)
 * Output: docs/research/SHADCN_INVENTORY.md
 *
 * The COVERAGE map is the judgement part: each shadcn component is matched to
 * the TraceLoop style or block that answers the same job, or marked missing.
 * It is kept here, next to the data it explains, so re-running the scrape
 * regenerates a report whose claims can be checked line by line.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const DIR = path.join(ROOT, ".audit", "research", "shadcn");

/* slug: [status, TraceLoop answer, note] */
const COVERAGE = {
  "accordion": ["covered", "`AccordionLoader`", "height + drawn edge"],
  "alert": ["partial", "`BannerLoader`", "one-shot banner, not a static inline alert"],
  "alert-dialog": ["covered", "`ModalLoader`", "confirm dialog"],
  "aspect-ratio": ["missing", "\u2014", "layout primitive, no motion story"],
  "attachment": ["missing", "\u2014", "file chip with progress; nothing in the catalog"],
  "avatar": ["covered", "`AvatarLoader`", "presence ring + group"],
  "badge": ["partial", "`ShimmerLoader`", "shine on a badge, no badge component"],
  "breadcrumb": ["block", "Breadcrumb Trail", "static block, not a style"],
  "bubble": ["missing", "\u2014", "chat bubble; the Inbox block is a list, not bubbles"],
  "button": ["covered", "`ButtonLoader`", "pending/success/fail"],
  "button-group": ["missing", "\u2014", "segmented control; a real interaction gap"],
  "calendar": ["block", "Month Calendar", "static block only"],
  "card": ["partial", "`FlipLoader`, `TiltLoader`", "motion on a card, no card primitive"],
  "carousel": ["covered", "`CarouselLoader`", "drag + velocity snap"],
  "chart": ["partial", "`ProgressLoader`, `CountUpLoader`", "no chart primitives"],
  "checkbox": ["covered", "`CheckboxLoader`", "check draws in"],
  "code-block": ["missing", "\u2014", "the playground has one; the library does not"],
  "collapsible": ["covered", "`AccordionLoader`", "same primitive"],
  "combobox": ["covered", "`ComboboxLoader`", "filtering listbox"],
  "command": ["covered", "`CommandLoader`", "rows stagger, highlight walks"],
  "context-menu": ["missing", "\u2014", "right-click menu; `DropdownLoader` is click-only"],
  "data-table": ["block", "Sortable Table", "static block, no sorting behaviour"],
  "date-picker": ["missing", "\u2014", "calendar + input composition"],
  "dialog": ["covered", "`ModalLoader`", "border traces itself"],
  "direction": ["n/a", "\u2014", "RTL utility, not a component"],
  "drawer": ["covered", "`DrawerLoader`", "edge draws as it slides"],
  "dropdown-menu": ["covered", "`DropdownLoader`", "flips up when there is no room"],
  "empty": ["block", "Empty State", "static block"],
  "field": ["partial", "`InputLoader`", "field states, no field wrapper"],
  "hover-card": ["partial", "`TooltipLoader`", "bubble scales from its anchor"],
  "input": ["covered", "`InputLoader`", "underline draws, value types on"],
  "input-group": ["partial", "`InputLoader`", "no addon/prefix group"],
  "input-otp": ["covered", "`OtpLoader`", "per-box rings, paste, arrows"],
  "item": ["n/a", "\u2014", "generic list row primitive"],
  "kbd": ["covered", "`KbdLoader`", "caps drop onto their edge"],
  "label": ["n/a", "\u2014", "trivial form primitive"],
  "marker": ["missing", "\u2014", "inline annotation marker"],
  "menubar": ["missing", "\u2014", "application menu bar; no keyboard menu walk"],
  "message": ["missing", "\u2014", "chat message row (avatar, body, actions)"],
  "message-scroller": ["missing", "\u2014", "chat transcript that keeps its place"],
  "native-select": ["partial", "`DropdownLoader`", "styled menu, not a native select"],
  "navigation-menu": ["block", "Sidebar Active, Sidebar Icons", "static blocks"],
  "pagination": ["covered", "`PaginationLoader`", "indicator travels"],
  "popover": ["partial", "`TooltipLoader`", "no interactive content in the popup"],
  "progress": ["covered", "`ProgressLoader`", "determinate fill along any path"],
  "questionnaire": ["missing", "\u2014", "multi-step survey; the Stepper block is static"],
  "radio-group": ["covered", "`RadioLoader`", "dot fills in"],
  "resizable": ["missing", "\u2014", "split panes with a draggable divider"],
  "scroll-area": ["partial", "`ScrollProgressLoader`", "bar, not a styled scroll area"],
  "select": ["covered", "`DropdownLoader`", "opens in place, flips up"],
  "separator": ["n/a", "\u2014", "one CSS rule"],
  "sheet": ["covered", "`DrawerLoader`", "bottom sheet with grab handle"],
  "sidebar": ["block", "Sidebar Active, Sidebar Icons", "static blocks"],
  "skeleton": ["covered", "`SkeletonLoader`", "staggered shimmer rows"],
  "slider": ["covered", "`SliderLoader`", "thumb + filled rail"],
  "spinner": ["covered", "orbit, dot, chase, pulse, ripple, typing", "six primitives"],
  "switch": ["covered", "`SwitchLoader`", "thumb slides, check draws"],
  "table": ["block", "Sortable Table", "static block"],
  "tabs": ["covered", "`TabLoader`", "underline crawls to the tab"],
  "textarea": ["partial", "`InputLoader`", "single line only"],
  "toast": ["covered", "`ToastLoader`", "countdown drains along the edge"],
  "toggle": ["partial", "`SwitchLoader`", "no pressed two-state button"],
  "toggle-group": ["missing", "\u2014", "segmented multi-select"],
  "tooltip": ["covered", "`TooltipLoader`", "bubble scales out of its anchor"],
  "trace": ["missing", "\u2014", "agent reasoning/tool-call block; interesting for docs UIs"],
  "typography": ["partial", "design tokens", "type scale lives in DESIGN.md, not a component"]
};

const PRIORITY = [
  ["button-group / toggle-group", "a segmented control is the most-used gap: tab-like, but for values", "high"],
  ["context-menu", "right-click is a real input mode; the dropdown only covers click", "medium"],
  ["message / bubble / message-scroller", "chat surfaces are common now and we have only an inbox list", "medium"],
  ["resizable", "split panes with a draggable divider; clear functional motion", "medium"],
  ["date-picker", "calendar + input, the last common form control we lack", "medium"],
  ["questionnaire", "multi-step survey with progress; composes stepper + radio", "low"],
  ["marker", "inline annotation chip", "low"],
  ["trace", "reasoning/tool-call block for agent UIs", "low"],
  ["attachment", "file chip with upload progress", "low"]
];

const files = fs.readdirSync(DIR).filter(f => f.endsWith(".json") && f !== "_slugs.json");
const records = files.map(f => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")))
  .sort((a, b) => a.slug.localeCompare(b.slug));

const counts = { covered: 0, partial: 0, block: 0, missing: 0, "n/a": 0 };
const rows = records.map(r => {
  const entry = COVERAGE[r.slug] || ["missing", "\u2014", "not assessed"];
  counts[entry[0]] = (counts[entry[0]] || 0) + 1;
  return "| `" + r.slug + "` | " + (r.description || "").replace(/\|/g, "\\|").slice(0, 92) +
    " | " + entry[0] + " | " + entry[1] + " | " + entry[2] + " |";
});

const doc = [
  "# shadcn/ui inventory \u2014 every component, checked against TraceLoop",
  "",
  "Generated by `scripts/research_shadcn.py` (scrape) and",
  "`scripts/gen-shadcn-report.js` (this file), from the live docs at",
  "ui.shadcn.com. Records: `.audit/research/shadcn/<slug>.json`.",
  "",
  "**" + records.length + " component pages** fetched and read. shadcn ships the",
  "same set three times over (default, `base/`, `aria/`); the inventory takes one",
  "page per component name, so the count is names, not flavors.",
  "",
  "## Where we stand",
  "",
  "| Status | Count | Meaning |",
  "|---|---|---|",
  "| covered | " + counts.covered + " | a TraceLoop style does the same job |",
  "| partial | " + counts.partial + " | we have a relative, not that component |",
  "| block | " + counts.block + " | we have it as a static block, no behaviour |",
  "| missing | " + counts.missing + " | nothing in the library |",
  "| n/a | " + counts["n/a"] + " | a CSS rule or layout utility, not a component |",
  "",
  "The shape of that table is the honest summary: **the animated/interactive",
  "core is well covered, and what is missing is mostly composition** \u2014 menus",
  "that open on a different input, chat surfaces, split panes, segmented",
  "controls. Those are behaviours, not new motion primitives, which is why they",
  "were never built while the library was finding its animation language.",
  "",
  "## Per-component table",
  "",
  "| shadcn component | What it is | Status | TraceLoop answer | Note |",
  "|---|---|---|---|---|",
  rows.join("\n"),
  "",
  "## Gaps worth building, in order",
  "",
  "| Gap | Why it matters | Priority |",
  "|---|---|---|",
  PRIORITY.map(p => "| " + p[0] + " | " + p[1] + " | " + p[2] + " |").join("\n"),
  "",
  "## How this list was judged",
  "",
  "- **covered** means a TraceLoop style exists whose *behaviour* matches, not",
  "  just its look: `CarouselLoader` is drag + velocity snap, `ComboboxLoader`",
  "  filters as you type, `KbdLoader` matches the real keystroke.",
  "- **partial** means we animate the same surface but do not own the",
  "  component: `TooltipLoader` draws a bubble but takes no interactive content.",
  "- **block** means the catalog shows the pattern as finished markup with no",
  "  behaviour \u2014 truthful, and deliberately not counted as coverage.",
  "- **n/a** entries are CSS rules (`separator`, `label`, `direction`), not",
  "  components; adding a loader for them would be motion for its own sake.",
  "",
  "## What this does not say",
  "",
  "Reading 66 doc pages tells you what exists and how it is described, not how",
  "it is implemented. No shadcn source was copied; the point of the pass is the",
  "gap list above."
].join("\n") + "\n";

fs.writeFileSync(path.join(ROOT, "docs", "research", "SHADCN_INVENTORY.md"), doc);
console.log("report written:", records.length, "components |",
  Object.keys(counts).map(k => k + "=" + counts[k]).join(", "));
