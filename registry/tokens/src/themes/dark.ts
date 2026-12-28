import type { ThemeTokens } from "../types";

/**
 * The dark theme: near-black surfaces, off-white ink, lighter destructive red
 * so it still clears AA as text. Shadows are deeper, since a light shadow on a
 * dark surface reads as no elevation at all.
 */
export const dark: ThemeTokens = {
  background: "#09090b",
  foreground: "#fafafa",
  card: "#121214",
  cardForeground: "#fafafa",
  popover: "#18181b",
  popoverForeground: "#fafafa",
  primary: "#fafafa",
  primaryForeground: "#18181b",
  secondary: "#27272a",
  secondaryForeground: "#fafafa",
  muted: "#27272a",
  mutedForeground: "#a1a1aa",
  accent: "#27272a",
  accentForeground: "#fafafa",
  destructive: "#f87171",
  border: "#27272a",
  input: "#3f3f46",
  ring: "#a1a1aa",
  overlay: "rgba(0, 0, 0, 0.65)",
  chart1: "#60a5fa",
  chart2: "#4ade80",
  chart3: "#fbbf24",
  chart4: "#a78bfa",
  chart5: "#22d3ee",
  shadowSm: "0 1px 2px 0 rgba(0, 0, 0, 0.4)",
  shadowMd: "0 6px 16px -4px rgba(0, 0, 0, 0.5)",
  shadowLg: "0 24px 60px -18px rgba(0, 0, 0, 0.75)",
};
