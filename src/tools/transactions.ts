import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

import type { Client } from "@/client/client/types.gen";
import {
  deleteTransaction,
  getTransaction,
  listTransaction,
  searchTransactions,
  storeTransaction,
  updateTransaction,
} from "@/client/sdk.gen";

import {
  apiErrorResult,
  jsonResult,
  mappedApiResult,
} from "./shared/json-result";
import { mapTransactionArray, mapTransactionSingle } from "./shared/mappers";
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
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "List all transactions from Firefly III. Use date filters (start/end) to narrow results — without them, returns the most recent 50 transactions. Use type filter to show only withdrawals, deposits, or transfers.",
      inputSchema: z.object({
        end: z.string().optional().describe("End date (YYYY-MM-DD)"),
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        start: z.string().optional().describe("Start date (YYYY-MM-DD)"),
        type: transactionTypeFilter,
      }),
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
      return mappedApiResult(result, mapTransactionArray);
    }
  );

  server.registerTool(
    "get-transaction",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "Get full details of a single transaction by its ID, including all splits, tags, notes, and foreign currency info.",
      inputSchema: z.object({
        id: z.string().describe("The ID of the transaction"),
      }),
      title: "Get Transaction",
    },
    async (args) => {
      const result = await getTransaction({
        client: fireflyClient,
        path: { id: args.id },
      });
      return mappedApiResult(result, mapTransactionSingle);
    }
  );

  server.registerTool(
    "search-transactions",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description: `Search for transactions using Firefly III query syntax. Supports free-text search and field-specific modifiers.

Examples:
- "groceries" — matches description containing "groceries"
- "amount:50" — transactions with amount 50
- "source:Checking" — from a specific source account
- "destination:Amazon" — to a specific destination
- "category:Food" — in a specific category
- "tag:vacation" — with a specific tag
- "date_after:2025-01-01" — after a date
- "date_before:2025-12-31" — before a date
- "type:withdrawal" — only withdrawals
- Combine modifiers: "category:Food date_after:2025-01-01"`,
      inputSchema: z.object({
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        query: z
          .string()
          .describe(
            "Search query using Firefly III syntax (free text or field:value modifiers)"
          ),
      }),
      title: "Search Transactions",
    },
    async (args) => {
      const result = await searchTransactions({
        client: fireflyClient,
        query: { page: args.page, query: args.query },
      });
      return mappedApiResult(result, mapTransactionArray);
    }
  );

  server.registerTool(
    "store-transaction",
    {
      annotations: {
        idempotentHint: false,
        readOnlyHint: false,
      },
      description: `Create a new transaction in Firefly III.

Transaction type determines which accounts to provide:
- "withdrawal" (expense): source_id/source_name = your asset account (e.g. "Checking"), destination_name = merchant/payee (auto-created if new)
- "deposit" (income): source_name = income source (auto-created if new), destination_id/destination_name = your asset account
- "transfer": source_id/source_name = origin asset account, destination_id/destination_name = target asset account

You can use either ID or name for accounts. Names are matched or auto-created.`,
      inputSchema: z.object({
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
      }),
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
      return mappedApiResult(result, mapTransactionSingle);
    }
  );

  server.registerTool(
    "update-transaction",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: false,
      },
      description:
        "Update an existing transaction in Firefly III. Only provide the fields you want to change — omitted fields remain unchanged. Use get-transaction first to see current values.",
      inputSchema: z.object({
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
      }),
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
      return mappedApiResult(result, mapTransactionSingle);
    }
  );

  server.registerTool(
    "delete-transaction",
    {
      annotations: {
        destructiveHint: true,
        idempotentHint: true,
        readOnlyHint: false,
      },
      description:
        "Permanently delete a transaction by ID. This action cannot be undone. Use get-transaction first to verify you have the correct transaction.",
      inputSchema: z.object({
        id: z.string().describe("The ID of the transaction to delete"),
      }),
      title: "Delete Transaction",
    },
    async (args) => {
      const result = await deleteTransaction({
        client: fireflyClient,
        path: { id: args.id },
      });
      if (result.error !== undefined) {
        return apiErrorResult(result);
      }
      return jsonResult({
        message: `Transaction ${args.id} deleted`,
        success: true,
      });
    }
  );
};
