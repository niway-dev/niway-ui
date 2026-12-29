# ADR 0003 — Distribution and update model

Status: accepted (2026-12-28)
Step: niway-ui step-04 (publish and docs)
Decision owners: owner of niway-ui
Supersedes: nothing

## Context

The registry has to be reachable over HTTPS before any project can install from
it. Consumers own the code they install and edit it, so the registry also has
to answer two questions without an npm version: "which version did I copy?"
and "how do I take a later change without losing my edits?".

## Decision

### Copy-in, on the shadcn registry format

shadcn is the distribution foundation: `registry.json` in the shadcn format,
`shadcn build`, and `shadcn add @niway/<name>`. The CLI copies source files
into the consumer. There is no npm package and nothing to import from niway-ui
at runtime.

### Hosting

`public/` is served by an assets-only Cloudflare Worker, `niway-ui`, on the
custom domain `https://ui.niway.dev`. `public/_headers` sets
`Access-Control-Allow-Origin: *` on `/r/*`. It sets no `Content-Type`:
Cloudflare already serves `.json` as `application/json`, and a header rule
would also label the empty 404 of a missing item as JSON, which makes
`shadcn add` fail with a parse error instead of "not found". The host is one
constant, `REGISTRY_URL` in
`scripts/registry-config.ts`. CI deploys on a push to `main` after the whole
`verify` job passes, and skips with a warning while the Cloudflare secrets are
absent. It also skips a commit that is no longer the tip of `main`, so a slow or
re-run workflow cannot publish an older catalog; deploys queue rather than
cancel each other.

### Version header: a content hash

Every file in a registry item carries `/* niway-ui <item> @ <hash> */`, where
`<hash>` is the first 12 hex characters of the SHA-256 of the file without the
header. `bun run registry:build` runs `shadcn build` and then
`scripts/stamp-registry.ts`, which writes the header into `public/r`. Sources
under `registry/` carry no header.

The output depends only on the content, so it is committed and CI can require
a fresh build to match it. A version changes only when that file changes.

In TypeScript files the header goes after the last leading import: shadcn
4.24.1 strips a comment placed before the first statement. In CSS it is line 1.
CI installs every item and fails if an installed file has no header.

### Dependency ranges

Each item declares its npm dependencies as a caret range from the version CI
tests, for example `lucide-react@^1.96.0`, so a consumer does not receive an
untested major. A test keeps the ranges, the catalog and the playground in
step. The CLI writes the ranges into the consumer's `package.json`, replacing
exact versions and `catalog:` entries.

### Updates never overwrite

A consumer previews a change with `shadcn add @niway/<name> --diff`, installs
it into a temporary folder and merges it by hand. `--overwrite` over local
edits drops them. `@niway/theme` is left out of updates (ADR 0002). What
changed per item is recorded in `CHANGELOG.md`, written by hand.

## Alternatives rejected

- **Publishing an npm package.** Consumers would compile StyleX from
  `node_modules` and could not edit a component without forking it.
- **A git sha in the header.** A commit cannot contain its own sha, so the
  committed `public/r` could never match a fresh build.
- **Stamping at deploy time.** The served files would differ from the
  committed ones that CI tests, and every deploy would change every header even
  when a file did not change.
- **A Worker script that adds the headers.** `_headers` does it for static
  assets without running, or billing, a Worker invocation per request.
- **release-please.** It versions packages by directory and opens release PRs;
  items here are single files sharing a folder.

## Consequences

- The hash identifies a version but does not order versions. To find the commit
  behind one, search the history of `public/r/<item>.json` for it.
- The hash is of the published file. The CLI rewrites import aliases on
  install, so hashing a consumer's copy does not reproduce it; compare header
  to header.
- A content change needs `bun run registry:build` and a `CHANGELOG.md` line.
  CI enforces the build, not the line.
- `/r/*` answers `GET` with CORS `*`, but an `OPTIONS` preflight gets 405. The
  CLI and a plain browser `fetch` never send one; a browser request with custom
  headers would fail.

- Run without a terminal, wrangler overrides an existing DNS record or another
  Worker's custom domain on `ui.niway.dev` without asking. Check the zone before
  the first deploy.
- CI tests Vite 7 and TypeScript 5.9, which the first consumer also uses. The
  newer Vite 8 and TypeScript 7 setup in the README is not covered by CI.

## Reopen when

- A newer shadcn CLI strips the header from installed files (the CI check
  fails).
- The CLI gains a three-way update for custom registries.
- A browser consumer needs preflighted requests, or the registry needs auth.
