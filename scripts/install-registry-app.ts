/*
 * `shadcn add` every item in registry.json into a consumer app of this repo,
 * from the locally served registry (`bun run registry:serve` first).
 *
 *   bun scripts/install-registry-app.ts apps/docs
 *
 * It wipes the two gitignored folders the CLI writes to first, so the app holds
 * exactly what a fresh consumer receives.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const app = process.argv[2];
if (!app) throw new Error("usage: bun scripts/install-registry-app.ts <app-dir>");

const root = resolve(import.meta.dir, "..");
const { items } = JSON.parse(readFileSync(resolve(root, "registry.json"), "utf8")) as {
  items: Array<{ name: string }>;
};

for (const folder of ["src/lib", "src/components/ui"]) {
  rmSync(resolve(root, app, folder), { recursive: true, force: true });
}

const { status } = spawnSync(
  "bunx",
  [
    "shadcn",
    "add",
    ...items.map((item) => `@niway/${item.name}`),
    "--cwd",
    app,
    "--overwrite",
    "--yes",
  ],
  { cwd: root, stdio: "inherit" },
);
process.exit(status ?? 1);
