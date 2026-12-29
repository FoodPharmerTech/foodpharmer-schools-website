import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("./src"),
      // Only a guard for the browser build; it has nothing to run here.
      "server-only": path("./tests/unit/empty.ts"),
    },
  },
  test: { include: ["tests/unit/**/*.test.ts"] },
});
