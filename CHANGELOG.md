# Changelog

niway-ui keeps a plain, hand-written changelog with one section per registry
item. release-please was not chosen: it versions packages by directory from
Conventional Commits and opens release PRs, while items here are single files
sharing a folder, copied one by one and never published as packages.

Every installed file carries a comment header `/* niway-ui <item> @ <hash> */`.
The hash is the first 12 hex characters of the SHA-256 of the unstamped
registry file, so it changes whenever the published content changes. The
scheme is recorded in [ADR 0003](docs/adr/0003-distribution-and-update.md).

## 2026-12-29 — success and error toasts look different

The toast paints success with `--chart-2`. In five themes that colour was the
error colour or close to it, so `toast.success` and `toast.error` looked alike.
Their chart colours are unchanged but reordered, so `--chart-2` is now the
theme's green. Chart series that use `--chart-2` and later change colour with it.
Add the theme again to get the fix.

### theme-neobrutalism, theme-clay, theme-kaipu, theme-laqi, theme-port-watcher

- `--chart-2` is green. In `theme-port-watcher` only the light mode changed.

## 2026-12-29 — eight more themes

### theme-glacier

- Initial item: soft translucent surfaces, large radii, pill buttons and springy motion, in system fonts.

### theme-kaipu

- Initial item: deep black, one pink, hairlines and a pink glow under the primary button.

### theme-laqi

- Initial item: violet, magenta and mint: a monospaced interface with serif titles.

### theme-port-watcher

- Initial item: a night monitor panel: plum surfaces, pink actions, cyan focus.

### theme-rumik

- Initial item: stone and paper: warm near-monochrome with a blue focus colour.

### theme-terminal

- Initial item: monospace, square, phosphor green, upper case.

### theme-editorial

- Initial item: print: serif, paper, ink rules and one red.

### theme-clay

- Initial item: soft pastel volume, round shapes, tall controls and bouncy motion.

### theme-neobrutalism

- No value changed.

### theme

- The comment lists the new optional tokens. No value changed: keep your `tokens.css`.

### tokens

- New optional tokens: `--surface-filter`, `--background-image`, `--background-size`, `--font-title`, `--title-transform`, `--title-letter-spacing`, `--label-transform`, `--label-letter-spacing`, `--label-caps`, `--radius-button`, `--radius-field`, `--control-height`, `--press-scale`, `--card-border-style`, `--card-border-width`, `--field-border-width`, `--field-background` and `--field-shadow`. Unset, each gives the earlier look.

### popup

- Reads the new optional tokens; update it together with `tokens`.

### field-control

- Reads the new optional tokens; update it together with `tokens`.

### button

- Reads the new optional tokens; update it together with `tokens`.

### input

- Reads the new optional tokens; update it together with `tokens`.

### select

- Reads the new optional tokens; update it together with `tokens`.

### combobox

- Reads the new optional tokens; update it together with `tokens`.

### card

- Reads the new optional tokens; update it together with `tokens`.

### popover

- Reads the new optional tokens; update it together with `tokens`.

### empty

- Reads the new optional tokens; update it together with `tokens`.

### alert

- Reads the new optional tokens; update it together with `tokens`.

### dialog

- Reads the new optional tokens; update it together with `tokens`.

### badge

- Reads the new optional tokens; update it together with `tokens`.

### tabs

- Reads the new optional tokens; update it together with `tokens`.

## 2026-12-28 — first published catalog

Items declare their npm dependencies as ranges from the tested versions:
`@base-ui/react@^1.10.0`, `@stylexjs/stylex@^0.19.2`, `lucide-react@^1.96.0`.

### theme

- Initial item: default light and dark token values in `tokens.css`, installed once and then owned by the consumer.

### tokens

- Initial item: typed `var(--*)` StyleX constants, brand-free and safe to update with components.

### popup

- Initial item: shared popup surface styles, option rows, modal scrim and the dialog-aware layer.

### field-control

- Initial item: shared text-field box styles with invalid, disabled and keyboard-focus states.

### button

- Initial item: Button on Base UI `useRender` + `mergeProps` with StyleX variants, sizes and a hover layer.

### input

- Initial item: text input on Base UI Input with invalid, focused-invalid, disabled and read-only states.

### textarea

- Initial item: multiline text field sharing the input box, with invalid, focused-invalid and disabled states.

### label

- Initial item: form label with a disabled state from `data-disabled` or `aria-disabled`.

### separator

- Initial item: horizontal or vertical separator on Base UI Separator.

### field

- Initial item: field layout on Base UI `Field.Root` with label, description, error list and separator parts.

### checkbox

- Initial item: Base UI Checkbox with checked, indeterminate, invalid and disabled states and a visible checked indicator.

### dropdown-menu

- Initial item: menu on Base UI with highlighted, disabled and destructive rows, checkbox and radio items, submenus and a dialog-aware layer.

### badge

- Initial item: status badge with default, secondary, destructive, outline, ghost and link variants.

### card

- Initial item: card surface with header, title, description, action, content and footer slots.

### spinner

- Initial item: keyframes spinner on a lucide loader icon that stops under `prefers-reduced-motion`.

### skeleton

- Initial item: loading placeholder with a masked sweep that becomes still under `prefers-reduced-motion`.

### table

- Initial item: table primitives with header, body, footer, row, head, cell and caption slots.

### empty

- Initial item: empty-state block with media, header, title, description and content slots.

### dialog

- Initial item: modal dialog on Base UI with styled parts, data-attribute state styling, focus return and an optional portaled container.

### select

- Initial item: select on Base UI with highlighted and disabled rows, dialog-aware stacking and an optional portaled container.

### toast

- Initial item: Base UI Toast with a module-level manager (`toast.success/error/info/warning`), `<Toaster />`, close and action buttons, and rich-colour options.

## 2026-12-28 — display and disclosure components

No existing item changed.

### switch

- Initial item: Base UI Switch with checked, invalid and disabled states, `default` and `sm` sizes, and a thumb that follows the writing direction.

### popover

- Initial item: anchored panel on Base UI Popover with header, title, description and close parts, dialog-aware stacking and an optional portaled container.

### tooltip

- Initial item: Base UI Tooltip in inverted theme colours, above dialogs and toasts, with a provider for shared delays.

### combobox

- Initial item: Base UI Combobox with single and multiple (chips) selection, clear and open buttons, groups and an empty state.

### sheet

- Initial item: a dialog that slides from the top, right, bottom or left edge, built on the `dialog` item.

### alert-dialog

- Initial item: confirmation dialog on Base UI AlertDialog, built on the `dialog` item. `AlertDialogAction` does not close the dialog by itself.

### alert

- Initial item: in-page message with title, description, action and icon column, `default` and `destructive`.

### avatar

- Initial item: Base UI Avatar with fallback, three sizes, status badge, group and group count.

### accordion

- Initial item: Base UI Accordion with an animated panel height and a configurable heading level.

### tabs

- Initial item: Base UI Tabs with segmented and underline variants, horizontal or vertical.

## 2026-12-28 — chart and the neobrutalism theme

Components now read optional tokens, each with a fallback that keeps the default
look, so an existing `tokens.css` needs no change. Update `@niway/tokens`
together with any component below: the component uses constants it adds. Without
them a build can still pass and only the type check fails.

### chart

- Initial item: a frame for Recharts 3 with series colours from a config, tooltip, legend and theme props for axes, grid, cursor and marks. The server renders an empty frame.
- Adds the npm dependencies `recharts@^3.11.3` and `react-is@^19.2.3`, the latter so that Recharts finds elements wrapped in a fragment under React 19.

### theme-neobrutalism

- Initial item: light and dark neobrutalism values in `neobrutalism.css`, imported after `tokens.css`.

### theme

- `tokens.css` header lists the optional tokens. No value changed.

### tokens

- Added `filledBorder`, `primaryBorder`, `primaryOutline`, `primaryText`, `switchTrack`, `radius.badge`, `radius.full`, card and button shadows, the `shift` group, `chartStrokeWidth`, `overlayBlur`, `fontBadge`, `weightButton` and `weightTitle`.

### popup

- The modal scrim blur reads `--overlay-blur` (default 4px).

### button

- Reads optional tokens for the outline of filled variants, a shadow and press movement per state, weight and link colour. `box-shadow` and `translate` now transition.
- A button that moves keeps its hit area where it rested, so a click near its edge is not lost. The filled and outline variants are now `position: relative`.

### badge

- Radius reads `--radius-badge` then `--radius-full`; font, outline and link colour read optional tokens. The height grows with `--border-width` (20px at the default 1px).

### card

- Shadow reads `--shadow-card`, title weight `--font-weight-title`.

### checkbox

- The box grows with `--border-width` (16px at the default 1px), and its checked outline reads `--primary-border`.

### switch

- Track and thumb radius read `--radius-full`, the off track `--switch-track`, the checked outline `--primary-border`.

### avatar

- Radius reads `--radius-full`; the status dot reads `--primary-text`.

### select

- The check mark reads `--primary-text`.

### combobox

- The check mark reads `--primary-text`.

### dropdown-menu

- Check and radio marks read `--primary-text`.

### dialog

- Title weight reads `--font-weight-title`.

### popover

- Title weight reads `--font-weight-title`.

### alert

- Title weight reads `--font-weight-title`.

### empty

- Title weight reads `--font-weight-title`.
