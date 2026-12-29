import type { ThemeTokens } from "../types";

/*
 * Soft translucent surfaces, large radii, pill buttons, diffuse shadows and
 * springy motion, in system fonts only.
 */

/** What light and dark share. */
const shared = {
  radiusSm: "8px",
  radiusMd: "12px",
  radiusLg: "16px",
  radiusXl: "22px",
  fontSans: '-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", sans-serif',
  durationFast: "180ms",
  durationBase: "320ms",
  durationSlow: "450ms",
  easeStandard: "cubic-bezier(0.32, 0.72, 0, 1)",
  easeEmphasized: "cubic-bezier(0.34, 1.4, 0.64, 1)",
  fontBadge: '-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", sans-serif',
  fontWeightButton: "590",
  fontWeightTitle: "640",
  overlayBlur: "18px",
  surfaceFilter: "blur(24px) saturate(180%)",
  radiusButton: "999px",
  pressScale: "0.96",
} satisfies Partial<ThemeTokens>;

export const glacier: { light: ThemeTokens; dark: ThemeTokens } = {
  light: {
    ...shared,
    background: "#eef1f8",
    foreground: "#14161c",
    card: "rgba(255, 255, 255, 0.66)",
    cardForeground: "#14161c",
    popover: "rgba(255, 255, 255, 0.72)",
    popoverForeground: "#14161c",
    primary: "#0062d6",
    primaryForeground: "#ffffff",
    secondary: "rgba(116, 120, 140, 0.12)",
    secondaryForeground: "#14161c",
    muted: "rgba(116, 120, 140, 0.12)",
    mutedForeground: "#50566a",
    accent: "rgba(116, 120, 140, 0.16)",
    accentForeground: "#14161c",
    destructive: "#c4122f",
    border: "rgba(20, 30, 60, 0.1)",
    input: "rgba(20, 30, 60, 0.16)",
    ring: "#0062d6",
    overlay: "rgba(30, 36, 60, 0.22)",
    chart1: "#0a7aff",
    chart2: "#30a46c",
    chart3: "#f08c00",
    chart4: "#8e4ec6",
    chart5: "#0894b3",
    shadowSm: "0 1px 3px rgba(20, 30, 70, 0.1)",
    shadowMd: "0 8px 24px -6px rgba(20, 30, 70, 0.14)",
    shadowLg: "0 24px 60px -16px rgba(20, 30, 70, 0.28)",
    primaryButtonShadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 4px 14px -4px rgba(0, 98, 214, 0.55)",
    backgroundImage:
      "radial-gradient(60% 50% at 10% 0%, rgba(90, 160, 255, 0.45), transparent 70%), radial-gradient(50% 45% at 95% 25%, rgba(190, 120, 255, 0.38), transparent 70%), radial-gradient(60% 50% at 40% 100%, rgba(60, 210, 190, 0.32), transparent 70%)",
  },
  dark: {
    ...shared,
    background: "#0b0d14",
    foreground: "#f1f3f8",
    card: "rgba(38, 42, 58, 0.62)",
    cardForeground: "#f1f3f8",
    popover: "rgba(34, 38, 54, 0.68)",
    popoverForeground: "#f1f3f8",
    primary: "#4da3ff",
    primaryForeground: "#04101f",
    secondary: "rgba(140, 148, 180, 0.18)",
    secondaryForeground: "#f1f3f8",
    muted: "rgba(140, 148, 180, 0.18)",
    mutedForeground: "#a8afc4",
    accent: "rgba(140, 148, 180, 0.24)",
    accentForeground: "#f1f3f8",
    destructive: "#ff7a85",
    border: "rgba(255, 255, 255, 0.11)",
    input: "rgba(255, 255, 255, 0.18)",
    ring: "#4da3ff",
    overlay: "rgba(0, 0, 0, 0.45)",
    chart1: "#4da3ff",
    chart2: "#4cc38a",
    chart3: "#ffb224",
    chart4: "#bf8cf0",
    chart5: "#3fc4e0",
    shadowSm: "0 1px 3px rgba(0, 0, 0, 0.4)",
    shadowMd: "0 8px 24px -6px rgba(0, 0, 0, 0.5)",
    shadowLg: "0 24px 60px -16px rgba(0, 0, 0, 0.7)",
    primaryButtonShadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 4px 16px -4px rgba(77, 163, 255, 0.5)",
    backgroundImage:
      "radial-gradient(60% 50% at 10% 0%, rgba(90, 160, 255, 0.3), transparent 70%), radial-gradient(50% 45% at 95% 25%, rgba(190, 120, 255, 0.26), transparent 70%), radial-gradient(60% 50% at 40% 100%, rgba(60, 210, 190, 0.2), transparent 70%)",
  },
};
