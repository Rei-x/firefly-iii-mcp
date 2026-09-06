# firefly-iii-mcp

Firefly III tools over stateless MCP HTTP at `/mcp`.

The backend requires `Authorization: Bearer <MCP_AUTH_TOKEN>` and fails closed
when the secret is missing. `/` and secret-in-URL routes are not supported.
Set `FIREFLY_URL`, `FIREFLY_PAT`, and `MCP_AUTH_TOKEN` as Worker secrets.

Interactive clients connect through a separate OAuth gateway. This server has
no knowledge of the identity provider or other MCP services.

For local development only, set `MCP_DEV_MODE=true` in `.dev.vars`; anonymous
access is accepted only for localhost/loopback request hosts.

Run `bun run check` and `bunx vitest run -t 'handshake|backend bearer|annotations'`
for checks that do not access financial records. The remaining integration tests
read the configured Firefly instance.
