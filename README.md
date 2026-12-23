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

## Run it yourself

You need Docker and a personal access token from your Firefly III. Nothing else has to be installed.

```bash
cp .env.example .env   # fill in the required values
docker compose up --build
```

Use a long random `MCP_AUTH_TOKEN`, for example from `openssl rand -hex 32`.
`http://localhost:3000/health` answers `ok` when the server is up. Then connect
your client to `http://localhost:3000/mcp` with that token as the bearer token.
Before you expose the server to the internet, put it behind HTTPS.

## Fork it

`SERVER_NAME`, `UI_LANG` and `UI_HUE` change the pages people see in the browser.
Those pages live in `src/kit`, a copy of the same folder in
[mcp-template](https://github.com/Rei-x/mcp-template). The `Sync kit` workflow
opens a pull request when it changes there; delete
`.github/workflows/sync-kit.yml` if you want to maintain your own version.

## Development

For local development only, set `MCP_DEV_MODE=true` in `.dev.vars`; anonymous
access is accepted only for localhost/loopback request hosts.

Run `bun run check` and `bunx vitest run -t 'handshake|backend bearer|annotations|api errors'`
for checks that do not access financial records. The remaining integration tests
read the configured Firefly instance.

## License

[MIT](LICENSE)
