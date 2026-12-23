# firefly-iii-mcp

Firefly III tools over stateless MCP HTTP at `/mcp`.

The server starts only with a sign-in method set and keeps everyone out when the
settings are wrong. `/` and secret-in-URL routes are not supported. Set
`FIREFLY_URL`, `FIREFLY_PAT`, and `MCP_AUTH_TOKEN` as environment variables (or as
Worker secrets). `/health` returns 200 without a login and doesn't contact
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

Set `FIREFLY_URL`, `FIREFLY_PAT` and a long random `MCP_AUTH_TOKEN`, for example
from `openssl rand -hex 32`.
`http://localhost:3000/health` answers `ok` when the server is up. Then connect
your client to `http://localhost:3000/mcp` with that token as the bearer token.
Before you expose the server to the internet, put it behind HTTPS.

## Signing in

`AUTH_MODE` picks who may enter:

- `token` (default): one fixed `MCP_AUTH_TOKEN`, for yourself or a gateway.
- `oauth`: accounts from an OAuth or OpenID Connect server you already have. Set
  `OAUTH_ISSUER`, `PUBLIC_URL` and `OAUTH_ALLOWED`. Tokens must be JWT issued for
  `PUBLIC_URL/mcp`.
- `none`: nobody signs in; answers only on localhost and `ALLOWED_HOSTS`.

Everyone who enters uses the same Firefly III account, the one behind
`FIREFLY_PAT`. For your own way of signing in, change `check` in `src/auth.ts`.
Apps that need OAuth but have no OAuth server can use the optional `login`
container from [mcp-template](https://github.com/Rei-x/mcp-template).

## Fork it

`SERVER_NAME`, `UI_LANG` and `UI_HUE` change the pages people see in the browser.
Those pages live in `src/kit`, a copy of the same folder in
[mcp-template](https://github.com/Rei-x/mcp-template). The `Sync kit` workflow
opens a pull request when it changes there; delete
`.github/workflows/sync-kit.yml` if you want to maintain your own version.

## Development

For local development, set `AUTH_MODE=none` in `.dev.vars`. The older
`MCP_DEV_MODE=true` still works on localhost when `MCP_AUTH_TOKEN` is not set.

Run `bun run check` and `bunx vitest run -t 'handshake|backend bearer|annotations|api errors'`
for checks that do not access financial records. The remaining integration tests
read the configured Firefly instance.

## License

[MIT](LICENSE)
