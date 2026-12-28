/*
 * Writes the pre-rendered SSR scenarios into a built output directory after
 * both Vite builds: the client bundle (`dist/`, production React, and
 * `dist-dev/`, development React so hydration mismatches are reported) and the
 * SSR bundle (`dist-ssr/entry-server.js`).
 *
 * Usage: node ssr/prerender.mjs [dist | dist-dev]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const target = process.argv[2] ?? "dist";
const root = fileURLToPath(new URL("../", import.meta.url));
const { renderPage } = await import("../dist-ssr/entry-server.js");
const template = readFileSync(`${root}${target}/index.html`, "utf8");
const ROOT_PLACEHOLDER = '<div id="root"></div>';
if (!template.includes(ROOT_PLACEHOLDER)) {
  throw new Error(`prerender: ${target}/index.html has no ${ROOT_PLACEHOLDER} placeholder`);
}

const scenarios = {
  closed: { dialog: false, fruit: false, framework: false },
  "dialog-open": { dialog: true, fruit: false, framework: false },
  "select-open": { dialog: false, fruit: false, framework: true },
  "dialog-select-open": { dialog: true, fruit: true, framework: false },
};

for (const [name, open] of Object.entries(scenarios)) {
  const html = renderPage(open);
  if (!html.includes("niway-ui playground")) {
    throw new Error(`SSR render for ${name} produced unexpected markup`);
  }
  const page = template.replace(ROOT_PLACEHOLDER, () => `<div id="root">${html}</div>`);
  writeFileSync(`${root}${target}/ssr-${name}.html`, page);
  console.log(`SSR ${target} ${name}: ${html.length} bytes of markup`);
}
