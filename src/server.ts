import { createApp } from "./app";
import { allowsLocalDev, authFor } from "./auth";
import { AuthConfigError } from "./kit/auth";

const { AUTH_MODE, MCP_DEV_MODE } = process.env;
const env = { ...process.env, AUTH_MODE, MCP_DEV_MODE };

// Stop here when the sign-in settings are wrong.
try {
  if (!allowsLocalDev(env)) {
    authFor(env);
  }
} catch (error) {
  if (!(error instanceof AuthConfigError)) {
    throw error;
  }
  console.error(error.message);
  process.exit(1);
}

const app = createApp();

export default {
  fetch: (request: Request): Response | Promise<Response> =>
    app.fetch(request, env),
  // Firefly can take longer than Bun's default 10s to answer.
  idleTimeout: 120,
  port: Number(process.env.PORT ?? 3000),
};
