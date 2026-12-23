import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { Hono } from "hono";
import { cors } from "hono/cors";

import { authFor, check } from "./auth";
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
        "mcp-method",
        "mcp-name",
        "mcp-protocol-version",
      ],
      allowMethods: ["GET", "POST", "OPTIONS"],
      exposeHeaders: ["WWW-Authenticate"],
      origin: (origin) => origin,
    })
  );

  app.all("/mcp", async (c): Promise<Response> => {
    const result = await check(c.req.raw, c.env);
    if (!result.ok) {
      return result.refusal;
    }
    const fireflyClient = createClient({
      auth: c.env.FIREFLY_PAT,
      baseUrl: `${c.env.FIREFLY_URL}/api`,
      headers: { Accept: "application/json" },
    });
    const mcp = createMcpHandler(() => getServer(fireflyClient));
    return mcp.fetch(c.req.raw, { authInfo: result.caller });
  });

  app.get("/.well-known/*", async (c, next) => {
    const response = await authFor(c.env).routes?.(c.req.raw);
    return response ?? next();
  });

  app.notFound((c) =>
    wantsHtml(c.req.raw)
      ? c.html(createPages(brandFromEnv(c.env, BRAND)).notFound(), 404)
      : c.text("404 Not Found", 404)
  );

  return app;
};
