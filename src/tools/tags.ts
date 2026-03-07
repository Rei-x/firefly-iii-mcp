import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import type { Client } from "#client/client/types.gen";
import { listTag, listTransactionByTag, storeTag } from "#client/sdk.gen";

import { jsonResult } from "./shared/json-result";
import { transactionTypeFilter } from "./shared/schemas";

export const registerTagTools = (server: McpServer, fireflyClient: Client) => {
  server.registerTool(
    "list-tags",
    {
      description: "List all tags from Firefly III",
      inputSchema: {
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
      },
      title: "List Tags",
    },
    async (args) => {
      const result = await listTag({
        client: fireflyClient,
        query: { page: args.page },
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "store-tag",
    {
      description: "Create a new tag in Firefly III",
      inputSchema: {
        description: z.string().optional().describe("Description of the tag"),
        tag: z.string().describe("The tag name"),
      },
      title: "Store Tag",
    },
    async (args) => {
      const result = await storeTag({
        body: { description: args.description, tag: args.tag },
        client: fireflyClient,
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "list-transactions-by-tag",
    {
      description: "List transactions for a specific tag",
      inputSchema: {
        end: z.string().optional().describe("End date (YYYY-MM-DD)"),
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        start: z.string().optional().describe("Start date (YYYY-MM-DD)"),
        tag: z.string().describe("Either the tag name or the tag ID"),
        type: transactionTypeFilter,
      },
      title: "List Transactions by Tag",
    },
    async (args) => {
      const result = await listTransactionByTag({
        client: fireflyClient,
        path: { tag: args.tag },
        query: {
          end: args.end,
          page: args.page,
          start: args.start,
          type: args.type,
        },
      });
      return jsonResult(result.data);
    }
  );
};
