import { describe, expect, test } from "bun:test";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

import { createApp } from "./app";

const testEnv = {
  FIREFLY_PAT: process.env.FIREFLY_PAT ?? "",
  FIREFLY_URL: process.env.FIREFLY_URL ?? "",
};

const connectMcpClient = async () => {
  const app = createApp();
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(
    new URL("http://localhost/mcp"),
    {
      // eslint-disable-next-line require-await
      fetch: async (url, init) => {
        const req = new Request(url as string, init);
        return app.fetch(req, testEnv);
      },
    }
  );
  await client.connect(transport);
  return { app, client };
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parseToolResult = (result: any) => {
  const content = result.content[0] as { type: string; text: string };
  expect(content.type).toBe("text");
  return JSON.parse(content.text);
};

describe("MCP Server", () => {
  test("initialize handshake returns server info", async () => {
    const { client } = await connectMcpClient();

    expect(client.getServerVersion()).toEqual({
      name: "firefly-iii",
      version: "1.0.0",
    });

    await client.close();
  });

  test("lists available tools — accounts schema", async () => {
    const { client } = await connectMcpClient();
    const { tools } = await client.listTools();

    const names = tools.map((t) => t.name).toSorted();
    expect(names).toEqual([
      "delete-transaction",
      "get-account",
      "get-summary",
      "get-transaction",
      "insight-expense-category",
      "insight-income-category",
      "list-accounts",
      "list-categories",
      "list-tags",
      "list-transactions",
      "list-transactions-by-account",
      "list-transactions-by-category",
      "list-transactions-by-tag",
      "search-transactions",
      "store-category",
      "store-tag",
      "store-transaction",
      "update-category",
      "update-transaction",
    ]);

    const accountsTool = tools.find((t) => t.name === "list-accounts");
    expect(accountsTool?.title).toBe("List Accounts");
    expect(accountsTool?.inputSchema.properties).toHaveProperty("page");
    expect(accountsTool?.inputSchema.properties).toHaveProperty("type");

    await client.close();
  });

  test("lists available tools — transactions schema", async () => {
    const { client } = await connectMcpClient();
    const { tools } = await client.listTools();

    const txTool = tools.find((t) => t.name === "list-transactions");
    expect(txTool?.title).toBe("List Transactions");
    expect(txTool?.inputSchema.properties).toHaveProperty("page");
    expect(txTool?.inputSchema.properties).toHaveProperty("type");
    expect(txTool?.inputSchema.properties).toHaveProperty("start");
    expect(txTool?.inputSchema.properties).toHaveProperty("end");

    await client.close();
  });

  test("list-accounts returns real data", async () => {
    const { client } = await connectMcpClient();
    const result = await client.callTool({
      arguments: {},
      name: "list-accounts",
    });

    expect(result.content).toHaveLength(1);
    const parsed = parseToolResult(result);
    expect(parsed).toHaveProperty("data");
    expect(Array.isArray(parsed.data)).toBe(true);
    expect(parsed).toHaveProperty("meta.pagination");

    await client.close();
  });

  test("list-accounts with type filter", async () => {
    const { client } = await connectMcpClient();
    const result = await client.callTool({
      arguments: { type: "asset" },
      name: "list-accounts",
    });

    const parsed = parseToolResult(result);
    expect(parsed).toHaveProperty("data");
    expect(Array.isArray(parsed.data)).toBe(true);

    await client.close();
  });

  test("list-transactions returns real data", async () => {
    const { client } = await connectMcpClient();
    const result = await client.callTool({
      arguments: {},
      name: "list-transactions",
    });

    expect(result.content).toHaveLength(1);
    const parsed = parseToolResult(result);
    expect(parsed).toHaveProperty("data");
    expect(Array.isArray(parsed.data)).toBe(true);
    expect(parsed).toHaveProperty("meta.pagination");

    await client.close();
  });

  test("list-transactions with filters", async () => {
    const { client } = await connectMcpClient();
    const result = await client.callTool({
      arguments: { end: "2026-03-07", start: "2025-01-01", type: "withdrawal" },
      name: "list-transactions",
    });

    const parsed = parseToolResult(result);
    expect(parsed).toHaveProperty("data");
    expect(Array.isArray(parsed.data)).toBe(true);

    await client.close();
  });

  test("CORS headers are present on OPTIONS", async () => {
    const app = createApp();
    const res = await app.fetch(
      new Request("http://localhost/mcp", { method: "OPTIONS" }),
      testEnv
    );
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
    expect(res.headers.get("access-control-allow-methods")).toContain("POST");
  });

  test("non-MCP routes return 404", async () => {
    const app = createApp();
    const res = await app.fetch(
      new Request("http://localhost/unknown"),
      testEnv
    );
    expect(res.status).toBe(404);
  });
});
