import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The StyleX options are shared with postcss.config.cjs.
const require = createRequire(import.meta.url);
const { stylexOptions } = require("./stylex.options.cjs") as {
  stylexOptions: Record<string, unknown>;
};

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react({ babel: { plugins: [["@stylexjs/babel-plugin", stylexOptions]] } })],
  resolve: {
    alias: { "@": path.join(rootDir, "src") },
  },
  server: { port: 5173, strictPort: true },
  preview: { host: "127.0.0.1", port: 4174, strictPort: true },
});
