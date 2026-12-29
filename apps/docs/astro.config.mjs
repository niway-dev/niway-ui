import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import babel from "@rolldown/plugin-babel";
import { defineConfig } from "astro/config";

import { codeThemes } from "./src/site/code-themes.ts";

// The StyleX options are shared with postcss.config.cjs.
const require = createRequire(import.meta.url);
const { stylexOptions } = require("./stylex.options.cjs");

export default defineConfig({
  site: "https://ui.niway.dev",
  // The Worker redirects /page to /page/, so links and dev use the same form.
  trailingSlash: "always",
  integrations: [react(), mdx()],
  // The repository's public/ is copied byte for byte: it holds r/*.json and _headers.
  publicDir: "../../public",
  markdown: { shikiConfig: { themes: codeThemes, defaultColor: false } },
  vite: {
    // @vitejs/plugin-react 6 no longer runs Babel, so StyleX gets its own pass.
    plugins: [babel({ plugins: [["@stylexjs/babel-plugin", stylexOptions]] })],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  },
});
