import type { ThemeTokens } from "../types";

/*
 * Stone and paper: warm near-monochrome, an ink primary button and blue only
 * for focus.
 */

/** What light and dark share. */
const shared = {
  radiusSm: "6px",
  radiusMd: "8px",
  radiusLg: "10px",
  fontSans: '"Geist Variable", system-ui, sans-serif',
} satisfies Partial<ThemeTokens>;

export const rumik: { light: ThemeTokens; dark: ThemeTokens } = {
  light: {
    ...shared,
    background: "#f7f6f3",
    foreground: "#181816",
    card: "#ffffff",
    cardForeground: "#181816",
    popover: "#ffffff",
    popoverForeground: "#181816",
    primary: "#181816",
    primaryForeground: "#f7f6f3",
    secondary: "#f6f5f1",
    secondaryForeground: "#181816",
    muted: "#f6f5f1",
    mutedForeground: "#686861",
    accent: "#eceae4",
    accentForeground: "#181816",
    destructive: "#b93a3a",
    border: "rgba(24, 24, 22, 0.1)",
    input: "rgba(24, 24, 22, 0.2)",
    ring: "#3b5fc0",
    overlay: "rgba(9, 9, 11, 0.45)",
    chart1: "#3b5fc0",
    chart2: "#3f7d58",
    chart3: "#a96a1c",
    chart4: "#7a5a9e",
    chart5: "#686861",
    shadowSm: "0 1px 2px rgba(24, 24, 22, 0.05)",
    shadowMd: "0 6px 16px -6px rgba(24, 24, 22, 0.1)",
    shadowLg: "0 20px 48px -16px rgba(24, 24, 22, 0.22)",
  },
  dark: {
    ...shared,
    background: "#0a0a09",
    foreground: "#e6e6e3",
    card: "#131312",
    cardForeground: "#e6e6e3",
    popover: "#131312",
    popoverForeground: "#e6e6e3",
    primary: "#e6e6e3",
    primaryForeground: "#0a0a09",
    secondary: "#191918",
    secondaryForeground: "#e6e6e3",
    muted: "#191918",
    mutedForeground: "#85857d",
    accent: "#1c1c1b",
    accentForeground: "#e6e6e3",
    destructive: "#e07a7a",
    border: "rgba(255, 255, 250, 0.08)",
    input: "rgba(255, 255, 250, 0.16)",
    ring: "#6c8eef",
    overlay: "rgba(0, 0, 0, 0.65)",
    chart1: "#6c8eef",
    chart2: "#6fbf8f",
    chart3: "#d9a05b",
    chart4: "#b394d6",
    chart5: "#a1a19a",
    shadowSm: "none",
    shadowMd: "none",
    shadowLg: "none",
  },
};
