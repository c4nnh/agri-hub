import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
    exclude: ["src/test/integration/**", "node_modules", "dist"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html", "lcov"],
      exclude: [
        "node_modules/",
        "src/test/",
        "**/*.d.ts",
        "**/*.config.*",
        "**/mockData",
        "**/__mocks__/**",
        "**/*.spec.ts",
        "**/*.spec.tsx",
        "**/main.tsx",
        "**/sentry.instrument.ts",
        "**/vite-env.d.ts",
        "**/app.tsx", // App routing, tested via integration tests
        "**/api/**", // API clients, tested via integration tests
        "**/.eslintrc.js",
      ],
      include: [
        "src/**/*.{ts,tsx}",
        "!src/**/*.d.ts",
        "!src/test/**",
        "!src/main.tsx",
        "!src/app.tsx",
        "!src/api/**",
      ],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
  resolve: {
    alias: {
      "~": path.resolve(__dirname, "./src"),
    },
  },
});
