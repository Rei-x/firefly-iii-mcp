# firefly-iii-mcp

Firefly III tools over stateless MCP HTTP at `/mcp`.

The backend requires `Authorization: Bearer <MCP_AUTH_TOKEN>` and fails closed
when the secret is missing. `/` and secret-in-URL routes are not supported.
Set `FIREFLY_URL`, `FIREFLY_PAT`, and `MCP_AUTH_TOKEN` as environment variables
(or as Worker secrets). `/health` returns 200 without a login and doesn't contact
Firefly III.

The `Dockerfile` runs `src/server.ts` with Bun on `PORT` (default 3000).
`src/worker.ts` is the Cloudflare Worker entry point.

Interactive clients connect through a separate OAuth gateway. This server has
no knowledge of the identity provider or other MCP services.

For local development only, set `MCP_DEV_MODE=true` in `.dev.vars`; anonymous
access is accepted only for localhost/loopback request hosts.

Run `bun run check` and `bunx vitest run -t 'handshake|backend bearer|annotations|api errors'`
for checks that do not access financial records. The remaining integration tests
read the configured Firefly instance.

## License

[MIT](LICENSE)
