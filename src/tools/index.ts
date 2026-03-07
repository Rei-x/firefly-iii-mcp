import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { Client } from "@/client/client/types.gen";

import { registerAccountTools } from "./accounts";
import { registerCategoryTools } from "./categories";
import { registerInsightTools } from "./insights";
import { registerTagTools } from "./tags";
import { registerTransactionTools } from "./transactions";

export const registerAllTools = (server: McpServer, fireflyClient: Client) => {
  registerAccountTools(server, fireflyClient);
  registerTransactionTools(server, fireflyClient);
  registerCategoryTools(server, fireflyClient);
  registerTagTools(server, fireflyClient);
  registerInsightTools(server, fireflyClient);
};
