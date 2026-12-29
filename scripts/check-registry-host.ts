// Checks that a running host serves the built registry the way a consumer needs
// it: every `public/r/*.json` answers 200 as JSON with CORS `*` and is byte
// identical to the committed file. CI runs it against `wrangler dev`, and the
// deploy job runs it against the live host.
//
//   bun scripts/check-registry-host.ts <base-url>
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { REGISTRY_URL } from "./registry-config";

// A first deploy waits for the custom domain certificate, so retry for a while.
const ATTEMPTS = 36;
const DELAY_MS = 5000;

const baseUrl = (process.argv[2] ?? REGISTRY_URL).replace(/\/+$/, "");
const directory = resolve(import.meta.dir, "../public/r");
const fileNames = readdirSync(directory)
  .filter((name) => name.endsWith(".json"))
  .toSorted();

async function problemWith(fileName: string): Promise<string | null> {
  const url = `${baseUrl}/r/${fileName}`;
  try {
    const response = await fetch(url);
    if (response.status !== 200) return `${url}: status ${response.status}`;
    const type = response.headers.get("content-type") ?? "";
    if (!type.startsWith("application/json")) return `${url}: content-type "${type}"`;
    const origin = response.headers.get("access-control-allow-origin");
    if (origin !== "*") return `${url}: access-control-allow-origin "${origin}"`;
    const body = await response.text();
    if (body !== readFileSync(join(directory, fileName), "utf8")) {
      return `${url}: content differs from public/r/${fileName}`;
    }
    return null;
  } catch (error) {
    return `${url}: ${error instanceof Error ? error.message : String(error)}`;
  }
}

let problems: string[] = [];
for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
  problems = (await Promise.all(fileNames.map(problemWith))).filter((problem) => problem !== null);
  if (problems.length === 0) break;
  if (attempt < ATTEMPTS) await Bun.sleep(DELAY_MS);
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${baseUrl} serves all ${fileNames.length} registry files as built.`);
