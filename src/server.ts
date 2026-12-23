import { createApp } from "./app";

const app = createApp();

export default {
  fetch: (request: Request): Response | Promise<Response> =>
    app.fetch(request, process.env),
  // Firefly can take longer than Bun's default 10s to answer.
  idleTimeout: 120,
  port: Number(process.env.PORT ?? 3000),
};
