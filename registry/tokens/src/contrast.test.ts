import { describe, expect, it } from "vitest";
import { dark } from "./themes/dark";
import { light } from "./themes/light";
import type { ThemeTokens } from "./types";

/** WCAG relative luminance from a #rrggbb hex. */
function luminance(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) {
    throw new Error(`contrast() needs an opaque #rrggbb colour, got ${hex}`);
  }
  const channel = (i: number) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** WCAG contrast ratio between two #rrggbb hex colours. */
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].toSorted((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Every `x` / `xForeground` pair the palette defines. */
const FOREGROUND_PAIRS = [
  ["foreground", "background"],
  ["cardForeground", "card"],
  ["popoverForeground", "popover"],
  ["primaryForeground", "primary"],
  ["secondaryForeground", "secondary"],
  ["mutedForeground", "muted"],
  ["accentForeground", "accent"],
] as const;

/**
 * `destructive` has no `destructiveForeground` token: it styles the label of a
 * destructive control as well as its tint, so it is held to 4.5:1 as text on
 * every surface it can sit on.
 */
const DESTRUCTIVE_SURFACES = ["background", "card", "popover", "muted", "secondary"] as const;

const THEMES: readonly (readonly [string, ThemeTokens])[] = [
  ["light", light],
  ["dark", dark],
];

describe.each(THEMES)("%s theme", (_name, theme) => {
  it.each(FOREGROUND_PAIRS)("%s on %s meets WCAG AA (4.5:1)", (text, surface) => {
    expect(contrast(theme[text], theme[surface])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(DESTRUCTIVE_SURFACES)("destructive on %s meets WCAG AA (4.5:1)", (surface) => {
    expect(contrast(theme.destructive, theme[surface])).toBeGreaterThanOrEqual(4.5);
  });
});
