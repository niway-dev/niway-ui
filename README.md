# niway-ui

StyleX + Base UI components distributed the shadcn way: the `shadcn` CLI copies
the source into your project, you own it, and nothing is imported from an npm
library at runtime. Public registry (`@niway`), MIT licensed.

This repository is at the step-01 spike: it proves the install path end to end
with `theme`, `tokens`, `popup` (lib), `button`, `dialog` and `select` in a
Vite + React project with **no Tailwind**. The decisions behind it are recorded
in [ADR 0001 — state styling](docs/adr/0001-state-styling.md) and
[ADR 0002 — tokens](docs/adr/0002-tokens.md).

## Layout

```
registry.json                 shadcn registry manifest (namespace @niway)
registry/tokens/src/          typed token source, generator and tests
registry/tokens/out/          generated tokens.css + tokens.stylex.ts (committed)
registry/lib/                 shared library items (popup surface, option row, layers)
registry/ui/                  Button, Dialog, Select
public/r/                     `shadcn build` output (committed, CI checks it is fresh)
apps/playground/              Vite + React 19 consumer with no Tailwind, Playwright e2e
scripts/serve-registry.ts     local static server for public/r
docs/adr/                     architecture decision records
```

## Using the registry from a consumer

### 1. `components.json` with a stub Tailwind block

The CLI's schema requires a `tailwind` block and refuses to run `init` without
Tailwind. This registry never reads Tailwind: the `css` path points at the
project's plain stylesheet and the CLI leaves it untouched. Commit this file
once (the registry URL becomes `<host>/r/{name}.json` once deployed):

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {
    "@niway": "http://localhost:4173/r/{name}.json"
  }
}
```

Each item declares its own npm dependencies (`@base-ui/react`,
`@stylexjs/stylex`, `lucide-react`); the CLI adds any that are missing. Do
**not** install Tailwind.

### 2. StyleX wiring

The consumer mirrors the `@/*` alias in one shared options file, because the
StyleX resolver does not read tsconfig `paths`:

```js
// stylex.options.cjs
const path = require("node:path");
module.exports = {
  stylexOptions: {
    dev: false,
    runtimeInjection: false,
    styleResolution: "property-specificity",
    treeshakeCompensation: true,
    unstable_moduleResolution: { type: "commonJS", rootDir: __dirname },
    aliases: { "@/*": [path.join(__dirname, "src/*")] },
  },
};
```

- `vite.config.ts`: pass `["@stylexjs/babel-plugin", stylexOptions]` in
  `@vitejs/plugin-react`'s `babel.plugins`.
- `postcss.config.cjs`: `@stylexjs/postcss-plugin` with the same options,
  `useCSSLayers: true`, an `include` that covers **both** `.ts` and `.tsx`
  (`src/**/*.{ts,tsx}`), and its own Babel config:
  `presets: [["@babel/preset-typescript"]]`,
  `plugins: ["@babel/plugin-syntax-jsx", ["@stylexjs/babel-plugin", stylexOptions]]`.
  `@babel/preset-typescript` v8 needs `@babel/plugin-syntax-jsx` explicitly.
- Have one stylesheet with `@stylex;` for the compiled atomic CSS. Put global
  resets in `@layer reset { ... }` **before** `@stylex;`, so StyleX's priority
  layers win over them.

### 3. Add items

Install the theme **once**, together with the components you want:

```sh
bunx shadcn add @niway/theme @niway/tokens @niway/button @niway/dialog @niway/select --yes
```

`@niway/theme` writes `src/lib/tokens.css`, and that file is yours from then
on (edit its values to brand your app). Do **not** pass `@niway/theme` to an
`add --overwrite` command again: the CLI would overwrite your brand values with
the defaults.

To update component code later, add the other items only:

```sh
bunx shadcn add @niway/tokens @niway/button @niway/dialog @niway/select --overwrite --yes
```

`@niway/tokens` is the brand-free `var(--*)` contract table and is safe to
update; `@niway/popup` comes in automatically through `registryDependencies`.
The items land under the aliases from `components.json`:

| Item            | Files                                                                                   |
| --------------- | --------------------------------------------------------------------------------------- |
| `@niway/theme`  | `src/lib/tokens.css` (the editable light/dark values; install once, then owned by you)  |
| `@niway/tokens` | `src/lib/tokens.stylex.ts` (the typed `var(--*)` table)                                 |
| `@niway/popup`  | `src/lib/popup.tsx` (shared popup surface, option row, layers; pulled in automatically) |
| `@niway/button` | `src/components/ui/button.tsx`                                                          |
| `@niway/dialog` | `src/components/ui/dialog.tsx`                                                          |
| `@niway/select` | `src/components/ui/select.tsx`                                                          |

Import the theme once (`import "./lib/tokens.css"`) and the stylesheet with
`@stylex;`. Theme switches are the owner's: `.dark` or `[data-theme="dark"]`
for dark, `.light` or `[data-theme="light"]` to force light, neither for
`prefers-color-scheme`. A scoped theme is an inline custom-property override on
a subtree; pass that element as `container` to `SelectContent` or
`DialogContent` so its portal stays inside the subtree.

Every styled part takes `style?: StyleXStyles` instead of `className`. One
limit to know: **override with the same property the component sets, using
longhands when it does**. StyleX puts shorthands such as `padding` in a lower
priority layer than `padding-inline` / `padding-block`, so
`style={{ padding: 40 }}` on a `Button` does nothing (use `paddingInline: 40`
and `paddingBlock: 40`); `style={{ padding: 40 }}` on `DialogContent` works
because the dialog sets `padding` itself. `margin` against the dialog footer's
`marginInline` / `marginBottom` behaves the same way. See ADR 0001.

## Local development

```sh
bun install
bun run tokens:generate       # regenerate registry/tokens/out after token edits
bun run registry:build        # shadcn build -> public/r
bun run registry:serve        # serves public/r at http://localhost:4173/r/{name}.json
bun run playground:install    # shadcn add the items into apps/playground (gitignored)
bun run --cwd apps/playground dev
```

The playground's installed files (`apps/playground/src/lib`,
`apps/playground/src/components/ui`) are gitignored and reinstalled in CI, so
the tests always run against what a consumer receives, never workspace imports.
`bun run playground:install` is a clean bootstrap: it wipes those two folders
and installs `@niway/theme` together with the components. To refresh component
code without touching the playground's theme values, use
`bun run playground:update`, which leaves `@niway/theme` out. Never point a
consumer update at `@niway/theme` with `--overwrite`.

## Verification

```sh
bun run lint && bunx oxfmt --check .
bun run check-types
bun run test
bunx shadcn build && git diff --exit-code public/r
bun run registry:serve & bun run playground:install
bun run --cwd apps/playground build
bun run --cwd apps/playground e2e
```

`apps/playground build` type-checks the consumer, builds the client, builds
the SSR bundle, pre-renders four SSR pages (closed, dialog open, select open,
both open) and writes them into `dist/` for the hydration spec.

## License

MIT — see [LICENSE](LICENSE). Portions derive from shadcn/ui and
shadcn-labs/shadcn-cssinjs; see [NOTICE](NOTICE).
