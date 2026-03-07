import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import type { Client } from "#client/client/types.gen";
import {
  listCategory,
  listTransactionByCategory,
  storeCategory,
  updateCategory,
} from "#client/sdk.gen";

import { jsonResult } from "./shared/json-result";
import { transactionTypeFilter } from "./shared/schemas";

export const registerCategoryTools = (
  server: McpServer,
  fireflyClient: Client
) => {
  server.registerTool(
    "list-categories",
    {
      description: "List all categories from Firefly III",
      inputSchema: {
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
      },
      title: "List Categories",
    },
    async (args) => {
      const result = await listCategory({
        client: fireflyClient,
        query: { page: args.page },
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "store-category",
    {
      description: "Create a new category in Firefly III",
      inputSchema: {
        name: z.string().describe("Name of the category"),
        notes: z.string().optional().describe("Notes for the category"),
      },
      title: "Store Category",
    },
    async (args) => {
      const result = await storeCategory({
        body: { name: args.name, notes: args.notes },
        client: fireflyClient,
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "update-category",
    {
      description: "Update an existing category in Firefly III",
      inputSchema: {
        id: z.string().describe("The ID of the category to update"),
        name: z.string().describe("New name of the category"),
        notes: z.string().optional().describe("Notes for the category"),
      },
      title: "Update Category",
    },
    async (args) => {
      const result = await updateCategory({
        body: { name: args.name, notes: args.notes },
        client: fireflyClient,
        path: { id: args.id },
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "list-transactions-by-category",
    {
      description: "List transactions for a specific category",
      inputSchema: {
        end: z.string().optional().describe("End date (YYYY-MM-DD)"),
        id: z.string().describe("The ID of the category"),
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        start: z.string().optional().describe("Start date (YYYY-MM-DD)"),
        type: transactionTypeFilter,
      },
      title: "List Transactions by Category",
    },
    async (args) => {
      const result = await listTransactionByCategory({
        client: fireflyClient,
        path: { id: args.id },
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
