import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Starts a throwaway Postgres in Docker for the whole run. Tests never touch Neon.
    globalSetup: ["./tests/helpers/global-setup.ts"],
    setupFiles: ["./tests/helpers/setup.ts"],
    // One database for the run, so test files take turns.
    fileParallelism: false,
    testTimeout: 60_000,
    // payload-totp reads Next's cookies; processing it here lets setup.ts stand in for them.
    server: { deps: { inline: ["payload-totp"] } },
    hookTimeout: 120_000,
  },
});
