import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import type { Client } from "#client/client/types.gen";
import {
  getAccount,
  listAccount,
  listTransactionByAccount,
} from "#client/sdk.gen";

import { jsonResult } from "./shared/json-result";
import { accountTypeFilter, transactionTypeFilter } from "./shared/schemas";

export const registerAccountTools = (
  server: McpServer,
  fireflyClient: Client
) => {
  server.registerTool(
    "list-accounts",
    {
      description: "List all accounts from Firefly III",
      inputSchema: {
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        type: accountTypeFilter,
      },
      title: "List Accounts",
    },
    async (args) => {
      const result = await listAccount({
        client: fireflyClient,
        query: { page: args.page, type: args.type },
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "get-account",
    {
      description: "Get a single account by ID from Firefly III",
      inputSchema: {
        id: z.string().describe("The ID of the account"),
      },
      title: "Get Account",
    },
    async (args) => {
      const result = await getAccount({
        client: fireflyClient,
        path: { id: args.id },
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "list-transactions-by-account",
    {
      description: "List transactions for a specific account",
      inputSchema: {
        end: z.string().optional().describe("End date (YYYY-MM-DD)"),
        id: z.string().describe("The ID of the account"),
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        start: z.string().optional().describe("Start date (YYYY-MM-DD)"),
        type: transactionTypeFilter,
      },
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
      return jsonResult(result.data);
    }
  );
};
