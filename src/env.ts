export interface AppEnv {
  Bindings: {
    FIREFLY_PAT: string;
    FIREFLY_URL: string;
    /** Explicit local development only; never opens a public hostname. */
    MCP_DEV_MODE?: string;
    /** Backend credential, sent only as an Authorization bearer header. */
    MCP_AUTH_TOKEN?: string;
  };
}
