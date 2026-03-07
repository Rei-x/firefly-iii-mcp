import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import type { Context } from "hono";
import { Hono } from "hono";
import { cors } from "hono/cors";

import { createClient } from "./client/client/client.gen";
import type { Client } from "./client/client/types.gen";
import type { AppEnv } from "./env";
import { SERVER_INSTRUCTIONS } from "./instructions";
import { registerAllTools } from "./tools";

export const getServer = (fireflyClient: Client) => {
  const server = new McpServer(
    {
      name: "firefly-iii",
      version: "1.0.0",
    },
    {
      instructions: SERVER_INSTRUCTIONS,
    }
  );

  registerAllTools(server, fireflyClient);

  return server;
};

export const createApp = () => {
  const app = new Hono<AppEnv>();
  app.use(
    "/*",
    cors({
      allowHeaders: [
        "Content-Type",
        "mcp-session-id",
        "Last-Event-ID",
        "mcp-protocol-version",
      ],
      allowMethods: ["GET", "POST", "DELETE", "OPTIONS"],
      exposeHeaders: ["mcp-session-id", "mcp-protocol-version"],
      origin: (origin) => origin,
    })
  );

  const mcpHandler = async (c: Context<AppEnv>) => {
    const fireflyClient = createClient({
      auth: c.env.FIREFLY_PAT,
      baseUrl: `${c.env.FIREFLY_URL}/api`,
    });
    const transport = new WebStandardStreamableHTTPServerTransport();
    const server = getServer(fireflyClient);
    await server.connect(transport);
    return transport.handleRequest(c.req.raw);
  };

  app.all("/mcp", mcpHandler);
  app.all("/", mcpHandler);

  return app;
};
