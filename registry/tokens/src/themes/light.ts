import type { ThemeTokens } from "../types";

/**
 * The light theme: white surfaces, near-black ink, zinc borders. Every text
 * pair and the focus ring clear their WCAG ratio (contrast.test.ts);
 * `destructive` is dark enough to be read as text on every light surface,
 * because it styles button labels as well as borders and icons.
 */
export const light: ThemeTokens = {
  background: "#ffffff",
  foreground: "#09090b",
  card: "#ffffff",
  cardForeground: "#09090b",
  popover: "#ffffff",
  popoverForeground: "#09090b",
  primary: "#18181b",
  primaryForeground: "#fafafa",
  secondary: "#f4f4f5",
  secondaryForeground: "#18181b",
  muted: "#f4f4f5",
  mutedForeground: "#52525b",
  accent: "#f4f4f5",
  accentForeground: "#18181b",
  destructive: "#b91c1c",
  border: "#e4e4e7",
  input: "#e4e4e7",
  ring: "#71717a",
  overlay: "rgba(9, 9, 11, 0.45)",
  chart1: "#2563eb",
  chart2: "#16a34a",
  chart3: "#d97706",
  chart4: "#7c3aed",
  chart5: "#0891b2",
  shadowSm: "0 1px 2px 0 rgba(9, 9, 11, 0.06)",
  shadowMd: "0 4px 12px -2px rgba(9, 9, 11, 0.1)",
  shadowLg: "0 16px 40px -12px rgba(9, 9, 11, 0.22)",
};
