import io

def read(p): return io.open(p, encoding='utf-8').read()
def write(p, s): io.open(p, 'w', encoding='utf-8', newline='\n').write(s)

# --- catalog.ts: expose the taxonomy -------------------------------------
p = 'mcp/src/catalog.ts'
s = read(p)
s = s.replace('''export interface CardConfig {
  name: string;
  style: string;''', '''export interface CardConfig {
  name: string;
  style: string;
  /** The functional category from catalog/groups.js (style cards only). */
  group?: string;''')
s = s.replace('''export interface Catalog {
  cards: CardConfig[];
  styles: Map<string, LoaderDoc>;
  categories: string[];
}''', '''export interface GroupDoc {
  id: string;
  label: string;
  note: string;
  count: number;
}

export interface Catalog {
  cards: CardConfig[];
  styles: Map<string, LoaderDoc>;
  categories: string[];
  /** The functional taxonomy, with live counts. Shared with the playground. */
  groups: GroupDoc[];
}''')
s = s.replace('''  const categories = Array.from(
    new Set(cards.filter((c) => c.category).map((c) => c.category as string))
  ).sort();
  cached = { cards, styles, categories };''', '''  const categories = Array.from(
    new Set(cards.filter((c) => c.category).map((c) => c.category as string))
  ).sort();
  cached = { cards, styles, categories, groups: loadGroups(cards) };''')
s = s.replace('''let cached: Catalog | null = null;''', '''/** The taxonomy lives in catalog/groups.js \u2014 one file the playground, the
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

let cached: Catalog | null = null;''')
# the change-stamp must notice a taxonomy edit too
s = s.replace('''  for (const dir of [path.join(root, "animations"), path.join(root, "src", "styles")]) {''',
              '''  for (const dir of [path.join(root, "animations"), path.join(root, "src", "styles"),
                     path.join(root, "catalog")]) {''')
write(p, s)

# --- index.ts: group in summaries, a group filter, taxonomy in list_styles ---
p = 'mcp/src/index.ts'
s = read(p)
s = s.replace('''function cardSummary(card: CardConfig) {
  return {
    name: card.name,
    slug: cardKey(card),
    style: card.style,
    category: card.category ?? null,''', '''function cardSummary(card: CardConfig) {
  return {
    name: card.name,
    slug: cardKey(card),
    style: card.style,
    group: card.group ?? null,
    category: card.category ?? null,''')
s = s.replace('''  lines.push(`- Style: ${s.style} \u00b7 Destination: ${s.destination}` +
    (s.category ? ` \u00b7 Category: ${s.category}` : ""));''', '''  lines.push(`- Style: ${s.style} \u00b7 Destination: ${s.destination}` +
    (s.category ? ` \u00b7 Category: ${s.category}` : "") +
    (s.group ? ` \u00b7 Group: ${s.group}` : ""));''')

# search: group parameter
s = s.replace('''        destination: z.enum(["animations", "components", "blocks", "all"]).default("all")
          .describe("Restrict to one destination, or 'all'"),''', '''        destination: z.enum(["animations", "components", "blocks", "all"]).default("all")
          .describe("Restrict to one destination, or 'all'"),
        group: z.string().min(2).max(40).optional()
          .describe("Restrict to one category id from traceloop_list_styles: text, buttons, forms, nav, feedback, overlays, surfaces, data, loaders, transitions, scenes"),''')
s = s.replace('''    async ({ query, destination, limit, response_format }) => {
      const catalog = getCatalog();
      const tokens = query.toLowerCase().split(/\\s+/).filter(Boolean);
      const hits = catalog.cards
        .map((card) => ({ card, score: scoreCard(card, tokens) }))
        .filter((h) => h.score > 0)
        .filter((h) => destination === "all" || destinationOf(h.card) === destination)''', '''    async ({ query, destination, group, limit, response_format }) => {
      const catalog = getCatalog();
      const tokens = query.toLowerCase().split(/\\s+/).filter(Boolean);
      const hits = catalog.cards
        .map((card) => ({ card, score: scoreCard(card, tokens) }))
        .filter((h) => h.score > 0)
        .filter((h) => destination === "all" || destinationOf(h.card) === destination)
        .filter((h) => !group || h.card.group === group)''')

# list_styles: lead with the taxonomy so an agent can pick a group first
s = s.replace('''      const text = styles
        .map((s) => `## ${s.global} (\\`${s.style}\\`)\\n${s.description}\\nController: ${s.methods.join(", ")}`)
        .join("\\n\\n");''', '''      const taxonomy = catalog.groups.length
        ? "## Categories\\n" + catalog.groups
            .map((g) => `- \\`${g.id}\\` \u2014 ${g.label} (${g.count} demos)${g.note ? ": " + g.note : ""}`)
            .join("\\n") + "\\n\\nPass one of these ids as \\`group\\` to traceloop_search.\\n\\n"
        : "";
      const text = taxonomy + styles
        .map((s) => `## ${s.global} (\\`${s.style}\\`)\\n${s.description}\\nController: ${s.methods.join(", ")}`)
        .join("\\n\\n");''')
write(p, s)
print("mcp: groups exposed, search filter added")
