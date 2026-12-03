# TraceLoop MCP server — setup and use

A local Model Context Protocol server that gives coding agents the whole
TraceLoop catalog — 367 demos across 178 styles: looping loaders,
skeleton states, one-shot transitions, interactive components and
composed blocks. Search it, get real usage code and the loader API, and
paste it into your project without leaving the editor.

The server reads the catalog straight from the repository at request
time — it can never go stale — and every tool is strictly read-only.

## Install

The server lives in the repository's `mcp/` folder with its own
package.json — the library itself keeps zero runtime dependencies.

```sh
git clone https://github.com/dtvanshulll/traceloop.git
cd traceloop/mcp
npm install
npm run build
```

Node 20.3 or newer is required (`node --version` to check). TypeScript
compiles to `dist/index.js`.

## Connect your client

Use the absolute path to your checkout — Windows paths use forward
slashes in JSON. After editing a config, restart the client.

### Claude Desktop

Settings → Developer → Edit Config, then add — the file lives at
`%APPDATA%\Claude\claude_desktop_config.json` on Windows:

```json
{
  "mcpServers": {
    "traceloop": {
      "command": "node",
      "args": ["C:/Users/you/traceloop/mcp/dist/index.js"]
    }
  }
}
```

### Claude Code

```sh
claude mcp add traceloop -- node C:/Users/you/traceloop/mcp/dist/index.js
```

### free-pi

```sh
npx -y free-pi-cli@latest mcp add traceloop -- node C:/Users/you/traceloop/mcp/dist/index.js
```

Then run `/mcp` in the session to see the tools.

### Any MCP client

Any client that speaks stdio takes the same shape — Cursor, Windsurf,
Zed and others all accept:

```json
{
  "mcpServers": {
    "traceloop": {
      "command": "node",
      "args": ["<absolute path>/mcp/dist/index.js"]
    }
  }
}
```

## Tools

Four tools, one resource, one prompt — exactly what the server
registers, verified against `mcp/src/index.ts`.

### traceloop_list_styles

Every animation style with its loader global name, one-line purpose and
controller methods, led by the catalog's functional categories with
live demo counts. The starting point when exploring, or when you know
the kind of motion but not the style name.

Arguments: none — the response opens with `## Categories`, and those
ids are what `group` accepts.

### traceloop_search

Search all demos — loaders, transitions, components and blocks — by
name, style, category, note text or tag. Words AND together; tags carry
natural-language aliases ("sign in", "dismissible"). Ranked results,
additive scoring with a strong-hit floor. Pass `group` to search inside
one functional category; it takes the id or the label, and an unknown
one is refused with the real list rather than reported as "no matches".

Arguments: `query` (2–200 chars, required) · `destination`
"animations|components|blocks|all" (default all) · `group` — a category
id or label · `limit` 1–50 (default 20) · `response_format`
"markdown|json"

### traceloop_get_component

One demo in full: destination, category, note, tags, the loader it
uses, its tuned options, real usage code, and the loader's documented
API — options with defaults and controller methods. Names are
case-insensitive.

Arguments: `name` (2–80 chars, required) — e.g. "Toast Countdown" or
"Login Form"

### traceloop_list_categories

Every block category with its demo count — Navbar, Authentication,
Banners & Toasts, Pricing, Chart Card and the rest — to browse the
composed blocks by theme.

Arguments: none

### traceloop://catalog (resource)

Every demo indexed: name, style, category, destination. Sized to fit
client limits by showing fewer entries rather than truncating
mid-JSON; full detail per demo via `traceloop_get_component`.

### traceloop_recommend (prompt)

Give it a UI moment ("a file upload finishing") and it walks the agent
through searching, then recommending a primary demo and an alternative
with usage code.

Arguments: `moment` (string, required)

## A typical agent flow

What a well-behaved client does with the tools — search first, then
fetch the code:

```
// 1. find candidates by use case
traceloop_search { query: "sign in", destination: "blocks" }
//    (or narrow by category: group: "forms" / "Inputs & Forms")
//    -> Login Form, Signup Form, Auth Card, Verification Code …

// 2. get the code and the loader API for the best match
traceloop_get_component { name: "Login Form" }
//    -> usage snippet naming InputLoader + ButtonLoader,
//       each loader's options with defaults, controller methods

// 3. paste into the project — no assembling required
```

## Verify the install

Ask your client to call `traceloop_search` with `"checkbox"` — it
should return the Task Checkbox demo, with its usage snippet and the
loader's options. That one call exercises the whole path: the server
launched, resolved the repository root, parsed the catalog and ranked
a real query.

Prefer checking without a client? The repo ships a smoke test
(`npm run smoke`) and integration checks
(`npx tsx scripts/integration.ts`) in `mcp/` — the same checks the
project's own gate suite runs, so a green run there means the server
is correct against this exact checkout.

## Troubleshooting

### The client shows no tools after adding the config

Restart the client completely — configs are read at launch. Then
confirm the build exists: `mcp/dist/index.js` after `npm run build`. If
the path is relative, make it absolute.

### The server starts but every tool returns an empty catalog

The server resolves the repository root from its own location, so
`dist/index.js` must stay inside the checkout's `mcp/` folder. If you
moved the file, either move it back or set the `TRACELOOP_ROOT`
environment variable to the repo root.

### Windows: the command is not found

Use `node` as the command with the absolute path to `dist/index.js` in
`args` (forward slashes in JSON), rather than pointing at a `.cmd`
shim.

### Search returns nothing for a word I can see on the site

Every word must hit somewhere strong (name, style, category or tag —
at least one strong hit). Notes alone never qualify. Try fewer words,
or the alias tags listed on the demo cards.

### Node version error on install or start

The server needs Node 20.3 or newer (`node --version` to check).

## Security notes

- **Read-only by declaration.** All four tools carry
  `readOnlyHint: true` plus idempotent/non-destructive annotations, so
  cautious clients can call them without approval prompts.
- **Filesystem access is confined.** The server resolves the repository
  root once and refuses paths that escape it; it only ever reads loader
  sources and animation configs.
- **Local stdio, no network.** The server speaks stdio to the client
  that launched it and opens no connections; nothing is uploaded.
- **No secrets involved.** There is nothing to authenticate — no API
  keys, no accounts. Responses are capped in size to protect client
  context windows.

## Compatibility

Node 20.3+ · stdio transport · any MCP client (Claude Desktop, Claude
Code, Cursor, Windsurf, Zed, free-pi and others) · the catalog is read
live from the repo, so updating the library updates the server with no
catalog rebuild — only `npm run build` after changing the server's own
TypeScript.
