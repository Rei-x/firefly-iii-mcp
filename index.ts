import { serve } from "@hono/node-server";

import { createApp } from "./src/app";
import { env } from "./src/env";

serve(
  { fetch: createApp().fetch, hostname: env.MCP_HOST, port: env.MCP_PORT },
  () => {
    console.log(
      `Firefly III MCP server listening on http://${env.MCP_HOST}:${env.MCP_PORT}/mcp`
    );
  }
);
