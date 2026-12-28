/*
 * Serves the built registry (`public/r`) on localhost without auth, the way a
 * deployed static host would. `bun run registry:serve` before `shadcn add`.
 */
import { existsSync } from "node:fs";
import { join, normalize, resolve } from "node:path";

// `public/` so `/r/<name>.json` maps to `public/r/<name>.json`, matching the
// deployed layout `https://<host>/r/<name>.json`.
const root = resolve(import.meta.dir, "../public");
const port = Number(process.env.PORT ?? 4173);
const hostname = process.env.HOST ?? "127.0.0.1";

const server = Bun.serve({
  port,
  hostname,
  fetch(request) {
    const url = new URL(request.url);
    const relative = normalize(decodeURIComponent(url.pathname)).replace(/^\/+/, "");
    if (relative.startsWith("..")) return new Response("Not found", { status: 404 });
    const file = join(root, relative === "" ? "r/registry.json" : relative);
    if (!file.startsWith(root) || !existsSync(file) || !file.endsWith(".json")) {
      return new Response("Not found", { status: 404 });
    }
    return new Response(Bun.file(file), {
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  },
});

console.log(`Registry serving ${root} at http://${server.hostname}:${server.port}/r/{name}.json`);
