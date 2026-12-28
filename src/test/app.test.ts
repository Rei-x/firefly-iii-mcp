import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { env as workerEnv } from "cloudflare:workers";

import { createApp } from "@/app";

const env = { ...workerEnv, MCP_DEV_MODE: "true" };
const app = createApp();

type ProvidedEnv = typeof env;

const connectMcpClient = async (
  options: { env?: ProvidedEnv; path?: string; token?: string } = {}
) => {
  const targetPath = options.path ?? "/mcp";
  const targetEnv = options.env ?? env;
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(
    new URL(`http://localhost${targetPath}`),
    {
      fetch: async (url, init) => {
        const res = await app.fetch(
          new Request(String(url), init ?? {}),
          targetEnv
        );
        return res;
      },
      requestInit:
        options.token === undefined
          ? undefined
          : { headers: { Authorization: `Bearer ${options.token}` } },
    }
  );
  await client.connect(transport);
  return client;
};

const isCallToolResult = (result: unknown): result is CallToolResult => {
  if (typeof result !== "object" || result === null || !("content" in result)) {
    return false;
  }
  const { content } = result;
  return Array.isArray(content);
};

const getTextContent = (result: CallToolResult): string => {
  const [item] = result.content;
  if (item && "text" in item) {
    return item.text;
  }
  throw new Error(`Expected text content, got ${item?.type}`);
};

const parseToolResult = (result: CallToolResult): Record<string, unknown> => {
  const [item] = result.content;
  expect(item).toBeDefined();
  expect(item?.type).toBe("text");
  const parsed: unknown = JSON.parse(getTextContent(result));
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Expected object result");
  }
  return Object.fromEntries(Object.entries(parsed));
};

const callToolSafe = async (
  client: Client,
  params: { arguments: Record<string, unknown>; name: string }
): Promise<CallToolResult> => {
  const result: unknown = await client.callTool(params);
  if (!isCallToolResult(result)) {
    throw new Error("Expected CallToolResult");
  }
  return result;
};

describe("mcp server — handshake & schema", () => {
  it("initialize handshake returns server info", async () => {
    const client = await connectMcpClient();

    expect(client.getServerVersion()).toStrictEqual({
      name: "firefly-iii",
      version: "1.0.0",
    });

    await client.close();
  });

  it("lists available tools — accounts schema", async () => {
    const client = await connectMcpClient();
    const { tools } = await client.listTools();

    const names = tools.map((t) => t.name).toSorted();
    expect(names).toStrictEqual([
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

  it("lists available tools — transactions schema", async () => {
    const client = await connectMcpClient();
    const { tools } = await client.listTools();

    const txTool = tools.find((t) => t.name === "list-transactions");
    expect(txTool?.title).toBe("List Transactions");
    expect(txTool?.inputSchema.properties).toHaveProperty("page");
    expect(txTool?.inputSchema.properties).toHaveProperty("type");
    expect(txTool?.inputSchema.properties).toHaveProperty("start");
    expect(txTool?.inputSchema.properties).toHaveProperty("end");

    await client.close();
  });

  it("cors headers reflect request origin", async () => {
    const res = await app.request(
      "/mcp",
      {
        headers: { Origin: "https://example.com" },
        method: "OPTIONS",
      },
      env
    );
    expect(res.headers.get("access-control-allow-origin")).toBe(
      "https://example.com"
    );
    expect(res.headers.get("access-control-allow-methods")).toContain("POST");
  });

  it("non-MCP routes return 404", async () => {
    const res = await app.request("/unknown", {}, env);
    expect(res.status).toBe(404);
  });
});

describe("mcp server — backend bearer auth", () => {
  const SECRET = "test-backend-secret";
  const envWithToken = {
    ...env,
    MCP_AUTH_TOKEN: SECRET,
    MCP_DEV_MODE: "false",
  };

  it("denies missing credentials", async () => {
    const response = await app.request(
      "/mcp",
      { method: "POST" },
      envWithToken
    );
    expect(response.status).toBe(401);
  });

  it("denies invalid credentials", async () => {
    const response = await app.request(
      "/mcp",
      { headers: { Authorization: "Bearer wrong" }, method: "POST" },
      envWithToken
    );
    expect(response.status).toBe(401);
  });

  it("accepts the backend bearer credential", async () => {
    const client = await connectMcpClient({ env: envWithToken, token: SECRET });
    expect(client.getServerVersion()?.name).toBe("firefly-iii");
    await client.close();
  });

  it("removes root and secret-in-URL routes", async () => {
    for (const path of ["/", `/${SECRET}/mcp`]) {
      const response = await app.request(
        path,
        { method: "POST" },
        envWithToken
      );
      expect(response.status).toBe(404);
    }
  });

  it("fails closed without a configured secret", async () => {
    const response = await app.request(
      "/mcp",
      { method: "POST" },
      { ...env, MCP_AUTH_TOKEN: "", MCP_DEV_MODE: "false" }
    );
    expect(response.status).toBe(401);
  });

  it("never enables anonymous dev access on a public hostname", async () => {
    const response = await app.fetch(
      new Request("https://public.example/mcp", { method: "POST" }),
      env
    );
    expect(response.status).toBe(401);
  });
});

describe("mcp server — annotations", () => {
  it("read-only tools have readOnlyHint annotation", async () => {
    const client = await connectMcpClient();
    const { tools } = await client.listTools();

    for (const name of [
      "list-accounts",
      "get-account",
      "list-transactions",
      "get-transaction",
      "search-transactions",
      "list-transactions-by-account",
      "list-categories",
      "list-transactions-by-category",
      "list-tags",
      "list-transactions-by-tag",
      "get-summary",
      "insight-expense-category",
      "insight-income-category",
    ]) {
      expect(
        tools.find((t) => t.name === name)?.annotations?.readOnlyHint
      ).toBeTruthy();
    }

    await client.close();
  });

  it("every tool says whether it reads or writes", async () => {
    const client = await connectMcpClient();
    const { tools } = await client.listTools();

    const unmarked = tools.filter(
      ({ annotations }) => typeof annotations?.readOnlyHint !== "boolean"
    );
    expect(unmarked.map((t) => t.name)).toStrictEqual([]);

    await client.close();
  });

  it("destructive/mutating tools have correct annotations", async () => {
    const client = await connectMcpClient();
    const { tools } = await client.listTools();

    const deleteTool = tools.find((t) => t.name === "delete-transaction");
    expect(deleteTool?.annotations?.destructiveHint).toBeTruthy();
    expect(deleteTool?.annotations?.readOnlyHint).toBeFalsy();

    const storeTool = tools.find((t) => t.name === "store-transaction");
    expect(storeTool?.annotations?.readOnlyHint).toBeFalsy();
    expect(storeTool?.annotations?.idempotentHint).toBeFalsy();

    await client.close();
  });
});

describe("mcp server — tool invocations", () => {
  it("list-accounts returns real data", async () => {
    const client = await connectMcpClient();
    const result = await callToolSafe(client, {
      arguments: {},
      name: "list-accounts",
    });

    expect(result.content).toHaveLength(1);
    const parsed = parseToolResult(result);
    expect(parsed).toHaveProperty("data");
    expect(Array.isArray(parsed.data)).toBeTruthy();
    expect(parsed).toHaveProperty("pagination");

    await client.close();
  });

  it("list-accounts with type filter", async () => {
    const client = await connectMcpClient();
    const result = await callToolSafe(client, {
      arguments: { type: "asset" },
      name: "list-accounts",
    });

    const parsed = parseToolResult(result);
    expect(parsed).toHaveProperty("data");
    expect(Array.isArray(parsed.data)).toBeTruthy();

    await client.close();
  });

  it("list-transactions returns real data", async () => {
    const client = await connectMcpClient();
    const result = await callToolSafe(client, {
      arguments: { page: 1 },
      name: "list-transactions",
    });

    expect(result.content).toHaveLength(1);
    expect(getTextContent(result)).toContain('"data"');

    await client.close();
  });

  it("list-transactions with filters", async () => {
    const client = await connectMcpClient();
    const result = await callToolSafe(client, {
      arguments: {
        end: "2026-03-07",
        page: 1,
        start: "2026-03-01",
        type: "withdrawal",
      },
      name: "list-transactions",
    });

    expect(getTextContent(result)).toContain('"data"');

    await client.close();
  });
});

describe("browser pages", () => {
  it("show a page without repeating the address, but only to browsers", async () => {
    const path = "/backend-test-secret/mcp";
    const browser = await app.request(
      path,
      { headers: { Accept: "text/html" } },
      env
    );
    expect(browser.status).toBe(404);
    const html = await browser.text();
    expect(html).toContain("There is no page here");
    expect(html).not.toContain("backend-test-secret");
    const other = await app.request(path, {}, env);
    await expect(other.text()).resolves.toBe("404 Not Found");
  });
});
