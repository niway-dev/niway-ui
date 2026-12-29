/*
 * The guides are not written here: each one is cut out of the README or an ADR
 * at build time, so the repository text stays the single source. A renamed or
 * removed heading fails the build.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Loader } from "astro/loaders";

import { guideSources, readme, stateAdr } from "./guide-sources";
import { section } from "./markdown-section";
import { repositoryUrl } from "./registry";

const root = new URL("../../../../", import.meta.url);

/*
 * A wide table scrolls inside a focusable box instead of widening a phone page.
 * The box is named after the heading above it, so two tables do not sound alike.
 */
function wrapTables(html: string, fallback: string): string {
  let heading = fallback;
  const used = new Map<string, number>();
  return html.replace(
    /<h[2-6][^>]*>([\s\S]*?)<\/h[2-6]>|<table>|<\/table>/g,
    (match, headingHtml: string | undefined) => {
      if (headingHtml !== undefined) {
        heading = headingHtml.replace(/<[^>]+>/g, "").replaceAll('"', "&quot;");
        return match;
      }
      if (match === "</table>") return "</table></div>";
      const count = (used.get(heading) ?? 0) + 1;
      used.set(heading, count);
      const label = `Table: ${heading}${count > 1 ? ` (${count})` : ""}`;
      return `<div class="table-scroll" role="region" aria-label="${label}" tabindex="0"><table>`;
    },
  );
}

export function repositoryGuides(): Loader {
  return {
    name: "repository-guides",
    load: async ({ store, renderMarkdown, watcher }) => {
      const render = async () => {
        store.clear();
        for (const guide of guideSources) {
          const markdown = guide.parts
            .map((part) =>
              section(readFileSync(new URL(part.file, root), "utf8"), part, repositoryUrl),
            )
            .join("\n\n");
          const rendered = await renderMarkdown(markdown);
          rendered.html = wrapTables(rendered.html, guide.id);
          store.set({
            id: guide.id,
            data: { description: guide.description },
            body: markdown,
            rendered,
          });
        }
      };
      await render();
      const files = [readme, stateAdr].map((file) => fileURLToPath(new URL(file, root)));
      watcher?.add(files);
      watcher?.on("change", (changed) => {
        if (files.includes(changed)) void render();
      });
    },
  };
}
