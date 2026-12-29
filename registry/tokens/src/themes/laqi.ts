import type { ThemeTokens } from "../types";

/*
 * Violet, magenta and mint, dark first: a monospaced interface with serif
 * titles over a dotted ground.
 */

/** What light and dark share. */
const shared = {
  primaryForeground: "#ffffff",
  radiusSm: "5px",
  radiusMd: "7px",
  radiusLg: "10px",
  fontSans: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
  fontMono: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
  radiusBadge: "5px",
  fontBadge: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
  fontWeightButton: "600",
  backgroundSize: "18px 18px, 100% 100%",
  fontTitle: '"Source Serif 4 Variable", "Source Serif 4", Georgia, serif',
} satisfies Partial<ThemeTokens>;

export const laqi: { light: ThemeTokens; dark: ThemeTokens } = {
  light: {
    ...shared,
    background: "#f7f5fc",
    foreground: "#14111f",
    card: "#ffffff",
    cardForeground: "#14111f",
    popover: "#ffffff",
    popoverForeground: "#14111f",
    primary: "#6a00e0",
    secondary: "#eeeaf8",
    secondaryForeground: "#14111f",
    muted: "#eeeaf8",
    mutedForeground: "#57516f",
    accent: "#e8e2f8",
    accentForeground: "#14111f",
    destructive: "#c20046",
    border: "#ded8ee",
    input: "#cbc2e4",
    ring: "#7a00ff",
    overlay: "rgba(9, 9, 11, 0.45)",
    chart1: "#7a00ff",
    chart2: "#d10083",
    chart3: "#007a5e",
    chart4: "#b06f00",
    chart5: "#3178c6",
    shadowSm: "0 1px 2px 0 rgba(9, 9, 11, 0.06)",
    shadowMd: "0 4px 12px -2px rgba(9, 9, 11, 0.1)",
    shadowLg: "0 16px 40px -12px rgba(9, 9, 11, 0.22)",
    primaryText: "#6a00e0",
    backgroundImage:
      "radial-gradient(rgba(90, 70, 150, 0.18) 1px, transparent 1px), radial-gradient(55% 40% at 80% 0%, rgba(122, 0, 255, 0.14), transparent 70%)",
  },
  dark: {
    ...shared,
    background: "#0b0a0f",
    foreground: "#eae7f2",
    card: "#151320",
    cardForeground: "#eae7f2",
    popover: "#121019",
    popoverForeground: "#eae7f2",
    primary: "#7a00ff",
    secondary: "#1c1929",
    secondaryForeground: "#eae7f2",
    muted: "#1c1929",
    mutedForeground: "#a49fba",
    accent: "#241f35",
    accentForeground: "#eae7f2",
    destructive: "#ff4d8b",
    border: "#241f35",
    input: "#332a4a",
    ring: "#a366ff",
    overlay: "rgba(0, 0, 0, 0.65)",
    chart1: "#a366ff",
    chart2: "#ff00a0",
    chart3: "#00ffc2",
    chart4: "#ffb020",
    chart5: "#c9a6ff",
    shadowSm: "none",
    shadowMd: "none",
    shadowLg: "none",
    primaryText: "#b07bff",
    primaryButtonShadow: "0 6px 24px -6px rgba(122, 0, 255, 0.7)",
    backgroundImage:
      "radial-gradient(rgba(234, 231, 242, 0.07) 1px, transparent 1px), radial-gradient(55% 40% at 80% 0%, rgba(122, 0, 255, 0.28), transparent 70%)",
  },
};
