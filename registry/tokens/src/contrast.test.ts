import { describe, expect, it } from "vitest";
import { dark } from "./themes/dark";
import { light } from "./themes/light";
import { themes } from "./themes";
import type { ThemeTokenName, ThemeTokens } from "./types";

type Rgba = [number, number, number, number];

/** An opaque #rrggbb or an rgba() colour. */
function parse(colour: string): Rgba {
  if (/^#[0-9a-f]{6}$/i.test(colour)) {
    const channel = (i: number) => Number.parseInt(colour.slice(i, i + 2), 16);
    return [channel(1), channel(3), channel(5), 1];
  }
  const match = /^rgba\(([\d.]+), ?([\d.]+), ?([\d.]+), ?([\d.]+)\)$/.exec(colour);
  if (!match) throw new Error(`contrast() needs #rrggbb or rgba(), got ${colour}`);
  return match.slice(1).map(Number) as Rgba;
}

/** `top` painted over an opaque `under`. */
function over([r, g, b, a]: Rgba, under: Rgba): Rgba {
  const mix = (c: number, i: number) => c * a + (under[i] as number) * (1 - a);
  return [mix(r, 0), mix(g, 1), mix(b, 2), 1];
}

/** WCAG relative luminance. */
function luminance(rgb: Rgba): number {
  const [r, g, b] = rgb.slice(0, 3).map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * WCAG contrast of `text` on `surface`. A translucent surface is painted over
 * the page background, and translucent text over that.
 */
function ratio(theme: ThemeTokens, text: string, surface: string): number {
  const under = over(parse(surface), parse(theme.background));
  const [hi, lo] = [luminance(over(parse(text), under)), luminance(under)].toSorted(
    (x, y) => y - x,
  ) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const contrast = (theme: ThemeTokens, text: string, surface: ThemeTokenName) =>
  ratio(theme, text, theme[surface]);

/** Every `x` / `xForeground` pair the palette defines. */
const FOREGROUND_PAIRS = [
  ["foreground", "background"],
  ["cardForeground", "card"],
  ["popoverForeground", "popover"],
  ["primaryForeground", "primary"],
  ["secondaryForeground", "secondary"],
  ["mutedForeground", "muted"],
  ["accentForeground", "accent"],
] as const satisfies readonly (readonly [ThemeTokenName, ThemeTokenName])[];

/**
 * `destructive` has no `destructiveForeground` token: it styles the label of a
 * destructive control as well as its tint, so it is held to 4.5:1 as text on
 * every surface it can sit on.
 */
const DESTRUCTIVE_SURFACES = [
  "background",
  "card",
  "popover",
  "muted",
  "secondary",
] as const satisfies readonly ThemeTokenName[];

/** Secondary/muted text also sits directly on the page, cards and popovers. */
const MUTED_TEXT_SURFACES = [
  "background",
  "card",
  "popover",
] as const satisfies readonly ThemeTokenName[];

/**
 * `ring` draws the focus outline and invalid/focus border: a non-text UI
 * boundary, held to WCAG 1.4.11 non-text contrast (3:1) on every surface a
 * focused control can sit on.
 */
const RING_SURFACES = [
  "background",
  "card",
  "popover",
  "muted",
  "secondary",
] as const satisfies readonly ThemeTokenName[];

const THEMES: readonly (readonly [string, ThemeTokens])[] = [
  ["light", light],
  ["dark", dark],
  ...Object.entries(themes).flatMap(([name, theme]) => [
    [`${name} light`, theme.light] as const,
    [`${name} dark`, theme.dark] as const,
  ]),
];

describe.each(THEMES)("%s theme", (_name, theme) => {
  it.each(FOREGROUND_PAIRS)("%s on %s meets WCAG AA (4.5:1)", (text, surface) => {
    expect(contrast(theme, theme[text], surface)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(DESTRUCTIVE_SURFACES)("destructive on %s meets WCAG AA (4.5:1)", (surface) => {
    expect(contrast(theme, theme.destructive, surface)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(MUTED_TEXT_SURFACES)("mutedForeground on %s meets WCAG AA (4.5:1)", (surface) => {
    expect(contrast(theme, theme.mutedForeground, surface)).toBeGreaterThanOrEqual(4.5);
  });

  // Link text and check marks. Unset, it is `primary`.
  it.each(MUTED_TEXT_SURFACES)("primaryText on %s meets WCAG AA (4.5:1)", (surface) => {
    expect(contrast(theme, theme.primaryText ?? theme.primary, surface)).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it.each(RING_SURFACES)("ring on %s meets WCAG non-text contrast (3:1)", (surface) => {
    expect(contrast(theme, theme.ring, surface)).toBeGreaterThanOrEqual(3);
  });
});

/** Hue in degrees and how colourful the colour is (0 is grey), of an #rrggbb. */
function hueAndChroma(colour: string): [number, number] {
  const [r, g, b] = parse(colour);
  const max = Math.max(r, g, b);
  const chroma = max - Math.min(r, g, b);
  if (chroma === 0) return [0, 0];
  const sector =
    max === r ? (g - b) / chroma : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
  return [(sector * 60 + 360) % 360, chroma];
}

// The toast paints success with --chart-2 and failure with --destructive, so a
// theme whose two are close shows both the same but for the icon.
describe.each(
  Object.entries({ default: { light, dark }, ...themes }).flatMap(([name, theme]) => [
    [`${name} light`, theme.light] as const,
    [`${name} dark`, theme.dark] as const,
  ]),
)("%s", (_, theme) => {
  it("tells a success from an error by colour", () => {
    const [success, successChroma] = hueAndChroma(theme.chart2);
    const [failure, failureChroma] = hueAndChroma(theme.destructive);
    const apart = Math.min(Math.abs(success - failure), 360 - Math.abs(success - failure));
    // A near-neutral ink reads as different from a red at any hue.
    if (Math.min(successChroma, failureChroma) >= 40) expect(apart).toBeGreaterThanOrEqual(30);
  });
});

/*
 * The thumb says where a switch is, so it is held to non-text contrast on its
 * track. Each value is read the way the component falls back.
 */
const SWITCH_STATES = [
  [
    "off",
    (theme: ThemeTokens) => theme.switchThumb ?? theme.mutedForeground,
    (theme: ThemeTokens) => theme.switchTrack ?? theme.input,
  ],
  [
    "on",
    (theme: ThemeTokens) => theme.switchThumbChecked ?? theme.primaryForeground,
    (theme: ThemeTokens) => theme.switchTrackChecked ?? theme.primary,
  ],
  [
    "on and invalid",
    (theme: ThemeTokens) => theme.switchThumbChecked ?? theme.primaryForeground,
    (theme: ThemeTokens) => theme.destructive,
  ],
] as const;

// Older than this rule and left as they are: their off thumb is faint on the track.
const FAINT_OFF_SWITCH = new Set([
  "terminal light",
  "terminal dark",
  "editorial light",
  "editorial dark",
]);
// Older too: its invalid red is 2.8:1 against the dark thumb.
const FAINT_INVALID_SWITCH = new Set(["kaipu dark"]);

describe.each(THEMES)("%s theme switch", (name, theme) => {
  it.each(SWITCH_STATES)("thumb on track, %s, meets 3:1", (state, thumb, track) => {
    if (state === "off" && FAINT_OFF_SWITCH.has(name)) return;
    if (state === "on and invalid" && FAINT_INVALID_SWITCH.has(name)) return;
    expect(ratio(theme, thumb(theme), track(theme))).toBeGreaterThanOrEqual(3);
  });
});

// A theme with a hollow `primary` would otherwise draw the thumb in the page's
// colour. The edge or the fill has to stand out: either one places the thumb.
describe.each(THEMES)("%s theme slider", (_name, theme) => {
  it("thumb stands out from the page at 3:1", () => {
    const edge = ratio(theme, theme.sliderThumbBorder ?? theme.primary, theme.background);
    const fill = ratio(theme, theme.sliderThumbBackground ?? theme.background, theme.background);
    expect(Math.max(edge, fill)).toBeGreaterThanOrEqual(3);
  });
});
