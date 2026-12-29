import type { ThemeTokens } from "../types";

/*
 * Soft pastel volume: round shapes, inner shadows, tall controls and bouncy
 * motion.
 */

/** What light and dark share. */
const shared = {
  radiusSm: "10px",
  radiusMd: "16px",
  radiusLg: "20px",
  radiusXl: "28px",
  fontSans: '"Nunito Variable", ui-rounded, system-ui, sans-serif',
  durationFast: "160ms",
  durationBase: "320ms",
  easeStandard: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  buttonShiftActive: "2px",
  primaryButtonShiftActive: "2px",
  radiusBadge: "999px",
  fontBadge: '"Nunito Variable", sans-serif',
  fontWeightButton: "800",
  fontWeightTitle: "800",
  controlHeight: "40px",
  fieldBackground: "var(--muted)",
} satisfies Partial<ThemeTokens>;

export const clay: { light: ThemeTokens; dark: ThemeTokens } = {
  light: {
    ...shared,
    background: "#f4eefc",
    foreground: "#2b2340",
    card: "#fdfbff",
    cardForeground: "#2b2340",
    popover: "#fdfbff",
    popoverForeground: "#2b2340",
    primary: "#6b47dc",
    primaryForeground: "#ffffff",
    secondary: "#e9e0fa",
    secondaryForeground: "#2b2340",
    muted: "#e9e0fa",
    mutedForeground: "#655a80",
    accent: "#e2d6f8",
    accentForeground: "#2b2340",
    destructive: "#b52454",
    border: "#d5c7f0",
    input: "#c3b2e6",
    ring: "#6b47dc",
    overlay: "rgba(9, 9, 11, 0.45)",
    chart1: "#7c5cf0",
    chart2: "#1f9e85",
    chart3: "#d9820f",
    chart4: "#e0578a",
    chart5: "#3b86d6",
    shadowSm: "0 2px 6px rgba(90, 60, 160, 0.16)",
    shadowMd: "0 10px 24px -8px rgba(90, 60, 160, 0.28)",
    shadowLg: "0 24px 48px -16px rgba(90, 60, 160, 0.38)",
    shadowCard:
      "0 18px 36px -18px rgba(90, 60, 160, 0.45), inset 0 -6px 12px rgba(120, 90, 200, 0.1), inset 0 4px 8px rgba(255, 255, 255, 0.9)",
    buttonShadow:
      "0 6px 12px -6px rgba(90, 60, 160, 0.45), inset 0 -3px 6px rgba(90, 60, 160, 0.16), inset 0 2px 3px rgba(255, 255, 255, 0.7)",
    buttonShadowActive: "inset 0 3px 8px rgba(90, 60, 160, 0.35)",
    primaryButtonShadow:
      "0 8px 16px -6px rgba(107, 71, 220, 0.65), inset 0 -4px 8px rgba(30, 10, 100, 0.35), inset 0 3px 5px rgba(255, 255, 255, 0.4)",
    fieldShadow: "inset 0 3px 8px rgba(90, 60, 160, 0.22)",
  },
  dark: {
    ...shared,
    background: "#1a1528",
    foreground: "#f1ebff",
    card: "#262038",
    cardForeground: "#f1ebff",
    popover: "#262038",
    popoverForeground: "#f1ebff",
    primary: "#b29bff",
    primaryForeground: "#1c1038",
    secondary: "#312a48",
    secondaryForeground: "#f1ebff",
    muted: "#312a48",
    mutedForeground: "#b5aad1",
    accent: "#3b3356",
    accentForeground: "#f1ebff",
    destructive: "#ff8db1",
    border: "#41385f",
    input: "#554a7a",
    ring: "#b29bff",
    overlay: "rgba(0, 0, 0, 0.65)",
    chart1: "#b29bff",
    chart2: "#5fd6bb",
    chart3: "#ffbe5c",
    chart4: "#ff8db1",
    chart5: "#7ab8ff",
    shadowSm: "0 2px 6px rgba(0, 0, 0, 0.35)",
    shadowMd: "0 10px 24px -8px rgba(0, 0, 0, 0.5)",
    shadowLg: "0 24px 48px -16px rgba(0, 0, 0, 0.65)",
    shadowCard:
      "0 18px 36px -18px rgba(0, 0, 0, 0.7), inset 0 -6px 12px rgba(0, 0, 0, 0.25), inset 0 2px 4px rgba(255, 255, 255, 0.08)",
    buttonShadow: "inset 0 -3px 6px rgba(0, 0, 0, 0.3), inset 0 2px 3px rgba(255, 255, 255, 0.14)",
    buttonShadowActive: "inset 0 3px 8px rgba(0, 0, 0, 0.45)",
    primaryButtonShadow:
      "0 8px 18px -8px rgba(178, 155, 255, 0.6), inset 0 -4px 8px rgba(40, 10, 110, 0.35), inset 0 3px 5px rgba(255, 255, 255, 0.5)",
    fieldShadow: "inset 0 3px 8px rgba(0, 0, 0, 0.45)",
  },
};
