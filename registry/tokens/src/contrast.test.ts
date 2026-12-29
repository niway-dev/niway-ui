import { describe, expect, it } from "vitest";
import { dark } from "./themes/dark";
import { light } from "./themes/light";
import { neobrutalism } from "./themes/neobrutalism";
import type { ThemeTokenName, ThemeTokens } from "./types";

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
  ["neobrutalism light", neobrutalism.light],
  ["neobrutalism dark", neobrutalism.dark],
];

describe.each(THEMES)("%s theme", (_name, theme) => {
  it.each(FOREGROUND_PAIRS)("%s on %s meets WCAG AA (4.5:1)", (text, surface) => {
    expect(contrast(theme[text], theme[surface])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(DESTRUCTIVE_SURFACES)("destructive on %s meets WCAG AA (4.5:1)", (surface) => {
    expect(contrast(theme.destructive, theme[surface])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(MUTED_TEXT_SURFACES)("mutedForeground on %s meets WCAG AA (4.5:1)", (surface) => {
    expect(contrast(theme.mutedForeground, theme[surface])).toBeGreaterThanOrEqual(4.5);
  });

  // Link text and check marks. Unset, it is `primary`, already checked above.
  it.each(MUTED_TEXT_SURFACES)("primaryText on %s meets WCAG AA (4.5:1)", (surface) => {
    expect(contrast(theme.primaryText ?? theme.primary, theme[surface])).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it.each(RING_SURFACES)("ring on %s meets WCAG non-text contrast (3:1)", (surface) => {
    expect(contrast(theme.ring, theme[surface])).toBeGreaterThanOrEqual(3);
  });
});
