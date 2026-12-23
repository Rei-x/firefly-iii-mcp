export interface AppEnv {
  Bindings: {
    FIREFLY_PAT: string;
    FIREFLY_URL: string;
    /** Explicit local development only; never opens a public hostname. */
    MCP_DEV_MODE?: string;
    /** Name shown on the pages people see in the browser. */
    SERVER_NAME?: string;
    /** Hue of the theme, 0-360. */
    UI_HUE?: string;
    /** Language of the built-in pages: "en" or "pl". */
    UI_LANG?: string;
    /** Backend credential, sent only as an Authorization bearer header. */
    MCP_AUTH_TOKEN?: string;
  };
}
