/*
 * Writes the pre-rendered SSR scenarios into dist/ after both Vite builds:
 * the client bundle (dist/) and the SSR bundle (dist-ssr/entry-server.js).
 * The Playwright SSR spec visits each file and checks hydration.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const { renderPage } = await import("../dist-ssr/entry-server.js");
const template = readFileSync(`${root}dist/index.html`, "utf8");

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
  const page = template.replace('<div id="root"></div>', `<div id="root">${html}</div>`);
  writeFileSync(`${root}dist/ssr-${name}.html`, page);
  console.log(`SSR ${name}: ${html.length} bytes of markup`);
}
