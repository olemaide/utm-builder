import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      // Next's build sets the "react-server" export condition so the real
      // guard in this package is skipped server-side; Vitest doesn't set
      // that condition, so point it at the package's own no-op stub instead.
      "server-only": path.resolve(__dirname, "node_modules/server-only/empty.js"),
    },
  },
});
