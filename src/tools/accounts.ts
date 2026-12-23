import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

import type { Client } from "@/client/client/types.gen";
import {
  getAccount,
  listAccount,
  listTransactionByAccount,
} from "@/client/sdk.gen";

import { mappedApiResult } from "./shared/json-result";
import {
  mapAccountArray,
  mapAccountSingle,
  mapTransactionArray,
} from "./shared/mappers";
import { accountTypeFilter, transactionTypeFilter } from "./shared/schemas";

export const registerAccountTools = (
  server: McpServer,
  fireflyClient: Client
) => {
  server.registerTool(
    "list-accounts",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "List financial accounts (checking, savings, credit cards, loans, expense accounts, etc.). Use this to find account IDs needed by other tools, or to get current balances. Supports filtering by account type. Returns paginated results (50 per page).",
      inputSchema: z.object({
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        type: accountTypeFilter,
      }),
      title: "List Accounts",
    },
    async (args) => {
      const result = await listAccount({
        client: fireflyClient,
        query: { page: args.page, type: args.type },
      });
      return mappedApiResult(result, mapAccountArray);
    }
  );

  server.registerTool(
    "get-account",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "Get detailed information about a single account by its ID, including current balance, currency, type, and account role. Use list-accounts first to find the account ID.",
      inputSchema: z.object({
        id: z.string().describe("The ID of the account"),
      }),
      title: "Get Account",
    },
    async (args) => {
      const result = await getAccount({
        client: fireflyClient,
        path: { id: args.id },
      });
      return mappedApiResult(result, mapAccountSingle);
    }
  );

  server.registerTool(
    "list-transactions-by-account",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "List transactions for a specific account. Use this to see spending/income history for a particular bank account, credit card, or expense account. Requires the account ID from list-accounts. Supports date range filtering and transaction type filtering.",
      inputSchema: z.object({
        end: z.string().optional().describe("End date (YYYY-MM-DD)"),
        id: z.string().describe("The ID of the account"),
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        start: z.string().optional().describe("Start date (YYYY-MM-DD)"),
        type: transactionTypeFilter,
      }),
      title: "List Transactions by Account",
    },
    async (args) => {
      const result = await listTransactionByAccount({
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
