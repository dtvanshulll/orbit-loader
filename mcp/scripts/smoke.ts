/**
 * Self-check: starts the built server over stdio, calls its tools as a
 * client would, and exits non-zero on any failure.
 * Run with: npm run build && npm run smoke
 */
import { strict as assert } from "node:assert";
import { Client } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const client = new Client({ name: "traceloop-smoke", version: "1.0.0" });
await client.connect(
  new StdioClientTransport({
    command: "node",
    args: ["dist/index.js"],
    env: { ...getDefaultEnvironment(), TRACELOOP_ROOT: process.env.TRACELOOP_ROOT ?? "" }
  })
);

const { tools } = await client.listTools();
assert.deepEqual(
  tools.map((t) => t.name).sort(),
  ["traceloop_get_component", "traceloop_get_docs", "traceloop_list_categories", "traceloop_list_styles", "traceloop_search"]
);

// list_styles: grounded in the real repo
const styles = await client.callTool({ name: "traceloop_list_styles", arguments: {} });
assert.ok(!styles.isError, "list_styles failed");
assert.ok(styles.content[0].text.includes("OrbitLoader"), "orbit loader documented");
// Every style id must survive the character limit: the reply used to arrive
// cut to 15 of 141 with no sign that it had been cut.
const styleText = styles.content.map((c) => (c as { text: string }).text).join("\n");
const idLine = styleText.match(/## Every style id\n([^\n]+)/);
assert.ok(idLine, "list_styles names every style id");
const ids = idLine![1].split(", ").map((s) => s.trim());
assert.ok(ids.length > 100, `expected the full library in the index, got ${ids.length}`);
for (const style of ["scrollvelocity", "dither", "textilluminate", "particlefield"]) {
  assert.ok(ids.includes(style), `${style} missing from the style index`);
}

// search: natural language + aliases
const search = await client.callTool({
  name: "traceloop_search",
  arguments: { query: "sign in", limit: 10, response_format: "json" }
});
assert.ok(!search.isError, "search failed");
const page = search.structuredContent as { results: { name: string }[]; count: number };
assert.ok(page.results.length > 0, "alias 'sign in' should hit the auth family");
assert.ok(page.results.some((r) => /login/i.test(r.name)), "sign in should surface Login blocks");

// banner aliases
const banners = await client.callTool({
  name: "traceloop_search",
  arguments: { query: "dismissible", destination: "blocks", limit: 10, response_format: "json" }
});
const bannerPage = banners.structuredContent as { results: { name: string }[] };
assert.ok(bannerPage.results.length > 0, "dismissible should hit banner family");

// get_component: full detail + example code
const comp = await client.callTool({
  name: "traceloop_get_component",
  arguments: { name: "Toast Countdown" }
});
assert.ok(!comp.isError, "get_component failed");
const detail = comp.structuredContent as {
  name: string; style: string; example: string;
  loader: { global: string; options: { name: string; default: string }[] };
};
assert.equal(detail.name, "Toast Countdown");
assert.equal(detail.loader.global, "ToastLoader");
assert.ok(detail.example.includes("ToastLoader"), "example uses the real global");
assert.ok(detail.loader.options.some((o) => o.name === "variant"), "loader options parsed");

// case-insensitive + slug lookups
const bySlug = await client.callTool({ name: "traceloop_get_component", arguments: { name: "toast-countdown" } });
assert.ok(!bySlug.isError, "slug lookup failed");

// unknown name -> readable tool error
const unknown = await client.callTool({ name: "traceloop_get_component", arguments: { name: "zzzz" } });
assert.equal(unknown.isError, true, "unknown name should be a tool error");

// categories list includes the consolidated families
const cats = await client.callTool({ name: "traceloop_list_categories", arguments: {} });
const docs = await client.callTool({ name: "traceloop_get_docs", arguments: { style: "knob" } });
if (!String(docs.content?.[0]?.text ?? "").includes("KnobLoader")) throw new Error("get_docs(knob) did not return the KnobLoader docs");
const docsFields = await client.callTool({ name: "traceloop_get_component", arguments: { name: "Toast Countdown", fields: ["name", "example"] } });
const sc = docsFields.structuredContent as Record<string, unknown>;
if (!sc || !("example" in sc) || "loader" in sc) throw new Error("fields filter did not trim get_component output");
assert.ok(cats.content[0].text.includes("Authentication"), "auth family listed");
assert.ok(cats.content[0].text.includes("Banners & Toasts"), "banner family listed");

// resource: the catalog
const resources = await client.listResources();
assert.ok(resources.resources.some((r) => r.uri === "traceloop://catalog"), "catalog resource listed");
const catalog = await client.readResource({ uri: "traceloop://catalog" });
const parsed = JSON.parse(catalog.contents[0].text as string);
assert.ok(parsed && (Array.isArray(parsed) ? parsed.length > 100 : parsed.cards.length > 50), "catalog resource holds the library index");

// prompt: registered and runnable
const prompts = await client.listPrompts();
assert.ok(prompts.prompts.some((p) => p.name === "traceloop_recommend"), "recommend prompt listed");

await client.close();
console.error("Smoke test passed");
