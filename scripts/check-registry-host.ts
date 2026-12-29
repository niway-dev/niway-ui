// Checks that a running host serves the built registry the way a consumer needs
// it: every `public/r/*.json` answers 200 as JSON with CORS `*` and is byte
// identical to the committed file, and a missing item answers a plain, empty 404.
// CI runs it against `wrangler dev`, and the deploy job runs it against the live
// host.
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

// The shadcn CLI reports "not found" only if the 404 is not labelled or filled as
// JSON, or as a page.
async function problemWithMissingItem(): Promise<string | null> {
  const url = `${baseUrl}/r/no-such-item.json`;
  try {
    const response = await fetch(url);
    if (response.status !== 404) return `${url}: status ${response.status}, expected 404`;
    const type = response.headers.get("content-type");
    if (type !== null) return `${url}: a 404 with content-type "${type}"`;
    const body = await response.text();
    if (body !== "") return `${url}: a 404 with a ${body.length} character body`;
    return null;
  } catch (error) {
    return `${url}: ${error instanceof Error ? error.message : String(error)}`;
  }
}

let problems: string[] = [];
for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
  const checks = [...fileNames.map(problemWith), problemWithMissingItem()];
  problems = (await Promise.all(checks)).filter((problem) => problem !== null);
  if (problems.length === 0) break;
  if (attempt < ATTEMPTS) await Bun.sleep(DELAY_MS);
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  `${baseUrl} serves all ${fileNames.length} registry files as built, and 404s a missing item.`,
);
