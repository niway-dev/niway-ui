/*
 * What the site knows about the registry, read from the repository files that
 * define it, so no name, description or version is typed twice.
 */
import rootPackage from "../../../../package.json";
import manifest from "../../../../registry.json";
import { REGISTRY_URL } from "../../../../scripts/registry-config";
import type { RegistryItem } from "./install";

export const items = manifest.items as RegistryItem[];
export const catalog: Record<string, string> = rootPackage.workspaces.catalog;

/** The items that get a documentation page: every `registry:ui` component. */
export const components = items
  .filter((item) => item.type === "registry:ui")
  .toSorted((a, b) => a.title.localeCompare(b.title));

export function itemByName(name: string): RegistryItem {
  const item = items.find((candidate) => candidate.name === name);
  if (!item) throw new Error(`registry.json has no item "${name}"`);
  return item;
}

export const cli = `bunx shadcn@${catalog["shadcn"]}`;
export const registryUrl = `${REGISTRY_URL}/r/{name}.json`;
export const repositoryUrl = "https://github.com/niway-dev/niway-ui";
