// Times `bun lint` and `bun fmt --check` against oxlint and oxfmt, which they replaced, on this repository's own files and configuration files.
// Results are recorded in docs/benchmarks/lint-and-format.md.
//
//   bun scripts/bench-toolchain.ts [runs]
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { join, resolve } from "node:path";

// The releases this repository used, and the newest ones when it moved.
const OXLINT = ["1.43.0", "1.100.0"];
const OXFMT = ["0.19.0", "0.85.0"];
const runs = Number(process.argv[2] ?? 30);
const root = resolve(import.meta.dir, "..");

const run = (cmd: string[], cwd = root, accepted = [0]) => {
  const result = Bun.spawnSync(cmd, { cwd, stdout: "pipe", stderr: "pipe" });
  if (!accepted.includes(result.exitCode)) {
    throw new Error(`${cmd.join(" ")} failed:\n${result.stdout}${result.stderr}`);
  }
  return result.stdout.toString();
};

// The other tools are installed outside the repository, which no longer has them,
// one directory per release. Both ship as Node scripts, which is how the package
// scripts ran them.
const temp = mkdtempSync(join(tmpdir(), "bench-toolchain-"));
const install = (name: string, version: string) => {
  const dir = join(temp, `${name}-${version}`);
  mkdirSync(dir);
  writeFileSync(join(dir, "package.json"), "{}");
  run([process.execPath, "add", `${name}@${version}`], dir);
  return ["node", join(dir, "node_modules", name, "bin", name)];
};

const bun = [process.execPath];
const cases = [
  ...OXLINT.map((v) => ({ task: "lint", tool: `oxlint ${v}`, cmd: install("oxlint", v) })),
  { task: "lint", tool: `bun lint ${Bun.version}`, cmd: [...bun, "lint", "--no-script"] },
  ...OXFMT.map((v) => ({
    task: "format check",
    tool: `oxfmt ${v}`,
    cmd: [...install("oxfmt", v), "--check", "."],
  })),
  {
    task: "format check",
    tool: `bun fmt ${Bun.version}`,
    cmd: [...bun, "fmt", "--no-script", "--check"],
  },
];

const times = cases.map(() => [] as number[]);
// One unmeasured round warms the file cache. Tools alternate within each round,
// so a busy moment on the machine does not land on one of them only.
for (let round = 0; round <= runs; round++) {
  for (const [index, { task, cmd }] of cases.entries()) {
    const start = Bun.nanoseconds();
    // A format check exits 1 when a file differs, after checking every file: the
    // two formatters disagree on a line or two of Markdown.
    run(cmd, root, task === "lint" ? [0] : [0, 1]);
    if (round > 0) times[index]!.push((Bun.nanoseconds() - start) / 1e6);
  }
}
rmSync(temp, { recursive: true, force: true });

const ms = (value: number) => `${value.toFixed(0)} ms`;
console.log(`${cpus()[0]!.model}, ${cpus().length} cores, ${process.platform} ${process.arch}`);
console.log(`node ${run(["node", "--version"]).trim()}, ${runs} runs per command\n`);
console.log("| Task | Tool | Median | Min | Max |\n| --- | --- | --- | --- | --- |");
for (const [index, { task, tool }] of cases.entries()) {
  const sorted = times[index]!.toSorted((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)]!;
  console.log(`| ${task} | ${tool} | ${ms(median)} | ${ms(sorted[0]!)} | ${ms(sorted.at(-1)!)} |`);
}
