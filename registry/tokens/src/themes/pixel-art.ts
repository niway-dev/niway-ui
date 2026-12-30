import type { ThemeTokens } from "../types";

/*
 * An 8-bit game menu. Every edge is made of square pixels: four hard shadows,
 * one per side, leave the corners notched, and motion moves in steps.
 */

const mint = "#5ef2b5";

/** A one-pixel edge on each side. The corners stay empty, so the box looks stepped. */
const edge = (px: number, colour: string) =>
  [`0 -${px}px`, `0 ${px}px`, `-${px}px 0`, `${px}px 0`]
    .map((offset) => `${offset} 0 ${colour}`)
    .join(", ");

/** Light on the top and left sides, shade on the bottom and right. */
const bevel = (light: string, shade: string) =>
  `inset 3px 3px 0 ${light}, inset -3px -3px 0 ${shade}`;

const checker = (colour: string) =>
  `repeating-conic-gradient(${colour} 0% 25%, transparent 0% 50%)`;

/** What light and dark share. */
const shared = {
  radiusSm: "0px",
  radiusMd: "0px",
  radiusLg: "0px",
  radiusXl: "0px",
  radiusFull: "0px",
  borderWidth: "2px",
  cardBorderWidth: "0px",
  fieldBorderWidth: "0px",
  forcedColorsBorderWidth: "2px",
  fontSans:
    '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  fontMono:
    '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  fontTitle:
    '"Pixelify Sans Variable", "Pixelify Sans", "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
  fontBadge:
    '"Pixelify Sans Variable", "Pixelify Sans", "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
  fontWeightButton: "700",
  fontWeightTitle: "600",
  controlHeight: "40px",
  overlayBlur: "0px",
  backgroundSize: "16px 16px",
  buttonShiftActive: "3px",
  tabsActiveShadow: "none",
  tabsListPadding: "4px",
  progressHeight: "18px",
  progressRadius: "0px",
  progressBorderWidth: "3px",
  durationFast: "120ms",
  durationBase: "240ms",
  easeStandard: "steps(3, end)",
} satisfies Partial<ThemeTokens>;

export const pixelArt: { light: ThemeTokens; dark: ThemeTokens } = {
  light: {
    ...shared,
    background: "#e7e0ff",
    foreground: "#21143f",
    card: "#fbf9ff",
    cardForeground: "#21143f",
    popover: "#fbf9ff",
    popoverForeground: "#21143f",
    primary: "#6433d6",
    primaryForeground: "#ffffff",
    secondary: mint,
    secondaryForeground: "#21143f",
    muted: "#cabcf5",
    mutedForeground: "#4d4072",
    accent: "#c8f9e4",
    accentForeground: "#21143f",
    destructive: "#971240",
    border: "#21143f",
    input: "#21143f",
    ring: "#6433d6",
    overlay: "rgba(33, 20, 63, 0.6)",
    chart1: "#6433d6",
    chart2: "#0d9468",
    chart3: "#ef8a17",
    chart4: "#e23b73",
    chart5: "#2f8fe0",
    shadowSm: edge(2, "#21143f"),
    shadowMd: `${edge(3, "#21143f")}, 6px 6px 0 rgba(33, 20, 63, 0.25)`,
    shadowLg: `${edge(4, "#21143f")}, 10px 10px 0 rgba(33, 20, 63, 0.25)`,
    shadowCard: `${edge(4, "#21143f")}, 10px 10px 0 rgba(33, 20, 63, 0.2)`,
    buttonShadow: `${bevel("rgba(255, 255, 255, 0.6)", "rgba(33, 20, 63, 0.22)")}, ${edge(3, "#21143f")}`,
    buttonShadowActive: `${bevel("rgba(33, 20, 63, 0.22)", "rgba(255, 255, 255, 0.4)")}, ${edge(3, "#21143f")}`,
    primaryButtonShadow: `${bevel("rgba(255, 255, 255, 0.35)", "rgba(20, 0, 70, 0.4)")}, ${edge(3, "#21143f")}`,
    primaryButtonShadowActive: `${bevel("rgba(20, 0, 70, 0.4)", "rgba(255, 255, 255, 0.25)")}, ${edge(3, "#21143f")}`,
    fieldBackground: "#ffffff",
    fieldShadow: `inset 3px 3px 0 #dcd2fb, ${edge(3, "#21143f")}`,
    fieldShadowFocus: `inset 3px 3px 0 #dcd2fb, ${edge(3, "#6433d6")}, 0 0 0 6px ${mint}`,
    fieldShadowInvalid: `inset 3px 3px 0 #f8cfdc, ${edge(3, "#971240")}`,
    fieldShadowInvalidFocus: `inset 3px 3px 0 #f8cfdc, ${edge(3, "#971240")}, 0 0 0 6px #f4a3bd`,
    switchTrack: "#ffffff",
    switchThumb: "#21143f",
    tabsActiveBackground: mint,
    tabsActiveForeground: "#21143f",
    chipBackground: mint,
    chipForeground: "#21143f",
    dividerColor: "#c5b8ee",
    progressTrack: "#ffffff",
    progressFillImage: "repeating-linear-gradient(90deg, transparent 0 9px, #ffffff 9px 12px)",
    backgroundImage: checker("rgba(100, 51, 214, 0.06)"),
  },
  dark: {
    ...shared,
    background: "#160d2e",
    foreground: "#f0eaff",
    card: "#241748",
    cardForeground: "#f0eaff",
    popover: "#241748",
    popoverForeground: "#f0eaff",
    primary: mint,
    primaryForeground: "#0e2a20",
    secondary: "#40297e",
    secondaryForeground: "#f0eaff",
    muted: "#33215f",
    mutedForeground: "#bfb0ea",
    accent: "#4a3190",
    accentForeground: "#f0eaff",
    destructive: "#ff96b4",
    border: "#8a6ee0",
    input: "#8a6ee0",
    ring: mint,
    overlay: "rgba(6, 2, 18, 0.75)",
    chart1: mint,
    chart2: "#7be04e",
    chart3: "#ffc44d",
    chart4: "#ff7aa8",
    chart5: "#6cc4ff",
    shadowSm: edge(2, "#8a6ee0"),
    shadowMd: `${edge(3, "#8a6ee0")}, 6px 6px 0 rgba(0, 0, 0, 0.45)`,
    shadowLg: `${edge(4, "#8a6ee0")}, 10px 10px 0 rgba(0, 0, 0, 0.45)`,
    shadowCard: `${edge(4, "#8a6ee0")}, 10px 10px 0 rgba(0, 0, 0, 0.4)`,
    buttonShadow: `${bevel("rgba(255, 255, 255, 0.18)", "rgba(0, 0, 0, 0.35)")}, ${edge(3, "#0a0518")}`,
    buttonShadowActive: `${bevel("rgba(0, 0, 0, 0.35)", "rgba(255, 255, 255, 0.12)")}, ${edge(3, "#0a0518")}`,
    primaryButtonShadow: `${bevel("rgba(255, 255, 255, 0.6)", "rgba(0, 70, 50, 0.45)")}, ${edge(3, "#0a0518")}`,
    primaryButtonShadowActive: `${bevel("rgba(0, 70, 50, 0.45)", "rgba(255, 255, 255, 0.4)")}, ${edge(3, "#0a0518")}`,
    fieldBackground: "#160d2e",
    fieldShadow: `inset 3px 3px 0 #0a0518, ${edge(3, "#8a6ee0")}`,
    fieldShadowFocus: `inset 3px 3px 0 #0a0518, ${edge(3, mint)}, 0 0 0 6px #2c7a5d`,
    fieldShadowInvalid: `inset 3px 3px 0 #0a0518, ${edge(3, "#ff96b4")}`,
    fieldShadowInvalidFocus: `inset 3px 3px 0 #0a0518, ${edge(3, "#ff96b4")}, 0 0 0 6px #8a3350`,
    switchTrack: "#160d2e",
    switchThumb: "#f0eaff",
    tabsActiveBackground: mint,
    tabsActiveForeground: "#0e2a20",
    chipBackground: "#4a3190",
    chipForeground: "#f0eaff",
    dividerColor: "#4a3190",
    progressTrack: "#160d2e",
    progressFillImage: "repeating-linear-gradient(90deg, transparent 0 9px, #160d2e 9px 12px)",
    backgroundImage: checker("rgba(138, 110, 224, 0.07)"),
  },
};
