import { checkLive } from "@/kit/auth/live-check";

const isRight = await checkLive(["bun", "dist/server.js"], {
  FIREFLY_PAT: "unused",
  FIREFLY_URL: "https://firefly.example.com",
});
process.exit(isRight ? 0 : 1);
