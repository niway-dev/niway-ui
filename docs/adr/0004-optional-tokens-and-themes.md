# ADR 0004 — Second themes and optional tokens

Status: accepted (2026-12-28)
Step: niway-ui step-03 (chart and second theme)
Decision owners: owner of niway-ui
Supersedes: nothing; extends ADR 0002

## Context

ADR 0002 gave one token contract with one look. A neobrutalism look (thick ink
borders, hard offset shadows, square badges, one loud yellow) was the test of
whether that contract carries a very different brand without forking
components. Changing the values alone did not get there:

- `badge`, `switch` and `avatar` wrote a `9999px` radius; buttons had no shadow
  to set; weights and the scrim blur were literals.
- `primary` served both as a fill and as text or a check mark. A yellow
  `primary` is unreadable on paper as the latter.
- `input` served both as the field border and as the switch's off track.

## Decision

**A second theme sets token values and nothing else.** Where a component could
not reach the look, it gained a token.

**The new tokens are optional.** `tokens.css` does not declare them; the typed
constants read `var(--token, fallback)`, and the fallback is what the component
drew before. The fallbacks live in `registry/tokens/src/optional.ts`. Consumers
own `tokens.css` and are never asked to reinstall it, so a new required token
would be empty in every existing project. A colour fallback such as
`--primary-text` to `var(--primary)` also has to stay out of `:root`, where it
would resolve once and ignore a `--primary` override on a subtree.

**A theme is generated like the default one.** `themes/neobrutalism.ts` is typed
(every colour and shadow is required, so dark cannot fall through to light),
`generate.ts` writes `registry/themes/neobrutalism.css` with the selectors of
`tokens.css`, and the drift and contrast tests cover it.

**It ships as `@niway/theme-neobrutalism`**, a `registry:file` the consumer
imports after `tokens.css`. It has no `registryDependencies` on `@niway/theme`,
so installing it never offers to overwrite a brand.

## Alternatives rejected

- **Components per theme**, or a `variant` prop for the look. Every component
  would be written twice.
- **Declaring the new tokens in `tokens.css`.** Existing installs would not have
  them.
- **A theme scoped to a class or attribute.** It needs a second set of dark and
  system selectors, and a consumer who installs a theme wants it applied by the
  import.

## Consequences

- Token names are public API, the optional ones included.
- A button that sinks into its shadow keeps its hit area where it rested: an
  `::after` moves the opposite way. CSS cannot negate a `translate` value, so
  `--button-shift-*` are single lengths, applied down and right.
- Updating a component without `@niway/tokens` can pass a bundler build and fail
  only the type check; the README's update steps say so.
- A theme cannot change markup or layout; `spacing` tokens are shared by every
  component, so per-component padding is not themeable.
- Known parts of the look no token reaches: the segmented `tabs` list and the
  toast action button have no border to colour.
- A new theme adds a source file, a line in the generator and a registry item.

## Amendment (2026-12-29): more themes

Eight more themes followed neobrutalism. They needed tokens for surface
filters, the page backdrop, title and label type, button and field shape,
control height and press scale. All are optional, under the same rule. The page
backdrop is the one token no component reads: the app's own stylesheet does.
Theme sources are listed in `registry/tokens/src/themes/index.ts`, which the
generator and the drift and contrast tests iterate.

## Reopen when

- A look needs different markup or per-component spacing.
- Themes must be switched at runtime by consumers as a supported feature, which
  would call for scoped selectors.
