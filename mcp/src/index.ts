/**
 * TraceLoop MCP server — exposes the animation library's catalog to
 * MCP clients: style discovery, component/block search, per-style
 * loader API docs, and real usage code. All data is read from the
 * repository itself at request time, so answers can never go stale.
 *
 * stdio transport only: this is a local tool a host launches as a
 * subprocess. stdout carries the protocol; everything else logs to
 * stderr.
 */
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";
import {
  destinationOf,
  exampleFor,
  getCatalog,
  type CardConfig
} from "./catalog.js";

const CHARACTER_LIMIT = 25_000;

enum ResponseFormat {
  MARKDOWN = "markdown",
  JSON = "json"
}

/**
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

function cardKey(card: CardConfig): string {
  return card.name.toLowerCase().replace(/\s+/g, "-");
}

function cardSummary(card: CardConfig) {
  return {
    name: card.name,
    slug: cardKey(card),
    style: card.style,
    group: card.group ?? null,
    category: card.category ?? null,
    destination: destinationOf(card),
    note: card.note ?? null,
    tags: card.tags ?? []
  };
}

function formatCard(card: CardConfig, groups: { id: string; label: string }[] = []): string {
  const s = cardSummary(card);
  const lines = [`## ${s.name}`];
  lines.push(`- Style: ${s.style} · Destination: ${s.destination}` +
    (s.category ? ` · Category: ${s.category}` : "") +
    (s.group ? ` · Group: ${groupLabel(groups, s.group)}` : ""));
  if (s.note) lines.push(`- ${s.note}`);
  if (s.tags.length) lines.push(`- Tags: ${s.tags.join(", ")}`);
  return lines.join("\n");
}

/** Token search over name, style, category, note and tags. Ranking is
 *  additive (name hits outrank tags outrank notes); a card qualifies
 *  when at least one token hits STRONGLY — an exact or partial name,
 *  style, category or exact tag. That keeps single-word queries precise
 *  while multi-word queries like "announcement alert" still surface the
 *  banner family even when each word hits a different card of the
 *  family. Pure note-word matches alone never qualify. */
function scoreCard(card: CardConfig, tokens: string[]): number {
  const hay = {
    name: card.name.toLowerCase(),
    style: card.style.toLowerCase(),
    category: (card.category || "").toLowerCase(),
    note: (card.note || "").toLowerCase(),
    tags: (card.tags || []).map((t) => String(t).toLowerCase())
  };
  let total = 0;
  let strong = false;
  for (const token of tokens) {
    let best = 0;
    if (hay.name === token) best = 100;
    else if (hay.name.startsWith(token)) best = 80;
    else if (hay.name.indexOf(token) >= 0) best = 60;
    if (hay.style.indexOf(token) >= 0) best = Math.max(best, 50);
    if (hay.category.indexOf(token) >= 0) best = Math.max(best, 40);
    if (hay.tags.some((t) => t === token)) best = Math.max(best, 45);
    if (hay.tags.some((t) => t.indexOf(token) >= 0)) best = Math.max(best, 30);
    const noteHit = hay.note.indexOf(token) >= 0 ? 20 : 0;
    if (best >= 40) strong = true;
    total += best + noteHit;
  }
  return strong ? total : 0;
}

export function createServer(): McpServer {
  const server = new McpServer({ name: "traceloop-mcp-server", version: "1.0.0" });

  // ---- traceloop_list_styles ----
  server.registerTool(
    "traceloop_list_styles",
    {
      title: "List TraceLoop styles",
      description: `List every animation style in the TraceLoop library with its loader global name, one-line purpose and controller methods.

Use this first when exploring the library, or when you know the kind of motion you want but not the style name. Use traceloop_search to find ready-made component and block demos instead.`,
      inputSchema: z.strictObject({}),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async () => {
      const catalog = getCatalog();
      const styles = Array.from(catalog.styles.values()).map((doc) => ({
        style: doc.style,
        global: doc.global,
        container_based: doc.containerBased,
        description: doc.description,
        methods: doc.methods
      }));
      const taxonomy = catalog.groups.length
        ? "## Categories\n" + catalog.groups
            .map((g) => `- \`${g.id}\` — ${g.label} (${g.count} demos)${g.note ? ": " + g.note : ""}`)
            .join("\n") + "\n\nPass one of these ids as \`group\` to traceloop_search.\n\n"
        : "";
      /* A hard slice at the character limit used to drop most of the library
         silently: 15 of 141 styles arrived with nothing saying so, and a caller
         could not tell a short list from a truncated one. The compact index
         comes first now, so every style name is always in the reply, and the
         detailed sections fill whatever room is left. */
      const index =
        "## Every style id\n" +
        styles.map((s) => s.style).join(", ") +
        "\n\n## Detail\n";
      const sections = styles.map(
        (s) => `## ${s.global} (\`${s.style}\`)\n${s.description}\nController: ${s.methods.join(", ")}`
      );
      const head = taxonomy + index;
      let body = sections.join("\n\n");
      let shown = sections.length;
      while (head.length + body.length > CHARACTER_LIMIT && shown > 1) {
        shown -= 1;
        body = sections.slice(0, shown).join("\n\n");
      }
      const hidden = styles.length - shown;
      const more =
        hidden > 0
          ? "\n\n## " + hidden + " more styles are in the index above\n" +
            "Ask for one with `traceloop_get_component`, or narrow with `group` in `traceloop_search`."
          : "";
      return { content: [{ type: "text", text: (head + body + more).slice(0, CHARACTER_LIMIT) }] };
    }
  );

  // ---- traceloop_search ----
  server.registerTool(
    "traceloop_search",
    {
      title: "Search the TraceLoop catalog",
      description: `Search all TraceLoop demos — looping loaders, UI transitions, interactive components and composed real-world blocks — by name, style, category, note text or tag.

Every word must match somewhere (AND). Tags carry natural-language aliases, so "sign in" finds the login blocks, "dismissible" finds the banners, "dropdown" finds the menus.

Examples:
  - "authentication" -> the login/signup/OTP blocks
  - "banner dismissible" -> the dismissible banner and toast blocks
  - "stepper checkout" -> the checkout step-flow block
Use traceloop_get_component when you already know the exact name.`,
      inputSchema: z.strictObject({
        query: z.string().min(2).max(200).describe("Space-separated words; every word must match somewhere"),
        destination: z.enum(["animations", "components", "blocks", "all"]).default("all")
          .describe("Restrict to one destination, or 'all'"),
        group: z.string().min(2).max(40).optional()
          .describe("Restrict to one category, by id or by label: text, buttons, forms, nav, feedback, overlays, surfaces, data, loaders, transitions, scenes — or \"Inputs & Forms\" and the like. Block supergroups work too: commerce, dashboards, marketing, utility-misc, … See traceloop_list_styles for the style categories and traceloop_list_categories for the block supergroups, both with counts"),
        limit: z.number().int().min(1).max(50).default(20).describe("Maximum number of results"),
        response_format: z.enum(ResponseFormat).default(ResponseFormat.MARKDOWN)
          .describe("'markdown' for readable text, 'json' for structured data")
      }),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async ({ query, destination, group, limit, response_format }) => {
      const catalog = getCatalog();
      const chosen = group ? resolveGroup(catalog.groups, group) : null;
      /* Style groups keep precedence; block supergroups are the fallback,
         so a name that means both resolves to the style group. */
      const chosenBlock = !chosen && group ? resolveGroup(catalog.blockGroups, group) : null;
      if (group && !chosen && !chosenBlock) {
        /* A filter that matches nothing is a usage error, not an empty
           catalog: say which categories exist so the caller can retry. */
        const ids = catalog.groups.map((g) => `\`${g.id}\` (${g.label})`).join(", ");
        const blockIds = catalog.blockGroups.map((g) => `\`${g.id}\` (${g.label})`).join(", ");
        return {
          content: [{
            type: "text",
            text: `Unknown category '${group}'. Style categories: ${ids}. Block supergroups: ${blockIds}.`
          }]
        };
      }
      const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = catalog.cards
        .map((card) => ({ card, score: scoreCard(card, tokens) }))
        .filter((h) => h.score > 0)
        .filter((h) => destination === "all" || destinationOf(h.card) === destination)
        .filter((h) => !chosen || h.card.group === chosen.id)
        .filter((h) => !chosenBlock ||
          (h.card.category != null && catalog.blockGroupOf.get(h.card.category) === chosenBlock.id))
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((h) => h.card);

      const page = { query, count: hits.length, results: hits.map(cardSummary) };
      if (response_format === ResponseFormat.JSON) {
        const text = JSON.stringify(page, null, 2);
        return { content: [{ type: "text", text: text.slice(0, CHARACTER_LIMIT) }], structuredContent: page };
      }
      if (!hits.length) {
        const where = [
          chosen ? `category ${chosen.label}` : "",
          chosenBlock ? `section ${chosenBlock.label}` : "",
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
          (chosen ? ` in ${chosen.label}` : chosenBlock ? ` in ${chosenBlock.label}` : ""), ``,
        hits.map((card) => formatCard(card, catalog.groups)).join("\n\n")
      ].join("\n");
      return { content: [{ type: "text", text: text.slice(0, CHARACTER_LIMIT) }] };
    }
  );

  const FIELDS = ["name", "style", "destination", "category", "note", "tags", "options", "example", "loader"] as const;

  // ---- traceloop_get_component ----
  server.registerTool(
    "traceloop_get_component",
    {
      title: "Get one TraceLoop demo in full",
      description: `Get one demo's full detail: destination, category, note, tags, the loader it uses, its tuned options, real usage code, and the loader's documented API (options with defaults, controller methods).

Use traceloop_search to find the exact name first. Names are case-insensitive; "toast countdown" and "Toast Countdown" both work.`,
      inputSchema: z.strictObject({
        name: z.string().min(2).max(80).describe("The demo's name, e.g. 'Toast Countdown' or 'Login Form'"),
        fields: z.array(z.enum(FIELDS))
          .optional()
          .describe("Return only these fields - smaller responses when an agent needs just the usage code or the option list"),
      }),
      outputSchema: z.object({
        name: z.string().optional(),
        style: z.string().optional(),
        destination: z.string().optional(),
        category: z.string().optional().nullable(),
        note: z.string().optional().nullable(),
        tags: z.array(z.string()).optional(),
        options: z.record(z.string(), z.unknown()).nullable().optional(),
        example: z.string().optional(),
        loader: z.object({
          global: z.string().optional(),
          container_based: z.boolean().optional(),
          description: z.string().optional(),
          options: z.array(z.object({
            name: z.string().optional(), default: z.string().optional(), description: z.string().optional()
          })).optional(),
          methods: z.array(z.string()).optional()
        }).nullable().optional()
      }),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async ({ name, fields }: { name: string; fields?: Array<(typeof FIELDS)[number]> }) => {
      const catalog = getCatalog();
      const wanted = name.toLowerCase();
      const card = catalog.cards.find((c) => c.name.toLowerCase() === wanted) ||
        catalog.cards.find((c) => c.name.toLowerCase().replace(/\s+/g, "-") === wanted) ||
        catalog.cards.find((c) => c.name.toLowerCase().indexOf(wanted) >= 0);
      if (!card) {
        throw new Error(`No demo named '${name}'. Use traceloop_search to list valid names — names are things like 'Toast Countdown', 'Checkout Steps', 'Orbit Ring'.`);
      }
      const doc = catalog.styles.get(card.style) ?? null;
      const full = {
        name: card.name,
        style: card.style,
        destination: destinationOf(card),
        category: card.category ?? null,
        note: card.note ?? null,
        tags: card.tags ?? [],
        options: card.options ?? null,
        example: exampleFor(card),
        loader: doc ? {
          global: doc.global,
          container_based: doc.containerBased,
          description: doc.description,
          options: doc.options,
          methods: doc.methods
        } : null
      };
      const result = fields && Array.isArray(fields)
        ? Object.fromEntries(
            Object.entries(full).filter(([k]) => (fields as string[]).includes(k))
          ) as Partial<typeof full>
        : full;
      const want = (k: string) => !fields || (fields as string[]).includes(k);
      const text = [
        result.name ? `# ${result.name}` : "",
        want("note") && result.note ? result.note : "",
        want("loader") && result.loader ? `- Loader: ${result.loader.global} · Destination: ${result.destination}` +
          (result.category ? ` · Category: ${result.category}` : "") : "",
        want("tags") && result.tags && result.tags.length ? `- Tags: ${result.tags.join(", ")}` : "",
        "",
        want("example") ? "## Usage\n```js\n" + result.example + "\n```" : "",
        "",
        want("loader") && result.loader ? "## Loader API\n" +
          result.loader.options.map((o) => `- \`${o.name}\` (default ${o.default}) — ${o.description}`).join("\n") +
          `\n\nController methods: ${result.loader.methods.join(", ")}` : ""
      ].filter(Boolean).join("\n");
      return {
        content: [{ type: "text", text: text.slice(0, CHARACTER_LIMIT) }],
        structuredContent: result
      };
    }
  );

  // ---- bisect probe ----
  server.registerTool(
    "traceloop_get_docs",
    {
      title: "Get one TraceLoop style's documented API",
      description: "Get one loader style's full documented API in structured form: description, options with defaults, controller methods, motion class, destination, and the demos that use it. Use when you know the style key and want the API without a demo's tuned options. Use traceloop_get_component for a concrete tuned example instead.",
      inputSchema: z.strictObject({
        style: z.string().min(2).max(40).describe("The style key, e.g. 'knob', 'orbit', 'floatingpanel'")
      }),
      outputSchema: z.object({
        style: z.string(),
        global: z.string(),
        container_based: z.boolean(),
        description: z.string(),
        options: z.array(z.object({
          name: z.string(), default: z.string(), description: z.string()
        })),
        methods: z.array(z.string()),
        motion: z.string().nullable(),
        destination: z.string().nullable(),
        demos: z.array(z.string())
      }),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async ({ style }) => {
      const catalog = getCatalog();
      const wanted = style.toLowerCase();
      const doc = catalog.styles.get(wanted);
      if (!doc) {
        throw new Error("No style '" + style + "'. Use traceloop_list_styles for valid style keys.");
      }
      const demos = catalog.cards.filter((c) => c.style === wanted);
      const primary = demos.length > 0 ? demos[0] : null;
      const result = {
        style: wanted,
        global: doc.global,
        container_based: doc.containerBased,
        description: doc.description,
        options: doc.options,
        methods: doc.methods,
        motion: primary && primary.motion ? primary.motion : null,
        destination: primary ? destinationOf(primary) : null,
        demos: demos.map((c) => c.name)
      };
      const lines = ["# " + result.global + " (" + wanted + ")", doc.description];
      if (result.motion) lines.push("- Motion class: " + result.motion + " - Destination: " + result.destination);
      if (result.demos.length) lines.push("- Demos: " + result.demos.join(", "));
      lines.push("", "## Options");
      if (result.options.length) {
        for (const o of result.options) {
          lines.push("- `" + o.name + "` (default " + o.default + ") - " + o.description);
        }
      } else {
        lines.push("(none documented)");
      }
      lines.push("", "Controller methods: " + result.methods.join(", "));
      return {
        content: [{ type: "text", text: lines.join("\n").slice(0, CHARACTER_LIMIT) }],
        structuredContent: result
      };
    }
  );

  // ---- traceloop_list_categories ----
  server.registerTool(
    "traceloop_list_categories",
    {
      title: "List TraceLoop block categories",
      description: `List every block category in the TraceLoop library with its demo count — Navbar, Authentication, Banners & Toasts, Pricing, Chart Card, and the rest.

Use it to browse the composed blocks by theme, then traceloop_search with the category name to list its demos.`,
      inputSchema: z.strictObject({}),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
    },
    async () => {
      const catalog = getCatalog();
      const counts = new Map<string, number>();
      for (const card of catalog.cards) {
        if (!card.category) continue;
        counts.set(card.category, (counts.get(card.category) || 0) + 1);
      }
      /* Nested under the authored supergroups (catalog/block-groups.js):
         the same data the Blocks rail shows, so a caller sees the
         navigation shape and can pass a supergroup id as `group` in
         traceloop_search. Unmapped categories would be unreachable — the
         gate makes that a build failure, this renders them under Other. */
      const lines: string[] = [];
      const placed = new Set<string>();
      for (const bg of catalog.blockGroups) {
        const members = (bg.categories || []).filter((c) => counts.has(c));
        if (!members.length) continue;
        const total = members.reduce((sum, c) => sum + (counts.get(c) || 0), 0);
        lines.push(`## ${bg.label} (${total})`);
        for (const cat of members) {
          placed.add(cat);
          lines.push(`- ${cat} (${counts.get(cat)})`);
        }
        lines.push("");
      }
      const other = Array.from(counts.keys()).filter((c) => !placed.has(c)).sort();
      if (other.length) {
        lines.push("## Other");
        for (const cat of other) lines.push(`- ${cat} (${counts.get(cat)})`);
        lines.push("");
      }
      lines.push("Pass a supergroup id (e.g. `commerce`) as `group` in traceloop_search to narrow to one section.");
      const text = lines.join("\n");
      return { content: [{ type: "text", text: `# TraceLoop block categories\n\n${text}` }] };
    }
  );

  // ---- resource: the catalog index as one JSON document ----
  // Slim fields only — full detail (options, examples, loader API) goes
  // through traceloop_get_component, and the text must never be cut
  // mid-JSON to fit the character limit.
  server.registerResource(
    "traceloop-catalog",
    "traceloop://catalog",
    {
      title: "TraceLoop catalog",
      description: "Every TraceLoop demo indexed: name, style, category, destination. Full detail per demo via traceloop_get_component.",
      mimeType: "application/json"
    },
    async (uri) => {
      const catalog = getCatalog();
      const index = catalog.cards.map((card) => ({
        name: card.name,
        style: card.style,
        category: card.category ?? null,
        destination: destinationOf(card)
      }));
      let body = JSON.stringify(index);
      while (body.length > CHARACTER_LIMIT && index.length > 1) {
        index.length = Math.floor(index.length / 2);
        body = JSON.stringify({ total: catalog.cards.length, shown: index.length, cards: index });
      }
      return { contents: [{ uri: uri.href, mimeType: "application/json", text: body }] };
    }
  );

  // ---- prompt: pick a style for a UI moment ----
  server.registerPrompt(
    "traceloop_recommend",
    {
      title: "Recommend a TraceLoop animation",
      description: "Get a recommendation for which TraceLoop style and demo fits a UI moment you describe",
      argsSchema: z.object({
        moment: z.string().describe("The UI moment, e.g. 'a file upload finishing' or 'switching between dashboard tabs'")
      })
    },
    async ({ moment }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `A developer wants an animation for this UI moment: "${moment}".\n\nUse traceloop_search (and traceloop_list_styles if needed) to find the best-fitting TraceLoop demo. Recommend one primary demo and one alternative, each with its loader name, a one-line reason, and the exact usage code from traceloop_get_component. Keep it short.`
          }
        }
      ]
    })
  );

  return server;
}

serveStdio(createServer);
console.error("traceloop-mcp-server running on stdio");
