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
It currently ships `theme`, `tokens`, `popup` and `field-control` (lib), plus `button`, `input`,
`textarea`, `label`, `field`, `checkbox`, `dialog`, `select`, `dropdown-menu`, `toast`, `badge`,
`card`, `spinner`, `skeleton`, `table`, `separator` and `empty`; it is served locally for the
playground and CI, not hosted yet.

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
2. Components live in `registry/ui/`; shared surface helpers live in `registry/lib/`
   (`popup.tsx`: surface, option row, layers; `field-control.tsx`: text-field box and invalid
   states), each published as its own `registry:lib` item.
3. `registry.json` lists the items; `shadcn build` writes them to `public/r/` without a trailing
   newline and untouched by the formatter.
4. `apps/playground` installs from the locally served `public/r` with the real CLI, compiles the
   copies with the StyleX Babel and PostCSS plugins, and runs Playwright, axe and SSR checks.
   Playwright serves two previews: `dist` (production, port 4174) and `dist-dev` (development
   React, port 4175) for the hydration spec. `evidence.spec.ts` runs only when `EVIDENCE_DIR` is
   set. Component unit tests (`registry/ui/*.test.tsx`) run in Vitest with jsdom through the same
   StyleX Babel plugin, against the registry sources.

## Decisions

- **Component state is styled with data-attribute keys** (`[data-highlighted]`, `[data-invalid]`,
  `[data-checked]`, `[data-type]`): a consumer `style` override and dynamic rules keep working.
  _Rejected:_ `className` state callbacks, which drop `.style`. _Reopen when:_ a state has no
  data attribute (use `render` then). Detail: `docs/adr/0001-state-styling.md`.
- **Tokens are CSS variables read through `defineConsts`**: shadcn themes paste in, portals and
  subtree overrides inherit them. _Rejected:_ `defineVars` + `createTheme`, whose hashed names
  and theme class do not reach portals. _Reopen when:_ a consumer needs hashed, typed themes.
  Detail: `docs/adr/0002-tokens.md`.
- **`theme` and `tokens` are separate items**, so updating a component never resets a brand.
  _Rejected:_ one token item. _Reopen when:_ the CLI can merge theme values without overwriting.
- **The step-02 set is the template-critical subset**, re-checked against `monorepo-template`'s
  app imports: `separator` and `empty` were added because the apps import them; `alert-dialog`,
  `alert`, `accordion`, `MarkdownContent`, `Sheet` and `Popover` are not imported by the
  template apps, so they stay for step-03 and are dropped from the template instead of ported.

## Contracts

- Every component must work from CLI-installed copies in a project with no Tailwind.
- Components import no router, i18n or app code; overrides go through `style?: StyleXStyles`.
- `public/r/` is committed; CI fails when it differs from a fresh `shadcn build`.
- Accessibility: every text pair and the destructive label clear 4.5:1, and `ring` clears 3:1
  on the surfaces a focused control sits on, in both themes; axe has no serious or critical
  violations with forms, the open menu and a rich-colour toast in light and dark.
- Portaled components (`dialog`, `select`, `dropdown-menu`, `toast`) accept `container` so a
  scoped theme's tokens reach the popup; `dialog`, `select` and `dropdown-menu` share the
  dialog-aware `DialogLayer` / `usePopupLayer` stacking (60 inside a dialog, 50 elsewhere).
  `toast` draws at 70 so notifications sit above a dialog.

## Gotchas

- `components.json` needs a stub `tailwind` block, or `shadcn add` runs `init` and exits.
- The StyleX compiler ignores tsconfig `paths`: mirror the aliases in the StyleX options.
- The PostCSS `include` must cover `.ts` and `.tsx`, or components render unstyled.
- `registryDependencies` between our items need the `@niway/` prefix; a bare name resolves to
  ui.shadcn.com.
- `@niway/theme` is installed once and then owned by the consumer. Component updates add only
  the other items (`bun run playground:update`); re-adding `@niway/theme` with `--overwrite`
  replaces the brand with the defaults. `bun run playground:install` is a clean bootstrap that
  wipes and reinstalls the disposable playground, including every item.
- Base UI lets keyboard highlight land on a disabled Select option; it cannot be selected.
- `Button`'s `nativeButton` defaults to `false` only for an intrinsic DOM element other than
  `<button>` (`<a>`, `<div>`, ...). Components (`render={<DialogTrigger />}`) and render
  functions count as native, so `disabled` and `type="button"` are forwarded to them; pass
  `nativeButton={false}` for a component that renders a link or non-button. A disabled
  non-native `Button`: intrinsic `<a>` loses `href`; every non-native render gets
  `aria-disabled="true"`, `tabindex="-1"` (unless `focusableWhenDisabled`), `preventDefault`
  on `click` and `auxclick`, and the rendered element's own `onClick` does not fire.
- Dark token values live in two blocks (`.dark` / `[data-theme="dark"]` and the
  `prefers-color-scheme: dark` media block); edit both. Base structural tokens are emitted
  only in the light block unless `themes/dark.ts` overrides them.
- Invalid text fields and checkboxes style from `[data-invalid]` (set by `<Field invalid>`) and
  `[aria-invalid="true"]`; the attribute is doubled so invalid beats hover/open/focus in StyleX's
  priority layer, and a separate focused-invalid rule raises the destructive halo (20% → 55%)
  so keyboard focus stays visible. `Textarea` is Base UI `Field.Control` rendered as a
  `<textarea>`; `Field` orientation layers over a flex-column base; `FieldError` renders through
  Base UI `Field.Description` so its id joins the control's `aria-describedby`.
- `SelectContent` is a flex column (`position: relative`, `overflow: hidden`,
  `maxHeight: var(--available-height)`); the list is its shrinking child with `scroll-padding-block`
  equal to the 24 px scroll arrows. A consumer `style={{ maxHeight: 200 }}` on `SelectContent` or
  `DropdownMenuContent` caps the popup and its list still scrolls to the last item under keyboard
  navigation.
- Reduced motion neutralises the Dialog and DropdownMenu enter/exit scale and the Toast shift
  through CSS variables (`--dialog-enter-scale`, `--menu-enter-scale`, `--toast-enter-shift`),
  because a media query on `transform` loses to the higher-layer `[data-starting-style]` rule.
  `Spinner` stops rotating and `Skeleton` stops sweeping under `prefers-reduced-motion: reduce`.
- A Base UI `Checkbox` names from a wrapping or sibling `<label>`, `aria-label`/`aria-labelledby`, or a `Field.Label`.
- The `toast` helper is module-level, so render one `<Toaster />` at the app root. Action clicks
  close the toast unless the handler calls `preventDefault()`; `duration`/`timeout` `Infinity`
  (or `0`) keeps it open. Calls before the first `<Toaster />` mounts are queued client-side and
  replayed once (later calls with none mounted are dropped); over-limit toasts are hidden via `[data-limited]`/`[inert]`; Escape on a focused
  toast stops before an open Dialog. The close button is revealed while the viewport is hovered or focused.
- Consumer shorthands (`padding: 40`) lose to component longhands (`paddingInline`,
  `paddingBlock`) because StyleX layers them separately; override the longhand. Hydration specs
  hydrate the development React build (`dist-dev`); production React does not report mismatches.
