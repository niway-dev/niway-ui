# niway-ui

**Same React components, 17 looks.** Pick a style, copy the source with the shadcn CLI. No
Tailwind.

[![The style explorer: components on a wheel while the theme changes](docs/media/explorer.webp)](https://ui.niway.dev/explore/)

[**Try the style explorer**](https://ui.niway.dev/explore/) ·
[Components](https://ui.niway.dev/components/) · [Install](#using-the-registry-from-a-consumer) ·
[Watch the 39-second demo](https://ui.niway.dev/demo.mp4)

StyleX + Base UI components for projects without Tailwind, distributed the
shadcn way: the shadcn registry format and CLI are the distribution foundation.
`shadcn add @niway/<name>` copies the source into your project and you own it.
There is no niway-ui package at runtime; the copied components depend on Base
UI, StyleX and Lucide. Hosted at
**https://ui.niway.dev** (namespace `@niway`), MIT licensed. The same host is
the documentation site: a live demo, usage code, props and accessibility notes
for every component.

It currently ships `theme`, `tokens`, `popup` and `field-control` (lib), plus
`button`, `input`, `input-group`, `kbd`, `textarea`, `label`, `field`, `checkbox`, `radio-group`,
`slider`, `switch`, `select`, `combobox`, `dialog`, `alert-dialog`, `sheet`, `popover`, `tooltip`,
`dropdown-menu`, `toast`, `alert`, `badge`, `avatar`, `card`, `accordion`,
`tabs`, `spinner`, `skeleton`, `table`, `separator`, `empty`, `chart`,
`drawer`, `drawer-select`, `progress`, `breadcrumb`, `steps` and `pagination`, plus
sixteen more themes (`theme-neobrutalism`, `theme-glacier` and the others under
Theming), all proven in a Vite + React project with
**no Tailwind**. The decisions behind it are recorded
in [ADR 0001 — state styling](docs/adr/0001-state-styling.md),
[ADR 0002 — tokens](docs/adr/0002-tokens.md) and
[ADR 0003 — distribution and update model](docs/adr/0003-distribution-and-update.md).
Item changes are listed per item in [CHANGELOG.md](CHANGELOG.md); the living
overview is [docs/features/niway-ui-registry.md](docs/features/niway-ui-registry.md).

## Layout

```
wrangler.jsonc                Cloudflare Worker `niway-ui`, static assets, custom domain
public/_headers               CORS `*` for /r/*
apps/docs/                    Astro documentation site; its build output is what the Worker serves
registry.json                 shadcn registry manifest (namespace @niway)
registry/tokens/src/          typed token source, generator and tests
registry/tokens/out/          generated tokens.css + tokens.stylex.ts (committed)
registry/themes/              generated second themes (committed)
registry/lib/                 shared library items (popup surface, option row, layers, field control)
registry/ui/                  form, overlay and display components
public/r/                     `shadcn build` output with version headers (committed, CI checks it is fresh)
apps/playground/              Vite + React 19 consumer with no Tailwind, Playwright e2e
scripts/registry-config.ts    REGISTRY_URL, the single deployed-host constant
scripts/registry-header.ts    version header format and content hash
scripts/stamp-registry.ts     stamps version headers into public/r after shadcn build
scripts/serve-registry.ts     local static server for public/r
scripts/check-registry-host.ts  checks that a running host serves public/r as built
scripts/install-registry-app.ts  shadcn add of every item into an app of this repo
scripts/docs-pages.test.ts    fails when a component has no page, or its install commands miss an import
scripts/docs-guides.test.ts   fails when a guide shows a repository-only note
scripts/deploy.ts             by-hand deploy that rebuilds before publishing
scripts/registry.test.ts      URL, manifest, dependency, header and changelog tests
CHANGELOG.md                  per-item changelog
docs/adr/                     architecture decision records
```

## Using the registry from a consumer

These steps start from a fresh `bun create vite@latest my-app --template react-ts`
project. Do not install Tailwind.

**What is and is not tested.** CI builds and runs every component in
`apps/playground` with Vite 7.3.0, `@vitejs/plugin-react` 5.1.2, TypeScript
5.9.3, React 19.2.3, StyleX 0.19.2, `@base-ui/react` 1.10.0, `lucide-react`
1.96.0, Recharts 3.11.3 (for `chart`) and the shadcn CLI 4.24.1. The current Vite template is newer (Vite 8,
TypeScript 7), and **CI does not cover that combination**. The steps below were
checked on it by hand on 2026-12-28: a build with every item, and Dialog and
Select in a browser.

### 1. Create `components.json`

You do not need Tailwind. The shadcn CLI refuses a `components.json` without a
`tailwind` key, so it stays there, empty; no component reads it. Commit this
file once:

```json
{
  "style": "new-york",
  "tailwind": { "css": "", "baseColor": "" },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib"
  },
  "registries": {
    "@niway": "https://ui.niway.dev/r/{name}.json"
  }
}
```

If you also add items from other registries, set `css` to your stylesheet. The
CLI writes the CSS an item ships there, and fails when the path is empty.

The host is defined once in
[`scripts/registry-config.ts`](scripts/registry-config.ts) (`REGISTRY_URL`), and
the tests keep this README, `registry.json`, the built manifest and
`wrangler.jsonc` in sync with it.

### 2. Path alias

The alias goes in two files. The shadcn CLI reads only the root `tsconfig.json`
(it does not follow `references`), and `tsc` reads `tsconfig.app.json`.

The template's root `tsconfig.json` has no `compilerOptions`, so create it:

```json
{
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  },
  "files": [],
  "references": [{ "path": "./tsconfig.app.json" }, { "path": "./tsconfig.node.json" }]
}
```

In `tsconfig.app.json`, add this line to the existing `compilerOptions`:

```json
"paths": { "@/*": ["./src/*"] }
```

Do not add `baseUrl`: TypeScript 7 removed it.

### 3. Build dependencies

```sh
bun add @stylexjs/stylex@0.19.2
bun add -d @stylexjs/babel-plugin@0.19.2 @stylexjs/postcss-plugin@0.19.2 \
  @babel/core@8.1.9 @babel/preset-typescript@8.1.8 @babel/plugin-syntax-jsx@8.1.5 \
  @vitejs/plugin-react@5.2.0
```

`@vitejs/plugin-react` 6 dropped the `babel` option used below; 5.2.0 keeps it
and supports Vite 8.

### 4. StyleX wiring

The Babel plugin and the PostCSS plugin must share one set of options, or the
CSS and the class names disagree. The StyleX resolver does not read tsconfig
`paths`, so the alias is repeated here.

`stylex.options.cjs`:

```js
const path = require("node:path");

const stylexOptions = {
  dev: false,
  runtimeInjection: false,
  styleResolution: "property-specificity",
  treeshakeCompensation: true,
  unstable_moduleResolution: { type: "commonJS", rootDir: __dirname },
  aliases: { "@/*": [path.join(__dirname, "src/*")] },
};

module.exports = { stylexOptions };
```

`vite.config.ts`:

```ts
import { createRequire } from "node:module";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const require = createRequire(import.meta.url);
const { stylexOptions } = require("./stylex.options.cjs");

export default defineConfig({
  plugins: [react({ babel: { plugins: [["@stylexjs/babel-plugin", stylexOptions]] } })],
  resolve: { alias: { "@": path.join(import.meta.dirname, "src") } },
});
```

`postcss.config.cjs`:

```js
const { stylexOptions } = require("./stylex.options.cjs");

module.exports = {
  plugins: {
    "@stylexjs/postcss-plugin": {
      ...stylexOptions,
      include: ["src/**/*.{ts,tsx}"],
      useCSSLayers: true,
      babelConfig: {
        babelrc: false,
        presets: [["@babel/preset-typescript"]],
        plugins: ["@babel/plugin-syntax-jsx", ["@stylexjs/babel-plugin", stylexOptions]],
      },
    },
  },
};
```

`include` **must** reach every folder the CLI writes to, in both `.ts` and
`.tsx`: `components/ui`, and `lib` with `tokens.stylex.ts`. If your aliases live
elsewhere, list each root. A glob that matches only `*.tsx` leaves the token
constants out of the CSS build: components render unstyled while type-check and
tests stay green.

`src/index.css` (replace the template's content, and delete its `App.css`
import: unlayered CSS beats every StyleX style):

```css
@layer reset {
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    font-family: var(--font-sans);
    background-color: var(--background);
    color: var(--foreground);
    /* Unset in the default theme; some themes paint the page with it. */
    background-image: var(--background-image, none);
    background-size: var(--background-size, auto);
    background-attachment: fixed;
  }
}

/* Atomic CSS for your StyleX styles and the installed components. */
@stylex;
```

### 5. Add items

Install the theme **once**, together with the components you want:

```sh
bunx shadcn@4.24.1 add @niway/theme @niway/tokens @niway/button @niway/input @niway/textarea \
  @niway/label @niway/field @niway/checkbox @niway/radio-group @niway/slider @niway/dialog @niway/select \
  @niway/dropdown-menu @niway/toast @niway/badge @niway/card @niway/spinner \
  @niway/skeleton @niway/table @niway/separator @niway/empty @niway/switch \
  @niway/popover @niway/tooltip @niway/combobox @niway/sheet @niway/alert-dialog \
  @niway/alert @niway/avatar @niway/accordion @niway/tabs @niway/chart \
  @niway/drawer @niway/drawer-select @niway/progress @niway/breadcrumb @niway/steps \
  @niway/pagination @niway/input-group @niway/kbd --yes
```

The CLI is pinned to `shadcn@4.24.1`, the version the registry is built and
tested against. Each item declares its own npm dependencies (`@base-ui/react`,
`@stylexjs/stylex`, `lucide-react`, `recharts`, `react-is`) as ranges starting at the tested version
(`react-is` at its React major), and the CLI adds them. It writes those ranges into `package.json`, **replacing
exact versions and `catalog:` entries**: if you manage versions in a workspace
catalog, restore `catalog:` after each `add`.

Then import the theme once in `src/main.tsx`, before the stylesheet:

```ts
import "./lib/tokens.css";
import "./index.css";
```

`@niway/theme` writes `src/lib/tokens.css`, and that file is yours from then
on (edit its values to brand your app). Do **not** pass `@niway/theme` to an
`add --overwrite` command again: the CLI would overwrite your brand values with
the defaults.

`@niway/tokens` is the brand-free `var(--*)` contract table and is safe to
update; `@niway/popup` and `@niway/field-control` come in automatically through
`registryDependencies`. The items land under the aliases from `components.json`:

| Item                        | Files                                                                                   |
| --------------------------- | --------------------------------------------------------------------------------------- |
| `@niway/theme`              | `src/lib/tokens.css` (the editable light/dark values; install once, then owned by you)  |
| `@niway/tokens`             | `src/lib/tokens.stylex.ts` (the typed `var(--*)` table)                                 |
| `@niway/popup`              | `src/lib/popup.tsx` (shared popup surface, option row, layers; pulled in automatically) |
| `@niway/field-control`      | `src/lib/field-control.tsx` (shared text-field box; pulled in automatically)            |
| `@niway/button`             | `src/components/ui/button.tsx`                                                          |
| `@niway/input`              | `src/components/ui/input.tsx`                                                           |
| `@niway/input-group`        | `src/components/ui/input-group.tsx`                                                     |
| `@niway/kbd`                | `src/components/ui/kbd.tsx`                                                             |
| `@niway/textarea`           | `src/components/ui/textarea.tsx`                                                        |
| `@niway/label`              | `src/components/ui/label.tsx`                                                           |
| `@niway/field`              | `src/components/ui/field.tsx`                                                           |
| `@niway/checkbox`           | `src/components/ui/checkbox.tsx`                                                        |
| `@niway/radio-group`        | `src/components/ui/radio-group.tsx`                                                     |
| `@niway/slider`             | `src/components/ui/slider.tsx`                                                          |
| `@niway/dialog`             | `src/components/ui/dialog.tsx`                                                          |
| `@niway/select`             | `src/components/ui/select.tsx`                                                          |
| `@niway/dropdown-menu`      | `src/components/ui/dropdown-menu.tsx`                                                   |
| `@niway/toast`              | `src/components/ui/toast.tsx`                                                           |
| `@niway/badge`              | `src/components/ui/badge.tsx`                                                           |
| `@niway/card`               | `src/components/ui/card.tsx`                                                            |
| `@niway/spinner`            | `src/components/ui/spinner.tsx`                                                         |
| `@niway/skeleton`           | `src/components/ui/skeleton.tsx`                                                        |
| `@niway/table`              | `src/components/ui/table.tsx`                                                           |
| `@niway/separator`          | `src/components/ui/separator.tsx`                                                       |
| `@niway/empty`              | `src/components/ui/empty.tsx`                                                           |
| `@niway/switch`             | `src/components/ui/switch.tsx`                                                          |
| `@niway/popover`            | `src/components/ui/popover.tsx`                                                         |
| `@niway/tooltip`            | `src/components/ui/tooltip.tsx`                                                         |
| `@niway/combobox`           | `src/components/ui/combobox.tsx`                                                        |
| `@niway/sheet`              | `src/components/ui/sheet.tsx`                                                           |
| `@niway/alert-dialog`       | `src/components/ui/alert-dialog.tsx`                                                    |
| `@niway/alert`              | `src/components/ui/alert.tsx`                                                           |
| `@niway/avatar`             | `src/components/ui/avatar.tsx`                                                          |
| `@niway/accordion`          | `src/components/ui/accordion.tsx`                                                       |
| `@niway/tabs`               | `src/components/ui/tabs.tsx`                                                            |
| `@niway/chart`              | `src/components/ui/chart.tsx`                                                           |
| `@niway/drawer`             | `src/components/ui/drawer.tsx`                                                          |
| `@niway/drawer-select`      | `src/components/ui/drawer-select.tsx`                                                   |
| `@niway/progress`           | `src/components/ui/progress.tsx`                                                        |
| `@niway/breadcrumb`         | `src/components/ui/breadcrumb.tsx`                                                      |
| `@niway/steps`              | `src/components/ui/steps.tsx`                                                           |
| `@niway/pagination`         | `src/components/ui/pagination.tsx`                                                      |
| `@niway/theme-neobrutalism` | `src/lib/neobrutalism.css` (a theme, see Theming; not part of the command above)        |
| `@niway/theme-glacier`      | `src/lib/glacier.css` (a theme, see Theming; not part of the command above)             |
| `@niway/theme-kaipu`        | `src/lib/kaipu.css` (a theme, see Theming; not part of the command above)               |
| `@niway/theme-laqi`         | `src/lib/laqi.css` (a theme, see Theming; not part of the command above)                |
| `@niway/theme-port-watcher` | `src/lib/port-watcher.css` (a theme, see Theming; not part of the command above)        |
| `@niway/theme-rumik`        | `src/lib/rumik.css` (a theme, see Theming; not part of the command above)               |
| `@niway/theme-terminal`     | `src/lib/terminal.css` (a theme, see Theming; not part of the command above)            |
| `@niway/theme-editorial`    | `src/lib/editorial.css` (a theme, see Theming; not part of the command above)           |
| `@niway/theme-clay`         | `src/lib/clay.css` (a theme, see Theming; not part of the command above)                |
| `@niway/theme-anime`        | `src/lib/anime.css` (a theme, see Theming; not part of the command above)               |
| `@niway/theme-blueprint`    | `src/lib/blueprint.css` (a theme, see Theming; not part of the command above)           |
| `@niway/theme-risograph`    | `src/lib/risograph.css` (a theme, see Theming; not part of the command above)           |
| `@niway/theme-cut-paper`    | `src/lib/cut-paper.css` (a theme, see Theming; not part of the command above)           |
| `@niway/theme-pixel-art`    | `src/lib/pixel-art.css` (a theme, see Theming; not part of the command above)           |
| `@niway/theme-embroidery`   | `src/lib/embroidery.css` (a theme, see Theming; not part of the command above)          |
| `@niway/theme-outline`      | `src/lib/outline.css` (a theme, see Theming; not part of the command above)             |

### Theming

`@niway/theme` installs `src/lib/tokens.css` with the default light and dark
values. That file is yours: edit token values there, or override the CSS custom
properties in your own stylesheet. Every token is a plain custom property on
`:root`, so overlays and portals inherit it.

- Light is the default on `:root`, `.light` and `[data-theme="light"]`.
- Dark applies through `.dark` or `[data-theme="dark"]`.
- With neither an explicit light nor an explicit dark switch,
  `prefers-color-scheme: dark` applies under
  `:root:not(.light):not([data-theme="light"])`, so system mode works without
  JavaScript.
- Dark values live in **two** blocks in `tokens.css` (`.dark` /
  `[data-theme="dark"]` and the `prefers-color-scheme` media block). When you
  change a dark value, edit both. Structural tokens such as `--radius-md` are
  declared in the light block only unless the dark theme overrides them, so a
  `:root` structural override survives dark mode.
- A length needs its unit, zero included: write `--border-width: 0px`, not `0`.
  Components compute sizes with `calc()`, where a bare `0` is invalid and
  breaks the checkbox, badge, switch and button.

A brand color needs three blocks, with the same selectors as `tokens.css`, in a
stylesheet loaded after it (`src/index.css` qualifies). A lone `:root` block is
not enough: system dark mode ignores it, because its selector is more specific,
while the `.dark` class takes it and loses its dark value.

```css
:root,
.light,
[data-theme="light"] {
  --primary: #1d4ed8;
  --primary-foreground: #ffffff;
}

.dark,
[data-theme="dark"] {
  --primary: #93c5fd;
  --primary-foreground: #0f172a;
}

@media (prefers-color-scheme: dark) {
  :root:not(.light):not([data-theme="light"]) {
    --primary: #93c5fd;
    --primary-foreground: #0f172a;
  }
}
```

A scoped theme is an inline custom-property override on a subtree; pass that
element as `container` to `SelectContent` or `DialogContent` so its portal
stays inside the subtree.

#### Optional tokens

Components also read tokens that `tokens.css` does not declare: the outline of
filled controls (`--primary-border`, `--filled-border`) and its style
(`--button-border-style`), the colour of link text
and check marks (`--primary-text`), button shadows and how far a button moves
into them (`--button-shadow*`, `--button-shift*` and their `--primary-button-*`
forms; a shift is one length, applied down and right), `--shadow-card`, `--switch-track`, the switch that is on
(`--switch-track-checked`, `--switch-thumb-checked`), `--radius-full`, `--radius-badge`,
`--font-badge`, `--font-weight-button`, `--font-weight-title`, `--overlay-blur`,
`--chart-stroke-width`, the title face and case (`--font-title`, `--title-*`),
the case of buttons, badges and tabs (`--label-*`), `--radius-button`,
`--radius-field`, `--control-height`, `--press-scale`, the card outline
(`--card-border-*`), the text field (`--field-*`), `--surface-filter`, the
page backdrop (`--background-image`, `--background-size`), the tabs (`--tabs-*`),
the chosen option (`--option-*`), inner lines (`--divider-*`), the status colours
(`--info`, `--success`, `--warning`) and the parts of one component (`--alert-*`,
`--table-*`, `--chip-*`, `--toast-*`, `--progress-*`, `--step-*`, `--empty-*`, `--kbd-*`, the input group's cell `--field-addon-*`). Each one unset gives the default look, so a
`tokens.css` installed earlier keeps working. The
[theme page](https://ui.niway.dev/themes/neobrutalism/) lists every fallback.

#### Themes

A theme is a second set of values in light and dark. It only sets tokens, over
the ones in `tokens.css`. Add one and import it after that file:

```sh
bunx shadcn@4.24.1 add @niway/theme-glacier
```

```ts
import "./lib/tokens.css";
import "./lib/glacier.css";
import "./index.css";
```

| Item                 | Look                                                    | Fonts it names                 |
| -------------------- | ------------------------------------------------------- | ------------------------------ |
| `theme-neobrutalism` | Thick ink borders, hard offset shadows, one loud yellow | Archivo, JetBrains Mono        |
| `theme-glacier`      | Translucent surfaces, large radii, pill buttons         | system fonts                   |
| `theme-kaipu`        | Deep black, one pink, hairlines                         | Geist, Geist Mono              |
| `theme-laqi`         | Violet and magenta, mono interface, serif titles        | JetBrains Mono, Source Serif 4 |
| `theme-port-watcher` | Night monitor: plum, pink, cyan                         | Geist, Geist Mono              |
| `theme-rumik`        | Warm near-monochrome stone and paper                    | Geist                          |
| `theme-terminal`     | Square, monospaced, phosphor green                      | JetBrains Mono                 |
| `theme-editorial`    | Serif, paper and ink rules                              | Source Serif 4                 |
| `theme-clay`         | Soft pastel volume, tall round controls                 | Nunito                         |
| `theme-anime`        | Cel shading, ink outlines, speed lines                  | Nunito                         |
| `theme-blueprint`    | Technical drawing on a blue grid                        | JetBrains Mono                 |
| `theme-risograph`    | Two inks, halftone, misregistration                     | Archivo, JetBrains Mono        |
| `theme-cut-paper`    | Layered paper sheets, no outlines                       | Fredoka                        |
| `theme-pixel-art`    | 8-bit menu, stepped corners                             | Pixelify Sans, JetBrains Mono  |
| `theme-embroidery`   | Stitched patches on woven cloth                         | Nunito, Source Serif 4         |
| `theme-outline`      | One ink, hollow shapes, no shadows                      | Geist, Geist Mono              |

No theme ships a font file; without the named fonts it falls back to system
ones. A theme with a page backdrop needs the `background-image` lines of the
stylesheet above. Components installed before a theme existed need updating
(with `@niway/tokens`) to pick up what it sets.

### Updating

Installed code is yours: the CLI copies files once and the registry never
touches your copies. Every installed file carries a header line
`/* niway-ui <item> @ <hash> */`: at line 1 of `tokens.css`, and just after the
imports in TypeScript/TSX files (the shadcn CLI strips leading comments from
files it transforms, so a line-1 comment would not survive installation). The
hash is the first 12 hex characters of the SHA-256 of the unstamped published
file (see [ADR 0003](docs/adr/0003-distribution-and-update.md)). If it differs
from the header in `https://ui.niway.dev/r/<name>.json`, the published file has
changed; [CHANGELOG.md](CHANGELOG.md) says what changed per item.

To preview what changed upstream without touching your files, run the CLI's
diff mode in your project (`shadcn diff` is deprecated in favour of it):

```sh
bunx shadcn@4.24.1 add @niway/dialog --diff
```

**A component can need newer tokens than you have.** Components read typed
constants from `tokens.stylex.ts`. Update one without `@niway/tokens` and a
constant it uses may be missing: the bundler build can still pass, and the
component draws without that style. Update `@niway/tokens` together with any
component, then run your type check, which is what reports the missing constant.

To pull a change, never run `--overwrite` over local edits: it replaces the
file and drops your fixes. Run the add into a fresh temp folder and merge the
difference by hand instead. From your project root:

```sh
project=$(pwd)
tmp=$(mktemp -d)
mkdir -p "$tmp/src/components/ui" "$tmp/src/lib"
printf '{"name":"niway-update","private":true}\n' > "$tmp/package.json"
cp components.json tsconfig.json "$tmp/"
(cd "$tmp" && bunx shadcn@4.24.1 add @niway/<name> --yes)
diff -ru "$project/src/components/ui" "$tmp/src/components/ui"
diff -ru "$project/src/lib" "$tmp/src/lib"
```

Compare both folders: an update can also change the shared files an item
depends on. `Only in` lines for your project are files this update did not
install; `Only in` lines for the temp folder are new files you need.

- Leave `@niway/theme` and the `@niway/theme-*` items out of every update:
  `tokens.css` and your theme file hold your brand values. `@niway/tokens` is
  the brand-free `var(--*)` contract and updates freely, as do the components.
- `@niway/popup` and `@niway/field-control` arrive automatically through
  `registryDependencies` when an updated component needs them.
- To tell your edits apart from upstream changes, find the version you copied
  in a clone of this repository:
  `git log -S'niway-ui <item> @ <hash>' -- public/r/<item>.json`. The oldest
  commit listed is the one that published it.

### Component notes

Toasts use the module-level `toast` helper (`toast.success("Saved", { description })`,
`toast.error(message, { action: { label, onClick } })`) from anywhere; render
`<Toaster />` once at the app root. An action click closes its toast unless the
handler calls `event.preventDefault()`; `duration`/`timeout` `Infinity` (or
`0`) keeps a toast open until dismissed. A toast fired after the last `<Toaster />`
unmounted is dropped.

A Base UI `Checkbox` or `Switch` takes its accessible name from a wrapping or
sibling `<label>`, `aria-label`, `aria-labelledby` or a `Field.Label` in the
same `Field`.

`Sheet` and `AlertDialog` are built on the `dialog` item, which the CLI installs
with them: a change to `dialog.tsx` reaches both. `AlertDialogAction` does not
close the dialog by itself; control `open` and close it when the work is done.

`Drawer` is a separate item on Base UI's Drawer, because it closes by dragging;
`Sheet` stays a side panel on Dialog. `DrawerSelect` measures the screen after
mount: a server render always holds the popup trigger, which looks the same.

A `Tooltip` is visual only, so give its trigger an accessible name, and wrap the
app in one `<TooltipProvider>` so neighbouring tooltips open without a delay.

`Chart` wraps [Recharts](https://recharts.org) 3, which draws after mount: a
server render holds an empty frame of the final size, and the chart needs
JavaScript. Series colours are inline custom properties (`--color-<key>`), and
the exported `chartAxisProps`, `chartGridProps`, `chartCursorProps` and
`chartMarkProps` carry the theme into the SVG, which StyleX cannot reach. A
config key or colour containing `;`, `{`, `}` or a comment opener (and a key that
is not letters, digits, `_` or `-`) gets no variable, so data cannot add CSS to
a server render. Recharts needs `react-is` of React's major, which the item
declares: with an older one it silently skips elements wrapped in a fragment,
such as a list of `<Cell>`s.

While a `Combobox` list is open, Base UI hides the rest of the page from screen
readers, and automated checkers report `aria-hidden-focus` for it. The open
button of `ComboboxInput` moves focus to the input, so focus does not stay on a
hidden button (on a phone, that opens the keyboard). A custom `ComboboxTrigger`
next to an input has to move focus itself.

Every styled part takes `style?: StyleXStyles` instead of `className`. One
limit to know: **override with the same property the component sets, using
longhands when it does**. StyleX puts shorthands such as `padding` in a lower
priority layer than `padding-inline` / `padding-block`, so
`style={{ padding: 40 }}` on a `Button` does nothing (use `paddingInline: 40`
and `paddingBlock: 40`); `style={{ padding: 40 }}` on `DialogContent` works
because the dialog sets `padding` itself. `margin` against the dialog footer's
`marginInline` / `marginBottom` behaves the same way. See ADR 0001.

## Documentation site

`apps/docs` is a static Astro site served at `/`. It is a consumer like the
playground: `shadcn add` installs the components into it (gitignored), and
StyleX compiles them with the same Babel and PostCSS pair a consumer uses.
`@vitejs/plugin-react` 6, which Astro 7 ships with Vite 8, no longer runs Babel,
so `@rolldown/plugin-babel` does (`apps/docs/astro.config.mjs`). Keep
`stylex.create` in `.ts` and `.tsx` files: the PostCSS plugin does not read
`.astro` files.

- A component page is `src/pages/components/<name>.mdx` plus its demo
  `src/demos/<name>.tsx`. The page shows the demo's own source, so the code on
  screen is the code that runs. A new `registry:ui` item needs both, and an
  interaction in `e2e/demos.spec.ts`.
- The guides are not written there. They are cut at build time from this README
  ("Using the registry from a consumer", "Theming", "Updating", "Component
  notes") and from ADR 0001 ("Decision", "Consequences"), by heading
  (`src/site/guide-sources.ts`). Renaming one of those headings fails the build.
  Wrap repository-only notes in `<!-- site:omit -->` and `<!-- /site:omit -->`.
- The install commands on a page are derived from the demo's imports and
  `registry.json` (`src/site/install.ts`).

```sh
bun run registry:serve &      # the docs install from the local registry
bun run docs:install
bun run docs:dev              # http://localhost:4321
bun run docs:build            # type-check, then apps/docs/dist
bun run docs:e2e              # over wrangler dev; needs the build and Playwright's Chromium
bun run registry:deploy       # by hand: rebuilds registry and docs, then wrangler deploy
```

## Hosting and deploying

The docs site and the registry are served by the Cloudflare Worker `niway-ui` on
the custom domain **https://ui.niway.dev**. It is assets-only (`wrangler.jsonc`
publishes `apps/docs/dist`; no script runs). Astro copies `public/` into that
folder byte for byte, so the registry is at `/r/*`:
[`public/_headers`](public/_headers) sets `Access-Control-Allow-Origin: *`
there, and Cloudflare serves `.json` files as `application/json` by itself. A
missing path answers 404 with the site's `404.html`, a missing registry item
included: the shadcn CLI still reports "not found", as long as a 404 is never
labelled JSON. `workers.dev` is disabled.

CI deploys only on a push to `main`, in a `deploy` job that needs both the
`verify` and `docs` jobs to pass (`.github/workflows/ci.yml`), and publishes the
site that `docs` built and tested (the site carries the commit it was built from, and the job
waits for the live host to show it). It skips a commit that is no
longer the tip of `main`, and after deploying runs
`scripts/check-registry-host.ts` against the live host. For it to run, add these
repository secrets:

- `CLOUDFLARE_API_TOKEN`: in the Cloudflare dashboard, create an account API
  token from the **Edit Cloudflare Workers** permission template, scoped to this
  account and to the `niway.dev` zone. The template includes Workers Scripts
  Write (account) and Workers Routes Write (zone); attaching the custom domain
  needs the latter. See Cloudflare's
  [GitHub Actions guide](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/).
- `CLOUDFLARE_ACCOUNT_ID`

Until both exist, the deploy job skips with a GitHub Actions warning and a
job-summary note instead of failing `main`.

**Before the first deploy, check the DNS for `ui.niway.dev`.** Running without a
terminal, as in CI, wrangler replaces an existing DNS record on that hostname,
or takes it from another Worker, without asking.

## Local development

```sh
bun install
bun run tokens:generate       # regenerate registry/tokens/out after token edits
bun run registry:build        # shadcn build + version headers -> public/r
bun run registry:serve        # serves public/r at http://localhost:4173/r/{name}.json
bun run registry:dev          # the built docs and registry via wrangler dev on :8787 (needs docs:build)
bun run playground:install    # shadcn add the items into apps/playground (gitignored)
bun run --cwd apps/playground dev
```

The playground's installed files (`apps/playground/src/lib`,
`apps/playground/src/components/ui`) are gitignored and reinstalled in CI, so
the Playwright e2e tests always run against what a consumer receives, never
workspace imports. Unit tests import the registry sources directly and compile
them with the StyleX Babel plugin in Vitest.
`bun run playground:install` is a clean bootstrap: it wipes those two folders
and installs `@niway/theme` together with the components. To refresh component
code without touching the playground's theme values, use
`bun run playground:update`, which leaves `@niway/theme` out. Both playground
scripts use `--overwrite` only on those disposable gitignored copies; consumer
updates follow the update steps above.

## Verification

```sh
bun run lint && bun run format:check
bun run check-types
bun run test
bun run registry:build && git diff --exit-code public/r
bun run registry:serve & bun run playground:install && bun run docs:install
bun run --cwd apps/playground build
bun run --cwd apps/playground e2e
bun run docs:build
bun run docs:e2e
```

`apps/playground build` type-checks the consumer, builds the client, builds
the SSR bundle, pre-renders four SSR pages (closed, dialog open, select open,
both open) and writes them into `dist/` for the hydration spec. `bun run test`
runs the token, registry and component unit tests; the component tests render
the registry sources themselves through the StyleX Babel plugin in jsdom. The
served headers and bytes can be checked against the Worker configuration, after
`bun run docs:build`:

```sh
bun run registry:dev &
bun scripts/check-registry-host.ts http://127.0.0.1:8787
```

## License

MIT — see [LICENSE](LICENSE). Portions derive from shadcn/ui and
shadcn-labs/shadcn-cssinjs, and `chart` from neobrutalism.dev too; see
[NOTICE](NOTICE).
