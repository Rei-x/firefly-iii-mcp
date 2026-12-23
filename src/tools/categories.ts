import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

import type { Client } from "@/client/client/types.gen";
import {
  listCategory,
  listTransactionByCategory,
  storeCategory,
  updateCategory,
} from "@/client/sdk.gen";

import { mappedApiResult } from "./shared/json-result";
import {
  mapCategoryArray,
  mapCategorySingle,
  mapTransactionArray,
} from "./shared/mappers";
import { transactionTypeFilter } from "./shared/schemas";

export const registerCategoryTools = (
  server: McpServer,
  fireflyClient: Client
) => {
  server.registerTool(
    "list-categories",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "List all spending/income categories. Returns category IDs, names, and spent/earned totals per currency. Use this to find category IDs needed by list-transactions-by-category and insight tools.",
      inputSchema: z.object({
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
      }),
      title: "List Categories",
    },
    async (args) => {
      const result = await listCategory({
        client: fireflyClient,
        query: { page: args.page },
      });
      return mappedApiResult(result, mapCategoryArray);
    }
  );

  server.registerTool(
    "store-category",
    {
      annotations: {
        idempotentHint: false,
        readOnlyHint: false,
      },
      description:
        "Create a new spending/income category. Categories are used to classify transactions (e.g. Food, Transport, Salary). Note: categories are also auto-created when used in store-transaction with category_name.",
      inputSchema: z.object({
        name: z.string().describe("Name of the category"),
        notes: z.string().optional().describe("Notes for the category"),
      }),
      title: "Store Category",
    },
    async (args) => {
      const result = await storeCategory({
        body: { name: args.name, notes: args.notes },
        client: fireflyClient,
      });
      return mappedApiResult(result, mapCategorySingle);
    }
  );

  server.registerTool(
    "update-category",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: false,
      },
      description:
        "Rename a category or update its notes. Use list-categories first to find the category ID.",
      inputSchema: z.object({
        id: z.string().describe("The ID of the category to update"),
        name: z.string().describe("New name of the category"),
        notes: z.string().optional().describe("Notes for the category"),
      }),
      title: "Update Category",
    },
    async (args) => {
      const result = await updateCategory({
        body: { name: args.name, notes: args.notes },
        client: fireflyClient,
        path: { id: args.id },
      });
      return mappedApiResult(result, mapCategorySingle);
    }
  );

  server.registerTool(
    "list-transactions-by-category",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "List transactions assigned to a specific category. Requires the category ID from list-categories. Use date range filters to scope results and type filter to show only withdrawals, deposits, or transfers.",
      inputSchema: z.object({
        end: z.string().optional().describe("End date (YYYY-MM-DD)"),
        id: z.string().describe("The ID of the category"),
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        start: z.string().optional().describe("Start date (YYYY-MM-DD)"),
        type: transactionTypeFilter,
      }),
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
      return mappedApiResult(result, mapTransactionArray);
    }
  );
};
