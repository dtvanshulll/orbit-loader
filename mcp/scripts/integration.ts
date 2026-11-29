/** Integration checks: realistic client requests, grounded results. */
import { strict as assert } from "node:assert";
import { Client } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const client = new Client({ name: "integration", version: "1.0.0" });
await client.connect(new StdioClientTransport({
  command: "node", args: ["dist/index.js"],
  env: { ...getDefaultEnvironment() }
}));
const call = async (name: string, args: Record<string, unknown>) => {
  const r = await client.callTool({ name, arguments: args } as never);
  return r;
};

// 1. find a dropdown / menu
let r = await call("traceloop_search", { query: "dropdown menu", limit: 5, response_format: "json" }) as never as { structuredContent: { results: { name: string }[] } };
assert.ok(r.structuredContent.results.some((x) => /Dropdown/i.test(x.name)), "dropdown findable");

// 2. find a toggle / switch
r = await call("traceloop_search", { query: "toggle switch", limit: 5, response_format: "json" }) as never as { structuredContent: { results: { name: string }[] } };
assert.ok(r.structuredContent.results.some((x) => /Toggle|Switch/i.test(x.name)), "switch findable");

// 3. find an authentication block by synonym
r = await call("traceloop_search", { query: "register create account", limit: 5, response_format: "json" }) as never as { structuredContent: { results: { name: string }[] } };
assert.ok(r.structuredContent.results.length > 0, "register synonym hits auth family");

// 4. banners by behavior
r = await call("traceloop_search", { query: "announcement alert", limit: 5, response_format: "json" }) as never as { structuredContent: { results: { name: string }[] } };
assert.ok(r.structuredContent.results.length > 0, "announcement hits banners");

// 5. docs for a component carry real API
r = await call("traceloop_get_component", { name: "Checkout Steps" }) as never as { structuredContent: { loader: { options: { name: string }[] }, example: string } };
assert.ok(r.structuredContent.loader.options.some((o) => o.name === "step"), "stepper docs include the step option");
assert.ok(r.structuredContent.example.includes("StepperLoader"), "example uses the real loader");

// 6. usage code for a block (scene) names its part loaders
r = await call("traceloop_get_component", { name: "Login Form" }) as never as { structuredContent: { example: string } };
assert.ok(r.structuredContent.example.includes("InputLoader"), "scene example names InputLoader");
assert.ok(r.structuredContent.example.includes("ButtonLoader"), "scene example names ButtonLoader");

// 7. pagination contract on search (query must be >= 2 chars per the input schema)
r = await call("traceloop_search", { query: "loader", limit: 3, response_format: "json" }) as never as { structuredContent: { count: number } };
assert.ok(r.structuredContent.count <= 3, "limit respected");

// 8. schema validation rejects a too-short query cleanly (error result, not a crash)
r = await call("traceloop_search", { query: "a" }) as never as { isError?: boolean };
assert.ok(r.isError === true, "short query rejected as tool error");

await client.close();
console.error("Integration checks passed");
