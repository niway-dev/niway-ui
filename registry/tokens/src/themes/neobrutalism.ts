import type { ThemeTokens } from "../types";

/*
 * Neobrutalism: flat paper surfaces, thick ink borders, hard offset shadows with
 * no blur, small radii, heavy type and one loud yellow. It is a set of token
 * values and nothing else, shipped as overrides of `tokens.css`.
 *
 * Dark turns the borders light and drops the shadows, except on the primary
 * button, whose hard shadow turns yellow. A control with no shadow does not
 * move when hovered or pressed.
 */

const ink = "#0e0e10";
const inkOnDark = "#e8e8ed";
const yellow = "#feee03";
const onYellow = "#060607";

const hard = (offset: number, color: string) => `${offset}px ${offset}px 0 ${color}`;
const shift = (offset: number) => `${offset}px ${offset}px`;

/** What light and dark share: shape, type and the chart outline. */
const shape = {
  radiusSm: "4px",
  radiusMd: "4px",
  radiusLg: "6px",
  radiusXl: "6px",
  radiusBadge: "4px",
  borderWidth: "3px",
  fontSans: '"Archivo Variable", "Archivo", ui-sans-serif, system-ui, sans-serif',
  fontMono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  fontBadge: "var(--font-mono)",
  fontWeightButton: "700",
  fontWeightTitle: "750",
  overlayBlur: "0px",
  chartStrokeWidth: "2px",
  // The outline of anything filled with yellow stays dark in both themes.
  primaryBorder: onYellow,
} satisfies Partial<ThemeTokens>;

export const neobrutalism: { light: ThemeTokens; dark: ThemeTokens } = {
  light: {
    ...shape,
    background: "#fafaf8",
    foreground: ink,
    card: "#ffffff",
    cardForeground: ink,
    popover: "#ffffff",
    popoverForeground: ink,
    primary: yellow,
    primaryForeground: onYellow,
    secondary: "#ffffff",
    secondaryForeground: ink,
    muted: "#f3f1ea",
    mutedForeground: "#5c5c66",
    accent: "#f3f1ea",
    accentForeground: ink,
    destructive: "#b8301a",
    border: ink,
    input: ink,
    ring: ink,
    overlay: "rgba(14, 14, 16, 0.5)",
    chart1: yellow,
    chart2: "#b8301a",
    chart3: "#c26400",
    chart4: "#2e7d4f",
    chart5: "#6b6256",
    shadowSm: hard(2, ink),
    shadowMd: hard(5, ink),
    shadowLg: hard(8, ink),
    shadowCard: hard(5, ink),
    filledBorder: ink,
    // Yellow is unreadable as text or as a check mark on paper.
    primaryText: ink,
    // Fields take an ink border from `input`; the switch track must not fill with it.
    switchTrack: "#ffffff",
    buttonShadow: hard(5, ink),
    buttonShadowHover: hard(3, ink),
    buttonShadowActive: hard(0, ink),
    buttonShiftHover: shift(2),
    buttonShiftActive: shift(5),
    primaryButtonShadow: hard(5, ink),
    primaryButtonShadowHover: hard(3, ink),
    primaryButtonShadowActive: hard(0, ink),
    primaryButtonShiftHover: shift(2),
    primaryButtonShiftActive: shift(5),
  },
  dark: {
    ...shape,
    background: "#060607",
    foreground: inkOnDark,
    card: "#0e0e10",
    cardForeground: inkOnDark,
    popover: "#0e0e10",
    popoverForeground: inkOnDark,
    primary: yellow,
    primaryForeground: onYellow,
    secondary: "#0e0e10",
    secondaryForeground: inkOnDark,
    muted: "#202024",
    mutedForeground: "#a1a1aa",
    accent: "#202024",
    accentForeground: inkOnDark,
    destructive: "#f0705a",
    border: inkOnDark,
    input: inkOnDark,
    ring: inkOnDark,
    overlay: "rgba(0, 0, 0, 0.7)",
    chart1: yellow,
    chart2: "#f0705a",
    chart3: "#f0a050",
    chart4: "#6fcb8f",
    chart5: "#b5aa9a",
    shadowSm: "none",
    shadowMd: "none",
    shadowLg: "none",
    shadowCard: "none",
    filledBorder: inkOnDark,
    primaryText: inkOnDark,
    switchTrack: "#0e0e10",
    buttonShadow: "none",
    buttonShadowHover: "none",
    buttonShadowActive: "none",
    buttonShiftHover: "none",
    buttonShiftActive: "none",
    primaryButtonShadow: hard(5, yellow),
    primaryButtonShadowHover: hard(3, yellow),
    primaryButtonShadowActive: hard(0, yellow),
    primaryButtonShiftHover: shift(2),
    primaryButtonShiftActive: shift(5),
  },
};
