/*
 * Works out what a consumer has to install for a piece of code to compile, from
 * its imports and registry.json. Pure, so the pages, the unit tests and the e2e
 * tests can all use it.
 */
export interface RegistryItem {
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: Array<{ path: string; target: string }>;
}

/** Where the aliases of the documented `components.json` point. */
const targetFolders: Record<string, string> = {
  "@ui/": "src/components/ui/",
  "@lib/": "src/lib/",
};

/** Packages a React project already has. */
const consumerPackages = new Set(["react", "react-dom"]);

export function installedPath(target: string): string {
  const prefix = Object.keys(targetFolders).find((key) => target.startsWith(key));
  if (prefix === undefined) throw new Error(`unknown registry target "${target}"`);
  return `${targetFolders[prefix]}${target.slice(prefix.length)}`;
}

export const installedPaths = (item: RegistryItem) =>
  item.files.map((file) => installedPath(file.target));

/** How code imports an installed file: `@/components/ui/button`. */
const specifierOf = (path: string) => path.replace(/^src\//, "@/").replace(/\.tsx?$/, "");

export function importsOf(source: string): string[] {
  const statement = /^import\s+(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm;
  return [...source.matchAll(statement)].map((match) => match[1] as string);
}

const packageName = (specifier: string) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");

/** The named items and everything their `registryDependencies` pull in. */
export function closure(items: RegistryItem[], names: string[]): RegistryItem[] {
  const found = new Map<string, RegistryItem>();
  const visit = (name: string) => {
    if (found.has(name)) return;
    const item = items.find((candidate) => candidate.name === name);
    if (!item) throw new Error(`registry.json has no item "${name}"`);
    found.set(name, item);
    for (const dependency of item.registryDependencies ?? []) {
      visit(dependency.replace("@niway/", ""));
    }
  };
  names.forEach(visit);
  return [...found.values()];
}

export interface InstallPlan {
  /** Items to name in `shadcn add`. */
  items: string[];
  /** npm packages the code imports that no installed item declares. */
  packages: string[];
}

export function installPlan({
  items,
  catalog,
  name,
  source,
}: {
  items: RegistryItem[];
  /** Tested versions, from the root package.json. */
  catalog: Record<string, string>;
  /** The item the code demonstrates; listed first. */
  name: string;
  source: string;
}): InstallPlan {
  const imported = [name];
  const packages: string[] = [];
  for (const specifier of importsOf(source)) {
    if (specifier.startsWith("@/")) {
      const item = items.find((candidate) =>
        installedPaths(candidate).some((path) => specifierOf(path) === specifier),
      );
      if (!item) throw new Error(`no registry item installs "${specifier}"`);
      imported.push(item.name);
    } else if (specifier.startsWith(".")) {
      throw new Error(`a consumer does not have "${specifier}"`);
    } else if (!consumerPackages.has(packageName(specifier))) {
      packages.push(packageName(specifier));
    }
  }

  // A library item is only named when no other listed item already pulls it in.
  const unique = [...new Set(imported)];
  const components = unique.filter(
    (entry) => entry === name || closure(items, [entry])[0]?.type === "registry:ui",
  );
  const covered = new Set(closure(items, components).map((item) => item.name));
  const listed = unique.filter((entry) => components.includes(entry) || !covered.has(entry));

  const declared = new Set(
    closure(items, listed)
      .flatMap((item) => item.dependencies ?? [])
      .map((dependency) => dependency.slice(0, dependency.lastIndexOf("@"))),
  );
  return {
    items: listed,
    packages: [...new Set(packages)]
      .filter((dependency) => !declared.has(dependency))
      .map((dependency) => {
        const version = catalog[dependency];
        if (version === undefined) throw new Error(`no tested version for "${dependency}"`);
        return `${dependency}@^${version}`;
      }),
  };
}

/** The home page's quick start: the theme, plus what the Button example imports. */
export function quickStartPlan(options: Omit<Parameters<typeof installPlan>[0], "name">) {
  const plan = installPlan({ ...options, name: "button" });
  return { ...plan, items: [...new Set(["theme", "tokens", ...plan.items])] };
}

export function installCommands(cli: string, plan: InstallPlan): string {
  const add = `${cli} add ${plan.items.map((name) => `@niway/${name}`).join(" ")}`;
  if (plan.packages.length === 0) return add;
  return `${add}\nbun add ${plan.packages.map((entry) => `"${entry}"`).join(" ")}`;
}
