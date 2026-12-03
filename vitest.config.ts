import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
    // Playwright specs live in tests/e2e and are run by `npm run test:e2e`.
    exclude: ["tests/e2e/**", "node_modules/**", ".next/**"],
  },
});
