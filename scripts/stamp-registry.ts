// Post-processes `shadcn build` output in `public/r`: every item file content
// gets a `niway-ui <item> @ <hash>` header comment, at line 1 in CSS and after
// the leading imports in TS/TSX (see registry-header.ts). The hash is content
// addressed, so the stamped output is deterministic and committed; CI's
// freshness check runs `bun run registry:build`, which calls this script after
// `shadcn build`. See docs/adr/0003-distribution-and-update.md.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { stampContent } from "./registry-header";

interface RegistryFile {
  path: string;
  content?: string;
  [key: string]: unknown;
}

interface RegistryItem {
  name: string;
  files?: RegistryFile[];
  [key: string]: unknown;
}

const outputDir = resolve(import.meta.dir, "../public/r");
const itemFiles = readdirSync(outputDir)
  .filter((name) => name.endsWith(".json") && name !== "registry.json")
  .toSorted();

let stampedFiles = 0;
for (const fileName of itemFiles) {
  const filePath = join(outputDir, fileName);
  const item = JSON.parse(readFileSync(filePath, "utf8")) as RegistryItem;
  for (const file of item.files ?? []) {
    if (typeof file.content !== "string") continue;
    file.content = stampContent(item.name, file.content, file.path);
    stampedFiles += 1;
  }
  writeFileSync(filePath, JSON.stringify(item, null, 2));
}

console.log(`Stamped ${stampedFiles} file(s) across ${itemFiles.length} registry item(s).`);
