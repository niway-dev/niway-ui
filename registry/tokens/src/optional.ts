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
  buttonShiftHover: "none",
  buttonShiftActive: "none",
  primaryButtonShadow: "var(--button-shadow, none)",
  primaryButtonShadowHover:
    "var(--primary-button-shadow, var(--button-shadow-hover, var(--button-shadow, none)))",
  primaryButtonShadowActive:
    "var(--primary-button-shadow, var(--button-shadow-active, var(--button-shadow, none)))",
  primaryButtonShiftHover: "var(--button-shift-hover, none)",
  primaryButtonShiftActive: "var(--button-shift-active, none)",
  radiusFull: "9999px",
  radiusBadge: "var(--radius-full, 9999px)",
  fontBadge: "var(--font-sans)",
  fontWeightButton: "500",
  fontWeightTitle: "600",
  overlayBlur: "4px",
  chartStrokeWidth: "0px",
};
