/*
 * Canonical token names. A name is camelCase in TypeScript and kebab-case as a
 * CSS custom property: `cardForeground` is `--card-foreground`, `space4` is
 * `--space-4`, `chart1` is `--chart-1`. `generate.ts` owns that one mapping.
 */

/** Semantic colour tokens, named after shadcn/ui so a shadcn theme pastes in. */
export const COLOR_TOKEN_NAMES = [
  "background",
  "foreground",
  "card",
  "cardForeground",
  "popover",
  "popoverForeground",
  "primary",
  "primaryForeground",
  "secondary",
  "secondaryForeground",
  "muted",
  "mutedForeground",
  "accent",
  "accentForeground",
  "destructive",
  "border",
  "input",
  "ring",
  "overlay",
  "chart1",
  "chart2",
  "chart3",
  "chart4",
  "chart5",
] as const;

export const SHADOW_TOKEN_NAMES = ["shadowSm", "shadowMd", "shadowLg"] as const;

/**
 * Tokens every theme must define: the colours and the three shadows. Shadows
 * are per-theme because a light shadow on a dark surface reads as no elevation
 * at all.
 */
export const THEME_TOKEN_NAMES = [...COLOR_TOKEN_NAMES, ...SHADOW_TOKEN_NAMES] as const;

/** Structural tokens with one default in `base.ts`; a theme may override any of them. */
export const BASE_TOKEN_NAMES = [
  "radiusSm",
  "radiusMd",
  "radiusLg",
  "radiusXl",
  "borderWidth",
  "space1",
  "space2",
  "space3",
  "space4",
  "space5",
  "space6",
  "space7",
  "space8",
  "fontSans",
  "fontMono",
  "durationFast",
  "durationBase",
  "durationSlow",
  "easeStandard",
  "easeEmphasized",
] as const;

/** Every token a theme block in `tokens.css` declares. */
export const TOKEN_NAMES = [...THEME_TOKEN_NAMES, ...BASE_TOKEN_NAMES] as const;

/**
 * Component tokens that no theme has to define. `tokens.css` does not declare
 * them: each is read with a fallback (see `optional.ts`), so a component looks
 * the same when the token is unset, including in a project whose `tokens.css`
 * predates the token. A theme sets the ones its look needs.
 */
export const OPTIONAL_TOKEN_NAMES = [
  "primaryBorder",
  "filledBorder",
  "primaryText",
  "switchTrack",
  "switchTrackChecked",
  "shadowCard",
  "buttonShadow",
  "buttonShadowHover",
  "buttonShadowActive",
  "buttonShiftHover",
  "buttonShiftActive",
  "primaryButtonShadow",
  "primaryButtonShadowHover",
  "primaryButtonShadowActive",
  "primaryButtonShiftHover",
  "primaryButtonShiftActive",
  "radiusFull",
  "radiusBadge",
  "fontBadge",
  "fontWeightButton",
  "fontWeightTitle",
  "overlayBlur",
  "chartStrokeWidth",
  "surfaceFilter",
  "backgroundImage",
  "backgroundSize",
  "fontTitle",
  "titleTransform",
  "titleLetterSpacing",
  "labelTransform",
  "labelLetterSpacing",
  "labelCaps",
  "radiusButton",
  "radiusField",
  "controlHeight",
  "pressScale",
  "buttonBorderStyle",
  "cardBorderStyle",
  "cardBorderWidth",
  "fieldBorderWidth",
  /* The edge and focus outline a borderless theme gets when forced colors removes its shadows. */
  "forcedColorsBorderWidth",
  "fieldBackground",
  "fieldShadow",
  "fieldShadowFocus",
  "fieldShadowInvalid",
  "fieldShadowInvalidFocus",
  "fontSizeControl",
  "tabsListBackground",
  "tabsListBorderWidth",
  "tabsListPadding",
  "tabsListShadow",
  "tabsGap",
  "tabsDividerWidth",
  "tabsRadius",
  "tabsHeight",
  "tabsForeground",
  "tabsActiveBackground",
  "tabsActiveForeground",
  "tabsActiveShadow",
  "tabsLineWidth",
  "tabsLineIndicator",
  "tabsLineIndicatorWidth",
  "tabsLineActiveBackground",
  "fontWeightTab",
  "optionSelectedBackground",
  "optionSelectedForeground",
  "optionSelectedHighlight",
  "optionIndicator",
  "destructiveFill",
  "destructiveFillHover",
  "destructiveFillForeground",
  "info",
  "success",
  "warning",
  "alertTint",
  "alertBorderTint",
  "alertShadowOffset",
  "alertWarningBackground",
  "alertWarningBorder",
  "alertDestructiveText",
  "alertSuccessTitle",
  "dividerColor",
  "dividerWidth",
  "tableBorderWidth",
  "tableShadow",
  "tableHeadBackground",
  "tableHeadForeground",
  "tableHeadFont",
  "tableHeadTransform",
  "emptyBackground",
  "emptyBorderStyle",
  "avatarBorderWidth",
  "switchShadow",
  "switchThumb",
  "switchThumbChecked",
  "chipBackground",
  "chipForeground",
  "chipBorderWidth",
  "fontWeightBadge",
  "shadowDialog",
  "toastBackground",
  "toastForeground",
  "toastMutedForeground",
  "toastIcon",
  "toastShadow",
  "progressFill",
  "progressFillImage",
  "progressTrack",
  "progressHeight",
  "progressRadius",
  "progressBorderWidth",
  "stepBorderWidth",
  "stepCurrentShadow",
  "stepDoneForeground",
  "choiceSize",
  "choiceDotSize",
  "choiceIconSize",
  "choiceIconStroke",
  "sliderTrackHeight",
  "sliderTrackBorderWidth",
  "sliderTrack",
  "sliderFill",
  "sliderThumbSize",
  "sliderThumbRadius",
  "sliderThumbBackground",
  "sliderThumbBorder",
  "sliderThumbShadow",
  "tooltipArrowSize",
  "tooltipFontSize",
  "tooltipLineHeight",
  "tooltipPaddingBlock",
  "tooltipPaddingInline",
  "tooltipRadius",
  "skeletonBackground",
  "skeletonRadius",
  "kbdBackground",
  "kbdBorderWidth",
  "kbdRadius",
  "kbdShadow",
  "fieldAddonBackground",
  "fieldAddonFont",
  "fieldAddonFontWeight",
  "fieldAddonDividerWidth",
] as const;

export type ColorTokenName = (typeof COLOR_TOKEN_NAMES)[number];
export type ThemeTokenName = (typeof THEME_TOKEN_NAMES)[number];
export type BaseTokenName = (typeof BASE_TOKEN_NAMES)[number];
export type TokenName = (typeof TOKEN_NAMES)[number];
export type OptionalTokenName = (typeof OPTIONAL_TOKEN_NAMES)[number];

export type BaseTokens = Record<BaseTokenName, string>;

/**
 * The shape a theme file must satisfy: every colour and shadow is required, and
 * any structural token (radius, border width, space, font, motion, ...) or
 * optional component token may be set for that theme.
 */
export type ThemeTokens = Record<ThemeTokenName, string> &
  Partial<Record<BaseTokenName | OptionalTokenName, string>>;

/** A resolved theme: every token, whether from `base.ts` or the theme's override. */
export type TokenSet = Record<TokenName, string>;
