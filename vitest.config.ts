import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  esbuild: { jsx: "automatic" },
  test: {
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    setupFiles: ["tests/unit/setup.ts"],
    clearMocks: true,
    restoreMocks: true,
    coverage: {
      provider: "v8",
      include: ["src/lib/auth-model.ts", "src/lib/progress-model.ts", "src/lib/practice-model.ts"],
      reporter: ["text", "html", "json-summary", "lcov"],
      thresholds: { lines: 70, statements: 70, functions: 70, branches: 60 },
    },
  },
});
