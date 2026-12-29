# Benchmark: lint and format

This repository moved from oxlint and oxfmt to Bun's built-in `bun lint` and
`bun fmt` (Bun 1.5.0). These are the measurements taken at the move.

Run them again with:

```sh
bun scripts/bench-toolchain.ts
```

## 2026-12-29

Apple M4 Pro, 12 cores, macOS arm64, Node 24.21.0. Median wall time of 30 runs
per command, process start-up included, on this repository (162 files linted,
about 208 files format-checked). The tools alternate within each round. The
machine was in use (load average 5 to 10); a second run gave medians within 1 ms
for lint and 35 ms for format.

| Task         | Tool           | Median |    Min |    Max |
| ------------ | -------------- | -----: | -----: | -----: |
| lint         | oxlint 1.43.0  |  37 ms |  33 ms |  41 ms |
| lint         | oxlint 1.100.0 |  39 ms |  37 ms |  42 ms |
| lint         | bun lint 1.5.0 |  14 ms |  12 ms |  19 ms |
| format check | oxfmt 0.19.0   | 232 ms | 201 ms | 258 ms |
| format check | oxfmt 0.85.0   | 130 ms | 115 ms | 169 ms |
| format check | bun fmt 1.5.0  |  13 ms |  10 ms |  20 ms |

`bun lint` is about 2.7 times as fast as oxlint and `bun fmt` about 10 times as
fast as the newest oxfmt. In absolute terms that is about 25 ms on lint and 120 to
220 ms on a format check, so CI time does not noticeably change.

### What is not identical

- oxlint and oxfmt were launched with Node, as their package scripts did, so
  their times include Node start-up.
- `bun lint` reads `.oxlintrc.json`, and `bun fmt` reads `.oxfmtrc.json`.
- Six rules that reported on existing code under `bun lint` and not under oxlint
  1.43.0 are turned off, to keep this a change of tool: `eslint/no-shadow`,
  `jsx-a11y/prefer-tag-over-role`, `react/exhaustive-effect-dependencies`,
  `react/immutability`, `react/set-state-in-effect` and
  `unicorn/consistent-function-scoping`. Turning them on is a separate decision.
- `embeddedLanguageFormatting` is `"off"`, because `bun fmt` otherwise rewrites
  code inside `.mdx` pages, which oxfmt 0.19.0 left alone.
- oxfmt still reports a difference in one Markdown file that `bun fmt` accepts.
  The benchmark counts that run; both tools check every file.
