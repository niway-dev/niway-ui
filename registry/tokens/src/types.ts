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
  "chart1",
  "chart2",
  "chart3",
  "chart4",
  "chart5",
] as const;

/**
 * Tokens whose value is set per theme: the colours and the three shadows.
 * Shadows live here because light and dark cast them differently (a dark
 * shadow on a dark surface reads as no elevation at all).
 */
export const THEME_TOKEN_NAMES = [
  ...COLOR_TOKEN_NAMES,
  "shadowSm",
  "shadowMd",
  "shadowLg",
] as const;

/** Structural tokens that keep one value in both themes. */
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

export type ColorTokenName = (typeof COLOR_TOKEN_NAMES)[number];
export type ThemeTokenName = (typeof THEME_TOKEN_NAMES)[number];
export type BaseTokenName = (typeof BASE_TOKEN_NAMES)[number];
export type TokenName = ThemeTokenName | BaseTokenName;

/** The full shape a theme must satisfy — a missing token is a compile error. */
export type ThemeTokens = Record<ThemeTokenName, string>;

export type BaseTokens = Record<BaseTokenName, string>;

/** A resolved theme: every token, whether it comes from base or the theme. */
export type TokenSet = Record<TokenName, string>;
