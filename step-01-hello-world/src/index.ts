import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

/**
 * Factory function that creates a fresh McpServer instance for each request.
 * This ensures the server is truly stateless — no request state is kept in module scope.
 * The factory receives McpRequestContext (era, authInfo, requestInfo) but we don't need it for this simple server.
 */
function createServer(_ctx: { era: 'legacy' | 'modern'; authInfo?: unknown; requestInfo?: Request }) {
  const server = new McpServer(
    { name: "learn-mcp-step-01", version: "0.1.0" },
    { instructions: "Two simple tools: greet and get_time. Use greet to say hello, get_time to check the current time." }
  );

  // Tool 1: greet - takes a required name and returns a friendly greeting
  server.registerTool(
    "greet",
    {
      description: "Return a friendly greeting for the given name.",
      inputSchema: z.object({
        name: z.string().min(1).describe("The name to greet"),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ name }) => {
      const greetings = [
        `Hello, ${name}! Welcome to Stockroom's MCP server.`,
        `Hi there, ${name}! Great to see you.`,
        `Greetings, ${name}! How can I help you today?`,
      ];
      const greeting = greetings[Math.floor(Math.random() * greetings.length)];
      return {
        content: [{ type: "text", text: greeting }],
      };
    }
  );

  // Tool 2: get_time - takes an optional IANA timezone and returns current time
  server.registerTool(
    "get_time",
    {
      description: "Get the current time in the specified IANA timezone (e.g., 'America/New_York', 'Europe/London', 'Asia/Tokyo').",
      inputSchema: z.object({
        timezone: z.string().optional().describe("IANA timezone identifier (optional, defaults to UTC)"),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ timezone }) => {
      const now = new Date();
      let timeString: string;

      if (timezone) {
        try {
          timeString = now.toLocaleString("en-US", {
            timeZone: timezone,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
            timeZoneName: "short",
          });
        } catch {
          return {
            content: [{ type: "text", text: `Error: Unknown timezone '${timezone}'. Use a valid IANA timezone like 'America/New_York' or 'Europe/London'.` }],
            isError: true,
          };
        }
      } else {
        timeString = now.toISOString();
      }

      return {
        content: [{ type: "text", text: `Current time: ${timeString}` }],
      };
    }
  );

  return server;
}

/**
 * Create the MCP handler once at module level.
 * The handler calls the factory function for each request, building a fresh McpServer.
 * This follows the stateless pattern required by MCP 2026-07-28 spec.
 */
const handler = createMcpHandler(createServer);

export default {
  fetch(request: Request, env: unknown, ctx: ExecutionContext): Promise<Response> {
    return handler(request, env, ctx);
  },
};