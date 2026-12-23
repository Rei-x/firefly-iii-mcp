import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

import type { Client } from "@/client/client/types.gen";
import { listTag, listTransactionByTag, storeTag } from "@/client/sdk.gen";

import { mappedApiResult } from "./shared/json-result";
import {
  mapTagArray,
  mapTagSingle,
  mapTransactionArray,
} from "./shared/mappers";
import { transactionTypeFilter } from "./shared/schemas";

export const registerTagTools = (server: McpServer, fireflyClient: Client) => {
  server.registerTool(
    "list-tags",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "List all tags. Tags provide flexible cross-cutting labels for transactions (e.g. 'vacation', 'tax-deductible', 'reimbursable'). Use this to find tag names/IDs for list-transactions-by-tag.",
      inputSchema: z.object({
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
      }),
      title: "List Tags",
    },
    async (args) => {
      const result = await listTag({
        client: fireflyClient,
        query: { page: args.page },
      });
      return mappedApiResult(result, mapTagArray);
    }
  );

  server.registerTool(
    "store-tag",
    {
      annotations: {
        idempotentHint: false,
        readOnlyHint: false,
      },
      description:
        "Create a new tag. Tags can then be attached to transactions via store-transaction or update-transaction using the tags array.",
      inputSchema: z.object({
        description: z.string().optional().describe("Description of the tag"),
        tag: z.string().describe("The tag name"),
      }),
      title: "Store Tag",
    },
    async (args) => {
      const result = await storeTag({
        body: { description: args.description, tag: args.tag },
        client: fireflyClient,
      });
      return mappedApiResult(result, mapTagSingle);
    }
  );

  server.registerTool(
    "list-transactions-by-tag",
    {
      annotations: {
        idempotentHint: true,
        readOnlyHint: true,
      },
      description:
        "List transactions tagged with a specific tag. Accepts either the tag name or tag ID. Supports date range and transaction type filtering.",
      inputSchema: z.object({
        end: z.string().optional().describe("End date (YYYY-MM-DD)"),
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        start: z.string().optional().describe("Start date (YYYY-MM-DD)"),
        tag: z.string().describe("Either the tag name or the tag ID"),
        type: transactionTypeFilter,
      }),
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
      return mappedApiResult(result, mapTransactionArray);
    }
  );
};
