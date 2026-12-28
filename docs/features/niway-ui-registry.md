---
title: niway-ui registry
description: StyleX + Base UI components copied into a project by the shadcn CLI
lastVerified: 2026-12-28
paths:
  - registry.json
  - registry
  - public/r
  - apps/playground
  - scripts/serve-registry.ts
---

## What it does

`niway-ui` is a shadcn registry (`@niway`) of StyleX + Base UI components for projects without
Tailwind. `shadcn add @niway/<name>` copies the source into the consumer, which then owns it.
It currently ships `theme`, `tokens`, `popup`, `button`, `dialog` and `select`, and is not hosted
yet: it is served locally for the playground and CI.

## How it works

1. Typed token sources in `registry/tokens/src/` generate `out/tokens.css` (values) and
   `out/tokens.stylex.ts` (`defineConsts` of `var(--*)`), both committed and drift-tested.
2. Components live in `registry/ui/` and shared surface helpers in `registry/lib/`.
3. `registry.json` lists the items; `shadcn build` writes them to `public/r/`.
4. `apps/playground` installs from the locally served `public/r` with the real CLI, compiles the
   copies with the StyleX Babel and PostCSS plugins, and runs Playwright, axe and SSR checks.

## Decisions

- **Component state is styled with data-attribute keys** (`[data-highlighted]`): a consumer
  `style` override and dynamic rules keep working. _Rejected:_ `className` state callbacks,
  which drop `.style`. _Reopen when:_ a state has no data attribute (use `render` then).
  Detail: `docs/adr/0001-state-styling.md`.
- **Tokens are CSS variables read through `defineConsts`**: shadcn themes paste in, portals and
  subtree overrides inherit them. _Rejected:_ `defineVars` + `createTheme`, whose hashed names
  and theme class do not reach portals. _Reopen when:_ a consumer needs hashed, typed themes.
  Detail: `docs/adr/0002-tokens.md`.
- **`theme` and `tokens` are separate items**, so updating a component never resets a brand.
  _Rejected:_ one token item. _Reopen when:_ the CLI can merge theme values without overwriting.

## Contracts

- Every component must work from CLI-installed copies in a project with no Tailwind.
- Components import no router, i18n or app code; overrides go through `style?: StyleXStyles`.
- `public/r/` is committed; CI fails when it differs from a fresh `shadcn build`.

## Gotchas

- `components.json` needs a stub `tailwind` block, or `shadcn add` runs `init` and exits.
- The StyleX compiler ignores tsconfig `paths`: mirror the aliases in the StyleX options.
- The PostCSS `include` must cover `.ts` and `.tsx`, or components render unstyled.
- `registryDependencies` between our items need the `@niway/` prefix; a bare name resolves to
  ui.shadcn.com.
- Base UI lets keyboard highlight land on a disabled Select option; it cannot be selected.
