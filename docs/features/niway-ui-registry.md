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

1. Typed token sources in `registry/tokens/src/` generate `out/tokens.css` (values, with a
   consumer-facing "this file is yours" header) and `out/tokens.stylex.ts` (`defineConsts` of
   `var(--*)`), both committed and drift-tested. The light block declares every token; the two
   dark blocks declare the theme tokens (every colour and shadow) plus only the structural
   tokens the dark theme actually overrides, so base structural defaults stay on `:root` and a
   consumer `:root` override survives dark mode. A theme may override any structural token
   (shadows differ by default; `--overlay` is the modal scrim). The header warns that dark
   values live in two blocks (`.dark` / `[data-theme="dark"]` and the
   `prefers-color-scheme: dark` media block).
2. Components live in `registry/ui/` and shared surface helpers in `registry/lib/`.
3. `registry.json` lists the items; `shadcn build` writes them to `public/r/` without a trailing
   newline and untouched by the formatter.
4. `apps/playground` installs from the locally served `public/r` with the real CLI, compiles the
   copies with the StyleX Babel and PostCSS plugins, and runs Playwright, axe and SSR checks.
   Playwright serves two previews: `dist` (production, port 4174) and `dist-dev` (development
   React, port 4175) for the hydration spec. `evidence.spec.ts` runs only when `EVIDENCE_DIR` is
   set.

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
- Accessibility: every text pair and the destructive label clear 4.5:1, and `ring` clears 3:1
  on the surfaces a focused control sits on, in both themes.

## Gotchas

- `components.json` needs a stub `tailwind` block, or `shadcn add` runs `init` and exits.
- The StyleX compiler ignores tsconfig `paths`: mirror the aliases in the StyleX options.
- The PostCSS `include` must cover `.ts` and `.tsx`, or components render unstyled.
- `registryDependencies` between our items need the `@niway/` prefix; a bare name resolves to
  ui.shadcn.com.
- `@niway/theme` is installed once and then owned by the consumer. Component updates add only
  the other items (`bun run playground:update`); re-adding `@niway/theme` with `--overwrite`
  replaces the brand with the defaults. `bun run playground:install` is a clean bootstrap that
  wipes and reinstalls the disposable playground.
- Base UI lets keyboard highlight land on a disabled Select option; it cannot be selected.
- `Button`'s `nativeButton` defaults to `false` only for an intrinsic DOM element other than
  `<button>` (`<a>`, `<div>`, ...). Components (`render={<DialogTrigger />}`) and render
  functions count as native, so `disabled` and `type="button"` are forwarded to them; pass
  `nativeButton={false}` for a component that renders a link or non-button.
- A disabled non-native `Button`: intrinsic `<a>` loses `href`; every non-native render gets
  `aria-disabled="true"`, `tabindex="-1"` (unless `focusableWhenDisabled`) and `preventDefault`
  on `click` and `auxclick`, and the rendered element's own `onClick` does not fire. Router
  links (non-intrinsic) keep their `href` and may still open with a middle click; non-native
  non-link renders (`<div>`) get no `role="button"` or Enter/Space handling, so `render` must
  be a button or a link.
- Dark token values live in two blocks (`.dark` / `[data-theme="dark"]` and the
  `prefers-color-scheme: dark` media block); edit both. Base structural tokens are emitted
  only in the light block unless `themes/dark.ts` overrides them.
- Select invalid styles come from `[data-invalid]` (set by `<Field.Root invalid>`) and
  `[aria-invalid="true"]`; the attribute is doubled in the selector so invalid beats
  hover/open/focus inside StyleX's priority layer, and a separate focused-invalid rule raises
  the destructive halo (20% → 55%) so keyboard focus stays visible on an invalid trigger.
- SelectContent is a flex column (`position: relative`, `overflow: hidden`,
  `maxHeight: var(--available-height)`); the list is its shrinking child
  (`flex: 1 1 auto; min-height: 0; overflow-y: auto`) with `scroll-padding-block` equal to the
  24 px scroll arrows. A consumer `style={{ maxHeight: 200 }}` on SelectContent caps the popup
  and the list still scrolls to its last item with the arrows pinned inside the border.
- Reduced motion neutralises the Dialog enter/exit scale through `--dialog-enter-scale`; a
  media query on `transform` loses to the higher-layer `[data-starting-style]` rule.
- Consumer shorthand overrides (`padding: 40`) lose to component longhands (`paddingInline`,
  `paddingBlock`) because StyleX puts them in different priority layers; override the longhand.
- Hydration specs hydrate the development React build (`dist-dev`); the production build does
  not report attribute mismatches.
