import type { OptionalTokenName } from "./types";

/**
 * What each optional token resolves to when a theme leaves it unset. The values
 * are CSS, so a fallback can follow another token: a consumer's `--primary`
 * override still reaches `--primary-text` on any subtree.
 */
export const optionalFallbacks: Record<OptionalTokenName, string> = {
  primaryBorder: "transparent",
  filledBorder: "transparent",
  primaryText: "var(--primary)",
  switchTrack: "var(--input)",
  shadowCard: "var(--shadow-sm)",
  buttonShadow: "none",
  buttonShadowHover: "var(--button-shadow, none)",
  buttonShadowActive: "var(--button-shadow, none)",
  buttonShiftHover: "0px",
  buttonShiftActive: "0px",
  primaryButtonShadow: "var(--button-shadow, none)",
  primaryButtonShadowHover:
    "var(--primary-button-shadow, var(--button-shadow-hover, var(--button-shadow, none)))",
  primaryButtonShadowActive:
    "var(--primary-button-shadow, var(--button-shadow-active, var(--button-shadow, none)))",
  primaryButtonShiftHover: "var(--button-shift-hover, 0px)",
  primaryButtonShiftActive: "var(--button-shift-active, 0px)",
  radiusFull: "9999px",
  radiusBadge: "var(--radius-full, 9999px)",
  fontBadge: "var(--font-sans)",
  fontWeightButton: "500",
  fontWeightTitle: "600",
  overlayBlur: "4px",
  chartStrokeWidth: "0px",
  surfaceFilter: "none",
  backgroundImage: "none",
  backgroundSize: "auto",
  fontTitle: "var(--font-sans)",
  titleTransform: "none",
  titleLetterSpacing: "normal",
  labelTransform: "none",
  labelLetterSpacing: "normal",
  labelCaps: "normal",
  radiusButton: "var(--radius-md)",
  radiusField: "var(--radius-md)",
  controlHeight: "32px",
  pressScale: "none",
  cardBorderStyle: "solid",
  cardBorderWidth: "var(--border-width)",
  fieldBorderWidth: "var(--border-width)",
  fieldBackground: "var(--background)",
  fieldShadow: "none",
};
