import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { z } from "zod";

import { listAccount, listTransaction } from "./client/sdk.gen";
import { fireflyClient } from "./firefly-client";

export const getServer = () => {
  const server = new McpServer({
    name: "firefly-iii",
    version: "1.0.0",
  });

  server.registerTool(
    "list-accounts",
    {
      description: "List all accounts from Firefly III",
      inputSchema: {
        page: z
          .number()
          .optional()
          .describe("Page number (default pagination is 50 items per page)"),
        type: z
          .enum([
            "all",
            "asset",
            "cash",
            "expense",
            "revenue",
            "special",
            "hidden",
            "liability",
            "liabilities",
            "Default account",
            "Cash account",
            "Asset account",
            "Expense account",
            "Revenue account",
            "Initial balance account",
            "Beneficiary account",
            "Import account",
            "Reconciliation account",
            "Loan",
            "Debt",
            "Mortgage",
          ])
          .optional()
          .describe("Account type filter"),
      },
      title: "List Accounts",
    },
    async (args) => {
      const result = await listAccount({
        client: fireflyClient,
        query: { page: args.page, type: args.type },
      });
      return {
        content: [
          { text: JSON.stringify(result.data, null, 2), type: "text" as const },
        ],
      };
    }
  );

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
        type: z
          .enum([
            "all",
            "withdrawal",
            "withdrawals",
            "expense",
            "deposit",
            "deposits",
            "income",
            "transfer",
            "transfers",
            "opening_balance",
            "reconciliation",
            "special",
            "specials",
            "default",
          ])
          .optional()
          .describe("Transaction type filter"),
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
      return {
        content: [
          { text: JSON.stringify(result.data, null, 2), type: "text" as const },
        ],
      };
    }
  );

  return server;
};

export const createApp = () => {
  const app = new Hono();
  app.use(
    "/*",
    cors({
      allowHeaders: [
        "Content-Type",
        "mcp-session-id",
        "Last-Event-ID",
        "mcp-protocol-version",
      ],
      allowMethods: ["GET", "POST", "DELETE", "OPTIONS"],
      exposeHeaders: ["mcp-session-id", "mcp-protocol-version"],
      origin: "*",
    })
  );

  app.all("/mcp", async (c) => {
    const transport = new WebStandardStreamableHTTPServerTransport();
    const server = getServer();
    await server.connect(transport);
    return transport.handleRequest(c.req.raw);
  });

  return app;
};
