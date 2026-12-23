import { createApp } from "@/app";

const app = createApp();
const env = {
  FIREFLY_PAT: "test-pat",
  FIREFLY_URL: "https://firefly.example",
  MCP_AUTH_TOKEN: "test-secret",
};

const callTool = async (name: string, id: string): Promise<string> => {
  const response = await app.request(
    "/mcp",
    {
      body: JSON.stringify({
        id: 1,
        jsonrpc: "2.0",
        method: "tools/call",
        params: { arguments: { id }, name },
      }),
      headers: {
        Accept: "application/json, text/event-stream",
        Authorization: "Bearer test-secret",
        "Content-Type": "application/json",
      },
      method: "POST",
    },
    env
  );
  expect(response.status).toBe(200);
  const body = await response.text();
  vi.unstubAllGlobals();
  return body;
};

describe("api errors", () => {
  it("reports a failed delete as an error", async () => {
    const accepts: (string | null)[] = [];
    // eslint-disable-next-line require-await -- fetch must return a promise
    vi.stubGlobal("fetch", async (request: Request) => {
      accepts.push(request.headers.get("Accept"));
      return Response.json({ message: "Resource not found" }, { status: 404 });
    });
    const body = await callTool("delete-transaction", "99999");
    expect(body).toContain('"isError":true');
    expect(body).toContain("Resource not found");
    expect(body).not.toContain("deleted");
    expect(accepts).toStrictEqual(["application/json"]);
  });

  it("reports a successful delete", async () => {
    // eslint-disable-next-line require-await -- fetch must return a promise
    vi.stubGlobal("fetch", async () => new Response(null, { status: 204 }));
    const body = await callTool("delete-transaction", "1");
    expect(body).toContain("Transaction 1 deleted");
    expect(body).not.toContain("isError");
  });

  it("answers health checks without credentials", async () => {
    const response = await app.request("/health", {}, env);
    expect(response.status).toBe(200);
    await expect(response.text()).resolves.toBe("ok");
  });
});
