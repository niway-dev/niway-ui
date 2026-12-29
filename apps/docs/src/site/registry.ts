/*
 * What the site knows about the registry, read from the repository files that
 * define it, so no name, description or version is typed twice.
 */
import rootPackage from "../../../../package.json";
import manifest from "../../../../registry.json";
import { REGISTRY_URL } from "../../../../scripts/registry-config";

export interface RegistryItem {
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: Array<{ path: string }>;
}

export const items = manifest.items as RegistryItem[];

/** The items that get a documentation page: every `registry:ui` component. */
export const components = items
  .filter((item) => item.type === "registry:ui")
  .toSorted((a, b) => a.title.localeCompare(b.title));

export function itemByName(name: string): RegistryItem {
  const item = items.find((candidate) => candidate.name === name);
  if (!item) throw new Error(`registry.json has no item "${name}"`);
  return item;
}

/** Where `shadcn add` writes an item's files with the documented `components.json`. */
export const installedPaths = (item: RegistryItem) =>
  item.files.map((file) => {
    const fileName = file.path.slice(file.path.lastIndexOf("/") + 1);
    return item.type === "registry:ui" ? `src/components/ui/${fileName}` : `src/lib/${fileName}`;
  });

export const cli = `bunx shadcn@${rootPackage.workspaces.catalog.shadcn}`;
export const registryUrl = `${REGISTRY_URL}/r/{name}.json`;
export const repositoryUrl = "https://github.com/niway-dev/niway-ui";
