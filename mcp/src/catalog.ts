/**
 * catalog.ts — loads the TraceLoop catalog from the repository itself,
 * so the server can never serve stale data: the animation configs are
 * the same plain IIFEs the playground loads, and the loader API docs
 * are parsed out of each style's real source header.
 *
 * Security: every path is resolved against the repo root discovered at
 * module load (the mcp/ package's parent, or TRACELOOP_ROOT). No tool
 * accepts a path; nothing outside these two directories is ever read.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface CardConfig {
  name: string;
  style: string;
  /** The functional category from catalog/groups.js (style cards only). */
  group?: string;
  category?: string;
  note?: string;
  motion?: string;
  tags?: string[];
  box?: Record<string, unknown>;
  options?: Record<string, unknown>;
  parts?: Array<{ style: string; el?: string; options?: Record<string, unknown> }>;
}

export interface LoaderDoc {
  style: string;
  global: string;
  containerBased: boolean;
  description: string;
  options: Array<{ name: string; default: string; description: string }>;
  methods: string[];
}

export interface GroupDoc {
  id: string;
  label: string;
  note: string;
  count: number;
  /** Block supergroups only: the member categories, in authored order.
   *  Style groups omit it (their members are styles, listed elsewhere). */
  categories?: string[];
}

export interface Catalog {
  cards: CardConfig[];
  styles: Map<string, LoaderDoc>;
  categories: string[];
  /** The functional taxonomy, with live counts. Shared with the playground. */
  groups: GroupDoc[];
  /** The supergroup layer above the blocks' own categories, with live
   *  counts. Shared with the playground's Blocks rail. */
  blockGroups: GroupDoc[];
  /** category -> supergroup id, for filtering blocks by supergroup. */
  blockGroupOf: Map<string, string>;
}

/** The repo root: mcp/'s parent, or TRACELOOP_ROOT when set. Paths are
 *  resolved and confined here once; nothing else touches the fs. */
export function repoRoot(): string {
  const root = process.env.TRACELOOP_ROOT
    ? path.resolve(process.env.TRACELOOP_ROOT)
    // fileURLToPath, not .pathname: on Windows the pathname carries a
    // leading slash that corrupts path.resolve ("/C:/..." → "C:\C:\...").
    : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
  return root;
}

function safeRead(file: string): string {
  const root = repoRoot();
  const resolved = path.resolve(file);
  if (!resolved.startsWith(root)) {
    throw new Error(`Refusing to read outside the repository: ${resolved}`);
  }
  return fs.readFileSync(resolved, "utf8");
}

/** Animation config files, in the playground's own load order.
 *
 *  Read from the directory rather than listed here: this list used to be a
 *  second source of truth next to playground/index.html, and every new config
 *  file had to be added to both or the server silently served a smaller
 *  catalogue. Order matters only for the base files, which go first. */
const ANIM_FILES: string[] = (() => {
  const dir = path.join(repoRoot(), "animations");
  const all = fs.readdirSync(dir).filter((f) => f.endsWith(".js"));
  const first = ["looping.js", "looping-shapes.js", "transitions.js", "components.js", "scenes.js"];
  return [
    ...first.filter((f) => all.includes(f)),
    ...all.filter((f) => !first.includes(f)).sort()
  ];
})();

/** The styles whose demos are container-based (create(), not wrap()). */
const CONTAINER_STYLES = new Set([
  "search", "modal", "accordion", "drawer", "dropdown", "input",
  "stepper", "tooltip", "timeline", "command", "switch", "highlight",
  "zoom", "speeddial", "banner", "swap", "route", "page", "button",
  "toast", "progress", "pathwipe", "tab", "shake", "shuffle", "countup"
]);

function loadCards(): CardConfig[] {
  const root = repoRoot();
  const stub = { ORBIT_ANIMATIONS: [] as CardConfig[], getElementById: () => null };
  (globalThis as Record<string, unknown>).window = stub;
  for (const file of ANIM_FILES) {
    const full = path.join(root, "animations", file);
    if (!fs.existsSync(full)) continue;
    // Indirect eval runs the config IIFE in global scope; it finds the
    // window stub above and pushes its cards onto the shared list.
    (0, eval)(safeRead(full));
  }
  return stub.ORBIT_ANIMATIONS;
}

/** Parse one loader's doc comments: the banner block's prose becomes
 *  the description; every `name (default X)  description` line across
 *  all comment blocks becomes an option (with its indented continuation
 *  lines); method mentions survive only from prose — code examples like
 *  `var orbit = OrbitLoader.create(...)` are excluded so shape helpers
 *  don't masquerade as controller methods. */
/** The global a style is exported as, read from the playground's own GLOBALS
 *  table — the same source scripts/audit-catalog.js reads. Deriving it from the
 *  style name produced `ScrollprogressLoader` and `Solid3dLoader` for styles
 *  actually exported as `ScrollProgressLoader` and `Solid3DLoader`, so the usage
 *  snippet in traceloop_get_component named an import that does not exist. */
let globalsCache: Record<string, string> | null = null;
function styleGlobals(): Record<string, string> {
  if (globalsCache) return globalsCache;
  globalsCache = {};
  try {
    const src = safeRead(path.join(repoRoot(), "playground", "js", "pg-data.js"));
    const block = src.match(/var GLOBALS = \{([^}]*)\}/);
    if (block) {
      for (const m of block[1].matchAll(/(\w+):\s*"(\w+)"/g)) globalsCache[m[1]] = m[2];
    }
  } catch {
    globalsCache = {};
  }
  return globalsCache;
}

function parseLoaderDoc(style: string): LoaderDoc | null {
  const root = repoRoot();
  const file = path.join(root, "src", "styles", `${style}-loader.js`);
  if (!fs.existsSync(file)) return null;
  const src = safeRead(file);
  const blocks = Array.from(src.matchAll(/\/\*\*?([\s\S]*?)\*\//g)).map((m) => m[1]);
  if (!blocks.length) return null;

  const descriptionLines: string[] = [];
  const options: LoaderDoc["options"] = [];
  const methods = new Set<string>();
  const optRe = /^([A-Za-z]\w+)\s+\((?:default\s+([^)]*)|required)\)\s+(.*)$/;
  let inOptions = false;
  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.replace(/^\s*\*\s?/, "").replace(/^\s*!/, "").trimEnd());
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { inOptions = false; continue; }
      const opt = line.match(optRe);
      if (opt) {
        inOptions = true;
        options.push({ name: opt[1], default: opt[2] != null ? opt[2].trim() : "required", description: opt[3] });
        continue;
      }
      if (inOptions && /^[a-z]/.test(line) && line.indexOf(":") < 0) {
        // An indented continuation of the previous option's description.
        if (options.length) options[options.length - 1].description += " " + line;
        continue;
      }
      inOptions = false;
      if (/^Usage:|^options:|^\*|^var |= |=>|document\.|\.shapes\./.test(line)) continue;
      // Once the description has started, every prose line belongs to
      // it — sentences routinely start lowercase.
      if (descriptionLines.length || /^[A-Z]/.test(line) || line.indexOf("—") >= 0) {
        descriptionLines.push(line);
      }
      for (const m of line.matchAll(/(\w+)\(/g)) methods.add(m[1]);
    }
  }
  // Shape helpers (roundedSquare, letterOutline…) are mentioned in
  // prose but live on OrbitLoaderShapes, not the controller — drop any
  // method name the source only ever reaches through .shapes.
  const shapeMentions = new Set(
    Array.from(src.matchAll(/\.shapes\.(\w+)\(/g)).map((m) => m[1])
  );
  return {
    style,
    global: styleGlobals()[style] || style.charAt(0).toUpperCase() + style.slice(1) + "Loader",
    containerBased: CONTAINER_STYLES.has(style),
    description: descriptionLines.join(" ").trim(),
    options,
    methods: Array.from(methods).filter((m) => !shapeMentions.has(m)).sort()
  };
}

/** The taxonomy lives in catalog/groups.js — one file the playground, the
 *  audit script and this server all read, so no second list can drift. The
 *  counts are computed from the cards actually loaded, never authored. */
function loadGroups(cards: CardConfig[]): GroupDoc[] {
  const file = path.join(repoRoot(), "catalog", "groups.js");
  if (!fs.existsSync(file)) return [];
  const stub: Record<string, unknown> = {};
  try {
    const run = new Function("window", "module", safeRead(file));
    run(stub, { exports: {} });
  } catch {
    return [];
  }
  const api = (stub as { TraceLoopGroups?: { GROUPS?: Array<{ id: string; label: string; note?: string }> } }).TraceLoopGroups;
  const groups = api && api.GROUPS ? api.GROUPS : [];
  return groups.map((g) => ({
    id: g.id,
    label: g.label,
    note: g.note || "",
    count: cards.filter((c) => c.group === g.id).length
  }));
}

/** The block supergroup taxonomy (catalog/block-groups.js), with live
 *  counts. Same contract as loadGroups: read from the repo, never a copy,
 *  and degrading to [] when the file is absent so the server still boots. */
function loadBlockGroups(cards: CardConfig[]): GroupDoc[] {
  const file = path.join(repoRoot(), "catalog", "block-groups.js");
  if (!fs.existsSync(file)) return [];
  const stub: Record<string, unknown> = {};
  try {
    const run = new Function("window", "module", safeRead(file));
    run(stub, { exports: {} });
  } catch {
    return [];
  }
  const api = (stub as { TraceLoopBlockGroups?: { BLOCK_GROUPS?: Array<{ id: string; label: string; note?: string; categories: string[] }> } }).TraceLoopBlockGroups;
  const groups = api && api.BLOCK_GROUPS ? api.BLOCK_GROUPS : [];
  return groups.map((g) => ({
    id: g.id,
    label: g.label,
    note: g.note || "",
    count: cards.filter((c) => c.category && g.categories.includes(c.category)).length,
    categories: g.categories
  }));
}

/** The flat category -> supergroup id map, read once per catalog load. */
function loadBlockGroupMap(): Map<string, string> {
  const file = path.join(repoRoot(), "catalog", "block-groups.js");
  const map = new Map<string, string>();
  if (!fs.existsSync(file)) return map;
  const stub: Record<string, unknown> = {};
  try {
    const run = new Function("window", "module", safeRead(file));
    run(stub, { exports: {} });
  } catch {
    return map;
  }
  const api = (stub as { TraceLoopBlockGroups?: { byCategory?: Record<string, string> } }).TraceLoopBlockGroups;
  const byCategory = api && api.byCategory ? api.byCategory : {};
  for (const [category, id] of Object.entries(byCategory)) map.set(category, id);
  return map;
}

let cached: Catalog | null = null;
let cachedStamp = "";

/** A cheap change-stamp over everything the catalog reads: the
 *  animations dir and the styles dir mtimes. If either moves, the
 *  next getCatalog() rebuilds — the server can stay resident for a
 *  whole session and still never serve a stale catalog. One or two
 *  stats per request, no watchers to leak. */
function catalogStamp(): string {
  const root = repoRoot();
  const parts: string[] = [];
  for (const dir of [path.join(root, "animations"), path.join(root, "src", "styles"),
                     path.join(root, "catalog")]) {
    try {
      const st = fs.statSync(dir);
      parts.push(String(st.mtimeMs));
    } catch {
      parts.push("missing");
    }
  }
  return parts.join(":");
}

export function getCatalog(): Catalog {
  const stamp = catalogStamp();
  if (cached && stamp === cachedStamp) return cached;
  cachedStamp = stamp;
  const cards = loadCards();
  const styles = new Map<string, LoaderDoc>();
  for (const card of cards) {
    if (styles.has(card.style)) continue;
    const doc = parseLoaderDoc(card.style);
    if (doc) styles.set(card.style, doc);
  }
  const categories = Array.from(
    new Set(cards.filter((c) => c.category).map((c) => c.category as string))
  ).sort();
  cached = {
    cards,
    styles,
    categories,
    groups: loadGroups(cards),
    blockGroups: loadBlockGroups(cards),
    blockGroupOf: loadBlockGroupMap()
  };
  return cached;
}

/** The destination a card lives in — mirrors pg-dest.js's rule. */
/** Animations are the loading indicators and one-shot transitions; everything
 *  else is a component, and anything with a category is a block. Derived from
 *  the taxonomy so the server and the playground cannot disagree — they used
 *  to keep two different hand-written lists. */
const ANIMATION_GROUPS = new Set(["loaders", "transitions"]);
export function destinationOf(card: CardConfig): "animations" | "components" | "blocks" {
  if (card.category) return "blocks";
  return card.group && ANIMATION_GROUPS.has(card.group) ? "animations" : "components";
}

/** Generate real usage code for a card, mirroring the playground's
 *  snippet: the loader's global name, create vs wrap by style kind,
 *  and the card's actual tuned options. */
export function exampleFor(card: CardConfig): string {
  const doc = getCatalog().styles.get(card.style);
  const global = doc ? doc.global : card.style.charAt(0).toUpperCase() + card.style.slice(1) + "Loader";
  const method = doc && doc.containerBased ? "create" : "wrap";
  const lines: string[] = [`import { ${global} } from 'traceloop';`, ""];
  const clean = (opts: Record<string, unknown> | undefined) => {
    const o: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(opts || {})) {
      if (k === "autoStart" || k === "delayMs" || k === "restMs") continue;
      o[k] = v;
    }
    return o;
  };
  if (card.parts && card.parts.length) {
    // A composed scene: each part is one loader bound to one element.
    lines.push("<!-- The scene composes several loaders on one mockup -->");
    for (const part of card.parts) {
      const pdoc = getCatalog().styles.get(part.style);
      const pglobal = pdoc ? pdoc.global : part.style.charAt(0).toUpperCase() + part.style.slice(1) + "Loader";
      const pmethod = pdoc && pdoc.containerBased ? "create" : "wrap";
      const opts = JSON.stringify(clean(part.options));
      lines.push(`${pglobal}.${pmethod}('${part.el || ".element"}', ${opts});`);
    }
  } else {
    const opts = JSON.stringify(clean(card.options));
    lines.push(`${global}.${method}('.element', ${opts});`);
  }
  return lines.join("\n");
}
