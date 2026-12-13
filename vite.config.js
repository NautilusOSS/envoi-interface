import { execSync } from "node:child_process";
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { NodeGlobalsPolyfillPlugin } from '@esbuild-plugins/node-globals-polyfill';
import path from "path"

function appCommit() {
  try {
    return execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

export default defineConfig({
  plugins: [
    {
      name: "app-commit",
      enforce: "pre",
      transform(code, id) {
        if (!code.includes("__APP_COMMIT__")) return;
        return code.replace(/__APP_COMMIT__/g, JSON.stringify(appCommit()));
      },
    },
    react(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  define: {
    'process.env': {},
    global: 'globalThis',
    __APP_COMMIT__: JSON.stringify(appCommit()),
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: 'globalThis',  // Polyfill global with globalThis
      },
      plugins: [
        NodeGlobalsPolyfillPlugin({
          buffer: true
        })
      ]
    }
  }
//   server: {
//     historyApiFallback: true, // Handle client-side routing
//   },
  // Add any other configurations you need here
});
