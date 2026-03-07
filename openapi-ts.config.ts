import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  input: "https://api-docs.firefly-iii.org/firefly-iii-6.5.1-v1.yaml",
  output: "src/client",
  plugins: ["@hey-api/client-fetch", "@hey-api/typescript", "@hey-api/sdk"],
});
