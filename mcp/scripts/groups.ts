/**
 * Category checks for the MCP server.
 *
 * The taxonomy is only useful if a client can actually filter by it, so these
 * checks drive the real server over stdio: the ids work, the labels work, the
 * casing does not matter, an unknown category is refused with the real list,
 * and the listing leads with the categories and their counts.
 */
import { strict as assert } from "node:assert";
import { Client } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const client = new Client({ name: "groups", version: "1.0.0" });
await client.connect(new StdioClientTransport({
  command: "node", args: ["dist/index.js"],
  env: { ...getDefaultEnvironment() }
}));

type SearchPage = {
  structuredContent: { count: number; results: { name: string; group: string | null }[] };
};
type TextResult = { content: { type: string; text: string }[] };

const search = async (args: Record<string, unknown>) =>
  (await client.callTool({ name: "traceloop_search", arguments: args } as never)) as never as SearchPage;

// 1. list_styles leads with the categories and their counts
const list = (await client.callTool({ name: "traceloop_list_styles", arguments: {} } as never)) as never as TextResult;
const listing = list.content[0].text;
assert.ok(listing.startsWith("## Categories"), "the listing leads with the taxonomy");
assert.ok(/`forms` — Inputs & Fields \(\d+ demos\)/.test(listing), "a category is listed with its label and count");
assert.equal(
  (listing.match(/^- `/gm) || []).length, 13,
  "all thirteen categories are listed"
);

// 2. filtering by id
const byId = await search({ query: "input field", group: "forms", limit: 10, response_format: "json" });
assert.ok(byId.structuredContent.count > 0, "a category id returns hits");
assert.ok(
  byId.structuredContent.results.every((r) => r.group === "forms"),
  "every hit belongs to that category"
);

// 3. filtering by label, and by label in another casing
const byLabel = await search({ query: "input field", group: "Inputs & Fields", limit: 10, response_format: "json" });
assert.equal(
  byLabel.structuredContent.count, byId.structuredContent.count,
  "the label selects the same set as the id"
);
const byCase = await search({ query: "input field", group: "INPUTS & FIELDS", limit: 10, response_format: "json" });
assert.equal(byCase.structuredContent.count, byId.structuredContent.count, "casing does not matter");

// 4. the filter actually narrows: the same query unfiltered is broader
const open = await search({ query: "input field", limit: 25, response_format: "json" });
assert.ok(open.structuredContent.count > byId.structuredContent.count, "the filter narrows the result set");

// 5. an unknown category is refused, with the real ids in the message
const bogus = (await client.callTool({
  name: "traceloop_search",
  arguments: { query: "input field", group: "nonexistent", limit: 5 }
} as never)) as never as TextResult;
const message = bogus.content[0].text;
assert.ok(/Unknown category/.test(message), "an unknown category says so");
assert.ok(/`loaders`/.test(message), "and lists the categories that exist");

// 6. a filtered miss names the filter instead of blaming the query
const miss = (await client.callTool({
  name: "traceloop_search",
  arguments: { query: "credit card", group: "scenes", limit: 5 }
} as never)) as never as TextResult;
assert.ok(/No TraceLoop demo matches/.test(miss.content[0].text), "a real miss still reports the query");
assert.ok(/Backgrounds & Effects/.test(miss.content[0].text), "and names the filter in force");

// 7. markdown results carry the group label, not just the id
const md = (await client.callTool({
  name: "traceloop_search",
  arguments: { query: "input field", group: "forms", limit: 3 }
} as never)) as never as TextResult;
assert.ok(/Group: forms \(Inputs & Fields\)/.test(md.content[0].text), "results show id and label");

console.log("Group checks passed");
await client.close();
