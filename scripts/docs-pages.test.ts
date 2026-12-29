/*
 * Every component in registry.json has a documentation page with a live demo,
 * props and accessibility notes. Adding a `registry:ui` item without its page
 * fails here, in `bun run test`, which CI runs. So does a demo that imports
 * something the commands on its page do not install.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import {
  installCommands,
  installPlan,
  quickStartPlan,
  type RegistryItem,
} from "../apps/docs/src/site/install";

const root = fileURLToPath(new URL("..", import.meta.url));
const pagesDirectory = resolve(root, "apps/docs/src/pages/components");
const demosDirectory = resolve(root, "apps/docs/src/demos");

const read = (...parts: string[]) => readFileSync(resolve(root, ...parts), "utf8");
const { items } = JSON.parse(read("registry.json")) as { items: RegistryItem[] };
const { workspaces } = JSON.parse(read("package.json")) as {
  workspaces: { catalog: Record<string, string> };
};
const catalog = workspaces.catalog;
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
    // index.astro lists the components.
    const pages = readdirSync(pagesDirectory).filter((file) => file !== "index.astro");
    expect(pages.toSorted()).toEqual(components.map((name) => `${name}.mdx`).toSorted());
    expect(readdirSync(demosDirectory).toSorted()).toEqual(
      components.map((name) => `${name}.tsx`).toSorted(),
    );
  });
});

/*
 * What a consumer is missing after running `commands`, worked out here and not by
 * install.ts: the TypeScript parser reads the imports, and the registry's own
 * targets, dependencies and registryDependencies say what each item brings.
 */
function missingImports(source: string, commands: string): string[] {
  const installed = new Set<string>();
  const packages = new Set(["react", "react-dom"]);
  const queue = [...commands.matchAll(/@niway\/([a-z-]+)/g)].map((match) => match[1] as string);
  const seen = new Set<string>();
  for (let name = queue.pop(); name !== undefined; name = queue.pop()) {
    if (seen.has(name)) continue;
    seen.add(name);
    const item = items.find((candidate) => candidate.name === name);
    if (!item) return [`@niway/${name}`];
    for (const file of item.files) {
      installed.add(file.target.replace(/^@ui\//, "@/components/ui/").replace(/^@lib\//, "@/lib/"));
    }
    for (const dependency of item.dependencies ?? []) {
      packages.add(dependency.slice(0, dependency.lastIndexOf("@")));
    }
    queue.push(...(item.registryDependencies ?? []).map((entry) => entry.replace("@niway/", "")));
  }
  for (const match of commands.matchAll(/^bun add (.+)$/gm)) {
    for (const entry of (match[1] as string).split(" ")) {
      packages.add(entry.slice(1, entry.lastIndexOf("@")));
    }
  }

  return ts
    .preProcessFile(source)
    .importedFiles.map((file) => file.fileName)
    .filter((specifier) => {
      if (specifier.startsWith("@/")) {
        return !installed.has(`${specifier}.ts`) && !installed.has(`${specifier}.tsx`);
      }
      const scoped = specifier.startsWith("@") ? 2 : 1;
      return !packages.has(specifier.split("/").slice(0, scoped).join("/"));
    });
}

const demo = (name: string) => read("apps/docs/src/demos", `${name}.tsx`);

describe("install commands", () => {
  it.each(components)("on the %s page cover every import of its demo", (name) => {
    const source = demo(name);
    const commands = installCommands("shadcn", installPlan({ items, catalog, name, source }));
    expect(missingImports(source, commands)).toEqual([]);
  });

  it("on the home page cover the Button example", () => {
    const source = demo("button");
    const commands = installCommands("shadcn", quickStartPlan({ items, catalog, source }));
    expect(commands).toContain("@niway/theme");
    expect(missingImports(source, commands)).toEqual([]);
  });

  it("are checked by something that notices what is missing", () => {
    expect(missingImports(demo("button"), "shadcn add @niway/button")).toEqual(["lucide-react"]);
    expect(missingImports(demo("card"), "shadcn add @niway/card")).toEqual([
      "@/components/ui/badge",
      "@/components/ui/button",
    ]);
    expect(missingImports(demo("spinner"), "shadcn add @niway/spinner")).toEqual([
      "@/components/ui/button",
      "@/lib/tokens.stylex",
    ]);
  });
});
