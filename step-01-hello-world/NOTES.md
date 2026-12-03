# Step 01: Hello World — Notes

**Live /mcp URL:** `https://learn-mcp-step-01.<your-account>.workers.dev/mcp`

## Project Structure

| File | Purpose |
|------|---------|
| `package.json` | Project config: scripts (dev, deploy, typecheck, test), dependencies (@modelcontextprotocol/server, agents, zod), devDependencies (TypeScript 5.6, vitest, wrangler, @types/node) |
| `tsconfig.json` | TypeScript 5.6 config: moduleResolution "bundler", isolatedModules, noEmit (Wrangler bundles), strict mode, types from worker-configuration.d.ts and @types/node |
| `wrangler.jsonc` | Cloudflare Workers config: Worker name `learn-mcp-step-01`, main entry `src/index.ts`, compatibility_date `2026-12-04`, no nodejs_compat (default since 2026-08-04), Durable Object binding for MCP handler |
| `src/index.ts` | Server entry point: exports default fetch handler using `createMcpHandler` from `agents/mcp/server`. Factory function `createServer` builds a fresh `McpServer` per request with two tools: `greet` (required name → greeting) and `get_time` (optional IANA timezone → current time). |
| `src/index.test.ts` | Vitest tests verifying stateless design: factory called per request, each server instance independent, handler exports valid fetch/notify. |
| `.dev.vars.example` | Placeholder for local secrets (none needed for this step). |
| `vitest.config.ts` | Vitest config using forks pool. |

## Running Locally

```bash
cd step-01-hello-world
npm install
npm run dev
# Starts wrangler dev at http://localhost:8787/mcp
```

## Testing with MCP Inspector

```bash
npx @modelcontextprotocol/inspector
# Select "Streamable HTTP", paste http://localhost:8787/mcp, click Connect
```

Then use the Inspector UI to:
- List tools (`tools/list`)
- Call `greet` with `{ "name": "Alice" }`
- Call `get_time` with `{ "timezone": "America/New_York" }` or empty `{}`

## Running Tests

```bash
npm test
# Runs vitest - verifies stateless factory pattern
```

## Type Checking

```bash
npm run typecheck
# Runs wrangler types && tsc
```

## Deploying to Cloudflare

```bash
# Login once
wrangler login

# Deploy
npm run deploy
# Outputs: https://learn-mcp-step-01.<your-account>.workers.dev/mcp
```

The live URL is what you paste into clients.

## Connecting from Clients

### claude.ai / Claude Desktop
1. Settings → Connectors → Add custom connector
2. URL: `https://learn-mcp-step-01.<your-account>.workers.dev/mcp`
3. Test prompt: "Use the greet tool to say hello to Alice"

### ChatGPT (Custom MCP Server)
1. Settings → Plugins (formerly Developer mode) → Add custom MCP server
2. URL: `https://learn-mcp-step-01.<your-account>.workers.dev/mcp`
3. Test prompt: "@greet Alice" or "Call greet with name Alice"

## Key Implementation Details

- **Stateless by design**: `createMcpHandler` calls the factory function for every request. No module-level state is kept. Each request gets a fresh `McpServer` instance.
- **Worker name**: `learn-mcp-step-01` (configured in wrangler.jsonc)
- **MCP endpoint**: `/mcp` (default route in `createMcpHandler`)
- **Tools**: 
  - `greet` — takes required `name: string`, returns random greeting
  - `get_time` — takes optional `timezone: string` (IANA), returns current time
- **Dependencies**: Uses `@modelcontextprotocol/server` v2 (peer of `agents` v0.34), not the deprecated `McpAgent` class.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| "Missing Host header" in tests | Test requests include `Host: localhost` header |
| "Not Acceptable: Client must accept both application/json and text/event-stream" | Test requests include `Accept: application/json, text/event-stream` |
| Type errors on McpServer | Import from `@modelcontextprotocol/server` (v2), not `@modelcontextprotocol/sdk` |
| Factory type mismatch | Factory must accept `McpRequestContext` parameter (`era`, `authInfo`, `requestInfo`) |