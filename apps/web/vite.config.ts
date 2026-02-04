import { sentryVitePlugin } from "@sentry/vite-plugin";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    build: {
      sourcemap: false,
    },
    resolve: {
      alias: {
        "~": path.resolve(__dirname, "./src"),
      },
    },
    define: {
      "import.meta.env.VITE_PORT": JSON.stringify(env.VITE_PORT),
      "import.meta.env.VITE_API_BASE_URL": JSON.stringify(env.VITE_API_BASE_URL),
      "import.meta.env.VITE_SENTRY_DSN": JSON.stringify(env.VITE_SENTRY_DSN),
      "import.meta.env.VITE_SENTRY_AUTH_TOKEN": JSON.stringify(env.VITE_SENTRY_AUTH_TOKEN),
    },
    plugins: [
      react(),
      sentryVitePlugin({
        authToken: env.VITE_SENTRY_AUTH_TOKEN,
        org: "agri-hub",
        project: "web",
      }),
    ],
    server: {
      port: +(env.VITE_PORT || 5173),
    },
  };
});
