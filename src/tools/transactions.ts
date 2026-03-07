import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import type { Client } from "#client/client/types.gen";
import {
  deleteTransaction,
  getTransaction,
  listTransaction,
  searchTransactions,
  storeTransaction,
  updateTransaction,
} from "#client/sdk.gen";

import { jsonResult } from "./shared/json-result";
import {
  transactionTypeFilter,
  transactionTypeProperty,
} from "./shared/schemas";

export const registerTransactionTools = (
  server: McpServer,
  fireflyClient: Client
) => {
  server.registerTool(
    "list-transactions",
    {
      description: "List all transactions from Firefly III",
      inputSchema: {
        end: z.string().optional().describe("End date (YYYY-MM-DD)"),
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        start: z.string().optional().describe("Start date (YYYY-MM-DD)"),
        type: transactionTypeFilter,
      },
      title: "List Transactions",
    },
    async (args) => {
      const result = await listTransaction({
        client: fireflyClient,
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

  server.registerTool(
    "get-transaction",
    {
      description: "Get a single transaction by ID from Firefly III",
      inputSchema: {
        id: z.string().describe("The ID of the transaction"),
      },
      title: "Get Transaction",
    },
    async (args) => {
      const result = await getTransaction({
        client: fireflyClient,
        path: { id: args.id },
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "search-transactions",
    {
      description:
        "Full-text search for transactions in Firefly III. Uses the Firefly III search syntax.",
      inputSchema: {
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        query: z.string().describe("The search query"),
      },
      title: "Search Transactions",
    },
    async (args) => {
      const result = await searchTransactions({
        client: fireflyClient,
        query: { page: args.page, query: args.query },
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "store-transaction",
    {
      description: "Create a new transaction in Firefly III",
      inputSchema: {
        amount: z.string().describe("Amount of the transaction"),
        budget_name: z.string().optional().describe("Budget name"),
        category_name: z
          .string()
          .optional()
          .describe("Category name (auto-created if unknown)"),
        currency_code: z
          .string()
          .optional()
          .describe("Currency code (e.g. EUR, USD)"),
        date: z.string().describe("Date of the transaction (YYYY-MM-DD)"),
        description: z.string().describe("Description of the transaction"),
        destination_id: z
          .string()
          .optional()
          .describe("ID of the destination account"),
        destination_name: z
          .string()
          .optional()
          .describe(
            "Name of the destination account (auto-created for withdrawals)"
          ),
        foreign_amount: z
          .string()
          .optional()
          .describe("Amount in foreign currency"),
        foreign_currency_code: z
          .string()
          .optional()
          .describe("Foreign currency code"),
        notes: z.string().optional().describe("Notes for the transaction"),
        source_id: z.string().optional().describe("ID of the source account"),
        source_name: z
          .string()
          .optional()
          .describe("Name of the source account (auto-created for deposits)"),
        tags: z.array(z.string()).optional().describe("Array of tags"),
        type: transactionTypeProperty,
      },
      title: "Store Transaction",
    },
    async (args) => {
      const result = await storeTransaction({
        body: {
          transactions: [
            {
              amount: args.amount,
              budget_name: args.budget_name,
              category_name: args.category_name,
              currency_code: args.currency_code,
              date: args.date,
              description: args.description,
              destination_id: args.destination_id,
              destination_name: args.destination_name,
              foreign_amount: args.foreign_amount,
              foreign_currency_code: args.foreign_currency_code,
              notes: args.notes,
              source_id: args.source_id,
              source_name: args.source_name,
              tags: args.tags,
              type: args.type,
            },
          ],
        },
        client: fireflyClient,
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "update-transaction",
    {
      description: "Update an existing transaction in Firefly III",
      inputSchema: {
        amount: z.string().optional().describe("Amount of the transaction"),
        budget_name: z.string().optional().describe("Budget name"),
        category_name: z.string().optional().describe("Category name"),
        currency_code: z
          .string()
          .optional()
          .describe("Currency code (e.g. EUR, USD)"),
        date: z
          .string()
          .optional()
          .describe("Date of the transaction (YYYY-MM-DD)"),
        description: z
          .string()
          .optional()
          .describe("Description of the transaction"),
        destination_id: z
          .string()
          .optional()
          .describe("ID of the destination account"),
        destination_name: z
          .string()
          .optional()
          .describe("Name of the destination account"),
        foreign_amount: z
          .string()
          .optional()
          .describe("Amount in foreign currency"),
        foreign_currency_code: z
          .string()
          .optional()
          .describe("Foreign currency code"),
        id: z.string().describe("The ID of the transaction to update"),
        notes: z.string().optional().describe("Notes for the transaction"),
        source_id: z.string().optional().describe("ID of the source account"),
        source_name: z
          .string()
          .optional()
          .describe("Name of the source account"),
        tags: z.array(z.string()).optional().describe("Array of tags"),
        type: transactionTypeProperty.optional(),
      },
      title: "Update Transaction",
    },
    async (args) => {
      const { id, ...fields } = args;
      const result = await updateTransaction({
        body: {
          transactions: [fields],
        },
        client: fireflyClient,
        path: { id },
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "delete-transaction",
    {
      description: "Delete a transaction by ID from Firefly III",
      inputSchema: {
        id: z.string().describe("The ID of the transaction to delete"),
      },
      title: "Delete Transaction",
    },
    async (args) => {
      await deleteTransaction({
        client: fireflyClient,
        path: { id: args.id },
      });
      return jsonResult({
        message: `Transaction ${args.id} deleted`,
        success: true,
      });
    }
  );
};
