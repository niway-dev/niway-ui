/*
 * Deploys by hand. Everything the Worker publishes is rebuilt first, so an old
 * apps/docs/dist cannot go out. CI does not use this: it deploys the build its
 * `verify` job tested.
 *
 *   bun run registry:deploy [wrangler deploy flags, e.g. --dry-run]
 */
import { setTimeout as sleep } from "node:timers/promises";

const registry = "http://127.0.0.1:4173/r/registry.json";

const serving = () =>
  fetch(registry).then(
    (response) => response.ok,
    () => false,
  );

function run(command: string[]) {
  const { exitCode } = Bun.spawnSync(command, { stdio: ["inherit", "inherit", "inherit"] });
  if (exitCode !== 0) throw new Error(`"${command.join(" ")}" exited with ${exitCode}`);
}

// The docs install their components from this address, so it must be ours.
if (await serving()) {
  throw new Error("Something already serves :4173. Stop it, so the build uses this checkout.");
}

run(["bun", "run", "registry:build"]);
const server = Bun.spawn(["bun", "scripts/serve-registry.ts"], { stdout: "ignore" });
try {
  for (let attempt = 0; !(await serving()); attempt += 1) {
    if (attempt === 40) throw new Error("the registry server did not start");
    await sleep(250);
  }
  run(["bun", "run", "docs:install"]);
  run(["bun", "run", "docs:build"]);
} finally {
  server.kill();
}
run(["bunx", "wrangler", "deploy", ...process.argv.slice(2)]);
