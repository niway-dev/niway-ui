# ADR 0001 — State styling in StyleX components

Status: accepted (2026-12-28)
Step: niway-ui step-01 (registry spike, gate)
Decision owners: owner of niway-ui, settled by the step-01 spike
Supersedes: nothing

## Context

Base UI exposes a component's state in two ways: DOM data attributes
(`data-highlighted`, `data-disabled`, `data-popup-open`, `data-starting-style`,
`data-ending-style`, `data-selected`, ...) and a `state` argument to
`className`, `style` and `render` callbacks.

StyleX has three ways to react to that state:

1. Data-attribute keys inside `stylex.create({ item: { "[data-highlighted]": ... } })`.
2. A Base UI `className={(state) => stylex.props(...).className}` callback.
3. A Base UI `render={(props, state) => <element {...props} {...stylex.props(...)} />}` callback.

Three things had to be measured on the pinned toolchain before picking one:

- whether StyleX 0.19.x actually compiles attribute selectors (older notes in the
  owner's repos say it does not);
- whether a dynamic StyleX style (one that needs an inline `--x-*` custom
  property) survives the mechanism;
- whether a consumer `style` override still wins, and whether SSR output
  hydrates without warnings.

The owner's existing components disagreed with themselves: one component set
styles Base UI state with data attributes; two others use the `className` state
function (as shadcn-cssinjs does); one Checkbox uses `render`. The `className`
callback in that code returns only `.className` and drops `.style`.

## Spike

A throwaway Vite + React 19 project (outside this repo) rendered Base UI
Select in three variants, one per approach, over the same `defineConsts` token
file and the same StyleX options this repo uses (`dev: false`,
`runtimeInjection: false`, `styleResolution: "property-specificity"`,
`useCSSLayers: true`, `@stylexjs/*` 0.19.2, `@base-ui/react` 1.10.0). Each
variant rendered: a trigger, a trigger with a dynamic StyleX background
(`stylex.create({ tint: (color) => ({ backgroundColor: color }) })`), and an
item list with one item carrying a consumer `style` override
(`backgroundColor: "rgb(1, 255, 2)"`). The build was served both as a plain
client render and as `renderToString` output hydrated with `hydrateRoot`;
Playwright read the computed styles.

### 1. Compiled CSS

StyleX 0.19.2 compiles data-attribute keys into selectors in a dedicated
priority layer, after plain and pseudo-class rules. From the throwaway build
(`createTheme` not involved):

<!-- prettier-ignore -->
```css
@layer priority4{.x1xd7kpv{background-color:#01ff02}.x2v4c43{background-color:var(--accent)}…}
@layer priority6{.xbv0gsk[data-highlighted]{background-color:var(--accent)}
.x1vmqm8a[data-highlighted]{color:var(--accent-foreground)}
.x1j1ks5o[data-disabled]{cursor:not-allowed}
.x1szrgyu[data-disabled]{opacity:.5}}
```

And from this repo's playground build against the CLI-installed components
(the hash-suffixed class names change whenever a rule's source changes; this
excerpt is from the current build):

<!-- prettier-ignore -->
```css
@layer priority6{.x1k9t8lv[data-invalid][data-invalid],.x9gv0s2[aria-invalid=true][aria-invalid=true]{border-color:var(--destructive)}.xhfnb7r[data-popup-open]{border-color:var(--ring)}}
@layer priority7{.xmi5aq2[data-highlighted]{background-color:var(--accent)}
.xha2rxg[aria-invalid=true][aria-invalid=true],.xth9v8v[data-invalid][data-invalid]{box-shadow:0 0 0 3px color-mix(in oklab,var(--destructive) 20%,transparent)}
.x1h8uixq[data-invalid][data-invalid]:focus-visible{box-shadow:0 0 0 3px color-mix(in oklab,var(--destructive) 55%,transparent)}
.x1utxwdk[aria-invalid=true][aria-invalid=true]:focus-visible{box-shadow:0 0 0 3px color-mix(in oklab,var(--destructive) 55%,transparent)}
.x1hpns3a[data-highlighted]{color:var(--accent-foreground)}
.x1j1ks5o[data-disabled]{cursor:not-allowed}.x1szrgyu[data-disabled]{opacity:.5}
.x1hw7zpd[data-starting-style],.xiyypsa[data-ending-style]{opacity:0}
.x1tf0q58[data-ending-style],.xosha2z[data-starting-style]{transform:translate(-50%,-50%) var(--dialog-enter-scale)}}
@media(prefers-reduced-motion:reduce){.x1gqx5d5.x1gqx5d5{--dialog-enter-scale:scale(1)}}
```

Attribute selectors work on 0.19.2 for both state (`[data-highlighted]`,
`[data-disabled]`, `[data-popup-open]`) and motion transition states
(`[data-starting-style]`, `[data-ending-style]`). The older "StyleX has no
attribute selectors" note in the owner's earlier migration conventions does
not hold for this version.

### 2. Dynamic StyleX rules

The dynamic trigger rendered:

| Approach                                       | Inline style attribute                | Computed background                                                |
| ---------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------ |
| Data attributes (`stylex.props` spread)        | `--x-backgroundColor:rgb(10, 20, 30)` | `rgb(10, 20, 30)`                                                  |
| `className` callback (`.className` only)       | `null`                                | `rgba(0, 0, 0, 0)` (transparent — the rule reads an unset `--x-*`) |
| `render` callback (full `stylex.props` spread) | `--x-backgroundColor:rgb(10, 20, 30)` | `rgb(10, 20, 30)`                                                  |

The `className` callback silently breaks every dynamic StyleX rule, because
`stylex.props` puts the generated inline `--x-*` variables in `.style` and the
callback returns only `.className`. That failure is a transparent background,
not a build error.

### 3. Consumer override and state

Every variant let the consumer `style` override win: an item given
`backgroundColor: "rgb(1, 255, 2)"` computed `rgb(1, 255, 2)` while highlighted
in all three approaches. `stylex.props` merges by property key, so the later
style's `backgroundColor` replaces the earlier style's class string (with its
attribute conditions) entirely; the data-attribute rule does not resurrect an
overridden property. The consumer's override is therefore authoritative even
when its value is a static color and the component rule is an attribute rule
in `priority6`.

### 4. SSR and hydration

`react-dom/server` `renderToString` with every Select closed and with
`defaultOpen` rendered without throwing in all three approaches; hydrating the
same markup in Chromium produced no console error, warning, hydration mismatch
or page error.

In this repo's playground the four scenarios (closed, dialog open, select
open, dialog + select open) are rendered with `renderToString` and hydrated
against the **development** client build: React's production build does not
report attribute hydration mismatches, so the hydration spec serves
`dist-dev` (built with `NODE_ENV=development`) from a second preview server.
A deliberate server/client attribute mismatch was injected once to prove the
spec catches one: React logged "A tree hydrated but some attributes of the
server rendered HTML didn't match the client properties" and the spec failed;
the mismatch was then removed.

Portaled popup content is never in the server HTML. A `defaultOpen` Dialog's
server markup is byte-identical to the closed page, and a `defaultOpen` Select
only adds `data-popup-open` and `data-pressed` to its trigger and flips
`aria-expanded` to `true`; Base UI mounts the portal content after hydration.
The SSR check is therefore about matching triggers and warning-free hydration,
not about server-rendered popup markup.

### 5. Playwright states

With either mechanism the rendered states were identical: on open the selected
item carried `data-highlighted` and computed the `--accent` background
(`rgb(244, 244, 245)` light, `rgb(39, 39, 42)` dark), the disabled item
computed `opacity: 0.5` and `cursor: not-allowed`, Enter selected the
highlighted item, and switching the theme while the popup was open repainted
the portaled popup (`rgb(255, 255, 255)` → `rgb(24, 24, 27)`).

## Decision

**Use data-attribute keys inside `stylex.create` as the only way components
react to Base UI state, including motion.** No component passes a `className`
state function, and no component re-styles itself through a `render` callback.
Components spread the full `stylex.props(...)` result (`className` and
`style`) onto the Base UI part, so dynamic StyleX rules and consumer `style`
overrides go through the normal StyleX merge.

<!-- site:omit -->

Mixing rule, recorded so a future component does not drift: if a future state
truly has no Base UI data attribute, use `render(props, state)` and spread the
full `stylex.props(...)`; never a `className` callback that drops `.style`.
No such state exists in Button, Dialog or Select.

<!-- /site:omit -->

### Motion

Motion is part of the same rule: overlay and backdrop transitions key off
Base UI's `[data-starting-style]` and `[data-ending-style]` attributes, with
duration and easing read from the `motion` token constants. The Select popup
fades only (`opacity`), because Base UI measures an aligned popup (the default
overlaps the trigger) and owns its transform origin; the Dialog backdrop fades
and the Dialog popup fades with a small scale. DropdownMenu follows the same
pattern (fade plus scale through `--menu-enter-scale`), and so does Toast (fade
plus shift through `--toast-enter-shift`); under `prefers-reduced-motion:
reduce` those variables become no-ops and the transition duration drops to
`durationFast`. Spinner drops its keyframe animation and Skeleton its sweep
under the same media query.

## Alternatives rejected

- **`className={(state) => stylex.props(...).className}`** (the pattern in
  shadcn-cssinjs and two existing owner component sets). Rejected because it
  drops `.style` and breaks dynamic StyleX rules (measured above), and because
  it also duplicates state logic in JS for rules CSS already expresses.
- **`render={(props, state) => <element {...props} {...stylex.props(...)} />}`**
  (an existing owner Checkbox). It works, keeps `.style`, and passed the same checks,
  but every part must re-create its element and forwarded props, refs and
  children. It composes worse when the component is itself used as a `render`
  target (`<DialogClose render={<Button />} />`), where Button's `useRender` +
  `mergeProps` already has to merge injected props. No correctness gain over
  data attributes on the pinned version.
- **React state in JS from Base UI's `onOpenChange` and similar** and boolean
  props. Possible for some cases, but it re-implements state that Base UI
  already writes to the DOM and does not cover highlight while typing or
  arrow-key navigation.
- **Global CSS with `[data-*]` rules** in a plain stylesheet. Rejected because
  it splits component styling into two systems and unlayered CSS would beat
  StyleX layers.

## Consequences

- Components read the documented Base UI data attributes directly. If Base UI
  renames one, the rule stops applying silently. <!-- site:omit -->The Playwright suite catches a
  rename only of the attributes it reads: `data-highlighted`, `data-selected`,
  `data-disabled`, `data-popup-open`, `data-invalid`, `aria-invalid`,
  `data-checked`, `data-indeterminate`, `data-type`, and the
  starting/ending-style attributes the motion specs force. A rename of an
  attribute no test asserts would not be caught.<!-- /site:omit -->
- Attribute rules land in `priority5`–`priority7` depending on the selector.
  Components must not rely on a data-attribute rule to beat a consumer's
  `style`: `stylex.props` merge order already gives the consumer the last word
  on any property it names.
- `style?: StyleXStyles` is the only override prop on styled parts; there is no
  `className`. Passing a Tailwind class is not possible by type.
- **Shorthand overrides can lose to component longhands.** A consumer `style`
  wins when it sets the same property the component sets (for example
  `paddingInline` on a Button, or `padding` on DialogContent). A shorthand can
  lose: StyleX's property-specificity resolution puts `padding` in `priority1`
  and `padding-inline` / `padding-block` in `priority2`, and a higher priority
  layer beats a later `stylex.props` argument. Button sizes set
  `paddingBlock: 0` and `paddingInline: ...`, so `style={{ padding: 40 }}` on a Button changes
  nothing; override `paddingInline: 40` / `paddingBlock: 40` (the longhands)
  instead. DialogContent sets `padding` itself, so `style={{ padding: 40 }}`
  there does win. The same limit applies to `margin` against component
  `marginInline` / `marginBottom` (the Dialog footer, for example). This is
  documented rather than fixed because a component whose two axes differ cannot
  express that with the `padding` shorthand anyway; the longhand override is
  explicit and reliable.
- Overlay motion is expressed with CSS transitions on data attributes. Under
  `prefers-reduced-motion: reduce`, durations drop to
  `durationFast` and the Dialog popup's enter/exit scale is neutralised through
  the `--dialog-enter-scale` custom property (`scale(1)` in the media query).
  The scale lives in a variable because attribute-selector rules compile into a
  higher StyleX priority layer than the media rule: a media query on
  `transform` itself loses to `[data-starting-style]` / `[data-ending-style]`,
  which was measured (`scale(.97)` still computed). With the variable the
  popup keeps its resting translate and only fades.
- Animations are short transitions, not keyframe animations; a future popup
  that needs a choreographed sequence reopens this decision.

## Component conventions

Recorded here because the state mechanism fixes most of the API shape:

- **Overrides**: every styled part accepts `style?: StyleXStyles` and omits
  `className` and native `style` from its DOM prop type. This follows the
  owner's existing style-override convention in their other repos.
- **No app coupling**: components import no router, i18n or application module.
  Every label is a prop with an English default (`closeLabel = "Close"`).
- **Icons**: icons render through `lucide-react` by default, sized at 16 px,
  and every icon slot accepts a React node (`closeIcon`, `icon`,
  `indicatorIcon`).
- **Part names and slots**: each file keeps the shadcn part names
  (`DialogHeader`, `SelectTrigger`, ...) and sets `data-slot` on every part.
  When a part is rendered through Base UI's `render` prop the merged props win,
  so `<DialogClose render={<Button />} />` keeps `data-slot="dialog-close"` and
  takes the Button's styling and `data-variant`.
- **Button**: built on Base UI `useRender` + `mergeProps`, with separate
  variant, size and hover tables (hover repeats each variant's default value
  because a later style naming a property replaces it whole, including
  `default`), `type="button"` by default, and a `disabled` layer so disabled
  styling also works when rendered as another element.
  - `nativeButton` defaults to `false` **only** when `render` is an intrinsic
    DOM element other than `<button>` (`<a>`, `<div>`, ...). Components
    (`render={<DialogTrigger />}`, `<SomeComponent />`) and render functions
    count as native, so `disabled` and `type="button"` are forwarded to them
    unchanged (a disabled `Button` rendering `DialogTrigger` does not open the
    dialog; a `Button` rendering a custom `<button>` inside a form does not
    submit it). A consumer whose component renders a link or other non-button
    passes `nativeButton={false}`.
  - When non-native and disabled: an intrinsic `<a>` loses its `href`, and
    every rendered element gets `aria-disabled="true"`, `tabIndex={-1}`
    (unless `focusableWhenDisabled`), `preventDefault` on `click` and
    `auxclick`, and its own `onClick`/`onAuxClick` replaced with a blocking
    handler (so an `onClick` on the rendered element does not fire either).
  - A non-intrinsic render (`<Link href>`) never gets `href: undefined`
    injected, because router links throw without an `href`; it keeps its
    `href` and may still open with a middle click. A non-native non-link
    render (`<div>`) gets no `role="button"` and no Enter/Space handling:
    `render` must be a button or a link, or the caller adds role and key
    handling.
- **Popups and theme**: every portaled component accepts a Base UI `container`
  prop, so a product can mount it inside a scoped theme subtree. The popup
  surface, option row, modal scrim (`--overlay`) and layers are shared through
  the `@niway/popup` item; `DialogLayer` / `usePopupLayer` raise a Select or
  DropdownMenu inside a Dialog onto the dialog's z-index (60), where portal
  order draws it above the dialog. Toast draws at 70 so notifications sit above
  a dialog.
- **DropdownMenu**: a `Trigger` accepts `render={<Button />}` through Base UI's
  render prop; rows style highlighted, disabled and destructive states from
  data attributes. `DropdownMenuContent` is the scrolling popup itself
  (`maxHeight: var(--available-height)`, `overflowY: auto`), so a consumer
  `style={{ maxHeight }}` caps it and the list still scrolls to the last item.
- **Toast**: a module-level Base UI toast manager backs the `toast.*` helpers
  (`success`, `error`, `warning`, `info`, `message`, `dismiss`, `promise`), so
  they work outside React; `<Toaster />` renders the portal and viewport. Tones
  style from `[data-type]`; `richColors` tints background and border, and
  `[data-limited]` / `[inert]` hide toasts over the provider limit. Calls made
  before the first `<Toaster />` mounts are queued on the client and replayed
  once on mount; the queue is skipped without `window`, so server
  requests share no state. An action's click closes its toast unless the
  handler calls `preventDefault()`; `duration` or `Toaster timeout` `Infinity`
  maps to Base UI's "never auto-dismiss" timeout `0`. The close button is
  Base UI's and stays
  hidden from assistive tech until the viewport is hovered or focused.
- **Select popup layout**: SelectContent is a flex column with
  `position: relative`, `overflow: hidden` and `maxHeight: var(--available-height)`;
  the list is its single shrinking child (`flex: 1 1 auto; min-height:
  0; overflow-y: auto`) and sets `scroll-padding-block` to the 24 px scroll
  arrows. A consumer `style={{ maxHeight: 200 }}` on SelectContent therefore
  caps the popup and the list still scrolls to its last item, with the arrows
  pinned inside the border; keyboard highlighting never scrolls under them.
- **Invalid fields**: SelectTrigger, Input, Textarea and Checkbox style invalid
  from Base UI's `[data-invalid]` (set by `<Field invalid>`) and from an
  explicit `aria-invalid="true"`. Both selectors repeat the attribute so their
  specificity beats `[data-popup-open]`, `:hover` and `:focus-visible` for the
  resting invalid border and shadow; a further
  `[data-invalid][data-invalid]:focus-visible` rule raises the destructive
  halo from 20% to 55% so an invalid control still shows a visible keyboard
  focus state distinct from its unfocused invalid state. `Field` is Base UI
  Field.Root with label, description, error and separator slots; `Input` is
  Base UI Input and `Textarea` is Base UI Field.Control rendered as a
  `<textarea>`, so both receive `Field`'s invalid and disabled wiring.
  `FieldError` renders through Base UI `Field.Description` so its id joins the
  control's `aria-describedby`; `Field` orientation styles layer over a
  flex-column base so horizontal and responsive layouts actually flex. A Base
  UI Checkbox takes its accessible name from a wrapping or sibling `<label>`,
  `aria-label`, `aria-labelledby` or a `Field.Label` in the same `Field`.
- **Pinned toolchain**: `@stylexjs/stylex`, `@stylexjs/babel-plugin`,
  `@stylexjs/postcss-plugin` at 0.19.2 (exact), `@base-ui/react` 1.10.0,
  `shadcn` CLI 4.24.1, Vite 7.3.0, React 19.2.3, TypeScript 5.9.3. The
  PostCSS pipeline pins `@babel/preset-typescript` 8.1.8 with
  `@babel/plugin-syntax-jsx` 8.1.5, because v8 no longer implies JSX parsing
  for `.tsx`.

## Non-goals

- Not deciding CSS variable names or the token contract (see ADR 0002).
- Not covering the full shadcn catalog. Step-01 proved Button, Dialog and
  Select; step-02 applies this decision to the template-critical set Input,
  Textarea, Label, Field, Checkbox, DropdownMenu, Toast, Badge, Card, Spinner,
  Skeleton, Table, Separator and Empty. Step-03 covers the rest of the catalog.

## Reopen when

- A Base UI state a component needs has no data attribute, or Base UI renames
  or removes one the components rely on.
- StyleX removes or stops compiling attribute selectors in a pinned upgrade.
- A component needs motion that a CSS transition on a state attribute cannot
  express (choreography, shared-element transitions).
