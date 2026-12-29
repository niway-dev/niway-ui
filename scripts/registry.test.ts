import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { REGISTRY_HOST, REGISTRY_URL } from "./registry-config";
import {
  contentVersion,
  stampContent,
  stripVersionHeader,
  VERSION_HEADER_PATTERN,
  versionHeader,
} from "./registry-header";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (...parts: string[]) => readFileSync(resolve(root, ...parts), "utf8");

interface RegistryManifest {
  homepage: string;
  items: Array<{ name: string; dependencies?: string[] }>;
}

interface RegistryItemJson {
  name: string;
  files?: Array<{ path: string; content?: string }>;
}

const manifest = JSON.parse(read("registry.json")) as RegistryManifest;
const builtManifest = JSON.parse(read("public/r/registry.json")) as RegistryManifest;
const itemJson = (name: string) => JSON.parse(read("public/r", `${name}.json`)) as RegistryItemJson;

describe("registry version headers", () => {
  it("formats the header as niway-ui <item> @ <12 hex>", () => {
    const header = versionHeader("dialog", "export const x = 1;\n");
    expect(header).toMatch(/^\/\* niway-ui dialog @ [0-9a-f]{12} \*\/\n$/);
    expect(header).toContain(contentVersion("export const x = 1;\n"));
  });

  it("is idempotent and strips back to the original content", () => {
    const original = '"use client";\n\nimport { x } from "y";\n\nexport const z = 1;\n';
    const stamped = stampContent("button", original, "registry/ui/button.tsx");
    expect(stampContent("button", stamped, "registry/ui/button.tsx")).toBe(stamped);
    expect(stripVersionHeader(stamped)).toBe(original);
  });

  it("keeps a TS/TSX header after imports and a CSS header at line 1", () => {
    const ts = 'import x from "y";\n\nexport const z = x;\n';
    const stampedTs = stampContent("button", ts, "registry/ui/button.tsx");
    expect(stampedTs).toMatch(/^import x from "y";\n\/\* niway-ui button @ [0-9a-f]{12} \*\/\n/);

    const css = ":root {\n  --a: 1;\n}\n";
    const stampedCss = stampContent("theme", css, "registry/tokens/out/tokens.css");
    expect(stampedCss).toMatch(/^\/\* niway-ui theme @ [0-9a-f]{12} \*\/\n:root \{/);
  });

  it("changes the version when the content changes", () => {
    expect(contentVersion("a")).not.toBe(contentVersion("b"));
  });

  it("stamps every built registry file with its item and matching content hash", () => {
    expect(builtManifest.items.length).toBe(manifest.items.length);
    for (const item of manifest.items) {
      const built = itemJson(item.name);
      expect(built.files?.length, item.name).toBeGreaterThan(0);
      for (const file of built.files ?? []) {
        const content = file.content ?? "";
        expect(typeof file.content, `${item.name} ${file.path}`).toBe("string");
        const match = VERSION_HEADER_PATTERN.exec(content);
        expect(match, `${item.name} ${file.path} header`).not.toBeNull();
        expect(match?.[1]).toBe(item.name);
        const unstamped = stripVersionHeader(content);
        expect(match?.[2]).toBe(contentVersion(unstamped));
        expect(content).toBe(stampContent(item.name, unstamped, file.path));
        if (file.path.endsWith(".css")) {
          expect(content.indexOf("/* niway-ui")).toBe(0);
        } else {
          // shadcn add strips leading comments from transformed TS/TSX files,
          // so the header must follow at least one import statement.
          expect(content.search(/^import /m)).toBeGreaterThan(-1);
          expect(content.indexOf("/* niway-ui")).toBeGreaterThan(content.indexOf("import "));
        }
      }
    }
  });
});

describe("registry manifest", () => {
  it("publishes no file for an item that registry.json does not list", () => {
    const expected = [...manifest.items.map((item) => `${item.name}.json`), "registry.json"];
    expect(readdirSync(resolve(root, "public/r")).toSorted()).toEqual(expected.toSorted());
  });

  // The consumer apps declare the same ranges a consumer gets. `shadcn add` writes
  // them into package.json, so anything else (such as `catalog:`) is rewritten.
  it.each(["apps/playground", "apps/docs"])(
    "declares every npm dependency in %s as a range from the version CI tests",
    (app) => {
      const { workspaces } = JSON.parse(read("package.json")) as {
        workspaces: { catalog: Record<string, string> };
      };
      const consumer = JSON.parse(read(app, "package.json")) as {
        dependencies: Record<string, string>;
      };
      for (const item of manifest.items) {
        for (const dependency of item.dependencies ?? []) {
          const name = dependency.slice(0, dependency.lastIndexOf("@"));
          const range = `^${workspaces.catalog[name]}`;
          expect(dependency, item.name).toBe(`${name}@${range}`);
          expect(consumer.dependencies[name], name).toBe(range);
        }
      }
    },
  );
});

describe("deployed registry URL", () => {
  it("uses https and the custom domain, and is the manifest homepage", () => {
    expect(REGISTRY_URL).toBe("https://ui.niway.dev");
    expect(REGISTRY_HOST).toBe("ui.niway.dev");
    expect(manifest.homepage).toBe(REGISTRY_URL);
    expect(builtManifest.homepage).toBe(REGISTRY_URL);
  });

  it("is the custom domain wrangler.jsonc routes to", () => {
    const wrangler = read("wrangler.jsonc");
    expect(wrangler).toContain(`"pattern": "${REGISTRY_HOST}"`);
    expect(wrangler).toContain('"custom_domain": true');
  });

  it("is the registry URL shown in the README", () => {
    expect(read("README.md")).toContain(`"@niway": "${REGISTRY_URL}/r/{name}.json"`);
  });
});

describe("CHANGELOG.md", () => {
  it("has a per-item section for every registry item", () => {
    const changelog = read("CHANGELOG.md");
    for (const item of manifest.items) {
      expect(changelog, item.name).toMatch(new RegExp(`^### ${item.name}$`, "m"));
    }
  });
});
