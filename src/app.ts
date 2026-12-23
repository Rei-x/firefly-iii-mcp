import { timingSafeEqual } from "node:crypto";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import type { Context } from "hono";
import { Hono } from "hono";
import { cors } from "hono/cors";

import { createClient } from "./client/client/client.gen";
import type { Client } from "./client/client/types.gen";
import type { AppEnv } from "./env";
import { SERVER_INSTRUCTIONS } from "./instructions";
import { brandFromEnv, createPages, wantsHtml } from "./kit/ui";
import type { Brand } from "./kit/ui";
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

const BRAND: Brand = { icon: "wallet", name: "Firefly III MCP" };

export const createApp = () => {
  const app = new Hono<AppEnv>();

  app.get("/health", (c): Response => c.text("ok"));

  app.use(
    "/*",
    cors({
      allowHeaders: [
        "Authorization",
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
      headers: { Accept: "application/json" },
    });
    const transport = new WebStandardStreamableHTTPServerTransport();
    const server = getServer(fireflyClient);
    await server.connect(transport);
    return transport.handleRequest(c.req.raw);
  };

  app.all("/mcp", (c): Response | Promise<Response> => {
    const localDev =
      c.env.MCP_DEV_MODE === "true" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(new URL(c.req.url).hostname);
    const expected = c.env.MCP_AUTH_TOKEN;
    const authorization = c.req.header("Authorization");
    const supplied =
      authorization?.startsWith("Bearer ") === true
        ? authorization.slice(7)
        : undefined;
    const authenticated =
      expected !== undefined &&
      expected !== "" &&
      supplied !== undefined &&
      supplied !== "" &&
      new TextEncoder().encode(expected).length ===
        new TextEncoder().encode(supplied).length &&
      timingSafeEqual(
        new TextEncoder().encode(expected),
        new TextEncoder().encode(supplied)
      );
    if (!authenticated && !localDev) {
      return c.json({ error: "unauthorized" }, 401);
    }
    return mcpHandler(c);
  });

  app.notFound((c) =>
    wantsHtml(c.req.raw)
      ? c.html(createPages(brandFromEnv(c.env, BRAND)).notFound(), 404)
      : c.text("404 Not Found", 404)
  );

  return app;
};
