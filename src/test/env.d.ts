declare module "cloudflare:test" {
  interface ProvidedEnv {
    FIREFLY_PAT: string;
    FIREFLY_URL: string;
    MCP_AUTH_TOKEN?: string;
    MCP_DEV_MODE?: string;
  }
}
