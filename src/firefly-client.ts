import { createClient } from "./client/client/client.gen";
import { env } from "./env";

export const fireflyClient = createClient({
  auth: env.FIREFLY_PAT,
  baseUrl: `${env.FIREFLY_URL}/api`,
});
