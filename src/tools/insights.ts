import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

import type { Client } from "@/client/client/types.gen";
import {
  getBasicSummary,
  insightExpenseCategory,
  insightIncomeCategory,
} from "@/client/sdk.gen";

import { mappedApiResult } from "./shared/json-result";
import { mapBasicSummary, mapInsightGroup } from "./shared/mappers";

export const registerInsightTools = (
  server: McpServer,
  fireflyClient: Client
) => {
  server.registerTool(
    "get-summary",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "Get a high-level financial summary for a date range: total income, total expenses, net balance, and leftover per currency. Use this as a starting point before drilling into category breakdowns with insight-expense-category or insight-income-category.",
      inputSchema: z.object({
        currency_code: z
          .string()
          .optional()
          .describe("Currency code to filter by (e.g. EUR, USD)"),
        end: z.string().describe("End date (YYYY-MM-DD)"),
        start: z.string().describe("Start date (YYYY-MM-DD)"),
      }),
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
      return mappedApiResult(result, mapBasicSummary);
    }
  );

  server.registerTool(
    "insight-expense-category",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "Get expense totals broken down by category for a date range. Shows how much was spent in each category. Optionally filter to specific category IDs. Use list-categories first to find category IDs if needed.",
      inputSchema: z.object({
        categories: z
          .array(z.number())
          .optional()
          .describe("Array of category IDs to filter by"),
        end: z.string().describe("End date (YYYY-MM-DD)"),
        start: z.string().describe("Start date (YYYY-MM-DD)"),
      }),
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
      return mappedApiResult(result, mapInsightGroup);
    }
  );

  server.registerTool(
    "insight-income-category",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "Get income totals broken down by category for a date range. Shows how much was earned in each category. Optionally filter to specific category IDs. Use list-categories first to find category IDs if needed.",
      inputSchema: z.object({
        categories: z
          .array(z.number())
          .optional()
          .describe("Array of category IDs to filter by"),
        end: z.string().describe("End date (YYYY-MM-DD)"),
        start: z.string().describe("Start date (YYYY-MM-DD)"),
      }),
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
      return mappedApiResult(result, mapInsightGroup);
    }
  );
};
