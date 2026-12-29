/*
 * The guides are not written here: each one is cut out of the README or an ADR
 * at build time, so the repository text stays the single source. A renamed or
 * removed heading fails the build.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Loader } from "astro/loaders";

import { section, type SectionSource } from "./markdown-section";
import { repositoryUrl } from "./registry";

interface Guide {
  id: string;
  description: string;
  parts: SectionSource[];
}

const readme = "README.md";
const stateAdr = "docs/adr/0001-state-styling.md";

export const guideSources: Guide[] = [
  {
    id: "installation",
    description: "Set up a Vite and React project without Tailwind and add components.",
    parts: [
      {
        file: readme,
        heading: "Using the registry from a consumer",
        exclude: ["Theming", "Updating", "Component notes"],
      },
    ],
  },
  {
    id: "theming",
    description: "Tokens, brand colours, and light, dark and system mode.",
    parts: [{ file: readme, heading: "Theming" }],
  },
  {
    id: "updating",
    description: "See what changed upstream and merge it without losing your edits.",
    parts: [{ file: readme, heading: "Updating" }],
  },
  {
    id: "state-styling",
    description: "How components style Base UI state, and how to override a style.",
    parts: [
      { file: readme, heading: "Component notes", keepHeading: true },
      { file: stateAdr, heading: "Decision", keepHeading: true },
      { file: stateAdr, heading: "Consequences", keepHeading: true },
    ],
  },
];

const root = new URL("../../../../", import.meta.url);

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
          // A wide table scrolls inside a focusable box instead of widening a phone page.
          rendered.html = rendered.html
            .replaceAll(
              "<table>",
              '<div class="table-scroll" role="region" aria-label="Table" tabindex="0"><table>',
            )
            .replaceAll("</table>", "</table></div>");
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
