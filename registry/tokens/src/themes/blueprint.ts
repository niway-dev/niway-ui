import type { ThemeTokens } from "../types";

/*
 * A technical drawing. Dark is the cyanotype: white lines on Prussian blue.
 * Light is the same sheet printed the other way round, blue lines on pale paper.
 * Surfaces are outlined twice, like a drawing frame, and nothing is raised.
 */

/** A fine grid with a heavier line every fifth square. */
const grid = (minor: string, major: string) =>
  [
    `linear-gradient(${major} 1px, transparent 1px)`,
    `linear-gradient(90deg, ${major} 1px, transparent 1px)`,
    `linear-gradient(${minor} 1px, transparent 1px)`,
    `linear-gradient(90deg, ${minor} 1px, transparent 1px)`,
  ].join(", ");

/** The second line of the frame, `gap` away from the first. */
const frame = (gap: number, paper: string, line: string) =>
  `0 0 0 ${gap}px ${paper}, 0 0 0 ${gap + 1}px ${line}`;

const hatch = (colour: string) =>
  `repeating-linear-gradient(-45deg, ${colour} 0 1.5px, transparent 1.5px 7px)`;

/** What light and dark share. */
const shared = {
  radiusSm: "0px",
  radiusMd: "0px",
  radiusLg: "0px",
  radiusXl: "0px",
  radiusFull: "0px",
  fontSans:
    '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  fontMono:
    '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  fontWeightTitle: "500",
  titleTransform: "uppercase",
  titleLetterSpacing: "0.06em",
  labelTransform: "uppercase",
  labelLetterSpacing: "0.05em",
  controlHeight: "36px",
  fontSizeControl: "12px",
  overlayBlur: "0px",
  backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px",
  tabsListBorderWidth: "1px",
  tabsListPadding: "0px",
  tabsGap: "0px",
  tabsDividerWidth: "1px",
  tabsHeight: "34px",
  tabsActiveShadow: "none",
  tableBorderWidth: "1px",
  tableHeadTransform: "uppercase",
  avatarBorderWidth: "1px",
  chipBorderWidth: "1px",
  progressHeight: "16px",
  progressRadius: "0px",
  progressBorderWidth: "1px",
  alertTint: "0%",
  alertBorderTint: "100%",
  durationFast: "80ms",
  durationBase: "140ms",
  easeStandard: "linear",
} satisfies Partial<ThemeTokens>;

export const blueprint: { light: ThemeTokens; dark: ThemeTokens } = {
  light: {
    ...shared,
    background: "#e4eefb",
    foreground: "#0b2f6b",
    card: "#edf4fd",
    cardForeground: "#0b2f6b",
    popover: "#f4f8fe",
    popoverForeground: "#0b2f6b",
    primary: "#12489f",
    primaryForeground: "#ffffff",
    secondary: "#d3e3f8",
    secondaryForeground: "#0b2f6b",
    muted: "#d8e6f8",
    mutedForeground: "#36568c",
    accent: "#c9dcf6",
    accentForeground: "#0b2f6b",
    destructive: "#a81f2d",
    border: "#3f6fb8",
    input: "#3f6fb8",
    ring: "#12489f",
    overlay: "rgba(11, 47, 107, 0.5)",
    chart1: "#12489f",
    chart2: "#0a7a63",
    chart3: "#a35c00",
    chart4: "#a81f2d",
    chart5: "#5a8fd8",
    shadowSm: "none",
    shadowMd: frame(3, "#f4f8fe", "#3f6fb8"),
    shadowLg: frame(5, "#f4f8fe", "#3f6fb8"),
    shadowCard: frame(5, "#e4eefb", "#8fb2e2"),
    primaryButtonShadow: frame(2, "#e4eefb", "#12489f"),
    filledBorder: "#3f6fb8",
    switchTrack: "#f4f8fe",
    switchThumb: "#0b2f6b",
    fieldBackground: "#f4f8fe",
    tabsActiveBackground: "#12489f",
    tabsActiveForeground: "#ffffff",
    tableHeadBackground: "#d3e3f8",
    dividerColor: "#a9c4ea",
    progressTrack: "#f4f8fe",
    progressFill: "#c9dcf6",
    progressFillImage: hatch("#12489f"),
    backgroundImage: grid("rgba(63, 111, 184, 0.13)", "rgba(63, 111, 184, 0.26)"),
  },
  dark: {
    ...shared,
    background: "#0c3a80",
    foreground: "#f2f7ff",
    card: "#0a3372",
    cardForeground: "#f2f7ff",
    popover: "#092d66",
    popoverForeground: "#f2f7ff",
    primary: "#f2f7ff",
    primaryForeground: "#0a3372",
    secondary: "#154891",
    secondaryForeground: "#f2f7ff",
    muted: "#124288",
    mutedForeground: "#bcd3f5",
    accent: "#1b529f",
    accentForeground: "#f2f7ff",
    destructive: "#ffc2ba",
    border: "#9dc0f2",
    input: "#9dc0f2",
    ring: "#ffe08a",
    overlay: "rgba(4, 20, 50, 0.7)",
    chart1: "#f2f7ff",
    chart2: "#8ff0cf",
    chart3: "#ffe08a",
    chart4: "#ffb3a8",
    chart5: "#8cbcff",
    shadowSm: "none",
    shadowMd: frame(3, "#092d66", "#9dc0f2"),
    shadowLg: frame(5, "#092d66", "#9dc0f2"),
    shadowCard: frame(5, "#0c3a80", "#5f8fd0"),
    primaryButtonShadow: frame(2, "#0c3a80", "#f2f7ff"),
    filledBorder: "#9dc0f2",
    switchTrack: "#0a3372",
    switchThumb: "#f2f7ff",
    fieldBackground: "#0a3372",
    tabsActiveBackground: "#f2f7ff",
    tabsActiveForeground: "#0a3372",
    tableHeadBackground: "#154891",
    dividerColor: "#4577bb",
    progressTrack: "#0a3372",
    progressFill: "#154891",
    progressFillImage: hatch("#f2f7ff"),
    backgroundImage: grid("rgba(190, 215, 255, 0.09)", "rgba(190, 215, 255, 0.2)"),
  },
};
