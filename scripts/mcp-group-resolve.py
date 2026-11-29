import io

p = "src/index.ts"
s = io.open(p, encoding="utf-8").read()

s = s.replace('''function cardKey(card: CardConfig): string {''', '''/**
 * Turn whatever a caller passed as `group` into a taxonomy id.
 *
 * Accepts the id ("forms"), the label ("Inputs & Forms"), any casing, and a
 * fragment that only one label contains ("typography"). Returns null when the
 * value matches nothing, so the caller can say so explicitly instead of
 * pretending the query was the problem.
 */
function resolveGroup(
  groups: { id: string; label: string }[],
  raw: string | undefined
): { id: string; label: string } | null {
  if (!raw) return null;
  const want = raw.trim().toLowerCase();
  if (!want) return null;
  const byId = groups.find((g) => g.id.toLowerCase() === want);
  if (byId) return byId;
  const byLabel = groups.find((g) => g.label.toLowerCase() === want);
  if (byLabel) return byLabel;
  const loose = groups.filter(
    (g) =>
      g.label.toLowerCase().includes(want) ||
      g.id.toLowerCase().includes(want) ||
      want.includes(g.label.toLowerCase())
  );
  return loose.length === 1 ? loose[0] : null;
}

/** The label for an id, for output that names the group as a person knows it. */
function groupLabel(groups: { id: string; label: string }[], id: string | undefined): string {
  if (!id) return "";
  const found = groups.find((g) => g.id === id);
  return found ? `${id} (${found.label})` : id;
}

function cardKey(card: CardConfig): string {''')

s = s.replace('''function formatCard(card: CardConfig): string {
  const s = cardSummary(card);
  const lines = [`## ${s.name}`];
  lines.push(`- Style: ${s.style} · Destination: ${s.destination}` +
    (s.category ? ` · Category: ${s.category}` : "") +
    (s.group ? ` · Group: ${s.group}` : ""));''', '''function formatCard(card: CardConfig, groups: { id: string; label: string }[] = []): string {
  const s = cardSummary(card);
  const lines = [`## ${s.name}`];
  lines.push(`- Style: ${s.style} · Destination: ${s.destination}` +
    (s.category ? ` · Category: ${s.category}` : "") +
    (s.group ? ` · Group: ${groupLabel(groups, s.group)}` : ""));''')

# --- search: resolve, refuse an unknown group, and name the filters in a miss ---
s = s.replace('''      inputSchema: z.strictObject({
        query: z.string().min(2).max(200).describe("Space-separated words; every word must match somewhere"),
        destination: z.enum(["animations", "components", "blocks", "all"]).default("all")
          .describe("Restrict to one destination, or 'all'"),
        group: z.string().min(2).max(40).optional()
          .describe("Restrict to one category id from traceloop_list_styles: text, buttons, forms, nav, feedback, overlays, surfaces, data, loaders, transitions, scenes"),''',
'''      inputSchema: z.strictObject({
        query: z.string().min(2).max(200).describe("Space-separated words; every word must match somewhere"),
        destination: z.enum(["animations", "components", "blocks", "all"]).default("all")
          .describe("Restrict to one destination, or 'all'"),
        group: z.string().min(2).max(40).optional()
          .describe("Restrict to one category, by id or by label: text, buttons, forms, nav, feedback, overlays, surfaces, data, loaders, transitions, scenes — or \\"Inputs & Forms\\" and the like. See traceloop_list_styles for the current list with counts"),''')

s = s.replace('''    async ({ query, destination, group, limit, response_format }) => {
      const catalog = getCatalog();
      const tokens = query.toLowerCase().split(/\\s+/).filter(Boolean);''',
'''    async ({ query, destination, group, limit, response_format }) => {
      const catalog = getCatalog();
      const chosen = group ? resolveGroup(catalog.groups, group) : null;
      if (group && !chosen) {
        /* A filter that matches nothing is a usage error, not an empty
           catalog: say which categories exist so the caller can retry. */
        const ids = catalog.groups.map((g) => `\\`${g.id}\\` (${g.label})`).join(", ");
        return {
          content: [{
            type: "text",
            text: `Unknown category '${group}'. Use one of: ${ids}.`
          }]
        };
      }
      const tokens = query.toLowerCase().split(/\\s+/).filter(Boolean);''')

s = s.replace('''        .filter((h) => !group || h.card.group === group)''',
'''        .filter((h) => !chosen || h.card.group === chosen.id)''')

s = s.replace('''      if (!hits.length) {
        return { content: [{ type: "text", text: `No TraceLoop demo matches '${query}'. Try fewer or different words — tags carry aliases like "sign in", "banner", "dropdown".` }] };
      }
      const text = [`# TraceLoop demos matching '${query}'`, ``, hits.map(formatCard).join("\\n\\n")].join("\\n");''',
'''      if (!hits.length) {
        const where = [
          chosen ? `category ${chosen.label}` : "",
          destination !== "all" ? `destination ${destination}` : ""
        ].filter(Boolean).join(" and ");
        return {
          content: [{
            type: "text",
            text: where
              ? `No TraceLoop demo matches '${query}' in ${where}. Try fewer or different words, or drop the filter — tags carry aliases like "sign in", "banner", "dropdown".`
              : `No TraceLoop demo matches '${query}'. Try fewer or different words — tags carry aliases like "sign in", "banner", "dropdown".`
          }]
        };
      }
      const text = [
        `# TraceLoop demos matching '${query}'` +
          (chosen ? ` in ${chosen.label}` : ""), ``,
        hits.map((card) => formatCard(card, catalog.groups)).join("\\n\\n")
      ].join("\\n");''')

io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("search: group resolves by id or label, unknown groups are refused")
