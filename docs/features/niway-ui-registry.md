---
title: niway-ui registry
description: StyleX + Base UI components copied into a project by the shadcn CLI
lastVerified: 2026-12-29
paths:
  - registry.json
  - registry
  - public
  - wrangler.jsonc
  - scripts
  - apps/playground
  - apps/docs
  - .github/workflows/ci.yml
  - CHANGELOG.md
---

## What it does

`niway-ui` is a shadcn registry (`@niway`) of StyleX + Base UI components for projects without
Tailwind. `shadcn add @niway/<name>` copies the source into the consumer, which then owns it.
It currently ships `theme`, `tokens`, `popup` and `field-control` (lib), plus `button`, `input`,
`input-group`, `kbd`, `textarea`, `label`, `field`, `checkbox`, `radio-group`, `slider`, `switch`, `select`, `combobox`, `dialog`,
`alert-dialog`, `sheet`, `popover`, `tooltip`, `dropdown-menu`, `toast`, `alert`, `badge`,
`avatar`, `card`, `accordion`, `tabs`, `spinner`, `skeleton`, `table`, `separator`, `empty`,
`chart`, `drawer`, `drawer-select`, `progress`, `breadcrumb`, `steps` and
`pagination`, plus sixteen themes. It is published for
`https://ui.niway.dev/r/{name}.json`; a push to `main` deploys it once the Cloudflare
repository secrets exist, and until then the deploy job skips with a warning. The same host
serves the documentation site: a home page, a style explorer (`/explore/`: every component live,
in any theme), four guides, one page per component with a live demo, the install command, the
demo's source, props and accessibility notes, and a page per theme. A header select applies any of
them to the whole site.

## How it works

1. Typed token sources in `registry/tokens/src/` generate `out/tokens.css` (the values a consumer
   owns) and `out/tokens.stylex.ts` (`defineConsts` of `var(--*)`), committed and drift-tested.
   The selector model for light, dark and system mode is in `docs/adr/0002-tokens.md`. A second
   theme is a typed source in `themes/` that generates `registry/themes/<name>.css`, overrides on
   the same selectors, held to the same contrast tests.
2. Components live in `registry/ui/`; shared surface helpers live in `registry/lib/`
   (`popup.tsx`: surface, option row, layers; `field-control.tsx`: text-field box and invalid
   states), each published as its own `registry:lib` item.
3. `registry.json` lists the items. `bun run registry:build` runs `shadcn build` into the
   committed `public/r/`, then stamps each file with `/* niway-ui <item> @ <content hash> */`.
4. `apps/playground` installs from the locally served `public/r` with the real CLI, compiles the
   copies with the StyleX Babel and PostCSS plugins, and runs Playwright, axe and SSR checks
   (hydration against the development React build, which alone reports mismatches). Component
   unit tests (`registry/ui/*.test.tsx`) run in Vitest against the registry sources.
5. `apps/docs` (Astro, static output, MDX, React islands for the demos) installs every item
   with the CLI and compiles it with StyleX: `@rolldown/plugin-babel` for the class names,
   PostCSS for the CSS. Guides are cut from the README and ADR 0001 by heading at build time.
6. An assets-only Cloudflare Worker serves `apps/docs/dist`, into which Astro copies `public/`;
   `public/_headers` adds CORS. CI deploys the build that the `docs` job tested, only for the tip of
   `main`. `scripts/check-registry-host.ts` compares a running host with `public/r` byte for byte
   and checks that a missing item is a 404 not labelled JSON: CI runs it on `wrangler dev`, the
   deploy job on the live host. The deploy job also waits for the live home page to name the
   commit it built.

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
  template apps, so they are dropped from the template instead of ported. All but
  `MarkdownContent` were added to the registry afterwards, with the display components.
- **A second theme is token values only**; what the default tokens could not express became
  optional tokens with a fallback. _Rejected:_ forked components per theme. _Reopen when:_ a look
  needs different markup. Detail: `docs/adr/0004-optional-tokens-and-themes.md`.
- **The illustrated themes are token values only**; what they could not express became optional
  tokens: `--button-border-style` for stitched buttons, and `--switch-track-checked` and
  `--switch-thumb-checked` for a theme whose primary is hollow. _Rejected:_ theme CSS that
  targets component slots, which breaks when a consumer edits their copy. _Reopen when:_ a look
  needs a shape or a layer that no token value can draw.
- **A theme with borderless fields or cards sets `--forced-colors-border-width`**, read only under
  `forced-colors: active`, as the border of fields and cards and the width of the field focus
  outline; a token test requires it. Unset, borders keep their width and the outline is 0px.
  _Rejected:_ a system outline on every field, which would change what Default and the earlier
  themes draw. _Reopen when:_ forced-colors focus on fields that have a border (now a 1px colour
  change) needs to be stronger.
- **`chart` is on Recharts 3, which draws after mount.** Checked with 3.11.3: `renderToString`
  returns an empty wrapper, with or without `ResponsiveContainer`. 2.15 does draw on the server,
  but npm marks the 2.x branch deprecated. The frame is sized in CSS so nothing shifts.
  _Rejected:_ pinning 2.15. _Reopen when:_ Recharts 3 renders on the server, or a consumer needs
  charts without JavaScript.
- **Chart colours are inline custom properties and SVG theming is exported props**, with no
  injected `<style>`. A server render writes the variables as CSS text, so keys and colours that
  could start another declaration are skipped. _Rejected:_ a scoped `<style>` element (needs a
  CSP allowance, and data could close the rule or the element). _Reopen when:_ a series colour must differ by theme and cannot be a token.
- **`sheet` and `alert-dialog` are built on the `dialog` item**, so backdrop, focus return and
  stacking exist once. _Rejected:_ a copy of the dialog code in each, and moving it to a new
  `lib` item. _Reopen when:_ one of them needs a dialog behaviour the other must not have.
- **`drawer` is its own item on Base UI's Drawer, bottom edge only**, because Dialog has no swipe
  to close. It takes the backdrop styles and focus return from `dialog`. _Rejected:_ moving
  `sheet` to Drawer, which would change a side panel its consumers already have. _Reopen when:_ a
  side sheet needs to close by dragging.
- **`drawer-select` is one component with two surfaces**, a drawer below 640px and the Select
  popup above, so a form writes its options once. _Rejected:_ a `drawer` mode inside `select`,
  which would make every select install the drawer. _Reopen when:_ it needs search or several
  choices.
- **Copy-in with a content-hash header**, no npm package and no `--overwrite` over local edits;
  updates are previewed with `add --diff` and merged by hand. _Rejected:_ a git sha (a commit
  cannot contain its own) and stamping at deploy time (served files would differ from tested
  ones). _Reopen when:_ the CLI offers a three-way update. Detail:
  `docs/adr/0003-distribution-and-update.md`.
- **The docs site is Astro with no documentation theme**, and consumes the registry like any
  project, so every page runs the code a consumer receives. _Rejected:_ Starlight and Fumadocs
  (their own styling system beside StyleX) and importing `registry/ui` directly (would not show
  that the installed copies work). _Reopen when:_ the site needs search or versioned docs.
- **Docs and registry share one Worker and one build**, so there is one deploy and one host.
  _Rejected:_ a second Worker for docs. _Reopen when:_ docs need their own release cadence.
- **Choice, tooltip and skeleton sizes are optional tokens with fallbacks** (`choiceSize`,
  `choiceIconSize`, `choiceIconStroke`, `tooltipArrowSize`, `tooltipFontSize`,
  `tooltipLineHeight`, `tooltipPaddingBlock`, `tooltipPaddingInline`, `tooltipRadius`,
  `skeletonBackground`, `skeletonRadius`). Neobrutalism sets the reference values without forking
  components; unset, every other theme keeps its earlier look. _Rejected:_ branching on the theme
  in the component. _Reopen when:_ a look needs different markup instead of values.
- **The checkbox hit area stays around 38 by 30px while the box grows**: `::after` insets are laid
  out from the padding box, so they derive from `--choice-size - 2 * --border-width` with
  `max(0px, ...)` and plain `calc()` (no CSS `round()`, whose absence would drop the declaration).
  The default 16px box keeps its computed `-8px`/`-12px` insets and a real 38 by 30px hit area.
  The 26px box computes `-4.5px`/`-8.5px`: it is 38 by 30px where the 2.5px border is used, and at
  most 39 by 31px where a browser snaps that border to 2px. Stacked choices 12px apart still do
  not overlap. Forced colors adds a system focus outline because the box-shadow ring is erased.
  _Rejected:_ insets measured from the border box, which shrank the real hit area in a
  thick-bordered theme. _Reopen when:_ choice rows need a token-driven gap instead.
- **The tooltip arrow is always mounted at `--tooltip-arrow-size` (0px by default) and the
  positioner gets `arrowPadding={0}`**: Base UI's arrow middleware and shift limiter leave the
  Default popup offsets unchanged, including aligned placements on a narrow trigger near a
  viewport edge, so an `arrow?: boolean` unmount prop was unnecessary. The arrow lives inside
  Popup so it shares the popup's opacity and scale transition, including reduced motion; the
  positioner pads the trigger-facing side by the arrow size, keeping the arrow between popup and
  trigger rather than over it. It is an inline SVG for all six logical `data-side` values, with
  edge and rotation chosen from Base UI's `DirectionProvider` (`useDirection`, carried as
  `data-direction` on the portaled positioner and arrow) using mutually exclusive keys rather than
  CSS `:dir()`, because the portal can sit outside the element that carries `dir`. Forced colors
  adds a popup border and `CanvasText` arrow fill because backgrounds and shadows are erased.
  _Rejected:_ an opt-in `arrow` prop, which would have hidden the arrow from existing consumers
  and docs demos; CSS `:dir()` on the portal, which disagreed with Base UI placement when
  `DirectionProvider` and a wrapper's `dir` differed. _Reopen when:_ Base UI changes arrow
  positioning, or a theme needs a bordered arrow instead of a filled triangle.
- **The style explorer (`/explore/`) is a page of the docs site, not a registry item.** The home
  page links to it and it is not the home page (the owner's choice). It shows themes side by side by
  rewriting the installed theme CSS to a `[data-style-scope]` per theme at build time
  (`apps/docs/src/site/scoped-styles.ts`), so there is no second copy of any value. _Rejected:_
  hand-written preview palettes per theme, which would drift from the files a consumer installs.
  Its interface is inspired by [UI Icons](https://icons.ui-layouts.com/), by Naymur Rahman
  (ui-layouts), and the page says so; the code is our own, because that repository states no
  license.
  _Reopen when:_ a consumer needs the explorer or scoped themes as an installable item, or a theme
  file gets rules that the rewrite cannot carry over (it keeps only the light and dark
  declarations).
- **The explorer's wheel turns by an angle computed from the largest demo, not by the band's width.**
  A neighbour leans in as it turns, so with one band's width between components its top corner
  covered the one in the middle. `turnPerSlide` in `style-explorer.tsx` solves the angle at which
  the tallest and widest demo clears the band, and an end-to-end test checks every pair at four
  screen widths. On a phone the band fills the stage, so no neighbour shows at rest. _Rejected:_
  only widening the band, which has to reach about 960px before the corner clears it; clipping the
  neighbours at the band, which cuts components in half. _Reopen when:_ a demo needs more than
  `demoWidth` by `demoHeight`, or neighbours should show on a phone.
- A group of radios inside a `Field` wraps each option in `FieldItem`, exported by `field`:
  otherwise Base UI names every radio after the field's label, even over its own `<label>`.
  `FieldLabel` goes beside the item: a disabled `FieldItem` dims both, and a label around the
  item would dim the circle twice.
  _Rejected:_ wrapping inside `RadioGroupItem` (Base UI throws outside a `Field`); importing
  Base UI's internal labelable provider into copied consumer code. _Reopen when:_ Base UI lets
  a radio's own label win inside a `Field`.
- `slider` keeps Base UI's centred thumb and pads the control by half a thumb plus its shadow,
  so nothing leaves the container. Keyboard focus is an outline, which keeps the theme's thumb
  shadow. _Rejected:_ `thumbAlignment="edge"`, which has to measure the thumb in the browser;
  a box-shadow ring that replaces the shadow. _Reopen when:_ a theme's thumb shadow reaches
  further than 3px.
- A range `slider` takes `thumbLabels`, one name per thumb, and a root `aria-label` also names
  each thumb: Base UI puts it on the group only and leaves the inputs unnamed. _Rejected:_
  generated names such as "minimum" and "maximum", which would be English copy inside a
  component. _Reopen when:_ Base UI forwards the root's name to its thumbs.
- Neobrutalism draws the slider with no fill (`sliderFill` is transparent), as the design
  reference does; the thumb and the value carry the amount. _Rejected:_ the primary fill of the
  default theme. _Reopen when:_ the design reference gains a fill.
- **`input-group` is as tall as `--control-height`** (40px in Neobrutalism), not the design
  reference's 52px: every control in the registry shares that height, and inputs and selects were
  already drawn at 40px. _Rejected:_ a taller field for this item alone. _Reopen when:_ a theme
  raises the control height or the registry gains control sizes.
- **The `input-group` box belongs to the wrapper**, which reads the input's state with `:has`;
  the input takes the text rules of `field-control` and none of its box. Focus is read from the
  input only, so a focused button in an addon does not light the field. _Rejected:_ moving the
  `:has` rules into `field-control`, which would change `Input`, and `:focus-within`, which the
  addon's buttons would trigger. _Reopen when:_ a second item needs the same wrapper.
- **A cell rounds its own outer corners** by the field radius less `--border-width`, with no
  `overflow: hidden` on the field, which would cut an addon button's focus ring.
  `--field-border-width` cannot be used there because `editorial` sets it to three lengths.
  _Reopen when:_ a theme where this shows gives fields rounded corners and a border width other
  than `--border-width`. `cut-paper` already does (no field border), at about 1px of radius.

## Contracts

- Every component must work from CLI-installed copies in a project with no Tailwind.
- Components import no router, i18n or app code; overrides go through `style?: StyleXStyles`.
- Item dependencies are caret ranges from the tested versions, matching the playground's and
  the docs app's.
- Every `registry:ui` item has a docs page and demo, and a page's install commands cover every
  import of its demo (`scripts/docs-pages.test.ts`). Every docs page is axe clean in light and
  dark.
- `public/r/` is committed, with no file for an unlisted item; CI fails when it differs from a fresh `bun run registry:build`, or
  when an installed file lacks its version header. A content change gets a `CHANGELOG.md` line.
- Accessibility: every text pair and the destructive label clear 4.5:1, and `ring` clears 3:1
  on the surfaces a focused control sits on, in both themes; axe has no serious or critical
  violations with forms, the open menu and a rich-colour toast in light and dark, and none at
  all in the display and disclosure sections or their open overlays (the `Combobox` exception
  is under Gotchas).
- Portaled components (`dialog`, `alert-dialog`, `sheet`, `drawer`, `drawer-select`, `select`, `combobox`, `popover`,
  `tooltip`, `dropdown-menu`, `toast`) accept `container` (`toast` through `<Toaster />`) so a
  scoped theme's tokens reach the popup. `select`, `combobox`, `popover` and `dropdown-menu`
  take the dialog-aware `usePopupLayer` (60 inside a dialog or sheet, 50 elsewhere); `toast`
  draws at 70 and `tooltip` at 80, above the things that may hold its trigger.

## Gotchas

- Astro removes an island's `ssr` attribute before React has hydrated it, so it is not a
  hydration signal: docs e2e tests read React's root on the island (`hydrated()`).
- StyleX in Astro: keep `stylex.create` out of `.astro` files (PostCSS cannot read them), and
  `@vitejs/plugin-react` 6 runs no Babel, so the StyleX pass is `@rolldown/plugin-babel`.
- A missing path serves the site's `404.html`, a missing registry item included. The shadcn CLI
  accepts any 404 body as "not found", provided it is not labelled JSON.
- Renaming a README or ADR 0001 heading that the guides use fails the docs build.
- `components.json` needs a `tailwind` key with `css` and `baseColor`, or the shadcn CLI rejects the
  file. Both can be empty, because no item ships `css` or `cssVars`.
- Never set `Content-Type` in `_headers`: it labels the 404 as JSON and `shadcn add` fails
  to parse it instead of saying "not found".
- `shadcn add` writes the dependency ranges into `package.json`, replacing `catalog:` entries.
- A brand color override needs the light, `.dark` and system-dark selectors of `tokens.css`.
- The CLI strips a comment before the first statement, so TS headers sit after the imports.
- A consumer needs `@vitejs/plugin-react` 5.2 (6 has no `babel` option) and `paths` without
  `baseUrl` in the root and app tsconfig; TypeScript 7 removed `baseUrl`.
- The StyleX compiler ignores tsconfig `paths`: mirror the aliases in the StyleX options.
- The PostCSS `include` must cover `.ts` and `.tsx`, or components render unstyled.
- `registryDependencies` between our items need the `@niway/` prefix; a bare name resolves to
  ui.shadcn.com.
- Re-adding `@niway/theme` with `--overwrite` replaces the consumer's brand with the defaults;
  `bun run playground:update` leaves it out.
- Base UI lets keyboard highlight land on a disabled Select option; it cannot be selected.
- `Button`'s `nativeButton` defaults to `false` only for an intrinsic non-`<button>` element:
  pass `nativeButton={false}` for a component that renders a link or non-button. Disabled
  non-native behaviour is listed in `docs/adr/0001-state-styling.md`.
- Invalid fields style from `[data-invalid]` and `[aria-invalid="true"]`, doubled so invalid beats
  hover, open and focus in StyleX's priority layers; dark token values live in two blocks.
- A consumer `maxHeight` on `SelectContent` or `DropdownMenuContent` caps the popup and the list
  still scrolls to its last item.
- Reduced motion neutralises the Dialog and DropdownMenu enter/exit scale and the Toast shift
  through CSS variables (`--dialog-enter-scale`, `--menu-enter-scale`, `--toast-enter-shift`),
  because a media query on `transform` loses to the higher-layer `[data-starting-style]` rule.
  `Spinner` stops rotating and `Skeleton` stops sweeping under `prefers-reduced-motion: reduce`.
- A Base UI `Checkbox` or `Switch` names from a `<label>`, `aria-label`/`aria-labelledby` or
  `Field.Label`.
- An open `Combobox` with its input outside the popup makes Base UI `aria-hidden` everything
  else, the field's own buttons included; axe reports `aria-hidden-focus` and no `h1`. The
  specs accept that only for nodes outside the open field and its list.
- On touch, or on a click without a press, Base UI leaves focus on the combobox's open button,
  which it has just hidden. `ComboboxInput` moves focus to the input on click, at the cost of
  opening the phone keyboard.
- Forced colors override backgrounds and remove box-shadows. A state drawn only with them needs
  its own `@media (forced-colors: active)` rule with system colors (`switch`, `tabs`). An edge
  drawn only with them needs `--forced-colors-border-width` in the theme.
- Inside a `Field`, Base UI labels the combobox's open button with the field label;
  `ComboboxInput` clears `aria-labelledby` so `triggerLabel` wins.
- A `Tooltip` is visual only (no `aria-describedby`): the trigger needs its own name.
- `AlertDialogAction` does not close the dialog.
- StyleX types a `transform` with attribute conditions as `unknown`, so passing such a style to
  another component's `style` prop needs a `StyleXStyles` cast (`registry/ui/sheet.tsx`).
- The `toast` helper is module-level, so render one `<Toaster />` at the app root. Action clicks
  close the toast unless the handler calls `preventDefault()`; `duration`/`timeout` `Infinity`
  (or `0`) keeps it open. Calls before the first `<Toaster />` mounts are queued client-side and
  replayed once (later calls with none mounted are dropped).
- StyleX emits nothing for the `background` shorthand and reports no error: write
  `backgroundColor` and `backgroundImage`.
- A theme's light block sits on `:root`, so an optional token set only there also applies in
  dark. Set it in both.
- Read a new token with a fallback: a consumer's `tokens.css` is never updated, so a bare
  `var(--new)` would be empty for them.
- A token that falls back to another colour is not declared in `tokens.css`: `--x: var(--primary)`
  on `:root` would resolve there and ignore a `--primary` override on a subtree.
- React's server renderer escapes a `style` attribute for HTML, not for CSS: a custom property
  value with `;` becomes further declarations.
- Recharts finds `<Cell>`s through `react-is`. An older major (Testing Library pulls in 17) does
  not recognise a React 19 fragment, hence the `react-is` dependency on `chart`.
- A control that moves on hover or press must keep its hit area still, or a press near its edge
  ends outside it and fires nothing (`registry/ui/button.tsx`).
- In jsdom `ResponsiveContainer` measures 0 x 0 and draws nothing; `chart.test.tsx` stubs
  `clientWidth` and `clientHeight`.
- Consumer shorthands (`padding: 40`) lose to component longhands (`paddingInline`,
  `paddingBlock`) because StyleX layers them separately; override the longhand.
- The tooltip arrow's inline-side edge and rotation follow Base UI's `DirectionProvider`
  (`useDirection`, passed to the portaled positioner and arrow as `data-direction`), not CSS
  `:dir()`: the portal can sit outside the element that carries `dir`, and Base UI places inline
  sides from its provider.
- Base UI sizes `Slider.Indicator` with an inline `inherit`, which takes the track's border
  box. `slider` overrides it with a `style`, or an outlined track would be overdrawn.
- The explorer lists a component it has no group or picture for under "More", drawn as a button,
  and no test fails: add a new item to `groups` in `style-explorer.tsx` and to `specimens.tsx`.
- `theme-outline` has a hollow `--primary` (the page colour). A new token that falls back to
  `--primary` draws nothing there until the theme sets it, as `switch` and `slider` do.
