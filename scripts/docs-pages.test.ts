/*
 * Every component in registry.json has a documentation page with a live demo,
 * props and accessibility notes. Adding a `registry:ui` item without its page
 * fails here, in `bun run test`, which CI runs.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));
const pagesDirectory = resolve(root, "apps/docs/src/pages/components");
const demosDirectory = resolve(root, "apps/docs/src/demos");

const { items } = JSON.parse(readFileSync(resolve(root, "registry.json"), "utf8")) as {
  items: Array<{ name: string; type: string }>;
};
const components = items.filter((item) => item.type === "registry:ui").map((item) => item.name);

describe("documentation pages", () => {
  it.each(components)("%s has a page that shows the demo it runs", (name) => {
    const pagePath = resolve(pagesDirectory, `${name}.mdx`);
    expect(existsSync(pagePath), `missing apps/docs/src/pages/components/${name}.mdx`).toBe(true);
    expect(existsSync(resolve(demosDirectory, `${name}.tsx`)), `missing demo for ${name}`).toBe(
      true,
    );

    const page = readFileSync(pagePath, "utf8");
    expect(page).toContain(`\nname: ${name}\n`);
    expect(page).toContain(`import Demo from "@/demos/${name}.tsx";`);
    expect(page).toContain(`import source from "@/demos/${name}.tsx?raw";`);
    expect(page).toContain(`<ComponentDoc name="${name}" source={source}>`);
    expect(page).toContain("<Demo client:load />");
    expect(page).toMatch(/^## Props$/m);
    expect(page).toMatch(/^## Accessibility$/m);
  });

  it("has no page or demo for something registry.json does not list", () => {
    expect(readdirSync(pagesDirectory).toSorted()).toEqual(
      components.map((name) => `${name}.mdx`).toSorted(),
    );
    expect(readdirSync(demosDirectory).toSorted()).toEqual(
      components.map((name) => `${name}.tsx`).toSorted(),
    );
  });
});
