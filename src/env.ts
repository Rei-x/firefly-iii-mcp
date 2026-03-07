import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  runtimeEnv: process.env,
  server: {
    FIREFLY_PAT: z.string().min(1),
    FIREFLY_URL: z.string().url(),
    MCP_HOST: z.string().default("127.0.0.1"),
    MCP_PORT: z.coerce.number().default(3000),
  },
});
