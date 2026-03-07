import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import type { Client } from "#client/client/types.gen";
import {
  getBasicSummary,
  insightExpenseCategory,
  insightIncomeCategory,
} from "#client/sdk.gen";

import { jsonResult } from "./shared/json-result";

export const registerInsightTools = (
  server: McpServer,
  fireflyClient: Client
) => {
  server.registerTool(
    "get-summary",
    {
      description:
        "Get a basic financial summary (income, expenses, balance) for a date range",
      inputSchema: {
        currency_code: z
          .string()
          .optional()
          .describe("Currency code to filter by (e.g. EUR, USD)"),
        end: z.string().describe("End date (YYYY-MM-DD)"),
        start: z.string().describe("Start date (YYYY-MM-DD)"),
      },
      title: "Get Summary",
    },
    async (args) => {
      const result = await getBasicSummary({
        client: fireflyClient,
        query: {
          currency_code: args.currency_code,
          end: args.end,
          start: args.start,
        },
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "insight-expense-category",
    {
      description: "Get expense breakdown by category for a date range",
      inputSchema: {
        categories: z
          .array(z.number())
          .optional()
          .describe("Array of category IDs to filter by"),
        end: z.string().describe("End date (YYYY-MM-DD)"),
        start: z.string().describe("Start date (YYYY-MM-DD)"),
      },
      title: "Insight: Expense by Category",
    },
    async (args) => {
      const result = await insightExpenseCategory({
        client: fireflyClient,
        query: {
          "categories[]": args.categories,
          end: args.end,
          start: args.start,
        },
      });
      return jsonResult(result.data);
    }
  );

  server.registerTool(
    "insight-income-category",
    {
      description: "Get income breakdown by category for a date range",
      inputSchema: {
        categories: z
          .array(z.number())
          .optional()
          .describe("Array of category IDs to filter by"),
        end: z.string().describe("End date (YYYY-MM-DD)"),
        start: z.string().describe("Start date (YYYY-MM-DD)"),
      },
      title: "Insight: Income by Category",
    },
    async (args) => {
      const result = await insightIncomeCategory({
        client: fireflyClient,
        query: {
          "categories[]": args.categories,
          end: args.end,
          start: args.start,
        },
      });
      return jsonResult(result.data);
    }
  );
};
