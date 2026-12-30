# Changelog

niway-ui keeps a plain, hand-written changelog with one section per registry
item. release-please was not chosen: it versions packages by directory from
Conventional Commits and opens release PRs, while items here are single files
sharing a folder, copied one by one and never published as packages.

Every installed file carries a comment header `/* niway-ui <item> @ <hash> */`.
The hash is the first 12 hex characters of the SHA-256 of the unstamped
registry file, so it changes whenever the published content changes. The
scheme is recorded in [ADR 0003](docs/adr/0003-distribution-and-update.md).

## 2026-12-29 — radio-group, slider, kbd and input-group

### input-group

- New item: `InputGroup`, `InputGroupInput` and `InputGroupAddon`, a text field with an icon, a key or a button inside, or a shaded prefix or suffix. The input is a Base UI Input, so `Field` labels it and marks it invalid or disabled; the wrapper draws the box and follows its state. Cells read the `--field-addon-*` tokens: shaded, bold mono and ruled off in `theme-neobrutalism`. In forced colors the box takes `--forced-colors-border-width`, as the other fields do.

### kbd

- New item: `Kbd`, a styled `<kbd>`. It reads the `--kbd-*` tokens: a thick border and a hard shadow in `theme-neobrutalism`.

### radio-group

- New item: `RadioGroup` and `RadioGroupItem` on Base UI, a vertical group with the checkbox's checked, invalid, disabled and focus treatment. The circle reads `--choice-size` and the dot `--choice-dot-size`; forced colors draws them in system colours.

### slider

- New item: `Slider`, `SliderLabel` and `SliderValue` on Base UI, for one value or a range, horizontal or vertical. The track and thumb read the `--slider-*` tokens.

### field

- Adds `FieldItem` (Base UI `Field.Item`): wrap each radio or checkbox of a group in it so it keeps its own name instead of the field's label. Put `FieldLabel` beside the item: a disabled `FieldItem` then dims each once.

### theme-neobrutalism

- Draws the radio dot at 12px, and the slider with a 14px outlined track, no fill and a 30px yellow square thumb with a hard shadow.
- Sets the `--kbd-*` and `--field-addon-*` values above.

### tokens

- New optional tokens `--choice-dot-size` and `--slider-*`.
- New optional tokens `--kbd-*` and `--field-addon-*`; unset, no other item changes.

### theme-outline

- Sets `--slider-*` so the slider is drawn in ink on a hollow track: unset, its fill and thumb edge take `--primary`, which is the page colour in this theme.

## 2026-12-29 — seven illustrated themes

Themes drawn after illustration styles, and new optional tokens for what token
values could not express: `theme-embroidery` stitches its buttons, which needs
the current `tokens` and `button` items, and `theme-outline` fills the switch
that is on, which needs the current `tokens` and `switch` items.

### theme-anime

- Initial item: cel shading: ink outlines, flat bright colour with one hard band of shade, and speed lines behind the page.

### theme-blueprint

- Initial item: a technical drawing: white lines on Prussian blue in dark, blue on pale paper in light, double frames and a grid.

### theme-risograph

- Initial item: a two-ink print: navy and orange on uncoated paper, halftone dots and the second ink out of register.

### theme-cut-paper

- Initial item: layers of coloured paper: no outlines, a second sheet under each card and button, and fields cut out of the sheet.

### theme-pixel-art

- Initial item: an 8-bit game menu: stepped corners, bevelled buttons, pixel titles and motion that moves in steps.

### theme-embroidery

- Initial item: felt patches sewn on linen: running-stitch borders, satin-stitch bars and a woven page.

### theme-outline

- Initial item: line drawing: one ink, one line weight, hollow buttons, no fills and no shadows.

### tokens

- New optional token `--button-border-style`, `solid` when unset.
- New optional tokens `--switch-track-checked` and `--switch-thumb-checked`: unset, a switch that
  is on keeps `--primary` and `--primary-foreground`.
- New optional token `--forced-colors-border-width`, for a theme that draws fields or cards without
  a border: in forced colors, where shadows are removed, it is their border and focus outline.
  Unset, nothing changes. `theme-pixel-art` and `theme-cut-paper` set it to 2px, and need the
  current `tokens`, `field-control`, `select`, `combobox` and `card` items.

### field-control

- In forced colors the border reads `--forced-colors-border-width`, and a focused field gets a
  system outline of that width. Nothing changes while it is unset.

### select

- The trigger does the same as `field-control` in forced colors.

### combobox

- The chips box does the same, with the outline while anything inside it has focus.

### card

- In forced colors the border reads `--forced-colors-border-width`.

### button

- The outline's style comes from `--button-border-style`. Nothing changes while it is unset.

### switch

- The track and thumb of a switch that is on read `--switch-track-checked` and
  `--switch-thumb-checked`. Nothing changes while they are unset.

### theme

- The comment lists the new optional tokens. No value changed: keep your `tokens.css`.

## 2026-12-29 — checkbox, tooltip and skeleton match the reference

### checkbox

- Size, icon size and icon stroke read `--choice-size`, `--choice-icon-size` and `--choice-icon-stroke`: 26px box with a 16px, 3.6-stroke mark in `theme-neobrutalism`. The hit area stays 38 by 30px regardless of the box size.
- Keyboard focus keeps a system outline in forced colors, where the box-shadow ring is erased.

### tooltip

- Type, line height, padding, radius and arrow read `--tooltip-*` tokens: 14px/1.4 text, 8px by 12px padding, 3px radius and an 8px arrow in `theme-neobrutalism`.
- Draws a triangle arrow on Base UI `Tooltip.Arrow` inside the popup, so it shares its enter and exit transition, for all six sides, including inline-start and inline-end in RTL. Inline sides follow Base UI's `DirectionProvider`. The positioner pads the trigger-facing side by the arrow size so the arrow never covers the trigger.
- `arrowPadding` defaults to 0 so the zero-size default arrow does not move the popup.
- Forced colors draws a popup border and a system arrow fill.

### skeleton

- Background and radius read `--skeleton-background` and `--skeleton-radius`: light `#ecebe6`, dark `#202024` and 3px in `theme-neobrutalism`.

### theme-neobrutalism

- Sets the choice, tooltip and skeleton values above.

### tokens

- New optional tokens `--choice-*`, `--tooltip-*` (including `--tooltip-line-height`) and `--skeleton-*`; unset, each gives the earlier look.

## 2026-12-29 — drawer, five more components and a closer neobrutalism

Six new items, and new optional tokens that let `theme-neobrutalism` draw tabs,
fields, chosen options, tables, chips, alerts and toasts the way its design
system does. A component reads those tokens only after its file is updated, and
they need the current `tokens` item: update both.

### drawer

- Initial item: a panel from the bottom edge, on Base UI's Drawer. It closes by dragging it down, with its close button, with Escape or by pressing outside.

### drawer-select

- Initial item: one choice from a list, in a drawer below 640px and in the Select popup above. Options can carry a second line; `mode="drawer"` always opens the drawer.

### progress

- Initial item: a bar with a label and a value, or indeterminate with `value={null}`.

### breadcrumb

- Initial item: the path to the current page; links take `render` for a router link.

### steps

- Initial item: a numbered sequence with done, current and upcoming steps, horizontal or vertical.

### pagination

- Initial item: previous, next, numbered pages and an ellipsis.

### tabs

- The segmented list and its tabs read `--tabs-*` tokens: border, padding, dividers, height, and the active fill and text.
- The rule under underlined tabs now spans the full width of the panel instead of ending with the last tab. In `theme-neobrutalism` the active tab is a yellow bar on it.

### alert

- New variants `info`, `success` and `warning`.

### select

- The chevron turns while the list is open.
- The chosen option reads `--option-selected-*`.

### combobox

- The chosen option reads `--option-selected-*` and the chips `--chip-*`; the field reads `--field-shadow`, `--field-shadow-focus` and `--field-shadow-invalid*`. In `theme-clay`, which sets `--field-shadow`, the chips field gains the inset shadow the other fields have.

### button

- `lg` and `icon-lg` are 4px taller than the default size instead of a fixed 36px. That is the same 36px with the default tokens, and 44px in `theme-clay`, where `lg` was shorter than the default button.
- The destructive fill reads `--destructive-fill*`, the font size `--font-size-control`.

### popup

- An option row is 2px shorter than `--control-height`: still 30px with the default tokens, 38px in `theme-clay`.
- Dialogs read `--shadow-dialog`; dividers read `--divider-color`.

### field-control

- Focus and error rings read `--field-shadow-focus` and `--field-shadow-invalid*`, the font size `--font-size-control`.

### dialog

- Exports `useDialogFocus`, which `drawer` uses. Nothing changes on screen.

### toast

- The surface and icons read `--toast-*`; rich toasts read `--info`, `--success` and `--warning`, which fall back to the chart colours used before.

### table

- The outer border, shadow and header read `--table-*`, the row lines `--divider-*`.

### switch

- The thumb and shadow read `--switch-thumb` and `--switch-shadow`.

### badge

- Weight reads `--font-weight-badge`, the destructive fill `--destructive-fill`.

### avatar

- The outline reads `--avatar-border-width`.

### empty

- The fill and border style read `--empty-*`.

### accordion, card, separator, chart

- Inner lines read `--divider-color` and `--divider-width`.

### theme-neobrutalism

- Yellow is `#ffe600`, borders are 2.5px, controls are 40px tall, and red and green follow the design system. Yellow now marks what is chosen: the active tab, the selected option, the chips.
- Fields, tables, tabs, switches, dialogs and toasts have a hard shadow in light; in dark the fields and toasts keep a yellow one.

### theme

- The comment lists the new optional tokens. No value changed: keep your `tokens.css`.

### tokens

- New optional tokens in the groups `--field-shadow-*`, `--tabs-*`, `--option-*`, `--destructive-fill*`, `--info`, `--success`, `--warning`, `--alert-*`, `--divider-*`, `--table-*`, `--empty-*`, `--chip-*`, `--toast-*`, `--progress-*` and `--step-*`, plus `--avatar-border-width`, `--switch-shadow`, `--switch-thumb`, `--shadow-dialog`, `--font-size-control`, `--font-weight-badge` and `--font-weight-tab`. Unset, each gives the earlier look.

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
