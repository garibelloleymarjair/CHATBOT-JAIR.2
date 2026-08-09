import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  const hmrEnabled = env.DISABLE_HMR !== "true";

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },

    server: {
      host: "0.0.0.0",
      port: Number(env.VITE_PORT) || 5173,
      strictPort: false,

      hmr: hmrEnabled,

      watch: hmrEnabled
        ? {}
        : null,
    },

    preview: {
      host: "0.0.0.0",
      port: Number(env.VITE_PREVIEW_PORT) || 4173,
    },

    build: {
      target: "es2022",
      outDir: "dist",
      emptyOutDir: true,
      sourcemap: false,
      minify: "esbuild",

      rollupOptions: {
        output: {
          manualChunks: {
            react: ["react", "react-dom"],
          },
        },
      },

      chunkSizeWarningLimit: 1000,
    },

    optimizeDeps: {
      include: [
        "react",
        "react-dom",
      ],
    },

    esbuild: {
      legalComments: "none",
    },
  };
});